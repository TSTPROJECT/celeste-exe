# One-off patch: second 3D pass (phone/tablet orbit, turning stills, memory board, swinging window).
import io, os
os.chdir(os.path.join(os.path.dirname(__file__), "..", "site"))


def patch(path, pairs):
    s = io.open(path, encoding="utf-8").read()
    for a, b in pairs:
        assert a in s, a[:60]
        s = s.replace(a, b)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)


patch("js/main.js", [
    ("    orbit.frame(t, px, py);\n  } else dctx.clearRect(0, 0, dw, dh);",
     "  } else dctx.clearRect(0, 0, dw, dh);\n"
     "  if (heroIn && !reduced.matches) { // the orbit is cheap, so it also runs in lite mode; touch screens get a slow sway\n"
     "    const touch = !finePointer.matches;\n"
     "    orbit.frame(t, touch ? Math.sin(t / 2300) * 14 : px, touch ? Math.cos(t / 3100) * 9 : py);\n"
     "  }"),
    ("props.style.setProperty", "desk.style.setProperty"),
    ("function hostProgress()",
     "function updateStills() { // stacked stills turn in 3D as they pass through the screen\n"
     "  if (pinned || reduced.matches) return;\n"
     "  for (const sc of $$('.scene', scenesBox)) {\n"
     "    const r = sc.getBoundingClientRect(); if (r.bottom < -60 || r.top > innerHeight + 60) continue;\n"
     "    const p = clamp((r.top + r.height / 2) / innerHeight, -0.2, 1.2) - 0.5;\n"
     "    sc.style.setProperty('--sy', (p * -34).toFixed(1) + 'deg'); sc.style.setProperty('--sx', (p * 14).toFixed(1) + 'deg');\n"
     "  }\n"
     "}\n"
     "function hostProgress()"),
    ("ticking = false; updateHost(); drawCord();", "ticking = false; updateHost(); updateStills(); drawCord();"),
])

patch("js/orbit.js", [
    ("el.style.setProperty('--s', Math.round(d.s * 1.6) + 'px'); ", ""),
    ("  function frame(", "  let lastR = 0;\n  function frame("),
    ("    const R = rings[0].clientWidth / 2; if (!R) return;",
     "    const R = rings[0].clientWidth / 2; if (!R) return;\n"
     "    if (R !== lastR) { lastR = R; for (const c of cubes) c.el.style.setProperty('--s', Math.max(8, Math.round(c.s * R / 225)) + 'px'); }"),
])

CSS = """
/* ================= 3D, second pass: phone + tablet, and the other sections ================= */
.hero__stage { --ox: calc(100% - 3vw - 33.35svh); --oy: 70svh; --rw: 80svh; perspective-origin: var(--ox) calc(var(--oy) - 12svh); }
.ring { left: calc(var(--ox) - var(--rw) / 2); right: auto; top: calc(var(--oy) - var(--rw) / 2); width: var(--rw); }
.cube { left: var(--ox); top: var(--oy); }
@media (max-width: 900px) {
  .hero__stage { --ox: 50%; --oy: 47svh; --rw: min(88vw, 62svh); perspective: 800px; }
  .ring, .cube { display: block; }
}
/* E stacked: each still is a small deep box that turns while you scroll past it */
.host.is-stacked { overflow-x: clip; }
.host.is-stacked .still { perspective: 700px; }
.host.is-stacked .scene { overflow: visible; transform-style: preserve-3d; transform: rotateX(var(--sx, 0deg)) rotateY(var(--sy, 0deg)); }
.host.is-stacked .scene .win { transform: translateZ(34px); box-shadow: -8px 10px 0 rgba(5, 7, 13, .45); }
.host.is-stacked .scene__taskbar { transform: translateZ(12px); }
.host.is-stacked .scene__blocks, .host.is-stacked .scene__plug { transform: translateZ(22px); }
.host.is-stacked .scene__alert2 { transform: translateZ(46px); }
.host.is-stacked .scene__bug { transform: translateZ(64px); }
/* C: the preview floats above the properties sheet */
@media (min-width: 901px) {
  .profile__preview { transform: translateZ(70px) rotateY(calc(var(--tx, 0) * -.9deg)) rotateX(calc(var(--ty, 0) * -.9deg)); box-shadow: -24px 30px 0 rgba(5, 7, 13, .5); }
  .observe__wins { perspective: 1000px; }
  .observe__wins .win { transform: rotateY(-14deg); transform-origin: right center; box-shadow: -16px 20px 0 rgba(5, 7, 13, .45); }
}
/* F: memory is a tilted board; a block she eats sinks into it */
.observe__wins .win__body { perspective: 600px; }
.mem { transform: rotateX(46deg) rotateZ(-6deg); transform-style: preserve-3d; margin: -4px 0 6px; }
.mem i { position: relative; transform-style: preserve-3d; transform: translateZ(16px); transition: transform .6s cubic-bezier(.3, 1.4, .5, 1), background-color .5s; }
.mem i::after { content: ''; position: absolute; left: -1px; right: -1px; top: 100%; height: 16px; background: var(--deep); border: 1px solid var(--electric); transform-origin: top; transform: rotateX(-90deg); }
.mem i.eaten { transform: translateZ(0); } .mem i.eaten::after { display: none; }
/* G: her window swings up out of the page */
.takeover { perspective: 1100px; }
.takeover__win { transform-origin: 50% 0; transform: rotateX(-75deg) rotateY(-20deg) translateZ(-160px); box-shadow: -20px 26px 0 rgba(5, 7, 13, .6);
  transition: opacity .2s, scale .3s cubic-bezier(.3, 1.6, .5, 1), transform .8s cubic-bezier(.3, 1.5, .5, 1); }
.takeover.is-asked .takeover__win { transform: rotateX(6deg) rotateY(-16deg); }
@media (max-width: 900px) { .takeover.is-asked .takeover__win { transform: rotateX(5deg) rotateY(-9deg); } }
"""
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write(CSS)
print("patched")
