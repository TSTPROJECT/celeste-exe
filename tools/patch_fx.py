# One-off patch: drips belong to the 3D virus body (same canvas, same motion) + click pixel burst + scan sweep.
import io, os, re
os.chdir(os.path.join(os.path.dirname(__file__), "..", "site"))
V = "16"


def patch(path, pairs, tail=""):
    s = io.open(path, encoding="utf-8").read()
    for a, b in pairs:
        assert a in s, a[:60]
        s = s.replace(a, b)
    s = re.sub(r"\?v=\d+", "?v=" + V, s) + tail
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)


patch("js/virus3d.js", [
    ("  let size = 0, yaw = seed,",
     "  // ink that runs down from the body: drawn on this canvas, rooted behind the body, so it moves with it\n"
     "  const drips = [[-0.058, 0.36, 0.017], [0.012, 0.6, 0.023], [0.075, 0.28, 0.0135]].map(([x, len, w]) => ({ x: x + (r() - 0.5) * 0.012, len: len + r() * 0.08, w, ph: r() * 6.28, sp: 0.5 + r() * 0.5 }));\n"
     "  let grow = 0;\n"
     "  function drawDrips(t, k, c, dpr, lean) {\n"
     "    grow = k < 0.03 ? 0 : Math.min(1, grow + 0.035);\n"
     "    const e = 1 - Math.pow(1 - grow, 3); if (e <= 0) return;\n"
     "    ctx.fillStyle = '#0A1C6E'; ctx.strokeStyle = LINE; ctx.lineWidth = 2.5 * dpr; ctx.lineJoin = 'round';\n"
     "    for (const d of drips) {\n"
     "      const sway = Math.sin(t * 0.9 + d.ph) * 0.012 * size + lean * 0.05 * size; // the root follows the body, the end lags behind\n"
     "      const x0 = c + d.x * size + lean * 0.03 * size, w = d.w * size * (1 + 0.08 * Math.sin(t * 1.15)), len = d.len * size * e * (1 + 0.05 * Math.sin(t * d.sp + d.ph));\n"
     "      const y1 = c + len, x1 = x0 - sway, wt = w * 0.45, mx = (x0 + x1) / 2 - sway * 0.4, my = c + len * 0.5;\n"
     "      ctx.beginPath(); ctx.moveTo(x0 - w, c); ctx.quadraticCurveTo(mx - w * 0.7, my, x1 - wt, y1);\n"
     "      ctx.bezierCurveTo(x1 - w * 1.4, y1 + w * 2.2, x1 + w * 1.4, y1 + w * 2.2, x1 + wt, y1);\n"
     "      ctx.quadraticCurveTo(mx + w * 0.7, my, x0 + w, c); ctx.closePath(); ctx.fill(); ctx.stroke();\n"
     "      const bp = (t * 0.16 * d.sp + d.ph) % 1, by = c + len * (0.2 + bp * 0.8), bx = x0 + (x1 - x0) * (0.2 + bp * 0.8) - sway * 0.4 * Math.sin(bp * 3.14); // a bead sliding down\n"
     "      ctx.beginPath(); ctx.ellipse(bx, by, w * (0.75 + 0.3 * Math.sin(bp * 3.14)), w * 1.5, 0, 0, 6.2832); ctx.fill(); ctx.stroke();\n"
     "      ctx.strokeStyle = '#5C9BD6'; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(x0 - w * 0.35, c + len * 0.2); ctx.quadraticCurveTo(mx - w * 0.3, my, x1 - wt * 0.3, c + len * 0.8); ctx.stroke();\n"
     "      ctx.strokeStyle = LINE; ctx.lineWidth = 2.5 * dpr;\n"
     "    }\n"
     "  }\n"
     "  let size = 0, yaw = seed,"),
    ("if (px !== size) { size = px; canvas.width = canvas.height = px; }", "if (px !== size) { size = px; canvas.width = px; canvas.height = Math.round(px * 1.6); }"),
    ("    ctx.clearRect(0, 0, size, size);\n", "    ctx.clearRect(0, 0, size, canvas.height);\n    drawDrips(now, k, c, dpr, tyaw);\n"),
])
patch("js/ink.js", [])
patch("js/audio.js", [])
patch("index.html", [])
patch("js/main.js", [], tail="""
/* ---------- small effects: pixels fly from a click; now and then a scan line sweeps the screen */
if (!reduced.matches) {
  addEventListener('pointerdown', (e) => {
    if (document.documentElement.classList.contains('lite')) return;
    for (let i = 0; i < 9; i++) {
      const p = document.createElement('i'), a = Math.random() * 6.283, d = 26 + Math.random() * 46, s = 4 + Math.random() * 7;
      p.className = 'fxpx'; p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${s}px;height:${s}px;background:${['#1769F5', '#8DEAFF', '#102B82', '#F1FAFF'][i % 4]}`;
      document.body.append(p);
      p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 18}px))`, opacity: 0 }], { duration: 380 + Math.random() * 260, easing: 'steps(6)' }).onfinish = () => p.remove();
    }
  }, { passive: true });
  const scan = Object.assign(document.createElement('i'), { className: 'fxscan' }); scan.setAttribute('aria-hidden', 'true'); document.body.append(scan);
}
""")
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write("""
/* drips are drawn with the 3D body now (taller canvas, body centre one third down) */
canvas.virus { aspect-ratio: 1 / 1.6; transform-origin: 50% 31.25%; }
[data-burst].has-3d .drip { display: none; }
/* effects */
.fxpx { position: fixed; z-index: 120; pointer-events: none; }
.fxscan { position: fixed; left: 0; right: 0; top: 0; height: 90px; z-index: 55; pointer-events: none; opacity: 0;
  background: linear-gradient(transparent, rgba(23, 105, 245, .10) 70%, rgba(141, 234, 255, .32) 96%, transparent); animation: fxscan 9s linear infinite; }
@keyframes fxscan { 0%, 78% { transform: translateY(-100px); opacity: 0; } 80% { opacity: 1; } 99% { opacity: 1; } 100% { transform: translateY(100vh); opacity: 0; } }
.lite .fxscan { display: none; }
""")
print("patched")
