# One-off patch: more decoration, all from the computer world + the art's own motifs
# (system taskbar with section buttons and clock, system scrollbar and pointer, cascading error windows,
#  pixel clusters, warning signs, jagged tears between sections).
import io, os, re
os.chdir(os.path.join(os.path.dirname(__file__), "..", "site"))
V = "14"

s = io.open("index.html", encoding="utf-8").read()


def after_open(sec_id, html):
    global s
    m = re.search(r'<section[^>]*\bid="%s"[^>]*>' % sec_id, s)
    assert m, sec_id
    s = s[:m.end()] + "\n      " + html + s[m.end():]


PIX = '<i class="deco deco--pixels deco--p%d" aria-hidden="true"></i>'
WARN = '<i class="deco deco--warn deco--w%d" aria-hidden="true"></i>'
after_open("profile", PIX % 1 + PIX % 2)
after_open("origin", '<div class="deco deco--errors" aria-hidden="true"><i></i><i></i><i></i></div>' + PIX % 3 + WARN % 1)
after_open("observe", PIX % 4)
after_open("takeover", PIX % 5 + PIX % 6 + WARN % 2 + WARN % 3)
m = re.search(r'\n[ \t]*<div[^>]*id="powerdown"', s)
assert m
TASK = '''
<nav class="taskbar" aria-label="ไปยังส่วนต่าง ๆ ของหน้า">
  <a class="taskbar__start" href="#hero"><img src="assets/img/icon-96.png" alt="" width="22" height="22"><span class="mono">CELESTE.EXE</span></a>
  <div class="taskbar__apps mono"><a href="#profile">PROFILE</a><a href="#origin">ORIGIN</a><a href="#host">HOST</a><a href="#observe">LOG</a><a href="#takeover">END</a></div>
  <div class="taskbar__tray mono"><i class="taskbar__rec"></i><span>OBSERVING</span><time id="clock"></time></div>
</nav>'''
s = s[:m.start()] + TASK + s[m.start():]
s = re.sub(r"\?v=\d+", "?v=" + V, s)
io.open("index.html", "w", encoding="utf-8", newline="\n").write(s)

for f in ["js/main.js", "js/ink.js", "js/audio.js"]:
    t = io.open(f, encoding="utf-8").read()
    t = re.sub(r"\?v=\d+", "?v=" + V, t)
    if f == "js/main.js":
        a = "sound.depth(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); });"
        assert a in t
        t = t.replace(a, a.replace(" });", " updateTask(); });"))
        t += """
/* ---------- system taskbar: section buttons + a clock (the visitor's own local time, read in the browser) */
const taskLinks = $$('.taskbar__apps a'), taskSecs = taskLinks.map((a) => $(a.getAttribute('href'))), clock = $('#clock');
function updateTask() {
  let cur = -1; taskSecs.forEach((sec, i) => { if (sec.getBoundingClientRect().top <= innerHeight * 0.5) cur = i; });
  taskLinks.forEach((a, i) => { if (i === cur) { a.setAttribute('aria-current', 'true'); if (!small.matches) return; a.scrollIntoView({ block: 'nearest', inline: 'center' }); } else a.removeAttribute('aria-current'); });
}
const tickClock = () => { const d = new Date(); clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
tickClock(); setInterval(tickClock, 15000); updateTask();
"""
    io.open(f, "w", encoding="utf-8", newline="\n").write(t)

CSS = r"""
/* ================= decoration pass ================= */
/* system pointer + system scrollbar */
html { cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='28'%3E%3Cpath d='M2 2v20l5-5 4 9 4-2-4-8h8z' fill='%23F1FAFF' stroke='%231769F5' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E") 2 2, auto; scrollbar-color: var(--electric) var(--abyss); }
a, button { cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='28'%3E%3Cpath d='M2 2v20l5-5 4 9 4-2-4-8h8z' fill='%238DEAFF' stroke='%2305070D' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E") 2 2, pointer; }
::-webkit-scrollbar { width: 16px; height: 16px; background: var(--abyss); }
::-webkit-scrollbar-track { background: var(--abyss) repeating-conic-gradient(#0A1C6E 0 25%, transparent 0 50%) 0 0 / 4px 4px; }
::-webkit-scrollbar-thumb { background: var(--deep); box-shadow: inset 2px 2px 0 var(--sky), inset -2px -2px 0 #050B33; }
::-webkit-scrollbar-thumb:hover { background: #1535A0; }

/* faint plus-marks over the whole desktop */
main { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cpath d='M80 74v12M74 80h12' stroke='%23102B82' stroke-width='1.5'/%3E%3C/svg%3E"); }
/* a jagged tear where one section meets the next (the cut edge of her tie) */
section + section::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 14px; z-index: 2; pointer-events: none;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='14'%3E%3Cpath d='M0 7L9 2l7 9 11-7 8 8 10-9 11 4' fill='none' stroke='%23102B82' stroke-width='2'/%3E%3C/svg%3E") repeat-x; }

/* taskbar */
body { padding-bottom: 42px; }
.taskbar { position: fixed; inset: auto 0 0 0; z-index: 61; height: 42px; display: flex; align-items: center; gap: 8px; padding: 4px 8px; background: var(--deep);
  box-shadow: inset 0 2px 0 var(--sky), inset 0 4px 0 #1B3FA8, 0 -2px 0 var(--void); font-size: 12px; letter-spacing: .05em; }
.taskbar a { display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 12px; color: var(--ice); text-decoration: none; white-space: nowrap; background: var(--deep);
  box-shadow: inset 2px 2px 0 var(--sky), inset -2px -2px 0 #050B33, 0 0 0 1px var(--void); }
.taskbar a:hover { background: #1535A0; }
.taskbar a:active, .taskbar a[aria-current] { background: #0C2270; color: var(--cyan); padding-top: 2px; box-shadow: inset 2px 2px 0 #050B33, inset -2px -2px 0 var(--sky), 0 0 0 1px var(--void); }
.taskbar a:focus-visible { outline: 1px dotted var(--ice); outline-offset: -5px; }
.taskbar__start { font-weight: 500; padding-left: 6px !important; }
.taskbar__start img { width: 22px; height: 22px; }
.taskbar__apps { display: flex; gap: 6px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; padding: 2px; }
.taskbar__apps::-webkit-scrollbar { display: none; }
.taskbar__tray { display: flex; align-items: center; gap: 8px; height: 30px; padding: 0 10px; color: var(--sky); box-shadow: inset 1px 1px 0 #050B33, inset -1px -1px 0 var(--sky); white-space: nowrap; }
.taskbar__tray time { color: var(--ice); }
.taskbar__rec { width: 8px; height: 8px; background: var(--cyan); animation: led 1.4s steps(2) infinite; }
.hero__titleblock { bottom: calc(5svh + 36px); }
.takeover__chibi { bottom: calc(5svh + 8px); }
@media (max-width: 900px) { .hero__titleblock { bottom: calc(4svh + 40px); } .taskbar__tray span { display: none; } .taskbar__start span { display: none; } }

/* scattered pieces: pixel clusters, warning signs, a cascade of error windows */
.deco { position: absolute !important; z-index: 1 !important; pointer-events: none; display: block; }
.deco--pixels { width: 16px; height: 16px; background: var(--electric); animation: float 6s ease-in-out infinite;
  box-shadow: 26px 10px 0 -2px var(--deep), 46px -14px 0 -4px var(--electric), -20px 28px 0 -5px var(--cyan), 62px 32px 0 0 var(--ink), 8px 50px 0 -3px var(--deep), 88px 6px 0 -5px var(--sky), -44px -8px 0 -4px var(--deep), 30px 78px 0 -6px var(--electric); }
.deco--p1 { left: 4vw; bottom: 9svh; } .deco--p2 { right: 9vw; bottom: 5svh; animation-delay: -2s; scale: 1.5; }
.deco--p3 { left: 44vw; bottom: 14svh; animation-delay: -3s; scale: 1.3; }
.deco--p4 { left: 46vw; top: 30svh; animation-delay: -1s; scale: 1.4; }
.deco--p5 { right: 8vw; top: 13svh; scale: 1.6; } .deco--p6 { left: 34vw; top: 56svh; animation-delay: -4s; }
.deco--warn { width: 54px; height: 48px; background: var(--ice); clip-path: polygon(50% 0, 100% 100%, 0 100%); animation: float 5s ease-in-out infinite; }
.deco--warn::before { content: ''; position: absolute; inset: 9px 8px 4px; background: var(--deep); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.deco--warn::after { content: '!'; position: absolute; inset: 14px 0 0; text-align: center; font: 500 24px/1.2 var(--mono); color: var(--ice); }
.deco--w1 { right: 34vw; top: 16svh; rotate: -12deg; } .deco--w2 { left: 46vw; top: 18svh; rotate: 10deg; animation-delay: -2s; } .deco--w3 { left: 26vw; bottom: 30svh; rotate: -8deg; scale: .7; animation-delay: -3s; }
.deco--errors { right: var(--m); top: 12svh; width: 300px; height: 190px; perspective: 700px; }
.deco--errors i { position: absolute; left: 0; top: 0; width: 210px; height: 118px; background: var(--abyss); box-shadow: inset 0 0 0 2px var(--electric), -10px 12px 0 rgba(5, 7, 13, .55); transform: rotateY(-18deg); animation: float 6s ease-in-out infinite;
  background-image: linear-gradient(var(--deep), var(--deep)), linear-gradient(var(--electric), var(--electric)), linear-gradient(var(--sky), var(--sky)), linear-gradient(var(--deep), var(--deep)), linear-gradient(var(--ice), var(--ice));
  background-size: 100% 24px, 16px 14px, 92px 8px, 64px 8px, 56px 20px; background-position: 0 0, calc(100% - 6px) 5px, 78px 48px, 78px 64px, 78px 86px; background-repeat: no-repeat; }
.deco--errors i::before { content: ''; position: absolute; left: 20px; top: 42px; width: 42px; height: 38px; background: var(--ice); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.deco--errors i::after { content: '!'; position: absolute; left: 20px; top: 52px; width: 42px; text-align: center; font: 500 20px/1.2 var(--mono); color: var(--deep); }
.deco--errors i:nth-child(2) { left: 42px; top: 32px; animation-delay: -1.5s; } .deco--errors i:nth-child(3) { left: 84px; top: 64px; animation-delay: -3s; box-shadow: inset 0 0 0 2px var(--cyan), -10px 12px 0 rgba(5, 7, 13, .55); }
@media (max-width: 1180px) { .deco--errors { display: none; } }
@media (max-width: 900px) { .deco--p2, .deco--p4, .deco--p6, .deco--w2, .deco--w1 { display: none; } .deco--p3 { left: auto; right: 10vw; bottom: 34svh; } .deco--w3 { left: auto; right: 8vw; bottom: auto; top: 30svh; } }
.lite .deco--pixels, .lite .deco--warn, .lite .deco--errors i { animation: none; }
"""
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write(CSS)
print("patched")
