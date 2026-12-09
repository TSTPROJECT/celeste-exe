// Real 3D around the figure: a tilted ring and pixel cubes that orbit it in perspective.
// The stage has CSS perspective; every cube is placed with translate3d from the same maths as the ring,
// and goes behind or in front of the artwork by the sign of its depth.
const RAD = Math.PI / 180;
const CUBES = [
  { ph: 0.00, r: 1.00, s: 30, y: 0, c: 'a' }, { ph: 0.14, r: 1.13, s: 14, y: -26, c: 'b' },
  { ph: 0.29, r: 0.88, s: 20, y: 18, c: 'c' }, { ph: 0.43, r: 1.00, s: 24, y: -8, c: 'b' },
  { ph: 0.57, r: 1.16, s: 12, y: 30, c: 'a' }, { ph: 0.71, r: 0.92, s: 34, y: -14, c: 'c' },
  { ph: 0.86, r: 1.05, s: 16, y: 10, c: 'a' },
];

export function mountOrbit(stage) {
  const rings = [...stage.querySelectorAll('.ring')];
  rings.forEach((r) => {
    r.innerHTML = '<svg viewBox="-450 -450 900 900" focusable="false" aria-hidden="true"><circle r="440"/><circle class="ring__ticks" r="408"/><circle class="ring__thin" r="378"/></svg>';
  });
  const cubes = CUBES.map((d) => {
    const el = document.createElement('div');
    el.className = 'cube cube--' + d.c; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
    stage.append(el); return { el, ...d };
  });
  // small system windows from the artwork's own tags (ERROR, ?) circle further out, the other way round
  const cards = [{ ph: 0.08, t: 'ERROR', y: -150 }, { ph: 0.42, t: '?', y: -30 }, { ph: 0.74, t: '?', y: -105 }].map((d) => {
    const el = document.createElement('div'); el.className = 'ocard'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<b><i></i><i></i></b><span>' + d.t + '</span>'; stage.append(el); return { el, ...d };
  });
  let lastR = 0;
  function frame(t = 0, px = 0, py = 0) {
    const R = rings[0].clientWidth / 2; if (!R) return;
    if (R !== lastR) { lastR = R; for (const c of cubes) c.el.style.setProperty('--s', Math.max(8, Math.round(c.s * R / 225)) + 'px'); }
    const rx = 74 + py * 0.3, rz = -5 + px * 0.14;
    stage.style.setProperty('--rx', rx.toFixed(2) + 'deg'); stage.style.setProperty('--rz', rz.toFixed(2) + 'deg');
    const ca = Math.cos(rx * RAD), sa = Math.sin(rx * RAD), cb = Math.cos(rz * RAD), sb = Math.sin(rz * RAD);
    for (const c of cubes) {
      const th = c.ph * Math.PI * 2 + t / 5200, lx = Math.cos(th) * R * c.r, ly = Math.sin(th) * R * c.r;
      const y1 = ly * ca, z = ly * sa, x = lx * cb - y1 * sb, y = lx * sb + y1 * cb + c.y + Math.sin(t / 1300 + c.ph * 9) * 6;
      const spin = t / 40 + c.ph * 360;
      c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${(spin * 0.7).toFixed(1)}deg) rotateY(${spin.toFixed(1)}deg)`;
      c.el.style.zIndex = z > 0 ? 5 : 1;
    }
    for (const c of cards) {
      const th = c.ph * 6.2832 - t / 9000, lx = Math.cos(th) * R * 1.3, ly = Math.sin(th) * R * 1.3;
      const y1 = ly * ca, z = ly * sa, x = lx * cb - y1 * sb, y = lx * sb + y1 * cb + c.y * R / 360 + Math.sin(t / 1700 + c.ph * 7) * 8;
      c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(Math.cos(th) * -38).toFixed(1)}deg) rotateX(6deg)`;
      c.el.style.zIndex = z > 0 ? 5 : 1; c.el.style.setProperty('--u', (R / 360).toFixed(3));
    }
  }
  frame();
  return { frame };
}
