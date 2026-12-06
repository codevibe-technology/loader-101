import { renderLoader } from './render';
import type { AnyLoader, LoaderOptions } from './types';

export interface Snippet {
  html: string;
  css: string;
  /** Empty for CSS and SVG loaders. */
  js: string;
}

/**
 * Copy-paste code for one loader: the HTML, the CSS and, for canvas loaders, a small script
 * that runs its mount() on every matching element. Uses the plain class (not scoped).
 */
export function toSnippet<L extends AnyLoader>(loader: L, options: LoaderOptions<L> = {}): Snippet {
  const out = renderLoader(loader, { ...options, scoped: false });
  const js = loader.mount
    ? `// ${loader.name} · Loader 101 · MIT-0
(() => {
  const mount = ${loader.mount.toString()};
  const params = ${JSON.stringify({ ...out.values, reduce: out.reduce })};
  document.querySelectorAll('.${out.className}').forEach((el) => mount(el, params));
})();`
    : '';
  return { html: out.html, css: out.css, js };
}

/** A complete HTML page with one loader, ready to save and open. */
export function toStandaloneHtml<L extends AnyLoader>(
  loader: L,
  options: LoaderOptions<L> = {},
  { background = '#f3f0e9', color = '#141414' } = {},
): string {
  const { html, css, js } = toSnippet(loader, options);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${loader.name} · Loader 101</title>
<style>
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: ${background}; color: ${color}; }

${css}
</style>
</head>
<body>

${html}
${js ? `\n<script>\n${js}\n</script>\n` : ''}
</body>
</html>
`;
}
