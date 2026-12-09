# One-off patch: the page cord now follows the monitor's plug point, so the two lines always join.
import io, os, re
os.chdir(os.path.join(os.path.dirname(__file__), "..", "site"))
V = "15"
s = io.open("js/main.js", encoding="utf-8").read()


def rep(a, b):
    global s
    assert a in s, a[:60]
    s = s.replace(a, b)


rep('<svg class="scene__plug"', '<i class="scene__port"></i>\n    <svg class="scene__plug"')
rep("""      const sc = $('.scene', sec).getBoundingClientRect(); add(W * 0.5, top + 10);
      if (!sec.classList.contains('is-stacked')) add(sc.left - mr.left + sc.width * 0.5, top + (innerHeight - sc.height) / 2 + 20);
      else { add(10, top + 120); add(10, top + r.height - 80); }
      continue;""",
    """      if (!sec.classList.contains('is-stacked')) {
        // the cord stops at the top of this section; from there a live piece follows the monitor's plug point
        const port = $('.scene__port', sec).getBoundingClientRect(); linkX = port.left - r.left;
        add(r.left - mr.left + linkX, top + 10); pts[pts.length - 1].cut = true;
      } else { add(W * 0.5, top + 10); add(10, top + 120); add(10, top + r.height - 80); }
      continue;""")
rep("""  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dy = (b.y - a.y) * 0.5;""",
    """  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`; linkAt = -1;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dy = (b.y - a.y) * 0.5;
    if (a.cut) { cordPath.setAttribute('d', d); linkAt = cordPath.getTotalLength(); d += ` M ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; continue; }""")
rep("""  cordPath.style.strokeDashoffset = (cordLen * (1 - p)).toFixed(1);
}""",
    """  cordPath.style.strokeDashoffset = (cordLen * (1 - p)).toFixed(1);
  link.style.opacity = linkAt >= 0 && cordLen * p >= linkAt - 2 ? 1 : 0;
}
/* the live piece of cord between the page line and the monitor (viewport coordinates, redrawn while the host is on screen) */
function drawLink() {
  if (linkAt < 0 || host.classList.contains('is-stacked')) return;
  const port = $('.scene__port', host); if (!port) return;
  const h = host.getBoundingClientRect(), b = port.getBoundingClientRect(), ax = h.left + linkX, ay = h.top + 10, dy = Math.max(20, (b.top - ay) * 0.5);
  linkPath.setAttribute('d', `M ${ax.toFixed(1)} ${ay.toFixed(1)} C ${ax.toFixed(1)} ${(ay + dy).toFixed(1)} ${b.left.toFixed(1)} ${(b.top - dy).toFixed(1)} ${b.left.toFixed(1)} ${b.top.toFixed(1)}`);
}
let linkOn = false;
(function linkLoop() { if (linkOn) drawLink(); requestAnimationFrame(linkLoop); })();
new IntersectionObserver(([e]) => { linkOn = e.isIntersecting; }).observe(host);""")
rep("const main = $('#main'), cord = $('#cord'), cordPath = $('#cord-path'); let cordLen = 0;",
    "const main = $('#main'), cord = $('#cord'), cordPath = $('#cord-path'); let cordLen = 0, linkAt = -1, linkX = 0;\n"
    "const link = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), linkPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');\n"
    "link.setAttribute('class', 'cordlink'); link.setAttribute('aria-hidden', 'true'); link.append(linkPath); document.body.append(link);")
s = re.sub(r"\?v=\d+", "?v=" + V, s)
io.open("js/main.js", "w", encoding="utf-8", newline="\n").write(s)
for f in ["index.html", "js/ink.js", "js/audio.js"]:
    t = io.open(f, encoding="utf-8").read()
    io.open(f, "w", encoding="utf-8", newline="\n").write(re.sub(r"\?v=\d+", "?v=" + V, t))
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write("""
/* live piece of cord that plugs into the monitor */
.scene__port { position: absolute; left: 51%; top: 0; width: 0; height: 0; }
.cordlink { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 5; pointer-events: none; overflow: visible; opacity: 0; transition: opacity .3s; }
.cordlink path { fill: none; stroke: var(--electric); stroke-width: 3; stroke-linecap: round; }
""")
print("patched")
