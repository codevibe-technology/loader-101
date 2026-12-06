// loader-101: the framework-agnostic core. Loaders live in `loader-101/loaders/<id>`,
// adapters in `loader-101/react` and `loader-101/element`.
export { defineLoader } from './core/define';
export { renderLoader } from './core/render';
export { mountLoader, type MountedLoader } from './core/mount';
export { toSnippet, toStandaloneHtml, type Snippet } from './core/snippet';
export { defaults, resolveParams, isSafeColor } from './core/params';
export { P, col, rng, r, cleanText, tail } from './core/shared';
export type * from './core/types';
