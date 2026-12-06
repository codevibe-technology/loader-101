# Changelog

The published package keeps its own changelog in
[packages/loader-101/CHANGELOG.md](packages/loader-101/CHANGELOG.md), written by Changesets.
This file records repository-level changes (tooling, CI, docs).

## 2026-12-06

### Added

- Repository set up: pnpm workspace, `loader-101` package (core, per-loader entries, catalogue,
  React and Web Component adapters, static files), playground, CI, release workflow with npm
  trusted publishing, and contribution guide.
- First four loaders ported from the Loader 101 catalogue to prove the architecture: Truchet
  (CSS), Carousel (CSS 3D), Branch (canvas) and Orrery (SVG + CSS).
