import { describe, expect, it } from 'vitest';
import {
  defaults,
  isSafeColor,
  renderLoader,
  resolveParams,
  toSnippet,
  toStandaloneHtml,
} from '../src';
import { truchet } from '../src/loaders/truchet';
import { branch } from '../src/loaders/branch';
import { loaders, getLoader } from '../src/loaders';

describe('resolveParams', () => {
  it('starts from the defaults', () => {
    expect(resolveParams(truchet)).toEqual(defaults(truchet));
  });

  it('clamps ranges and snaps to the step', () => {
    const v = resolveParams(truchet, { size: 9999, grid: 4.6, speed: 0.333 });
    expect(v.size).toBe(280);
    expect(v.grid).toBe(5);
    expect(v.speed).toBe(0.35);
  });

  it('rejects unsafe colours and unknown keys', () => {
    const v = resolveParams(truchet, { color: 'red;}body{display:none', bogus: 1 } as Record<
      string,
      unknown
    >);
    expect(v.color).toBe('auto');
    expect('bogus' in v).toBe(false);
  });

  it('cuts text params to their maximum length', () => {
    const fake = {
      ...truchet,
      params: [{ key: 'text', label: 'Text', type: 'text', default: 'LOADING', max: 4 }],
    } as const;
    expect(resolveParams(fake as never, { text: 'PROCESSING' }).text).toBe('PROC');
  });

  it('accepts common colour syntaxes', () => {
    for (const c of [
      '#1B6AE0',
      'rebeccapurple',
      'rgb(1 2 3 / 50%)',
      'oklch(0.7 0.1 200)',
      'var(--brand)',
    ]) {
      expect(isSafeColor(c)).toBe(true);
    }
  });
});

describe('renderLoader', () => {
  it('is deterministic and scopes the class to the settings', () => {
    const a = renderLoader(truchet, { seed: 5 });
    const b = renderLoader(truchet, { seed: 5 });
    const c = renderLoader(truchet, { seed: 6 });
    expect(a).toEqual(b);
    expect(a.className).toMatch(/^l101-truchet-[a-z0-9]+$/);
    expect(a.className).not.toBe(c.className);
    expect(a.css).toContain(`.${a.className} i`);
    expect(a.css).toContain(`@keyframes ${a.className}`);
  });

  it('gives every loader an accessible name and an escaped label', () => {
    for (const l of loaders) {
      const out = renderLoader(l, { label: 'Saving "draft" <now>' });
      expect(out.html).toContain('role="status"');
      expect(out.html).toContain('aria-label="Saving &quot;draft&quot; &lt;now&gt;"');
    }
  });

  it('wraps reduced-motion rules in the media query unless motion is forced off', () => {
    expect(renderLoader(truchet).css).toContain('@media (prefers-reduced-motion: reduce)');
    const forced = renderLoader(truchet, { reducedMotion: 'reduce' });
    expect(forced.reduce).toBe(true);
    expect(forced.css).not.toContain('prefers-reduced-motion');
  });

  it('can emit the plain class and a custom prefix', () => {
    expect(renderLoader(truchet, { scoped: false }).className).toBe('l101-truchet');
    expect(renderLoader(truchet, { scoped: false, prefix: 'acme' }).className).toBe('acme-truchet');
    expect(renderLoader(truchet, { scoped: false, prefix: 'Bad Prefix!' }).className).toBe(
      'l101-truchet',
    );
  });
});

describe('snippets', () => {
  it('exports canvas loaders with a self-contained script', () => {
    const s = toSnippet(branch, { seed: 9 });
    expect(s.js).toContain('const mount =');
    expect(s.js).toContain('"seed":9');
    expect(s.html).toContain('class="l101-branch"');
  });

  it('builds a complete page', () => {
    const page = toStandaloneHtml(truchet);
    expect(page.startsWith('<!doctype html>')).toBe(true);
    expect(page).toContain('.l101-truchet');
  });
});

describe('registry', () => {
  it('finds loaders by id and keeps ids unique', () => {
    expect(getLoader('orrery')?.name).toBe('Orrery');
    expect(new Set(loaders.map((l) => l.id)).size).toBe(loaders.length);
  });
});
