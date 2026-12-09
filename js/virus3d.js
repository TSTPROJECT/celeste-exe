// The ink burst as a real 3D creature, drawn on a 2D canvas (no WebGL, no library):
// a lumpy breathing body plus ~26 bending spikes, projected in perspective, depth-sorted and toon-shaded
// in the site's blues. It turns slowly on its own and leans toward the pointer.
const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const TONES = ['#060F45', '#0A1C6E', '#102B82', '#1553C8'], RIM = '#1769F5', SPEC = '#8DEAFF', LINE = '#1769F5';
const LIGHT = norm([-0.5, -0.72, 0.62]);
function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function icosphere(level) {
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let l = 0; l < level; l++) {
    const cache = new Map(), mid = (a, b) => {
      const key = a < b ? a + '_' + b : b + '_' + a; if (cache.has(key)) return cache.get(key);
      v.push(norm([v[a][0] + v[b][0], v[a][1] + v[b][1], v[a][2] + v[b][2]])); cache.set(key, v.length - 1); return v.length - 1;
    };
    f = f.flatMap(([a, b, c]) => { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
  }
  return { v, f };
}

export function createVirus(canvas, seed = 41) {
  const ctx = canvas.getContext('2d'); if (!ctx) return null;
  const r = rng(seed), ico = icosphere(2), SIDES = 6, COUNT = 26;
  const lump = ico.v.map(() => [r() * 6.28, 0.8 + r() * 1.4]);
  const spikes = Array.from({ length: COUNT }, (_, i) => {
    // even spread over the sphere, then shaken a little
    const y = 1 - (i + 0.5) / COUNT * 2, rad = Math.sqrt(1 - y * y), th = i * 2.399963 + r() * 0.5;
    const u = norm([Math.cos(th) * rad + (r() - 0.5) * 0.25, y + (r() - 0.5) * 0.25, Math.sin(th) * rad]);
    const a = norm(cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cross(u, a), long = i % 3 === 0;
    return { u, a, b, long, len: long ? 0.78 + r() * 0.22 : 0.4 + r() * 0.2, rb: long ? 0.085 : 0.07, w1: 0.7 + r() * 1.5, p1: r() * 6.28, w2: 0.5 + r() * 1.2, p2: r() * 6.28, w3: 0.6 + r() * 1.1, p3: r() * 6.28 };
  });
  for (let i = 0; i < 18; i++) { // short nubs between the spikes, so the surface is busy all over
    const u = norm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]), a = norm(cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cross(u, a);
    spikes.push({ u, a, b, long: false, len: 0.3 + r() * 0.08, rb: 0.042, w1: 1.2 + r() * 2, p1: r() * 6.28, w2: 0.9 + r() * 1.5, p2: r() * 6.28, w3: 0.9 + r() * 1.4, p3: r() * 6.28 });
  }
  // ink that runs down from the body: drawn on this canvas, rooted behind the body, so it moves with it
  const drips = [[-0.058, 0.36, 0.017], [0.012, 0.6, 0.023], [0.075, 0.28, 0.0135]].map(([x, len, w]) => ({ x: x + (r() - 0.5) * 0.012, len: len + r() * 0.08, w, ph: r() * 6.28, sp: 0.5 + r() * 0.5 }));
  let grow = 0;
  function drawDrips(t, k, c, dpr, lean) {
    grow = k < 0.03 ? 0 : Math.min(1, grow + 0.035);
    const e = 1 - Math.pow(1 - grow, 3); if (e <= 0) return;
    ctx.fillStyle = '#0A1C6E'; ctx.strokeStyle = LINE; ctx.lineWidth = 2.5 * dpr; ctx.lineJoin = 'round';
    for (const d of drips) {
      const sway = Math.sin(t * 0.9 + d.ph) * 0.012 * size + lean * 0.05 * size; // the root follows the body, the end lags behind
      const x0 = c + d.x * size + lean * 0.03 * size, w = d.w * size * (1 + 0.08 * Math.sin(t * 1.15)), len = d.len * size * e * (1 + 0.05 * Math.sin(t * d.sp + d.ph));
      const y1 = c + len, x1 = x0 - sway, wt = w * 0.45, mx = (x0 + x1) / 2 - sway * 0.4, my = c + len * 0.5;
      ctx.beginPath(); ctx.moveTo(x0 - w, c); ctx.quadraticCurveTo(mx - w * 0.7, my, x1 - wt, y1);
      ctx.bezierCurveTo(x1 - w * 1.4, y1 + w * 2.2, x1 + w * 1.4, y1 + w * 2.2, x1 + wt, y1);
      ctx.quadraticCurveTo(mx + w * 0.7, my, x0 + w, c); ctx.closePath(); ctx.fill(); ctx.stroke();
      const bp = (t * 0.16 * d.sp + d.ph) % 1, by = c + len * (0.2 + bp * 0.8), bx = x0 + (x1 - x0) * (0.2 + bp * 0.8) - sway * 0.4 * Math.sin(bp * 3.14); // a bead sliding down
      ctx.beginPath(); ctx.ellipse(bx, by, w * (0.75 + 0.3 * Math.sin(bp * 3.14)), w * 1.5, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#5C9BD6'; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(x0 - w * 0.35, c + len * 0.2); ctx.quadraticCurveTo(mx - w * 0.3, my, x1 - wt * 0.3, c + len * 0.8); ctx.stroke();
      ctx.strokeStyle = LINE; ctx.lineWidth = 2.5 * dpr;
    }
  }
  let size = 0, yaw = seed, pitch = 0.25, tyaw = 0, tpitch = 0, lastT = 0;
  const P = []; // world points of this frame: [x, y, z]
  const tris = []; // [ia, ib, ic, refIndex]

  function build(t, k) {
    P.length = 0; tris.length = 0;
    const breathe = 0.27 * (1 + k * 0.08 * Math.sin(t * 1.15));
    P.push([0, 0, 0]); // 0 = centre, the reference that tells which side of a body face is outside
    ico.v.forEach((v, i) => { const d = breathe * (1 + k * 0.13 * Math.sin(t * lump[i][1] + lump[i][0]) + k * 0.05 * Math.sin(t * 2.3 + v[0] * 5 + v[1] * 3)); P.push([v[0] * d, v[1] * d, v[2] * d]); });
    ico.f.forEach(([a, b, c]) => tris.push([a + 1, b + 1, c + 1, 0]));
    for (const s of spikes) {
      const len = s.len * (1 + k * ((s.long ? 0.17 : 0.28) * Math.sin(t * s.w1 + s.p1) + 0.05 * Math.sin(t * 3.1 + s.p3)));
      const la = k * (s.long ? 0.3 : 0.42) * Math.sin(t * s.w2 + s.p2), lb = k * (s.long ? 0.3 : 0.42) * Math.cos(t * s.w3 + s.p3);
      const lean = (m) => norm([s.u[0] + (s.a[0] * la + s.b[0] * lb) * m, s.u[1] + (s.a[1] * la + s.b[1] * lb) * m, s.u[2] + (s.a[2] * la + s.b[2] * lb) * m]);
      const um = lean(0.45), ut = lean(1), i0 = P.length;
      const ring = (u, dist, rad) => { for (let j = 0; j < SIDES; j++) { const an = j / SIDES * 6.2832, ca = Math.cos(an) * rad, sa = Math.sin(an) * rad; P.push([u[0] * dist + s.a[0] * ca + s.b[0] * sa, u[1] * dist + s.a[1] * ca + s.b[1] * sa, u[2] * dist + s.a[2] * ca + s.b[2] * sa]); } };
      ring(s.u, 0.2, s.rb); ring(um, len * 0.48, s.rb * 0.42);
      P.push([ut[0] * len, ut[1] * len, ut[2] * len]); const tip = P.length - 1;
      P.push([um[0] * len * 0.3, um[1] * len * 0.3, um[2] * len * 0.3]); const ax = P.length - 1; // a point on the axis = "inside"
      for (let j = 0; j < SIDES; j++) {
        const j2 = (j + 1) % SIDES, a = i0 + j, b = i0 + j2, c = i0 + SIDES + j, d = i0 + SIDES + j2;
        tris.push([a, b, c, ax], [b, d, c, ax], [c, d, tip, ax]);
      }
    }
  }

  function draw(now, k) {
    const w = canvas.clientWidth; if (!w) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5), px = Math.round(w * dpr);
    if (px !== size) { size = px; canvas.width = px; canvas.height = Math.round(px * 1.6); }
    const dt = Math.min(0.1, now - lastT || 0); lastT = now;
    yaw += dt * 0.22 * k; tyaw += (draw.px - tyaw) * 0.06; tpitch += (draw.py - tpitch) * 0.06;
    build(now, k);
    const cy = Math.cos(yaw + tyaw * 0.9), sy = Math.sin(yaw + tyaw * 0.9), cp = Math.cos(pitch + tpitch * 0.6), sp = Math.sin(pitch + tpitch * 0.6);
    const D = 3.4, unit = size * 0.3, c = size / 2, S = new Float32Array(P.length * 2);
    for (let i = 0; i < P.length; i++) {
      const p = P[i], x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy, y = p[1] * cp - z0 * sp, z = p[1] * sp + z0 * cp;
      p[0] = x; p[1] = y; p[2] = z; const s = D / (D - z) * unit; S[i * 2] = c + x * s; S[i * 2 + 1] = c + y * s;
    }
    const vis = [];
    for (const tr of tris) {
      const A = P[tr[0]], B = P[tr[1]], C = P[tr[2]], R = P[tr[3]];
      let n = cross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]]);
      const mx = (A[0] + B[0] + C[0]) / 3, my = (A[1] + B[1] + C[1]) / 3, mz = (A[2] + B[2] + C[2]) / 3;
      if (n[0] * (mx - R[0]) + n[1] * (my - R[1]) + n[2] * (mz - R[2]) < 0) n = [-n[0], -n[1], -n[2]];
      n = norm(n);
      const facing = n[0] * -mx + n[1] * -my + n[2] * (D - mz); if (facing <= 0) continue; // back face
      const lam = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
      const col = lam > 0.985 ? SPEC : n[2] < 0.3 ? RIM : TONES[lam < 0.05 ? 0 : lam < 0.4 ? 1 : lam < 0.72 ? 2 : 3];
      vis.push([mz, tr[0] * 2, tr[1] * 2, tr[2] * 2, col]);
    }
    vis.sort((a, b) => a[0] - b[0]);
    ctx.clearRect(0, 0, size, canvas.height);
    drawDrips(now, k, c, dpr, tyaw);
    ctx.lineJoin = 'round'; ctx.strokeStyle = LINE; ctx.lineWidth = 5 * dpr; ctx.beginPath(); // one fat stroke under everything = the ink outline
    for (const v of vis) { ctx.moveTo(S[v[1]], S[v[1] + 1]); ctx.lineTo(S[v[2]], S[v[2] + 1]); ctx.lineTo(S[v[3]], S[v[3] + 1]); ctx.closePath(); }
    ctx.stroke();
    ctx.lineWidth = 1;
    for (const v of vis) {
      ctx.beginPath(); ctx.moveTo(S[v[1]], S[v[1] + 1]); ctx.lineTo(S[v[2]], S[v[2] + 1]); ctx.lineTo(S[v[3]], S[v[3] + 1]); ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = v[4]; ctx.fill(); ctx.stroke();
    }
  }
  draw.px = 0; draw.py = 0;
  return draw;
}
