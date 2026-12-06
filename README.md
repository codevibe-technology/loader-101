# Loader 101

101 original loading animations in CSS, SVG and canvas, as a configurable, accessible,
tree-shakeable library with React and Web Component adapters. Maintained by
[Codevibe](https://codevibe.in?utm_source=github&utm_medium=repo&utm_campaign=loader-101), a
software development agency in Gurugram, India.

- Package and usage: [packages/loader-101](packages/loader-101/README.md)
- How it is built: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- How to contribute: [CONTRIBUTING.md](CONTRIBUTING.md)
- Browse the catalogue: [codevibe.in/tools/loader-101](https://codevibe.in/tools/loader-101?utm_source=github&utm_medium=repo&utm_campaign=loader-101)

## Repository layout

```text
packages/loader-101/      the published package
  src/core/               types, params, render, mount, snippets, shared helpers
  src/loaders/            one file per loader, plus the registry (index.ts)
  src/catalog.ts          names, descriptions and origins, for galleries and docs
  src/react/              <Loader> and createLoaderComponent
  src/element/            defineLoaderElement (custom elements)
  scripts/                build steps (static files, clean)
  test/                   vitest suites (jsdom)
examples/playground/      Vite + React app: every loader with live controls (not published)
docs/                     architecture notes
.changeset/               pending release notes
.github/                  CI, release, Dependabot, templates
```

## Development

Node.js 22 or newer and pnpm 10 (`corepack enable` picks the version in package.json).

```bash
pnpm install
pnpm dev            # playground on http://localhost:5173
pnpm build          # the package (tsup) and its static files
pnpm test           # vitest
pnpm typecheck
pnpm lint
pnpm format         # prettier --write
pnpm size           # bundle budgets
pnpm check:package  # publint and Are the Types Wrong
```

## Licence

[MIT-0](LICENSE).
