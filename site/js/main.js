// CELESTE.EXE — page behaviour. Fiction only: nothing here stores, sends or reads anything about the visitor.
import { mountBursts } from './ink.js?v=22';
import { sound } from './audio.js?v=22';
import { mountOrbit } from './orbit.js?v=22';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-width: 900px)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const isLite = () => root.classList.contains('lite');
const calm = () => reduced.matches || isLite();

mountBursts();

/* ---------- lite mode: auto on modest hardware, and a manual switch */
const liteBtn = $('#lite-toggle');
const setLite = (v) => { root.classList.toggle('lite', v); liteBtn.setAttribute('aria-pressed', String(v)); };
// phones get the full show; only really weak hardware starts in lite
setLite(Boolean((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)));
liteBtn.addEventListener('click', () => { setLite(!isLite()); sound.tick(); });

/* ---------- sound toggle */
const soundBtn = $('#sound-toggle'), soundLabel = $('#sound-label');
async function setSound(v) {
  const ok = await sound.set(v);
  soundBtn.setAttribute('aria-pressed', String(ok)); soundLabel.textContent = ok ? 'SOUND ON' : 'SOUND OFF';
  return ok;
}
soundBtn.addEventListener('click', async () => { if (await setSound(!sound.on)) sound.tick(); });

/* ---------- A: boot, then the call */
const boot = $('#boot'), answerBtn = $('#answer'), skipBtn = $('#skip');
let bootRun = 0;
async function playBoot() {
  const run = ++bootRun;
  root.classList.add('boot-open');
  boot.hidden = false; boot.className = 'boot'; boot.dataset.phase = 'log';
  const lines = $$('.boot__log li', boot), burst = $('.boot__burst', boot);
  lines.forEach((l) => l.classList.remove('is-on')); burst.classList.remove('is-in');
  if (!reduced.matches) {
    for (const l of lines) { await wait(260); if (run !== bootRun) return; l.classList.add('is-on'); }
    await wait(240); if (run !== bootRun) return;
  }
  toCall();
}
function toCall() {
  if (boot.dataset.phase === 'call') return;
  $$('.boot__log li', boot).forEach((l) => l.classList.add('is-on'));
  $('.boot__burst', boot).classList.add('is-in');
  boot.dataset.phase = 'call';
  answerBtn.focus({ preventScroll: true });
}
const bootTag = $('.boot__panel .tag'), bootTagText = bootTag.textContent;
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
async function enter(withSound) {
  if (boot.classList.contains('is-leaving') || boot.classList.contains('is-picked')) return;
  bootRun++;
  if (withSound) { await setSound(true); sound.pickup(); }
  if (withSound && !reduced.matches) { // answered: the line opens, she lunges, the screen is hers for a moment
    boot.classList.add('is-picked'); bootTag.textContent = 'LINE OPEN';
    await wait(520); sound.glitch();
    await infect(() => { boot.hidden = true; root.classList.remove('boot-open'); scrollTo(0, 0); sound.blot(); });
    bootTag.textContent = bootTagText;
    main.focus({ preventScroll: true }); glitch($('#hero-title')); return;
  }
  boot.classList.add('is-leaving');
  root.classList.remove('boot-open');
  await wait(reduced.matches ? 0 : 620); boot.classList.add('is-gone');
  await wait(reduced.matches ? 0 : 460); boot.hidden = true;
  main.focus({ preventScroll: true });
  glitch($('#hero-title'));
}
answerBtn.addEventListener('click', () => enter(true));
skipBtn.addEventListener('click', () => enter(false));
boot.addEventListener('click', (e) => { if (boot.dataset.phase === 'log' && !e.target.closest('button')) { bootRun++; toCall(); } });
document.addEventListener('keydown', (e) => {
  if (boot.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); enter(false); }
  else if (boot.dataset.phase === 'log' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bootRun++; toCall(); }
  else if (e.key === 'Tab') { // keep focus inside the call panel
    const f = [answerBtn, skipBtn], i = f.indexOf(document.activeElement);
    e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1) + f.length) % f.length].focus();
  }
});
playBoot();

/* ---------- glitch: one short slice, on purpose */
function glitch(el) {
  if (!el || calm()) return;
  el.classList.remove('is-glitching'); void el.offsetWidth; el.classList.add('is-glitching'); sound.glitch();
  el.addEventListener('animationend', () => el.classList.remove('is-glitching'), { once: true });
}

/* ---------- visibility helpers */
const seen = new Map();
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  const cb = seen.get(e.target); if (cb) cb(e.isIntersecting, e);
}), { threshold: [0, 0.35] });
const watch = (el, cb) => { if (el) { seen.set(el, cb); io.observe(el); } };
const once = (el, cb, ratio = 0.35) => watch(el, (inView, e) => { if (inView && e.intersectionRatio >= ratio) { io.unobserve(el); seen.delete(el); cb(); } });

$$('.profile__props, .profile__preview, .observe__wins .win, .origin__log, .credits').forEach((el) => { el.classList.add('reveal'); once(el, () => el.classList.add('is-in'), 0.01); });
$$('[data-grow]').forEach((el) => once(el, () => { el.classList.add('is-in'); sound.blot(); }));
once($('.origin__word'), () => glitch($('.origin__word')));

/* ---------- B: pointer parallax, dust, ring bead */
const hero = $('#hero'), observe = $('#observe');
let heroIn = true, px = 0, py = 0, tx = 0, ty = 0;
watch(hero, (v) => { heroIn = v; if (v) loop(); });
window.addEventListener('pointermove', (e) => {
  if (!finePointer.matches || calm()) return;
  tx = (e.clientX / innerWidth - 0.5) * -36; ty = (e.clientY / innerHeight - 0.5) * -24;
}, { passive: true });

const dust = $('#dust'), dctx = dust.getContext('2d');
let motes = [], dw = 0, dh = 0;
function sizeDust() {
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  dw = hero.clientWidth; dh = hero.clientHeight; dust.width = dw * dpr; dust.height = dh * dpr; dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = small.matches ? 22 : 46;
  motes = Array.from({ length: count }, () => ({ x: Math.random() * dw, y: Math.random() * dh, z: 0.25 + Math.random(), s: 3 + Math.random() * 11, v: 6 + Math.random() * 16, c: Math.random() }));
}
const orbit = mountOrbit($('.hero__stage'));
let last = 0, raf = 0;
function loop(t = performance.now()) {
  cancelAnimationFrame(raf);
  if (!heroIn && Math.abs(tx - px) < 0.1) return;
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  px += (tx - px) * 0.08; py += (ty - py) * 0.08;
  const sx = px.toFixed(2) + 'px', sy = py.toFixed(2) + 'px';
  hero.style.setProperty('--px', sx); hero.style.setProperty('--py', sy);
  observe.style.setProperty('--px', sx); observe.style.setProperty('--py', sy);
  if (heroIn && !calm()) {
    dctx.clearRect(0, 0, dw, dh);
    for (const m of motes) {
      m.y -= m.v * m.z * dt; if (m.y < -20) { m.y = dh + 20; m.x = Math.random() * dw; }
      dctx.globalAlpha = 0.18 + m.z * 0.3;
      dctx.fillStyle = m.c > 0.86 ? '#8DEAFF' : m.c > 0.5 ? '#1769F5' : '#102B82';
      const s = m.s * m.z; dctx.fillRect(Math.round(m.x + px * m.z * 1.6), Math.round(m.y + py * m.z * 1.6), s, s);
    }
  } else dctx.clearRect(0, 0, dw, dh);
  if (heroIn && !reduced.matches) { // the orbit is cheap, so it also runs in lite mode; touch screens get a slow sway
    const touch = !finePointer.matches;
    orbit.frame(t, touch ? Math.sin(t / 2300) * 14 : px, touch ? Math.cos(t / 3100) * 9 : py);
  }
  raf = requestAnimationFrame(loop);
}
sizeDust(); loop();
let glitchTimer = setInterval(() => { if (heroIn && boot.hidden && !document.hidden) glitch($('#hero-title')); }, 11000);

/* ---------- C: tilt + draggable windows */
const desk = $('.profile__desk'), props = $('.profile__props');
desk.addEventListener('pointermove', (e) => {
  if (!finePointer.matches || calm() || small.matches) return;
  const r = desk.getBoundingClientRect();
  desk.style.setProperty('--tx', (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2));
  desk.style.setProperty('--ty', (((e.clientY - r.top) / r.height - 0.5) * -8).toFixed(2));
});
desk.addEventListener('pointerleave', () => { desk.style.setProperty('--tx', 0); desk.style.setProperty('--ty', 0); });
$$('[data-drag]').forEach((win) => {
  const handle = $('[data-drag-handle]', win); let ox = 0, oy = 0, sx = 0, sy = 0, id = null;
  handle.addEventListener('pointerdown', (e) => { id = e.pointerId; handle.setPointerCapture(id); sx = e.clientX - ox; sy = e.clientY - oy; win.classList.add('is-dragging'); sound.tick(); });
  handle.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    ox = clamp(e.clientX - sx, -innerWidth * 0.5, innerWidth * 0.3); oy = clamp(e.clientY - sy, -160, 260);
    win.style.translate = `${ox}px ${oy}px`;
  });
  const end = () => { id = null; win.classList.remove('is-dragging'); };
  handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
});

/* ---------- D: text that resolves from blocks */
const segment = (s) => (window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment) : Array.from(s));
$$('[data-resolve]').forEach((p) => {
  if (reduced.matches) return;
  const text = p.textContent;
  const sr = Object.assign(document.createElement('span'), { className: 'sr-only', textContent: text });
  const fx = document.createElement('span'); fx.setAttribute('aria-hidden', 'true');
  const cells = [];
  for (const g of segment(text)) {
    if (/\s/.test(g)) { fx.append(g); continue; }
    const s = document.createElement('span'); s.className = 'g off'; s.textContent = g; fx.append(s); cells.push(s);
  }
  p.textContent = ''; p.append(sr, fx);
  once(p, () => {
    const dur = Math.min(1600, cells.length * 14), t0 = performance.now(); let done = 0;
    (function step(t) {
      const upto = Math.floor(clamp((t - t0) / dur) * cells.length);
      for (let i = done; i < upto; i++) { cells[i].classList.remove('off'); cells[i].classList.add('hot'); }
      for (let i = Math.max(0, done - 4); i < upto - 4; i++) cells[i].classList.remove('hot');
      done = upto;
      if (done < cells.length) requestAnimationFrame(step); else setTimeout(() => cells.forEach((c) => c.classList.remove('hot')), 120);
    })(t0);
  }, 0.2);
});

/* ---------- E: host system */
const host = $('#host'), scenesBox = $('#host-scenes'), stepBtns = $$('#host-steps button');
const stepText = stepBtns.map((b) => $('span', b).textContent);
const sceneHTML = (step) => `
  <div class="scene" data-step="${step}" role="img" aria-label="ภาพจำลองหน้าจอคอมพิวเตอร์ ขั้นที่ ${step + 1}: ${stepText[step]}">
    <div class="win scene__folders"><div class="win__bar"><span class="mono">C:\\</span><span class="win__ctl"><i></i><i></i><i></i></span></div>
      <ul><li>▸ Documents</li><li>▸ Pictures</li><li>▾ System</li><li>    memory</li><li>    ░▒▓ ▒░</li></ul></div>
    <img class="scene__bug" src="assets/img/bug-200.webp" width="200" height="349" alt="" loading="lazy">
    <div class="win scene__celeste"><div class="win__bar"><span class="mono">CELESTE.EXE</span><span class="win__ctl"><i></i><i></i><i></i></span></div>
      <img src="assets/img/upper-700.webp" width="700" height="731" alt="" loading="lazy"></div>
    <i class="scene__port"></i>
    <svg class="scene__plug" viewBox="0 0 120 150" preserveAspectRatio="none"><path pathLength="1" d="M60 0 C60 40 10 40 20 76 C28 100 70 84 60 56 C52 90 60 120 60 150"/></svg>
    <svg class="scene__wire" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="wire--setup" pathLength="1" d="M51 25 C51 33 49 40 50 53"/><path class="wire--celeste" pathLength="1" d="M51 25 C51 38 60 37 73 30"/></svg>
    <div class="scene__blocks">${[[47, 36, 1.6, -3], [52, 40, 1, 5], [44, 43, .8, -6], [58, 34, .7, 8], [50, 47, 1.2, 2], [55, 44, .6, -4], [41, 38, .6, 6]].map(([x, y, s, dx], i) => `<i style="left:${x}%;top:${y}%;width:${s}cqw;height:${s}cqw;--dx:${dx}cqw;--i:${i}"></i>`).join('')}</div>
    <div class="win scene__setup"><div class="win__bar"><span class="mono">Setup</span><span class="win__ctl"><i></i><i></i><i></i></span></div>
      <div class="win__body"><span>Installing setup.exe ...</span><span class="scene__bar">${'<i></i>'.repeat(18)}</span><span class="tag tag--error scene__alert">UNKNOWN PROCESS DETECTED.</span></div></div>
    <span class="tag tag--error scene__alert2">UNKNOWN PROCESS DETECTED.</span>
    <i class="pc pc--top"></i><i class="pc pc--bottom"></i><i class="pc pc--left"></i><i class="pc pc--right"></i>
    <i class="pc__neck"></i><i class="pc__base"></i><i class="pc__kbd"></i><i class="pc__mouse"></i><i class="pc__led"></i>
    <div class="scene__icons"><i></i><i></i><i></i><i></i></div><i class="scene__cursor"></i>
    <div class="scene__taskbar"><i></i><i></i><i></i><span class="tag tag--active scene__chip">CELESTE.EXE</span></div>
  </div>`;
const fillBar = (scene, n) => $$('.scene__bar i', scene).forEach((c, i) => c.classList.toggle('on', i < n));
let pinned = null, curStep = -1;
function buildHost() {
  const stacked = reduced.matches; // phones keep the pinned 3D computer (laid out top to bottom in CSS)
  host.classList.toggle('is-stacked', stacked); curStep = -1;
  if (stacked) {
    scenesBox.innerHTML = stepText.map((t, i) => `<div class="still"><p class="still__cap"><b class="mono">${i + 1}</b><span>${t}</span></p>${sceneHTML(i)}</div>`).join('');
    $$('.scene', scenesBox).forEach((s) => fillBar(s, 11)); pinned = null;
  } else { scenesBox.innerHTML = sceneHTML(0); pinned = $('.scene', scenesBox); onScroll(); }
}
function updateStills() { // stacked stills turn in 3D as they pass through the screen
  if (pinned || reduced.matches) return;
  for (const sc of $$('.scene', scenesBox)) {
    const r = sc.getBoundingClientRect(); if (r.bottom < -60 || r.top > innerHeight + 60) continue;
    const p = clamp((r.top + r.height / 2) / innerHeight, -0.2, 1.2) - 0.5;
    sc.style.setProperty('--sy', (p * -34).toFixed(1) + 'deg'); sc.style.setProperty('--sx', (p * 14).toFixed(1) + 'deg');
  }
}
function hostProgress() { const r = host.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }
function updateHost() {
  if (!pinned) return;
  const p = hostProgress(), step = Math.min(3, Math.floor(p * 4));
  fillBar(pinned, step === 0 ? Math.round(clamp(p * 4 * 1.15) * 11) : 11);
  if (step === curStep) return;
  if (curStep !== -1) sound.tick();
  curStep = step; pinned.dataset.step = step;
  stepBtns.forEach((b, i) => (i === step ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
}
const pin = $('.host__pin');
pin.addEventListener('pointermove', (e) => {
  if (!pinned || !finePointer.matches || calm()) return;
  pinned.style.setProperty('--hx', (((e.clientX / innerWidth) - 0.5) * 12).toFixed(2) + 'deg');
  pinned.style.setProperty('--hy', (((e.clientY / innerHeight) - 0.5) * -8).toFixed(2) + 'deg');
});
pin.addEventListener('pointerleave', () => { if (pinned) { pinned.style.setProperty('--hx', '0deg'); pinned.style.setProperty('--hy', '0deg'); } });
stepBtns.forEach((b) => b.addEventListener('click', () => {
  const r = host.getBoundingClientRect(), span = r.height - innerHeight;
  scrollTo({ top: scrollY + r.top + span * ((Number(b.dataset.step) + 0.45) / 4), behavior: reduced.matches ? 'auto' : 'smooth' });
}));

/* ---------- F: observation (decorative; reacts only inside this page) */
const mem = $('#mem'), obslog = $('#obslog'); let observeIn = false, lastLog = 0, lastKind = '', idleT = 0;
mem.innerHTML = '<i></i>'.repeat(40); const cells = $$('i', mem);
[3, 4, 5, 11, 12, 13, 14, 19, 20, 21].forEach((i) => cells[i].classList.add('eaten'));
watch(observe, (v) => { observeIn = v; });
setInterval(() => {
  if (!observeIn || document.hidden || reduced.matches) return;
  const eaten = cells.filter((c) => c.classList.contains('eaten'));
  if (eaten.length > 30) eaten.slice(0, 18).forEach((c) => c.classList.remove('eaten'));
  else cells.filter((c) => !c.classList.contains('eaten'))[Math.floor(Math.random() * (40 - eaten.length))]?.classList.add('eaten');
}, 900);
function log(kind) {
  if (!observeIn) return;
  const now = performance.now(); if (kind === lastKind && now - lastLog < 1400) return;
  lastKind = kind; lastLog = now;
  const li = document.createElement('li'); li.textContent = '> ' + kind; obslog.lastElementChild.before(li);
  while (obslog.children.length > 4) obslog.firstElementChild.remove();
  clearTimeout(idleT); idleT = setTimeout(() => log('idle'), 4200);
}
window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') log('pointer moved'); }, { passive: true });
window.addEventListener('touchstart', () => log('touch'), { passive: true });
window.addEventListener('keydown', () => log('key pressed'));

/* ---------- G: takeover */
const take = $('#takeover'), cutline = $('#cutline'), CUT = 'END OF RECORD. THANK YOU FOR VISI';
let takeRun = 0;
function resetTake() { takeRun++; take.classList.remove('is-cut', 'is-asked', 'is-answered'); cutline.textContent = ''; $$('.takeover__lines p').forEach((p) => p.classList.remove('is-on')); $('.takeover__flood').classList.remove('is-in'); $('#still').style.translate = ''; }
async function playTake() {
  const run = ++takeRun, alive = () => run === takeRun;
  if (reduced.matches) {
    cutline.textContent = CUT; take.classList.add('is-cut', 'is-asked', 'is-answered'); $$('.takeover__lines p').forEach((p) => p.classList.add('is-on')); $('.takeover__flood').classList.add('is-in'); return;
  }
  for (let i = 1; i <= CUT.length; i++) { cutline.textContent = CUT.slice(0, i); await wait(26); if (!alive()) return; }
  take.classList.add('is-cut'); sound.glitch(); await wait(520); if (!alive()) return;
  take.classList.add('is-asked'); sound.tick(); await wait(1200); if (!alive()) return;
  take.classList.add('is-answered'); await wait(1300); if (!alive()) return;
  $('#shut-1').classList.add('is-on'); sound.tick(); await wait(900); if (!alive()) return;
  const pd = $('#powerdown'); pd.classList.remove('is-on'); void pd.offsetWidth; pd.classList.add('is-on'); sound.dead();
  await wait(900); if (!alive()) return;
  $('.takeover__flood').classList.add('is-in'); sound.blot(); $('#shut-2').classList.add('is-on');
}
once(take, playTake, 0.35);
$('#replay').addEventListener('click', async () => {
  resetTake(); await setSound(false);
  scrollTo({ top: 0, behavior: 'auto' });
  once(take, playTake, 0.35);
  playBoot();
});

/* ---------- the cord: one line down the whole page, drawn by scrolling */
const main = $('#main'), cord = $('#cord'), cordPath = $('#cord-path'); let cordLen = 0, linkAt = -1, linkX = 0;
const link = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), linkPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
link.setAttribute('class', 'cordlink'); link.setAttribute('aria-hidden', 'true'); link.append(linkPath); document.body.append(link);
function buildCord() {
  const mr = main.getBoundingClientRect(), W = mr.width, pts = [];
  const add = (x, y, knot) => pts.push({ x, y, knot });
  const fig = $('.hero__figure').getBoundingClientRect();
  add(fig.left - mr.left + fig.width * 0.5, fig.top - mr.top + fig.height * 0.62);
  for (const sec of $$('section[data-cord]', main)) {
    const r = sec.getBoundingClientRect(), top = r.top - mr.top;
    if (sec.id === 'hero') { add(W * 0.5, top + r.height * 1.0); continue; }
    if (sec.id === 'origin') {
      const body = $('.origin__body', sec).getBoundingClientRect(), x = Math.max(18, body.left - mr.left - (small.matches ? 34 : 72));
      add(x, top + r.height * 0.05);
      $$('[data-resolve]', sec).forEach((p) => add(x, p.getBoundingClientRect().top - mr.top + 16, true));
      add(W * 0.48, top + r.height * 0.98); continue;
    }
    if (sec.id === 'host') {
      if (!sec.classList.contains('is-stacked')) {
        // the cord stops at the top of this section; from there a live piece follows the monitor's plug point
        const port = $('.scene__port', sec).getBoundingClientRect(); linkX = port.left - r.left;
        add(r.left - mr.left + linkX, top + 10); pts[pts.length - 1].cut = true;
      } else { add(W * 0.5, top + 10); add(10, top + 120); add(10, top + r.height - 80); }
      continue;
    }
    sec.dataset.cord.split(';').forEach((s) => { const [fx, fy, k] = s.split(','); add(W * Number(fx), top + r.height * Number(fy), k === 'knot'); });
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`; linkAt = -1;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dy = (b.y - a.y) * 0.5;
    if (a.cut) { cordPath.setAttribute('d', d); linkAt = cordPath.getTotalLength(); d += ` M ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; continue; }
    d += ` C ${a.x.toFixed(1)} ${(a.y + dy).toFixed(1)} ${b.x.toFixed(1)} ${(b.y - dy).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    if (b.knot) d += ' a 15 15 0 1 0 -30 0 a 15 15 0 1 0 30 0';
  }
  cord.setAttribute('viewBox', `0 0 ${W} ${mr.height}`);
  cordPath.setAttribute('d', d);
  cordLen = cordPath.getTotalLength(); cordPath.style.strokeDasharray = cordLen; drawCord();
}
function drawCord() {
  if (!cordLen) return;
  const y = scrollY + innerHeight * 0.72, H = main.offsetHeight;
  let len = cordLen * clamp(y / H);
  if (linkAt >= 0) { // the cord has a gap over the host section: reach it as that section arrives, carry on after it
    const t0 = host.offsetTop, t1 = t0 + host.offsetHeight;
    len = y <= t0 ? linkAt * clamp(y / t0) : y < t1 ? linkAt : linkAt + (cordLen - linkAt) * clamp((y - t1) / Math.max(1, H - t1));
  }
  if (reduced.matches) len = cordLen;
  cordPath.style.strokeDashoffset = (cordLen - len).toFixed(1);
  link.style.opacity = linkAt >= 0 && len >= linkAt - 2 ? 1 : 0;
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
new IntersectionObserver(([e]) => { linkOn = e.isIntersecting; }).observe(host);

/* ---------- scroll + resize */
let ticking = false;
function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; updateHost(); updateStills(); drawCord(); sound.depth(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); updateTask(); }); }
window.addEventListener('scroll', () => { onScroll(); log('scrolling'); }, { passive: true });
let rt = 0;
const relayout = () => { clearTimeout(rt); rt = setTimeout(() => { sizeDust(); if (calm()) orbit.frame(); buildCord(); onScroll(); }, 120); };
window.addEventListener('resize', relayout);
small.addEventListener('change', () => { buildHost(); relayout(); });
reduced.addEventListener('change', () => { buildHost(); relayout(); });
buildHost();
if (document.fonts?.ready) document.fonts.ready.then(buildCord);
window.addEventListener('load', buildCord);
new ResizeObserver(relayout).observe(main);

/* ---------- system taskbar: section buttons + a clock (the visitor's own local time, read in the browser) */
const taskLinks = $$('.taskbar__apps a'), taskSecs = taskLinks.map((a) => $(a.getAttribute('href'))), clock = $('#clock');
function updateTask() {
  let cur = -1; taskSecs.forEach((sec, i) => { if (sec.getBoundingClientRect().top <= innerHeight * 0.5) cur = i; });
  taskLinks.forEach((a, i) => { if (i === cur) { a.setAttribute('aria-current', 'true'); if (!small.matches) return; a.scrollIntoView({ block: 'nearest', inline: 'center' }); } else a.removeAttribute('aria-current'); });
}
const tickClock = () => { const d = new Date(); clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
tickClock(); setInterval(tickClock, 15000); updateTask();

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
