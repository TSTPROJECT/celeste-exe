// Ink burst: a spiky blot with drips, after Celeste's ink eye.
// Once it has landed it behaves like a living virus mass: the body breathes and every spike
// stretches, shrinks and bends on its own rhythm (the path is rebuilt each frame).
import { createVirus } from './virus3d.js?v=22';
const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const CX = 200, CY = 200, N = 15;
const pt = (a, d) => [CX + Math.cos(a) * d, CY + Math.sin(a) * d];
const f = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);

function model(seed) {
  const r = rng(seed);
  const valley = Array.from({ length: N }, () => 40 + r() * 14);
  const long = new Set([0, 3, 6, 8, 11, 13].map((i) => (i + Math.floor(r() * 2)) % N));
  const spikes = [];
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / N) * Math.PI * 2 - Math.PI / 2;
    spikes.push({ a0, a1, am: (a0 + a1) / 2 + (r() - 0.5) * 0.12, tip: long.has(i) ? 150 + r() * 45 : 78 + r() * 40, long: long.has(i) });
  }
  const m = { valley, spikes, r };
  // own rhythm per spike / valley (a second generator, so the resting shape stays the designed one)
  const q = rng(seed * 7 + 3);
  spikes.forEach((s) => { s.w1 = 0.7 + q() * 1.5; s.p1 = q() * 6.28; s.w2 = 0.5 + q() * 1.2; s.p2 = q() * 6.28; s.w3 = 1.6 + q() * 1.6; s.p3 = q() * 6.28; });
  m.vp = valley.map(() => q() * 6.28); m.vw = valley.map(() => 0.9 + q() * 1.3);
  return m;
}

// t in seconds; k = how alive (0 = the resting shape)
function blotPath(m, t = 0, k = 0) {
  const breathe = 1 + k * 0.07 * Math.sin(t * 1.15);
  const val = (i) => m.valley[i] * breathe * (1 + k * 0.2 * Math.sin(t * m.vw[i] + m.vp[i]));
  let d = '';
  m.spikes.forEach((s, i) => {
    // length: slow swell plus a quick shiver; bend: the tip leans away from its root like a feeler
    const len = s.tip * (1 + k * ((s.long ? 0.16 : 0.26) * Math.sin(t * s.w1 + s.p1) + 0.05 * Math.sin(t * s.w3 + s.p3)));
    const lean = k * (s.long ? 0.13 : 0.2) * Math.sin(t * s.w2 + s.p2);
    const mid = s.am + lean * 0.7, tipA = s.am + lean;
    const fat = 0.05 + k * 0.018 * Math.sin(t * s.w3 + s.p1);
    if (i === 0) d += 'M ' + f(pt(s.a0, val(0)));
    d += ` Q ${f(pt(mid - fat, len * 0.42))} ${f(pt(tipA, len))} Q ${f(pt(mid + fat, len * 0.42))} ${f(pt(s.a1, val((i + 1) % N)))}`;
  });
  return d + ' Z';
}

export function burstSVG(seed = 41, m = model(seed)) {
  const r = m.r;
  const drip = (x, len, w) => `<path class="drip" d="M ${x - w} 228 L ${x - w * 0.45} ${228 + len} C ${x - w * 1.4} ${228 + len + w * 2.2} ${x + w * 1.4} ${228 + len + w * 2.2} ${x + w * 0.45} ${228 + len} L ${x + w} 228 Z"/>`;
  const drips = drip(168 + r() * 6, 150 + r() * 40, 9) + drip(204 + r() * 6, 250 + r() * 50, 12) + drip(236 + r() * 6, 100 + r() * 40, 7);
  let drops = '';
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, dist = 150 + r() * 70, p = pt(a, dist);
    drops += `<circle class="drop" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(2.5 + r() * 4).toFixed(1)}"/>`;
  }
  return `<svg viewBox="0 0 400 560" focusable="false">${drips}<path class="blot" d="${blotPath(m)}"/>` +
    `<path class="gloss" d="M 176 178 C 180 168 190 162 202 162"/><path class="gloss" d="M 170 192 C 170 189 171 187 172 185"/>${drops}</svg>`;
}

export function mountBursts(root = document) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const live = [];
  const io = new IntersectionObserver((es) => es.forEach((e) => { const b = live.find((x) => x.el === e.target); if (b) b.seen = e.isIntersecting; }));
  root.querySelectorAll('[data-burst]').forEach((el) => {
    const seed = Number(el.dataset.burst) || 41, m = model(seed);
    el.innerHTML = burstSVG(seed, m);
    const b = { el, m, path: el.querySelector('.blot'), seen: false, k: 0, off: seed % 7, draw3d: null };
    if (!reduced.matches) { // 3D body on a canvas; the flat SVG blot stays as the reduced-motion version
      const cv = Object.assign(document.createElement('canvas'), { className: 'virus' }); cv.setAttribute('aria-hidden', 'true');
      b.draw3d = createVirus(cv, seed); if (b.draw3d) { el.append(cv); el.classList.add('has-3d'); }
    }
    live.push(b); io.observe(el);
  });
  let last = 0, mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  (function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 33 || reduced.matches || document.hidden) return; // ~30 fps is plenty for a slow creature
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    for (const b of live) {
      if (!b.seen || !b.el.classList.contains('is-in')) { b.k = 0; continue; }
      if (b.draw3d && b.k === 0) b.draw3d(now / 1000 + b.off, 0.02);
      b.k = Math.min(1, b.k + dt * 0.6); // wakes up gently after it lands
      if (b.draw3d) { b.draw3d.px = mx; b.draw3d.py = my; b.draw3d(now / 1000 + b.off, b.k); }
      else b.path.setAttribute('d', blotPath(b.m, now / 1000 + b.off, b.k));
    }
  })(0);
}
