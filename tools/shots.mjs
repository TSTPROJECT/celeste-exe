// QA renders through a headless Edge that is already running with --remote-debugging-port=9333.
// usage: node tools/shots.mjs <outDir> <width> <height> [reduced]
import { writeFileSync, mkdirSync } from 'node:fs';
const [outDir, W = '1440', H = '900', mode = ''] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const tabs = await (await fetch('http://127.0.0.1:9333/json')).json();
const tab = tabs.find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map(); const errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result ?? d); pending.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
  if (d.method === 'Network.loadingFailed') errors.push('load failed: ' + d.params.errorText);
};
const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const js = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;
const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(`${outDir}/${name}-${W}.jpg`, Buffer.from(r.data, 'base64')); };
const mobile = Number(W) < 768;
await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile });
if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: mode === 'reduced' ? 'reduce' : 'no-preference' }] });
await send('Page.navigate', { url: 'http://localhost:5199/?t=' + Date.now() });
await wait(700); await shot('a0-boot-log'); await wait(2600); await shot('a1-call');
await js(`document.querySelector('#skip').click()`); await wait(1700); await shot('b-hero');
const to = async (sel, off = 0) => { await js(`window.scrollTo({top: document.querySelector('${sel}').getBoundingClientRect().top + scrollY + ${off}, behavior: 'instant'})`); await wait(1900); };
await to('#profile', -40); await shot('c-profile');
await to('#origin'); await shot('d-origin');
const stacked = await js(`document.querySelector('#host').classList.contains('is-stacked')`);
if (stacked) { await to('#host'); await shot('e-host-1'); await to('#host', +H * 0.9); await shot('e-host-2'); }
else for (let i = 0; i < 4; i++) { await js(`(()=>{const h=document.querySelector('#host'),r=h.getBoundingClientRect();window.scrollTo({top:scrollY+r.top+(r.height-innerHeight)*${(i + 0.5) / 4},behavior:'instant'})})()`); await wait(1700); await shot('e-host-step' + (i + 1)); }
await to('#observe'); await wait(1500); await shot('f-observe');
if (mobile || stacked) { await to('#observe', +H * 0.85); await shot('f-observe-2'); }
await to('#takeover'); await wait(1200); await shot('g-takeover-mid'); await wait(6500); await shot('g-takeover-end');
if (mobile || stacked) { await js(`window.scrollTo({top: document.body.scrollHeight, behavior:'instant'})`); await wait(600); await shot('g-takeover-bottom'); }
const facts = await js(`JSON.stringify({ overflowX: document.documentElement.scrollWidth - innerWidth, height: document.body.scrollHeight, lite: document.documentElement.classList.contains('lite'), brokenImgs: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src), cordLen: Math.round(document.querySelector('#cord-path').getTotalLength()) })`);
console.log(W + 'x' + H, mode, facts, 'errors:', JSON.stringify(errors));
ws.close();
