// All sound is made here with Web Audio (no audio files). Nothing plays before the visitor asks for it.
import { music } from './music.js?v=22';
let ctx = null, master = null, on = false;

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  music.init(ctx, master);
  // low room hum: two slightly detuned oscillators through a low-pass
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170;
  const humGain = ctx.createGain(); humGain.gain.value = 0.11; lp.connect(humGain).connect(master);
  [[55, 'sine'], [55.6, 'triangle'], [110.3, 'sine']].forEach(([f, type], i) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
    const g = ctx.createGain(); g.gain.value = i === 2 ? 0.25 : 1; o.connect(g).connect(lp); o.start();
  });
  // thin hiss, like a line left open
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const n = ctx.createBufferSource(); n.buffer = buf; n.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.6;
  const ng = ctx.createGain(); ng.gain.value = 0.012; n.connect(bp).connect(ng).connect(master); n.start();
}

function tone(freq, dur, { type = 'sine', gain = 0.12, to = null, delay = 0 } = {}) {
  if (!on || !ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, { from = 1800, to = 200, gain = 0.2, delay = 0 } = {}) {
  if (!on || !ctx) return;
  const t = ctx.currentTime + delay, len = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain(); g.gain.value = gain; s.connect(f).connect(g).connect(master); s.start(t);
}

export const sound = {
  depth(p) { music.depth(p); },
  get on() { return on; },
  async set(next) {
    if (next && !ctx) { try { build(); } catch { return false; } }
    if (!ctx) return false;
    on = next;
    if (next) music.start(); else music.stop();
    if (next) await ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(next ? 0.55 : 0, ctx.currentTime, 0.08);
    if (!next) setTimeout(() => { if (!on) ctx.suspend(); }, 400);
    return on;
  },
  pause() { if (ctx && on) ctx.suspend(); },
  resume() { if (ctx && on) ctx.resume(); },
  pickup() { noise(0.05, { from: 4000, to: 900, gain: 0.25 }); tone(350, 0.5, { gain: 0.06, delay: 0.08 }); tone(440, 0.5, { gain: 0.06, delay: 0.08 }); },
  tick() { tone(1250, 0.045, { type: 'square', gain: 0.03 }); },
  blot() { noise(0.5, { from: 1400, to: 90, gain: 0.3 }); tone(120, 0.4, { to: 48, gain: 0.14 }); },
  glitch() { for (let i = 0; i < 3; i++) tone(200 + Math.random() * 1400, 0.035, { type: 'sawtooth', gain: 0.035, delay: i * 0.04 }); },
  dead() { tone(400, 1.3, { gain: 0.07 }); noise(0.25, { from: 5000, to: 300, gain: 0.18, delay: 0.05 }); },
};
document.addEventListener('visibilitychange', () => (document.hidden ? sound.pause() : sound.resume()));
