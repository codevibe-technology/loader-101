import { defineLoader } from '../core/define';
import { col, P, tail } from '../core/shared';

/** No. 025 · Field · Canvas. A tree grows by forking, generation after generation, then draws back. */
export const branch = defineLoader({
  id: 'branch',
  name: 'Branch',
  family: 'Field',
  tech: 'Canvas',
  params: [
    P.size(160, 48, 320),
    P.speed(),
    P.color(),
    P.color2(),
    {
      key: 'depth',
      label: 'Generations',
      type: 'range',
      min: 3,
      max: 7,
      step: 1,
      default: 6,
      unit: '',
    },
    {
      key: 'spread',
      label: 'Fork angle',
      type: 'range',
      min: 12,
      max: 48,
      step: 1,
      default: 26,
      unit: '°',
    },
    { key: 'seed', label: 'Seed', type: 'range', min: 1, max: 40, step: 1, default: 4, unit: '' },
  ],
  build(p, h) {
    const c = h.cls;
    return {
      html: `<div class="${c}" ${h.a11y}><canvas aria-hidden="true"></canvas></div>`,
      css: `.${c} {
  --size: ${p.size}px; --c: ${col(p.color)}; --c2: ${col(p.color2)};
  width: var(--size); height: var(--size); color: var(--c);
}
.${c} canvas { display: block; width: 100%; height: 100%; }
${tail(h)}`,
    };
  },
  // Self-contained on purpose: toSnippet() exports this function as text. No imports, no outer
  // variables. Draws at about 30fps while growing, not at all while holding, pauses off-screen,
  // and shows the whole tree still under reduced motion.
  mount(el, p) {
    const canvas = el.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return () => {};
    const reduce =
      p.reduce ||
      (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const S = Math.max(1, Math.round(el.clientWidth * dpr));
    canvas.width = canvas.height = S;
    const D = p.depth;
    const CAP = 1500;
    const GEN = 400;
    const HOLD = 1500;
    const cs = getComputedStyle(el);
    const x0 = new Float32Array(CAP);
    const y0 = new Float32Array(CAP);
    const x1 = new Float32Array(CAP);
    const y1 = new Float32Array(CAP);
    const ang = new Float32Array(CAP);
    const len = new Float32Array(CAP);
    const first = new Int16Array(D + 2);
    let s = (p.seed * 2654435761) >>> 0;
    let n = 0;
    let sc = 1;
    let by = 0;
    let t = 0;
    let held = 0;
    let back = false;
    let raf = 0;
    let visible = true;
    let last = 0;
    const rnd = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let v = s;
      v = Math.imul(v ^ (v >>> 15), v | 1);
      v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
      return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
    };
    const at = (a: ArrayLike<number>, i: number) => a[i] ?? 0;

    function plant() {
      // lay out a whole tree, one generation after another
      const spread = (p.spread * Math.PI) / 180;
      let wide = 0.1;
      let top = 0;
      const put = (px: number, py: number, a: number, l: number) => {
        x0[n] = px;
        y0[n] = py;
        ang[n] = a;
        len[n] = l;
        x1[n] = px + Math.cos(a) * l;
        y1[n] = py + Math.sin(a) * l;
        wide = Math.max(wide, Math.abs(at(x1, n)));
        top = Math.min(top, at(y1, n));
        n++;
      };
      n = 0;
      put(0, 0, -Math.PI / 2 + (rnd() - 0.5) * 0.16, 1);
      for (let d = 1; d <= D; d++) {
        first[d] = n;
        for (let i = at(first, d - 1), end = n; i < end && n < CAP - 3; i++) {
          const k = rnd() < 0.18 ? 3 : 2; // now and then a fork has three arms
          for (let j = 0; j < k; j++) {
            const side = k === 3 ? j - 1 : j * 2 - 1;
            put(
              at(x1, i),
              at(y1, i),
              at(ang, i) + side * spread * (0.65 + rnd() * 0.7) + (rnd() - 0.5) * 0.2,
              at(len, i) * (0.64 + rnd() * 0.2),
            );
          }
        }
      }
      first[D + 1] = n;
      sc = Math.min((S * 0.47) / wide, (S * 0.9) / -top);
      by = Math.round((S - top * sc) / 2); // centre the finished tree vertically
    }

    function draw() {
      if (!ctx) return;
      const ink = cs.color;
      const hot = cs.getPropertyValue('--c2').trim() || ink;
      const bx = S / 2;
      const full = Math.floor(t);
      const base = Math.max(1, Math.round(S * 0.0125));
      ctx.clearRect(0, 0, S, S);
      ctx.fillStyle = ink;
      ctx.fillRect(Math.round(S * 0.3), by, Math.round(S * 0.4), base); // the ground
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink;
      for (let d = 0; d <= D && d <= full; d++) {
        const u = d < full ? 1 : t - d;
        const f = u * u * (3 - 2 * u);
        ctx.lineWidth = Math.max(dpr, sc * 0.15 * Math.pow(0.66, d));
        ctx.beginPath();
        for (let i = at(first, d); i < at(first, d + 1); i++) {
          ctx.moveTo(bx + at(x0, i) * sc, by + at(y0, i) * sc);
          ctx.lineTo(
            bx + (at(x0, i) + (at(x1, i) - at(x0, i)) * f) * sc,
            by + (at(y0, i) + (at(y1, i) - at(y0, i)) * f) * sc,
          );
        }
        ctx.stroke();
        if (d !== D) continue;
        ctx.fillStyle = hot;
        ctx.beginPath(); // buds on the last generation
        const bud = Math.max(1.2 * dpr, S * 0.012) * f;
        for (let i = at(first, d); i < at(first, d + 1); i++) {
          const tx = bx + (at(x0, i) + (at(x1, i) - at(x0, i)) * f) * sc;
          const ty = by + (at(y0, i) + (at(y1, i) - at(y0, i)) * f) * sc;
          ctx.moveTo(tx + bud, ty);
          ctx.arc(tx, ty, bud, 0, 6.2832);
        }
        ctx.fill();
      }
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible) {
        last = now;
        return;
      }
      if (now - last < 30) return; // ~30fps
      const dt = Math.min(now - last, 100) * p.speed;
      last = now;
      if (back) {
        // erase: the growth runs backwards, four times as fast
        t -= dt / (GEN / 4);
        if (t <= 0) {
          t = 0;
          back = false;
          plant();
        }
      } else if (t < D + 1) t = Math.min(D + 1, t + dt / GEN);
      else {
        held += dt; // hold the finished tree
        if (held > HOLD) {
          held = 0;
          back = true;
        }
        return;
      }
      draw();
    }

    plant();
    t = reduce ? D + 1 : D * 0.5; // start half grown; the still frame is the whole tree
    draw();
    if (reduce) return () => {};
    const io =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(([en]) => {
            visible = !!en?.isIntersecting;
          })
        : null;
    io?.observe(el);
    raf = requestAnimationFrame((now) => {
      last = now;
      frame(now);
    });
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  },
});
