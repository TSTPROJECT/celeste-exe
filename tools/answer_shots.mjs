// Frames of the "answer the call" transition. Needs headless Edge on port 9333. usage: node tools/answer_shots.mjs <outDir> <w> <h>
import { writeFileSync, mkdirSync } from 'node:fs';
const [outDir, W = '1440', H = '900'] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const tab = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map(), errors = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result ?? d); pending.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: +W < 768 });
await send('Page.navigate', { url: 'http://localhost:5199/?t=' + Date.now() });
await wait(4500);
const shot = async (n) => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 78 }); writeFileSync(`${outDir}/ans-${String(n).padStart(2, '0')}-${W}.jpg`, Buffer.from(r.data, 'base64')); };
await shot(0);
const t0 = Date.now();
await send('Runtime.evaluate', { expression: `document.querySelector('#answer').click()`, userGesture: true });
const marks = [];
for (let i = 1; i <= 9; i++) { await wait(140); await shot(i); marks.push(Date.now() - t0); }
await wait(1200); await shot(10);
const state = await send('Runtime.evaluate', { expression: `JSON.stringify({bootHidden: document.querySelector('#boot').hidden, infect: !!document.querySelector('.infect'), sound: document.querySelector('#sound-label').textContent, tag: document.querySelector('.boot__panel .tag').textContent})`, returnByValue: true });
console.log(W + 'x' + H, 'frames at ms', marks.join(','), state.result.value, 'errors:', JSON.stringify(errors));
ws.close();
