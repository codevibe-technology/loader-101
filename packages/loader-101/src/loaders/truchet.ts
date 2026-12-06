import { defineLoader } from '../core/define';
import { col, P, r, rng, tail } from '../core/shared';

/** No. 009 · Pattern · CSS. A grid of arc tiles keeps quarter-turning, rerouting one maze. */
export const truchet = defineLoader({
  id: 'truchet',
  name: 'Truchet',
  family: 'Pattern',
  tech: 'CSS',
  params: [
    P.size(150, 48, 280),
    P.speed(),
    P.color(),
    { key: 'grid', label: 'Grid', type: 'range', min: 3, max: 7, step: 1, default: 4, unit: '' },
    {
      key: 'stroke',
      label: 'Line weight',
      type: 'range',
      min: 4,
      max: 22,
      step: 1,
      default: 10,
      unit: '%',
      var: '--w',
    },
    { key: 'seed', label: 'Seed', type: 'range', min: 1, max: 30, step: 1, default: 3, unit: '' },
  ],
  build(p, h) {
    const c = h.cls;
    const n = p.grid;
    const rand = rng(p.seed);
    const tiles = Array.from({ length: n * n }, () => {
      const dur = r(2.6 + rand() * 3, 2);
      const delay = r(-rand() * 6, 2);
      const rot = rand() < 0.5 ? 0 : 90;
      return `<i style="--d:${dur}s;--o:${delay}s;--r:${rot}deg"></i>`;
    }).join('');
    const arc = (at: string) =>
      `radial-gradient(100% 100% at ${at}, transparent calc(50% - var(--w) / 2 - .5px), var(--c) calc(50% - var(--w) / 2) calc(50% + var(--w) / 2), transparent calc(50% + var(--w) / 2 + .5px))`;
    return {
      html: `<div class="${c}" ${h.a11y}>${tiles}</div>`,
      css: `.${c} {
  --size: ${p.size}px; --speed: ${p.speed}; --c: ${col(p.color)}; --w: ${p.stroke}%;
  display: grid; grid-template-columns: repeat(${n}, 1fr);
  width: 1em; height: 1em; font-size: var(--size);
}
.${c} i {
  aspect-ratio: 1; transform: rotate(var(--r));
  background: ${arc('0 0')}, ${arc('100% 100%')};
  animation: ${c} calc(var(--d) / var(--speed)) cubic-bezier(.7, 0, .3, 1) calc(var(--o) / var(--speed)) infinite;
}
/* a tile looks identical after a half-turn, so 0deg -> 180deg loops seamlessly */
@keyframes ${c} {
  0%, 43% { transform: rotate(0deg); }
  50%, 93% { transform: rotate(90deg); }
  100% { transform: rotate(180deg); }
}
${tail(h)}`,
    };
  },
});
