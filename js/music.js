// Soundtrack: "a computer being infected". Generated live with Web Audio, no audio files.
// A slow minor loop (A minor: Am Am F E) with a pulsing bass, a square-wave arpeggio like data moving,
// a warning two-tone, modem-like chirps, and "corruption": wrong notes and stutters that get more
// frequent the deeper the visitor scrolls (depth 0..1).
let ctx = null, out = null, timer = 0, nextT = 0, step = 0, depth = 0, noiseBuf = null, arpFilter = null;
const BPM = 104, STEP = 60 / BPM / 4;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const CHORDS = [ // root (MIDI) + chord tones for the arpeggio
  { root: 33, tones: [57, 60, 64, 69, 72, 76] }, { root: 33, tones: [57, 60, 64, 69, 72, 76] },
  { root: 29, tones: [53, 57, 60, 65, 69, 72] }, { root: 28, tones: [52, 56, 59, 64, 68, 71] },
];
const BASS = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0];
const ARP = [0, 2, 1, 3, 2, 4, 3, 5, 4, 2, 3, 1, 2, 0, 1, 3];

function voice(type, freq, t, dur, gain, dest = out, slideTo = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.03);
}
function hat(t, gain, dur = 0.035) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5, dur + 0.02);
}

function schedule(t, i) {
  const bar = Math.floor(i / 16) % 4, s = i % 16, ch = CHORDS[bar], loop = Math.floor(i / 64);
  const corrupt = 0.04 + depth * 0.24;
  // heartbeat
  if (s === 0 || s === 8 || (depth > 0.55 && s === 11)) voice('sine', 118, t, 0.22, 0.5, out, 38);
  if (s % 2 === 1) hat(t, s % 4 === 3 ? 0.05 : 0.028);
  // bass pulse, one octave drop on the last bar
  if (BASS[s]) voice('sawtooth', hz(ch.root + (bar === 3 && s > 11 ? 1 : 0)), t, STEP * 1.7, 0.16, bassFilter);
  // arpeggio = data moving; it starts after the first loop bar so the track opens bare
  if (loop > 0 || bar > 0) {
    if (Math.random() < corrupt) { // corruption: a wrong note that stutters
      const wrong = ch.tones[ARP[s]] + (Math.random() < 0.5 ? 6 : 1) + 12;
      for (let k = 0; k < 3; k++) voice('square', hz(wrong), t + k * STEP / 3, STEP / 3.4, 0.05, arpFilter);
    } else if (Math.random() > corrupt * 0.6) {
      voice('square', hz(ch.tones[ARP[s]] + (s % 8 === 7 ? 12 : 0)), t, STEP * 0.9, 0.055, arpFilter);
    }
  }
  // warning two-tone in the second half of every 4th bar
  if (bar === 3 && s >= 8 && s % 2 === 0) voice('triangle', hz(s % 4 === 0 ? 76 : 82), t, STEP * 1.6, 0.045 + depth * 0.03);
  // modem chirp when a new loop begins, more often when deep
  if (s === 0 && (bar === 0 || Math.random() < depth * 0.5)) for (let k = 0; k < 9; k++) voice('square', 700 + Math.random() * 2400, t + k * 0.028, 0.026, 0.022);
  // a long low swell under bars 3-4: something large arriving
  if (bar === 2 && s === 0) voice('sawtooth', hz(ch.root + 12), t, STEP * 30, 0.035 + depth * 0.03, arpFilter, hz(ch.root + 11));
}

let bassFilter = null;
export const music = {
  init(audioCtx, dest) {
    ctx = audioCtx;
    out = ctx.createGain(); out.gain.value = 0.55; out.connect(dest);
    arpFilter = ctx.createBiquadFilter(); arpFilter.type = 'lowpass'; arpFilter.frequency.value = 700; arpFilter.Q.value = 6; arpFilter.connect(out);
    bassFilter = ctx.createBiquadFilter(); bassFilter.type = 'lowpass'; bassFilter.frequency.value = 260; bassFilter.connect(out);
    const len = ctx.sampleRate; noiseBuf = ctx.createBuffer(1, len, len); const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  start() {
    if (!ctx || timer) return;
    nextT = ctx.currentTime + 0.12; step = 0;
    timer = setInterval(() => { // look-ahead scheduler
      if (ctx.state !== 'running') return;
      if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05; // tab was asleep: do not burst-play the backlog
      while (nextT < ctx.currentTime + 0.25) { schedule(nextT, step++); nextT += STEP; }
    }, 80);
  },
  stop() { clearInterval(timer); timer = 0; },
  depth(p) { // 0 at the top of the page, 1 at the end: brighter, more corrupted
    depth = Math.min(1, Math.max(0, p));
    if (arpFilter) arpFilter.frequency.setTargetAtTime(700 + depth * 2600, ctx.currentTime, 0.4);
  },
};
