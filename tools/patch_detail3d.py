# One-off patch: credit links as buttons + a more detailed 3D pass (whole computer, richer orbit, virus nubs).
import io, os
os.chdir(os.path.join(os.path.dirname(__file__), "..", "site"))


def patch(path, pairs):
    s = io.open(path, encoding="utf-8").read()
    for a, b in pairs:
        assert a in s, a[:70]
        s = s.replace(a, b)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)


patch("js/main.js", [
    ('    <div class="scene__taskbar">',
     '    <i class="pc pc--top"></i><i class="pc pc--bottom"></i><i class="pc pc--left"></i><i class="pc pc--right"></i>\n'
     '    <i class="pc__neck"></i><i class="pc__base"></i><i class="pc__kbd"></i><i class="pc__mouse"></i><i class="pc__led"></i>\n'
     '    <div class="scene__icons"><i></i><i></i><i></i><i></i></div><i class="scene__cursor"></i>\n'
     '    <div class="scene__taskbar">'),
])
patch("js/orbit.js", [
    ("r.innerHTML = '<svg viewBox=\"-450 -450 900 900\" focusable=\"false\" aria-hidden=\"true\"><circle r=\"440\"/></svg>';",
     "r.innerHTML = '<svg viewBox=\"-450 -450 900 900\" focusable=\"false\" aria-hidden=\"true\"><circle r=\"440\"/><circle class=\"ring__ticks\" r=\"408\"/><circle class=\"ring__thin\" r=\"378\"/></svg>';"),
    ("  let lastR = 0;",
     "  // small system windows from the artwork's own tags (ERROR, ?) circle further out, the other way round\n"
     "  const cards = [{ ph: 0.08, t: 'ERROR', y: -150 }, { ph: 0.42, t: '?', y: -30 }, { ph: 0.74, t: '?', y: -105 }].map((d) => {\n"
     "    const el = document.createElement('div'); el.className = 'ocard'; el.setAttribute('aria-hidden', 'true');\n"
     "    el.innerHTML = '<b><i></i><i></i></b><span>' + d.t + '</span>'; stage.append(el); return { el, ...d };\n"
     "  });\n"
     "  let lastR = 0;"),
    ("      c.el.style.zIndex = z > 0 ? 5 : 1;\n    }",
     "      c.el.style.zIndex = z > 0 ? 5 : 1;\n    }\n"
     "    for (const c of cards) {\n"
     "      const th = c.ph * 6.2832 - t / 9000, lx = Math.cos(th) * R * 1.3, ly = Math.sin(th) * R * 1.3;\n"
     "      const y1 = ly * ca, z = ly * sa, x = lx * cb - y1 * sb, y = lx * sb + y1 * cb + c.y * R / 360 + Math.sin(t / 1700 + c.ph * 7) * 8;\n"
     "      c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(Math.cos(th) * -38).toFixed(1)}deg) rotateX(6deg)`;\n"
     "      c.el.style.zIndex = z > 0 ? 5 : 1; c.el.style.setProperty('--u', (R / 360).toFixed(3));\n"
     "    }"),
])
patch("js/virus3d.js", [
    ("  let size = 0, yaw = seed,",
     "  for (let i = 0; i < 18; i++) { // short nubs between the spikes, so the surface is busy all over\n"
     "    const u = norm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]), a = norm(cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cross(u, a);\n"
     "    spikes.push({ u, a, b, long: false, len: 0.3 + r() * 0.08, rb: 0.042, w1: 1.2 + r() * 2, p1: r() * 6.28, w2: 0.9 + r() * 1.5, p2: r() * 6.28, w3: 0.9 + r() * 1.4, p3: r() * 6.28 });\n"
     "  }\n"
     "  let size = 0, yaw = seed,"),
])

CSS = """
/* credit links are buttons too */
.credits dl > div { align-items: center; }
.credits dd { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.credits a { display: inline-flex; align-items: center; min-height: 34px; padding: 5px 14px; background: var(--deep); color: var(--ice); text-decoration: none;
  font: 500 13px/1.4 var(--mono); letter-spacing: .04em; word-break: normal;
  box-shadow: inset 2px 2px 0 var(--sky), inset -2px -2px 0 #050B33, inset 4px 4px 0 #1B3FA8, inset -4px -4px 0 #0A1C6E, 0 0 0 2px var(--void); }
.credits a:hover { background: #1535A0; }
.credits a:active { background: #0C2270; padding: 7px 14px 3px;
  box-shadow: inset 2px 2px 0 #050B33, inset -2px -2px 0 var(--sky), inset 4px 4px 0 #0A1C6E, inset -4px -4px 0 #1B3FA8, 0 0 0 2px var(--void); }
.credits a:focus-visible { outline: 1px dotted var(--ice); outline-offset: -7px; }

/* ================= 3D detail pass ================= */
/* B: ring gets tick marks and an inner line; cubes get face detail; little system windows orbit further out */
.ring__ticks { stroke: var(--cyan) !important; stroke-width: 12 !important; stroke-dasharray: 3 29 !important; animation: none !important; opacity: .8; }
.ring__thin { stroke: var(--sky) !important; stroke-width: 1.5 !important; stroke-dasharray: none !important; animation: none !important; opacity: .7; }
.ring--back .ring__ticks, .ring--back .ring__thin { stroke: var(--deep) !important; }
.cube i { background-image: linear-gradient(var(--electric), var(--electric)), linear-gradient(var(--void), var(--void)); background-size: 34% 34%, 58% 58%; background-position: center; background-repeat: no-repeat; }
.cube i:nth-child(2n) { background-image: linear-gradient(90deg, transparent 46%, var(--sky) 46%, var(--sky) 54%, transparent 54%), linear-gradient(transparent 46%, var(--sky) 46%, var(--sky) 54%, transparent 54%); background-size: 100% 100%; }
.ocard { left: var(--ox); top: var(--oy); width: calc(104px * var(--u, 1)); margin: calc(-34px * var(--u, 1)) 0 0 calc(-52px * var(--u, 1)); background: var(--abyss); will-change: transform;
  box-shadow: inset 0 0 0 2px var(--electric), calc(-8px * var(--u, 1)) calc(10px * var(--u, 1)) 0 rgba(5, 7, 13, .5); }
.ocard b { display: flex; justify-content: flex-end; align-items: center; gap: 3px; height: calc(20px * var(--u, 1)); padding-right: 5px; background: var(--deep); box-shadow: inset 0 0 0 2px var(--electric); }
.ocard b i { width: calc(7px * var(--u, 1)); height: calc(7px * var(--u, 1)); background: var(--sky); } .ocard b i:last-child { background: var(--cyan); }
.ocard span { display: block; text-align: center; padding: calc(8px * var(--u, 1)) 0 calc(10px * var(--u, 1)); font: 500 calc(17px * var(--u, 1))/1.2 var(--mono); letter-spacing: .06em; color: var(--ice); }

/* E: the host screen is a whole computer: case with real sides, vents, neck, foot, keyboard, mouse, power light */
.pc, .pc__neck, .pc__base, .pc__kbd, .pc__mouse, .pc__led, .scene__icons, .scene__cursor { display: none; }
.host:not(.is-stacked) .host__scenes { align-self: start; padding-top: 1svh; }
.host:not(.is-stacked) .scene { width: min(100%, 80svh); --dz: 9cqw; outline: 1.5cqw solid #12309A; border-color: var(--void); }
.host:not(.is-stacked) .scene::before, .host:not(.is-stacked) .scene::after { display: none; }
.host:not(.is-stacked) .pc { display: block; position: absolute; background: #0E2478; box-shadow: inset 0 0 0 2px #081760; }
.host:not(.is-stacked) .pc--top { left: -1.5cqw; right: -1.5cqw; top: -1.5cqw; height: var(--dz); transform-origin: top; transform: rotateX(-90deg); background: #1B3FA8 repeating-linear-gradient(90deg, transparent 0 2.2cqw, #081760 2.2cqw 2.9cqw); background-size: 60% 46%; background-position: 50% 50%; background-repeat: no-repeat; }
.host:not(.is-stacked) .pc--bottom { left: -1.5cqw; right: -1.5cqw; top: calc(100% + 1.5cqw); height: var(--dz); transform-origin: top; transform: rotateX(-90deg); background: #060F45; }
.host:not(.is-stacked) .pc--left { top: -1.5cqw; bottom: -1.5cqw; left: -1.5cqw; width: var(--dz); transform-origin: left; transform: rotateY(90deg); background: #0A1C6E repeating-linear-gradient(transparent 0 1.6cqw, #060F45 1.6cqw 2cqw); }
.host:not(.is-stacked) .pc--right { top: -1.5cqw; bottom: -1.5cqw; left: calc(100% + 1.5cqw); width: var(--dz); transform-origin: left; transform: rotateY(90deg); background: #0A1C6E repeating-linear-gradient(transparent 0 1.6cqw, #060F45 1.6cqw 2cqw); }
.host:not(.is-stacked) .pc__neck { display: block; position: absolute; left: 41%; width: 18%; top: calc(100% + 1.5cqw); height: 8cqw; transform: translateZ(calc(var(--dz) * -.5)); background: linear-gradient(90deg, #060F45, #12309A 40%, #0A1C6E); }
.host:not(.is-stacked) .pc__base { display: block; position: absolute; left: 24%; width: 52%; top: calc(100% + 9.5cqw); height: 20cqw; transform-origin: top; transform: translateZ(calc(var(--dz) * -1.4)) rotateX(90deg); background: #0E2478; box-shadow: inset 0 0 0 .4cqw #1B3FA8, inset 0 0 0 2.4cqw #0A1C6E; }
.host:not(.is-stacked) .pc__kbd { display: block; position: absolute; left: 6%; width: 66%; top: calc(100% + 10.5cqw); height: 21cqw; transform-origin: top; transform: translateZ(9cqw) rotateX(82deg);
  background-color: #0A1C6E; box-shadow: inset 0 0 0 .5cqw #1B3FA8, 0 1.4cqw 0 #060F45;
  background-image: linear-gradient(#0A1C6E, #0A1C6E), repeating-linear-gradient(90deg, #1B3FA8 0 3.3cqw, #060F45 3.3cqw 4cqw), repeating-linear-gradient(#0000 0 3.3cqw, #060F45 3.3cqw 4cqw);
  background-size: 34% 2.9cqw, 92% 84%, 92% 84%; background-position: 50% 91%, 50% 50%, 50% 50%; background-repeat: no-repeat; background-blend-mode: normal, normal, normal; }
.host:not(.is-stacked) .pc__kbd::after { content: ''; position: absolute; inset: 8% 4%; background: repeating-linear-gradient(transparent 0 3.3cqw, #060F45 3.3cqw 4cqw); }
.host:not(.is-stacked) .pc__mouse { display: block; position: absolute; left: 80%; width: 8%; top: calc(100% + 12cqw); height: 11cqw; border-radius: 3cqw 3cqw 2cqw 2cqw; transform-origin: top; transform: translateZ(9cqw) rotateX(82deg);
  background: #12309A linear-gradient(#060F45, #060F45) 50% 0 / .4cqw 42% no-repeat; box-shadow: inset 0 0 0 .4cqw #1B3FA8, 0 1cqw 0 #060F45; }
.host:not(.is-stacked) .pc__led { display: block; position: absolute; right: 3cqw; top: calc(100% + .35cqw); width: 1.6cqw; height: .8cqw; background: var(--cyan); transform: translateZ(1px); animation: led 1.4s steps(2) infinite; }
@keyframes led { 50% { background: var(--electric); } }
/* things on the desktop: icons on the glass, and a pointer that floats well in front of it */
.host:not(.is-stacked) .scene__icons { display: flex; gap: 3cqw; position: absolute; left: 4.3%; bottom: 11%; transform: translateZ(8px); }
.scene__icons i { width: 4.4cqw; height: 5.4cqw; background: linear-gradient(var(--sky), var(--sky)) 50% 100% / 100% .7cqw no-repeat, linear-gradient(var(--deep), var(--deep)) 50% 0 / 78% 3.6cqw no-repeat; box-shadow: none; opacity: .9; }
.scene__icons i:nth-child(2) { background: linear-gradient(var(--sky), var(--sky)) 50% 100% / 100% .7cqw no-repeat, linear-gradient(var(--electric), var(--electric)) 50% 0 / 78% 3.6cqw no-repeat; }
.host:not(.is-stacked) .scene__cursor { display: block; position: absolute; left: 50%; top: 40%; width: 3cqw; height: 4.4cqw; background: var(--ice); clip-path: polygon(0 0, 0 82%, 26% 62%, 46% 100%, 62% 92%, 42% 56%, 74% 56%); transform: translateZ(26cqw); filter: drop-shadow(0 0 0 var(--void)); animation: cursor 9s ease-in-out infinite; z-index: 6; }
@keyframes cursor { 0%, 100% { translate: 0 0; } 20% { translate: -18cqw 9cqw; } 45% { translate: 14cqw 14cqw; } 70% { translate: 20cqw -10cqw; } 85% { translate: -6cqw -14cqw; } }
.lite .scene__cursor, .lite .pc__led { animation: none; }
"""
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write(CSS)
print("patched")
