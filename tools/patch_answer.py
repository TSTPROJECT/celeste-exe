# One-off patch: answering the call = the virus takes the screen block by block, then lets the site through.
import io, os
os.chdir(os.path.join(os.path.dirname(__file__), "..", "site"))

s = io.open("js/main.js", encoding="utf-8").read()
a = "  if (withSound) { await setSound(true); sound.pickup(); }\n  boot.classList.add('is-leaving');"
assert a in s
s = s.replace(a, """  if (withSound) { await setSound(true); sound.pickup(); }
  if (withSound && !reduced.matches) { // answered: the line opens, she lunges, the screen is hers for a moment
    boot.classList.add('is-picked'); bootTag.textContent = 'LINE OPEN';
    await wait(520); sound.glitch();
    await infect(() => { boot.hidden = true; root.classList.remove('boot-open'); scrollTo(0, 0); sound.blot(); });
    bootTag.textContent = bootTagText;
    main.focus({ preventScroll: true }); glitch($('#hero-title')); return;
  }
  boot.classList.add('is-leaving');""")
a = "  if (boot.classList.contains('is-leaving')) return;"
assert a in s
s = s.replace(a, "  if (boot.classList.contains('is-leaving') || boot.classList.contains('is-picked')) return;")
a = "async function enter(withSound) {"
assert a in s
s = s.replace(a, """const bootTag = $('.boot__panel .tag'), bootTagText = bootTag.textContent;
// Block take-over: cells spread out from the virus until the screen is covered, the site is swapped in
// underneath, then the cells let go (far ones first, her own spot last).
function infect(onCovered) {
  return new Promise((done) => {
    const cv = Object.assign(document.createElement('canvas'), { className: 'infect' }); document.body.append(cv);
    const W = (cv.width = innerWidth), H = (cv.height = innerHeight), c = cv.getContext('2d');
    const size = Math.max(26, Math.round(Math.max(W, H) / 26)), cols = Math.ceil(W / size), rows = Math.ceil(H / size);
    const br = $('.boot__burst').getBoundingClientRect(), ox = br.left + br.width / 2, oy = br.top + br.width / 2;
    const far = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy));
    const cols4 = ['#0A1C6E', '#0A1C6E', '#102B82', '#102B82', '#1769F5', '#060F45'], cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dn = Math.hypot((x + 0.5) * size - ox, (y + 0.5) * size - oy) / far;
      cells.push({ x: x * size, y: y * size, at: dn * 0.8 + Math.random() * 0.2, out: clamp(0.12 + (1 - dn) * 0.5 + Math.random() * 0.38), col: cols4[Math.floor(Math.random() * cols4.length)] });
    }
    const IN = 560, HOLD = 170, OUT = 760, t0 = performance.now(); let covered = false;
    (function frame(now) {
      const t = now - t0; c.clearRect(0, 0, W, H);
      if (t < IN + HOLD) {
        const u = t / IN;
        for (const k of cells) if (k.at <= u) { c.fillStyle = u - k.at < 0.07 ? '#8DEAFF' : k.col; c.fillRect(k.x, k.y, size + 1, size + 1); }
        if (u < 1) for (let i = 0; i < 3; i++) { c.fillStyle = i ? '#1769F5' : '#F1FAFF'; c.fillRect(0, Math.random() * H, W, 2 + Math.random() * 5); } // tearing while she spreads
        if (u >= 1.02 && !covered) { covered = true; onCovered(); }
      } else {
        if (!covered) { covered = true; onCovered(); }
        const u = (t - IN - HOLD) / OUT;
        for (const k of cells) if (k.out > u) { c.fillStyle = k.out - u < 0.06 ? '#1769F5' : k.col; const g = k.out - u < 0.06 ? size * 0.2 : 0; c.fillRect(k.x + g, k.y + g, size + 1 - g * 2, size + 1 - g * 2); }
        if (u >= 1) { cv.remove(); done(); return; }
      }
      requestAnimationFrame(frame);
    })(t0);
  });
}
async function enter(withSound) {""")
io.open("js/main.js", "w", encoding="utf-8", newline="\n").write(s)

CSS = """
/* answering the call: no zoom. The tag flips to LINE OPEN, she swells once, then blocks take the screen (js infect()) */
.infect { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 110; pointer-events: none; }
.boot.is-picked .boot__actions, .boot.is-picked .boot__hint { opacity: 0; transition: opacity .12s; pointer-events: none; }
.boot.is-picked .tag { animation: none; background: var(--cyan); border-color: var(--cyan); color: var(--void); }
.boot.is-picked .boot__cord { animation: none; }
.boot.is-picked .boot__burst { scale: 1.22; transition: scale .5s cubic-bezier(.3, 1.9, .5, 1); }
.boot.is-picked .boot__caller { animation: slice .18s steps(2) 2; }
.boot.is-leaving .boot__burst { scale: 1; opacity: 0; transition: opacity .3s; } /* Skip: a quiet fade */
"""
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write(CSS)
print("patched")
