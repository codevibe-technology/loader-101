// Helpers shared by loader definitions. Loader code is MIT-0.
import type { BuildHelpers, ColorParam, RangeParam } from './types';

/** `'auto'` colours inherit from the page through currentColor. */
export const col = (v: string | undefined): string => (!v || v === 'auto' ? 'currentColor' : v);

/** Deterministic PRNG, so a `seed` param always draws the same output. */
export function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Round to a few decimals so the generated CSS stays readable. */
export const r = (n: number, d = 3): number => +n.toFixed(d);

/** Keep user text safe for markup and predictable for layout. */
export const cleanText = (s: unknown, max = 12): string =>
  String(s ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .trim()
    .slice(0, max) || 'LOADING';

/**
 * Standard tail for every loader's CSS:
 * - reduced motion: stop all movement, hold a meaningful still pose (`staticCss`), and keep a
 *   gentle opacity breathe so it still reads as busy;
 * - forced colours (Windows high contrast): map the loader's colours to system colours.
 */
export function tail(h: BuildHelpers, staticCss = ''): string {
  const c = h.cls;
  return `${h.reduced(`.${c}, .${c} *, .${c}::before, .${c}::after, .${c} *::before, .${c} *::after { animation: none !important; }
.${c} { animation: l101-breathe 1.6s ease-in-out infinite alternate !important; }${staticCss ? '\n' + staticCss : ''}`)}
@keyframes l101-breathe { from { opacity: 1; } to { opacity: .45; } }
@media (forced-colors: active) {
  .${c} { forced-color-adjust: none; --c: CanvasText; --c2: Highlight; }
}`;
}

/** Common params, so every loader speaks the same variable language. */
export const P = {
  size: (def: number, min = 32, max = 240): RangeParam<'size'> => ({
    key: 'size',
    label: 'Size',
    type: 'range',
    min,
    max,
    step: 1,
    default: def,
    unit: 'px',
    var: '--size',
  }),
  speed: (def = 1): RangeParam<'speed'> => ({
    key: 'speed',
    label: 'Speed',
    type: 'range',
    min: 0.25,
    max: 3,
    step: 0.05,
    default: def,
    unit: '×',
    var: '--speed',
  }),
  color: (label = 'Color'): ColorParam<'color'> => ({
    key: 'color',
    label,
    type: 'color',
    default: 'auto',
    var: '--c',
  }),
  color2: (label = 'Accent', def = '#ff4a1c'): ColorParam<'color2'> => ({
    key: 'color2',
    label,
    type: 'color',
    default: def,
    var: '--c2',
  }),
};
