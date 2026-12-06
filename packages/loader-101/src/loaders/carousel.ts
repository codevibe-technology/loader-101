import { defineLoader } from '../core/define';
import { col, P, r, tail } from '../core/shared';

/** No. 019 · Space · CSS 3D. A ring of upright panels circles a hidden axis. */
export const carousel = defineLoader({
  id: 'carousel',
  name: 'Carousel',
  family: 'Space',
  tech: 'CSS 3D',
  params: [
    P.size(150, 48, 280),
    P.speed(),
    P.color(),
    P.color2('Marked panel'),
    {
      key: 'panels',
      label: 'Panels',
      type: 'range',
      min: 5,
      max: 12,
      step: 1,
      default: 8,
      unit: '',
    },
    {
      key: 'tilt',
      label: 'View from above',
      type: 'range',
      min: 6,
      max: 34,
      step: 1,
      default: 17,
      unit: 'deg',
    },
    {
      key: 'fill',
      label: 'Panel width',
      type: 'range',
      min: 40,
      max: 96,
      step: 2,
      default: 78,
      unit: '%',
    },
  ],
  build(p, h) {
    const c = h.cls;
    const N = p.panels;
    const R = 0.6;
    const D = 3.4;
    const tau = (p.tilt * Math.PI) / 180;
    const pw = r((2 * R * Math.sin(Math.PI / N) * p.fill) / 100);
    const ph = 0.48;
    const view = `perspective(${D}em) rotateX(${-p.tilt}deg)`;
    const T = (deg: number) => `${view} rotateY(${deg}deg) translateZ(${R}em)`;
    // A panel shows its outer face while cos(angle) > R / (D cos tilt). Past that it is on the far side.
    const flip = (Math.acos(R / (D * Math.cos(tau))) * 180) / Math.PI;
    const f1 = r((flip / 360) * 100, 2);
    const f2 = r(100 - f1, 2);
    const near = 'z-index: 2; opacity: 1';
    const far = 'z-index: 1; opacity: .28';
    const items = Array.from({ length: N }, (_, i) => {
      const a = (i * 360) / N + 360 / N / 2;
      const front = a < flip || a > 360 - flip;
      return `<i style="--i:${i};transform:${T(r(a, 2))};${(front ? near : far).replace(/ /g, '')}"></i>`;
    }).join('');
    return {
      html: `<div class="${c}" ${h.a11y}>${items}</div>`,
      css: `.${c} {
  --size: ${p.size}px; --speed: ${p.speed}; --c: ${col(p.color)}; --c2: ${col(p.color2)};
  --t: calc(${r(N * 1.05, 2)}s / var(--speed));
  position: relative; width: ${r(2 * R + 0.16)}em; height: ${r(ph * 1.16 + 2 * R * Math.sin(tau) * 1.1 + 0.04)}em; font-size: var(--size);
}
/* all panels sit on the same spot and share one origin; the transform alone places them on the ring */
.${c} i {
  position: absolute; left: 50%; top: 50%; width: ${pw}em; height: ${ph}em; margin: ${-ph / 2}em 0 0 ${r(-pw / 2)}em;
  background: var(--c);
  animation: ${c} var(--t) linear infinite;
  animation-delay: calc(var(--t) * (var(--i) + .5) / -${N});
}
.${c} i:first-child { background: var(--c2); }
@keyframes ${c} {
  0% { transform: ${T(0)}; ${near}; }
  ${f1}% { ${near}; }
  ${r(f1 + 0.01, 2)}%, ${f2}% { ${far}; }
  ${r(f2 + 0.01, 2)}% { ${near}; }
  100% { transform: ${T(360)}; ${near}; }
}
${tail(h)}`,
    };
  },
});
