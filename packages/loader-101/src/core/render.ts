import { hash } from './hash';
import { resolveParams } from './params';
import type { AnyLoader, BuildHelpers, LoaderOptions, RenderResult } from './types';

const indent = (s: string) =>
  s
    .split('\n')
    .map((l) => (l ? '  ' + l : l))
    .join('\n');

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const PREFIX = /^[a-z][a-z0-9-]{0,15}$/;

/**
 * Build a loader's HTML and CSS for one set of options. Pure and synchronous: works the same
 * on the server (SSR, static export) and in the browser.
 */
export function renderLoader<L extends AnyLoader>(
  loader: L,
  options: LoaderOptions<L> = {},
): RenderResult {
  const {
    label = 'Loading',
    reducedMotion = 'system',
    prefix = 'l101',
    scoped = true,
    ...rest
  } = options;
  const values = resolveParams(loader, rest as Record<string, unknown>);
  const reduce = reducedMotion === 'reduce';
  const safePrefix = PREFIX.test(prefix) ? prefix : 'l101';
  const base = `${safePrefix}-${loader.id}`;
  const className = scoped ? `${base}-${hash(JSON.stringify([loader.id, values, reduce]))}` : base;
  const h: BuildHelpers = {
    cls: className,
    a11y: `role="status" aria-label="${escapeAttr(String(label).slice(0, 120) || 'Loading')}"`,
    reduced: (css) =>
      reduce ? css : `@media (prefers-reduced-motion: reduce) {\n${indent(css)}\n}`,
  };
  const { html, css } = loader.build(values as never, h);
  return { className, html, css, values, reduce };
}
