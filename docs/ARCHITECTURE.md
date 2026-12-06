# Architecture

This explains how `loader-101` is put together and why, so changes keep the same shape.

## Goals

1. **Any framework, or none.** The core is plain TypeScript with no runtime dependencies. React
   and custom elements are thin adapters on top.
2. **Pay for what you use.** One loader is one entry point. Importing Truchet never bundles the
   other 100.
3. **Configurable and typed.** Each loader declares its options once (its `params`); the types of
   `build()`, `mount()`, `<Loader>` props and `renderLoader()` options all come from that list.
4. **Safe to render anywhere.** Rendering is a pure function of the options, identical on the
   server and in the browser, so SSR markup hydrates without a mismatch.
5. **Accessible by default.** `role="status"`, an accessible name, reduced motion and forced
   colours are handled for every loader, not left to each author.
6. **The same output as the website.** The catalogue at codevibe.in/tools/loader-101 shows the
   same HTML and CSS this package generates, so what people copy from the site matches the package.

## The loader definition

A loader is data plus one or two functions (`src/core/types.ts`):

```ts
export const truchet = defineLoader({
  id: 'truchet',           // stable, kebab-case, also the entry point name
  name: 'Truchet',
  family: 'Pattern',       // one of the ten catalogue families
  tech: 'CSS',             // CSS | CSS 3D | SVG + CSS | CSS + SVG filter | Canvas
  params: [P.size(150, 48, 280), P.speed(), P.color(), { key: 'grid', type: 'range', ... }],
  build(values, h) {       // pure: values in, { html, css } out
    return { html: `<div class="${h.cls}" ${h.a11y}>...</div>`, css: `.${h.cls} { ... } ${tail(h)}` };
  },
  mount(el, values) { ... return cleanup; },   // canvas loaders only
});
```

- `defineLoader` uses a `const` type parameter, so `values.grid` is typed `number` and a typo is a
  compile error.
- `params` describe each option: type (`range`, `color`, `select`, `text`, `toggle`), range and
  step, default, unit, and the CSS custom property it feeds (`var`). The playground and the
  website build their controls from this list, and `resolveParams()` validates against it.
- `build()` receives resolved values and helpers `h`:
  - `h.cls`: the class to use for the root, every selector and every `@keyframes` name. Never
    hardcode a class.
  - `h.a11y`: `role="status" aria-label="..."` with the label escaped.
  - `h.reduced(css)`: wraps reduced-motion rules in the media query, or emits them raw when the
    caller forces reduced motion.
- `tail(h, staticCss)` (in `core/shared.ts`) is the standard end of every loader's CSS:
  reduced-motion still pose plus breathe, and forced-colours mapping.
- `mount()` exists only on canvas loaders. It must be self-contained (no imports, no outer
  variables) because `toSnippet()` exports it as text with `Function.prototype.toString()`. It
  checks `values.reduce` and the media query, draws a still frame under reduced motion, pauses
  off-screen with an IntersectionObserver, caps the frame rate, and returns a cleanup function.

Descriptive text (blurb, concept, origin, use) lives in `src/catalog.ts`, not in the definition,
so apps that only render loaders never ship it.

## Rendering pipeline

```text
options ──► resolveParams() ──► values ──► loader.build(values, h) ──► { html, css }
           (defaults, clamp,              (h.cls is scoped:            │
            validate colours)              l101-<id>-<hash>)           ├─► renderLoader(): SSR, static
                                                                       ├─► mountLoader(): DOM + one <style> per class
                                                                       ├─► <Loader>: React, hoisted <style>
                                                                       ├─► <l101-id>: shadow root
                                                                       └─► toSnippet(): copy-paste code
```

- **Scoped classes.** By default the class carries an FNV-1a hash of the id, values and the
  reduced-motion mode (`l101-truchet-1x8k2a`). Structural options (grid size, number of planets)
  change the CSS itself, so two instances with different settings need different classes. The
  same settings give the same class, so the stylesheet is shared. `scoped: false` gives the plain
  class for copy-paste code and the shadow-root element.
- **Validation.** Numbers are clamped and snapped to the step. Colours must match a strict
  pattern (hex, names, colour functions, `var(--x)`), because they end up inside a `<style>`
  block; anything else falls back to the default. Labels are escaped. Unknown keys are ignored.
  `renderLoader()` never throws for bad input.
- **Determinism.** Randomness comes from `rng(seed)`, never `Math.random()`, so the server and
  the browser produce the same markup.

## Adapters

- **React (`loader-101/react`)**: `<Loader loader={def} {...options} />` renders the markup with
  `dangerouslySetInnerHTML` (the markup is generated and validated by the core, never user HTML)
  and the CSS in a `<style href precedence>` that React 19 hoists to `<head>` and dedupes; on
  React 18 the `<style>` stays in place. Canvas loaders start in `useEffect` and stop on
  unmount. The build adds `'use client'` to the output for the Next.js App Router.
  `createLoaderComponent(def)` returns a component bound to one loader.
- **Custom element (`loader-101/element`)**: `defineLoaderElement(def, tag?)` registers
  `<l101-<id>>`. Attributes map to params (camelCase keys become kebab-case attributes), plus
  `label` and `reduced-motion`. Renders into an open shadow root so styles are isolated, re-renders
  on attribute changes in one animation frame, and is a no-op on the server.
- **No JavaScript**: the build writes `dist/static/<id>.html|.css` (and `.js` for canvas) at
  default settings, exported as `loader-101/static/*`.

## Package shape

One published package, `loader-101`, with subpath exports:

| Import                    | What                                                       |
| ------------------------- | ---------------------------------------------------------- |
| `loader-101`              | core: `renderLoader`, `mountLoader`, `toSnippet`, types    |
| `loader-101/loaders/<id>` | one loader definition (the normal way to import a loader)  |
| `loader-101/loaders`      | every loader, `families`, `getLoader(id)` (galleries, CMS) |
| `loader-101/catalog`      | names, numbers, descriptions, origins                      |
| `loader-101/react`        | `Loader`, `createLoaderComponent`                          |
| `loader-101/element`      | `defineLoaderElement`, `defineLoaderElements`              |
| `loader-101/static/*`     | prebuilt `.html`, `.css`, `.js` files                      |

Why one package rather than `core`, `react` and `element` packages: users install one thing, the
versions can never drift apart, and React stays an optional peer dependency. This follows
next-deferred-tags (one package with subpaths). The repository is still a pnpm workspace so the
playground (and later a docs site) can live next to it, in the same workspace.

Builds: tsup (as in codevibe-sign) produces ESM and CJS with `.d.ts`/`.d.cts` per entry, not
minified (canvas `mount()` is exported as readable code; consumers minify). `sideEffects: false`.
publint and Are the Types Wrong check the package shape in CI.

## Bundle budgets

Checked by size-limit in CI, minified and brotli-compressed, including what each import pulls in:

| Import                               | Budget | Now     |
| ------------------------------------ | ------ | ------- |
| core (`renderLoader`, `mountLoader`) | 1.5 kB | 1.08 kB |
| one CSS loader (Truchet)             | 1.5 kB | 1.14 kB |
| one SVG loader (Orrery)              | 2 kB   | 1.41 kB |
| one canvas loader (Branch)           | 2.5 kB | 1.81 kB |
| React adapter                        | 1.5 kB | 1.13 kB |
| Web Component adapter                | 1.5 kB | 1.27 kB |

A ported loader over budget is a signal to simplify, not to raise the budget.

## Next.js notes

- Import loaders by path (`loader-101/loaders/truchet`) so each route only bundles its loaders.
- `<Loader>` works from server components; the CSS is in the server HTML, so there is no flash.
- For a loading UI in `loading.tsx`, any loader works; prefer CSS/SVG loaders there, since canvas
  loaders need hydration to animate.
