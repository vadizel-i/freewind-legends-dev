// Замер стоимости кадра в бою (3 героя + ульта) в headless Chrome с DPR (CDP). node tools/dpr_fps.mjs <url> - <w> <h> <dpr>
// node shots.mjs <url> <outPrefix> <w> <h> <dpr>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, W, H, DPR, GPU] = process.argv.slice(2);   // GPU = 'soft' — программный рендер (SwiftShader), прокси слабого телефона
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(join(tmpdir(), 'fwl-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', ...(GPU === 'soft' ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-gpu']), 'about:blank']);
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

// Стоимость кадра: от prestep до postrender + gl.finish() (CPU + GPU), мс; и rAF FPS
await ev(`(() => { const g = GAME, gl = g.renderer.gl; window.__ft = []; let t0 = 0;
  g.events.on('prestep', () => { t0 = performance.now(); });
  g.events.on('postrender', () => { gl.finish(); window.__ft.push(performance.now() - t0); }); })()`);
const measure = async (ms) => {
  await ev('window.__ft.length = 0');
  const r = await ev(`new Promise(r => { let n = 0; const t0 = performance.now(); const f = (t) => { n++; if (t - t0 < ${ms}) requestAnimationFrame(f); else r(n * 1000 / (t - t0)); }; requestAnimationFrame(f); })`);
  const ft = (await ev('window.__ft.slice()')).sort((x, y) => x - y);
  const avg = ft.reduce((s, v) => s + v, 0) / ft.length;
  return { fps: Math.round(r), frameMs: +avg.toFixed(2), p95: +ft[Math.floor(ft.length * 0.95)].toFixed(2), cap: Math.round(1000 / avg) };
};
const res = { idle: [], ult: [] };
for (let rep = 0; rep < 3; rep++) {
  await ev(`document.querySelector('[data-dbg="run 5"]').click()`);
  await sleep(6000);
  res.idle.push(await measure(3000));
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) { ok = await ev(`(() => { const b = GAME.scene.getScene('Battle'); if (!b.castUlt()) return false; b.cards.forEach(c => c.press()); return true; })()`); if (!ok) await sleep(250); }
  (res.cast ??= []).push(ok);
  res.ult.push(await measure(4000));
}
console.log('FPS', JSON.stringify(res));
console.log('after', JSON.stringify(await ev('({canvas: [GAME.canvas.width, GAME.canvas.height], k: window.VIEW?.k, kBattle: localStorage.getItem("fwl_kBattle")})')));
ws.close(); proc.kill();
