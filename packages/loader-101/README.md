# loader-101

101 original loading animations in CSS, SVG and canvas, as a small, configurable library. Every
loader is accessible, respects reduced motion, renders on the server, and can be imported on its
own so your bundle carries only the loaders you use.

Made by [Codevibe](https://codevibe.in?utm_source=github&utm_medium=package&utm_campaign=loader-101), a software development agency in Gurugram, India. Browse all 101 at
[codevibe.in/tools/loader-101](https://codevibe.in/tools/loader-101?utm_source=github&utm_medium=package&utm_campaign=loader-101).

> Status: early. This version ships 4 loaders (Truchet, Carousel, Branch, Orrery) to settle the
> API. The rest of the catalogue is being ported. Options may still change before 1.0.

## Install

```bash
npm install loader-101
# or: pnpm add loader-101 / yarn add loader-101
```

React is an optional peer dependency, only needed for `loader-101/react`.

## Use it

### React (and Next.js)

```tsx
import { Loader } from 'loader-101/react';
import { truchet } from 'loader-101/loaders/truchet';

export function Saving() {
  return <Loader loader={truchet} size={64} color="#1B6AE0" label="Saving your changes" />;
}
```

Works in the Next.js App Router: the markup and CSS are rendered on the server (React 19 hoists
the stylesheet into `<head>` once per setting), and canvas loaders start after hydration. The
adapter is a client module (`'use client'`), so you can use it from server components directly.

Bind a component to one loader for a tidy import across your app:

```tsx
import { createLoaderComponent } from 'loader-101/react';
import { orrery } from 'loader-101/loaders/orrery';

export const Spinner = createLoaderComponent(orrery);
// <Spinner size={48} />
```

### Web Component (any framework, or none)

```html
<script type="module">
  import { defineLoaderElement } from 'loader-101/element';
  import { truchet } from 'loader-101/loaders/truchet';
  defineLoaderElement(truchet); // registers <l101-truchet>
</script>

<l101-truchet size="64" color="#1B6AE0" label="Loading invoices"></l101-truchet>
```

Attributes map to the loader's options (`size`, `speed`, `color`, `grid`, ...) plus `label` and
`reduced-motion="reduce"`. The loader renders in a shadow root, so its CSS never meets yours.

### Plain JavaScript

```ts
import { mountLoader } from 'loader-101';
import { branch } from 'loader-101/loaders/branch';

const loader = mountLoader(document.querySelector('#busy')!, branch, { size: 120, seed: 9 });
loader.update({ speed: 1.5 });
loader.destroy();
```

### No JavaScript at all

Every loader also ships as plain files at its default settings:

```css
@import 'loader-101/static/truchet.css';
```

and paste the markup from `node_modules/loader-101/dist/static/truchet.html`. Canvas loaders also
have a small `<id>.js`.

To generate copy-paste code for your own settings (for a static site, an email preview or a CMS):

```ts
import { toSnippet, toStandaloneHtml } from 'loader-101';
import { orrery } from 'loader-101/loaders/orrery';

const { html, css, js } = toSnippet(orrery, { size: 96, planets: 5 });
```

### Server-side rendering without React

```ts
import { renderLoader } from 'loader-101';
import { truchet } from 'loader-101/loaders/truchet';

const { html, css } = renderLoader(truchet, { size: 80 });
// put css in a <style> tag and html where the loader goes
```

## Options

Every loader accepts these, plus its own options (see each loader's `params`, or the playground):

| Option          | Type                   | Default     | What it does                                                                      |
| --------------- | ---------------------- | ----------- | --------------------------------------------------------------------------------- |
| `size`          | number (px)            | per loader  | Width of the loader.                                                              |
| `speed`         | number                 | `1`         | Animation speed multiplier, 0.25 to 3.                                            |
| `color`         | CSS colour             | `'auto'`    | Main colour. `'auto'` uses the surrounding text colour (`currentColor`).          |
| `color2`        | CSS colour             | per loader  | Accent colour, on loaders that have one.                                          |
| `label`         | string                 | `'Loading'` | Accessible name announced by screen readers.                                      |
| `reducedMotion` | `'system' \| 'reduce'` | `'system'`  | `'system'` follows the visitor's setting; `'reduce'` always shows the still pose. |
| `scoped`        | boolean                | `true`      | Adds a short hash to the class so different settings can share a page.            |
| `prefix`        | string                 | `'l101'`    | Class prefix, only to avoid a clash with your own CSS.                            |

Numbers are clamped to each option's range, colours are validated (anything unsafe falls back to
the default), and unknown options are ignored. Options are fully typed: `<Loader loader={truchet}
grid={5} />` type-checks, `grd={5}` does not.

Colours accept hex, named colours, `rgb()`, `hsl()`, `oklch()` and friends, and `var(--your-token)`
for theming.

## Accessibility

- Every loader has `role="status"` and an accessible name (`label`).
- With `prefers-reduced-motion: reduce`, movement stops on a meaningful still pose and a gentle
  opacity breathe keeps it reading as busy. Canvas loaders draw one still frame and stop.
- In forced-colours mode (Windows high contrast) loaders use system colours.
- Canvas loaders pause while off-screen.

## Bundle size

Each loader is its own entry point (`loader-101/loaders/<id>`), so importing one loader does not
pull in the others. Budgets, checked in CI (minified and brotli-compressed): core under 1.5 kB, one
CSS loader under 1.5 kB, one SVG loader under 2 kB, one canvas loader under 2.5 kB, each adapter
under 1.5 kB. `loader-101/loaders` (all loaders) and `loader-101/catalog` (names, descriptions)
are for galleries and docs.

## Licence

[MIT-0](LICENSE): use, copy and change the loaders and the generated code anywhere, no attribution
needed.
