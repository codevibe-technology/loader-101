import { defineLoader } from '../core/define';
import { col, P, r, rng, tail } from '../core/shared';

/** No. 074 · Sky · SVG + CSS. A clockwork model of the inner planets at their true relative pace. */
export const orrery = defineLoader({
  id: 'orrery',
  name: 'Orrery',
  family: 'Sky',
  tech: 'SVG + CSS',
  params: [
    P.size(150, 48, 280),
    P.speed(),
    P.color(),
    P.color2('Sun'),
    {
      key: 'planets',
      label: 'Planets',
      type: 'range',
      min: 3,
      max: 5,
      step: 1,
      default: 4,
      unit: '',
    },
    {
      key: 'seed',
      label: 'Start positions',
      type: 'range',
      min: 1,
      max: 40,
      step: 1,
      default: 7,
      unit: '',
    },
    {
      key: 'stroke',
      label: 'Line weight',
      type: 'range',
      min: 0.5,
      max: 2.5,
      step: 0.1,
      default: 1.1,
      unit: '',
      var: '--w',
    },
  ],
  build(p, h) {
    const c = h.cls;
    const N = p.planets;
    const rand = rng(p.seed);
    const YEAR = 7;
    const PERIOD = [0.24, 0.62, 1, 1.88, 11.86];
    const SIZE = [2.2, 3, 3.3, 2.7, 4.4];
    const R0 = 11;
    const R1 = N > 4 ? 40 : 38.5;
    let orbits = '';
    let arms = '';
    for (let k = N - 1; k >= 0; k--) {
      const rad = r(R0 + ((R1 - R0) * k) / (N - 1), 2);
      const x = 50 + rad;
      orbits += `<circle cx="50" cy="50" r="${rad}"/>`;
      // Earth carries a moon on its own small arm
      const moon =
        k === 2
          ? `<g class="turn" style="--a:${Math.round(rand() * 360)}deg;--d:${r(YEAR / 12.37, 3)}s;transform-origin:${x}px 50px"><path d="M${x} 50h5.200"/><circle cx="${r(x + 5.2, 2)}" cy="50" r="1.300"/></g>`
          : '';
      arms += `<g class="turn" style="--a:${Math.round(rand() * 360)}deg;--d:${r((PERIOD[k] ?? 1) * YEAR, 2)}s"><path d="M50 50H${x}"/>${moon}<circle cx="${x}" cy="50" r="${SIZE[k] ?? 3}"/></g>`;
    }
    return {
      html: `<svg class="${c}" viewBox="0 0 100 100" ${h.a11y}>
  <circle class="scale" cx="50" cy="50" r="47"/>
  <g class="orbits">${orbits}</g>
  ${arms}
  <circle class="sun" cx="50" cy="50" r="4.600"/>
</svg>`,
      css: `.${c} {
  --size: ${p.size}px; --speed: ${p.speed}; --c: ${col(p.color)}; --c2: ${col(p.color2)}; --w: ${p.stroke};
  width: 1em; height: 1em; font-size: var(--size); overflow: visible; fill: var(--c);
}
.${c} .orbits, .${c} .scale, .${c} path { fill: none; stroke: var(--c); stroke-width: var(--w); }
.${c} .orbits { stroke-width: calc(var(--w) * .55); opacity: .5; }
/* 72 graduations made from one dashed circle */
.${c} .scale { stroke-width: 3; stroke-dasharray: calc(var(--w) * .6px) calc(4.1015px - var(--w) * .6px); }
.${c} .sun { fill: var(--c2); }
/* every arm is one constant rotation; planets go anticlockwise, as seen from the north */
.${c} .turn {
  transform-origin: 50px 50px; transform: rotate(var(--a));
  animation: ${c} calc(var(--d) / var(--speed)) linear infinite;
}
@keyframes ${c} {
  from { transform: rotate(var(--a)); }
  to { transform: rotate(calc(var(--a) - 360deg)); }
}
${tail(h)}`,
    };
  },
});
