# One-off patch: mount the 3D virus canvas on every ink burst.
import io, os
os.chdir(os.path.join(os.path.dirname(__file__), "..", "site"))


def patch(path, pairs):
    s = io.open(path, encoding="utf-8").read()
    for a, b in pairs:
        assert a in s, a[:60]
        s = s.replace(a, b)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)


patch("js/ink.js", [
    ("const rng = (seed) =>", "import { createVirus } from './virus3d.js';\nconst rng = (seed) =>"),
    ("    live.push({ el, m, path: el.querySelector('.blot'), seen: false, k: 0, off: seed % 7 }); io.observe(el);",
     "    const b = { el, m, path: el.querySelector('.blot'), seen: false, k: 0, off: seed % 7, draw3d: null };\n"
     "    if (!reduced.matches) { // 3D body on a canvas; the flat SVG blot stays as the reduced-motion version\n"
     "      const cv = Object.assign(document.createElement('canvas'), { className: 'virus' }); cv.setAttribute('aria-hidden', 'true');\n"
     "      b.draw3d = createVirus(cv, seed); if (b.draw3d) { el.append(cv); el.classList.add('has-3d'); }\n"
     "    }\n"
     "    live.push(b); io.observe(el);"),
    ("  let last = 0;\n  (function tick(now) {",
     "  let last = 0, mx = 0, my = 0;\n"
     "  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });\n"
     "  (function tick(now) {"),
    ("      b.path.setAttribute('d', blotPath(b.m, now / 1000 + b.off, b.k));",
     "      if (b.draw3d) { b.draw3d.px = mx; b.draw3d.py = my; b.draw3d(now / 1000 + b.off, b.k); }\n"
     "      else b.path.setAttribute('d', blotPath(b.m, now / 1000 + b.off, b.k));"),
    ("      if (!b.seen || !b.el.classList.contains('is-in')) { b.k = 0; continue; }",
     "      if (!b.seen || !b.el.classList.contains('is-in')) { b.k = 0; continue; }\n"
     "      if (b.draw3d && b.k === 0) b.draw3d(now / 1000 + b.off, 0.02);"),
])

CSS = """
/* the ink burst's body is a 3D creature on a canvas (js/virus3d.js); drips and beads stay as SVG ink */
canvas.virus { position: absolute; left: -15%; top: 0; width: 130%; aspect-ratio: 1; margin-top: -15%; pointer-events: none;
  transform: scale(0); transition: transform 1.1s cubic-bezier(.16, 1, .3, 1); }
[data-burst].is-in canvas.virus { transform: scale(1); }
[data-burst].has-3d .blot, [data-burst].has-3d .gloss { display: none; }
"""
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write(CSS)
print("patched")
