// Кадры боя/лагеря/Gear в headless Chrome с честным DPR (CDP Emulation).
// node shots.mjs <url> <outPrefix> <w> <h> <dpr>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, W, H, DPR, GPU] = process.argv.slice(2);   // GPU = 'soft' — программный рендер (SwiftShader), прокси слабого телефона
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(join(tmpdir(), 'fwl-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--mute-audio', ...(GPU === 'soft' ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-gpu']), 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let list;
for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(200); } }
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${out}${name}.png`, Buffer.from(r.result.data, 'base64'));
  console.log('saved', `${out}${name}.png`);
};
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: +DPR, mobile: true });
await send('Page.enable');
await send('Page.navigate', { url });
for (let i = 0; i < 200; i++) { if (await ev('!!(window.GAME && GAME.scene.getScenes(true).some(s => s.scene.key !== "Boot"))')) break; await sleep(200); }
await sleep(1500);
console.log('info', JSON.stringify(await ev('({dpr: devicePixelRatio, canvas: [GAME.canvas.width, GAME.canvas.height], k: window.VIEW?.k})')));
const stopAll = 'GAME.scene.getScenes(true).forEach(s => GAME.scene.stop(s.scene.key));';
// Бой: поход 5
await ev(`document.querySelector('[data-dbg="run 5"]').click()`);
await sleep(7000);
await shot('battle');
// Лагерь
await ev(`${stopAll} GAME.scene.start('Camp')`);
await sleep(2500);
await shot('camp');
// Gear
await ev(`${stopAll} GAME.scene.start('Gear')`);
await sleep(1500);
await shot('gear');
ws.close(); proc.kill();
