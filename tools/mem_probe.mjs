// Замер утечек памяти между боями: headless Chrome, ?debug&mode=auto, N боёв подряд через кнопку «run K» панели ?debug.
//   node tools/mem_probe.mjs [--n 10] [--runs 2,5] [--w 390] [--h 844] [--dpr 3] [--snap]
// Каждый бой: старт → 3 с боя → GC → замер (число текстур Phaser, JS heap) → помощь по врагам до итогов → следующий.
// --snap: heap snapshot после 2-го и последнего боя, разница по конструкторам (что прибавилось) — в консоль.
// Критерий (баг iOS): число текстур не растёт, heap после GC растёт < 1 МБ за бой. Код выхода 1 — критерий не выполнен.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : def; };
const N = +arg('n', 10), W = +arg('w', 390), H = +arg('h', 844), DPR = +arg('dpr', 3);
const RUNS = arg('runs', '2,5').split(',').map(Number);
const SNAP = process.argv.includes('--snap');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  try {
    let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (p.endsWith('/') || p.endsWith('\\')) p += 'index.html';
    const file = join(ROOT, p);
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    if (!(await stat(file)).isFile()) throw new Error('not file');
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const port = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(join(tmpdir(), 'fwl-mem-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run',
  '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--enable-gpu', '--js-flags=--expose-gc', 'about:blank'], { stdio: 'ignore' });
let list;
for (let i = 0; i < 50 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(200); } }
if (!list) { console.error('Chrome не запустился:', CHROME); cleanup(); process.exit(1); }
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(); const errors = [];
let snapChunks = null;
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'HeapProfiler.addHeapSnapshotChunk') { snapChunks?.push(m.params.chunk); return; }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result;
  if (r?.exceptionDetails) throw new Error(`eval: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
  return r?.result?.value;
};
function cleanup() { try { ws.close(); } catch { /* */ } proc.kill(); server.close(); try { rmSync(prof, { recursive: true, force: true }); } catch { /* */ } }
async function until(expr, what, ms = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (errors.length) { console.error('FAIL:', errors[0]); cleanup(); process.exit(1); }
    if (await ev(expr).catch(() => false)) return;
    await sleep(150);
  }
  console.error(`FAIL: таймаут: ${what}`); cleanup(); process.exit(1);
}
const active = (key) => `GAME.scene.isActive('${key}')`;

async function gc() {
  for (let i = 0; i < 3; i++) { await send('HeapProfiler.collectGarbage'); await sleep(200); }
}
async function measure() {
  await gc();
  const heap = (await send('Runtime.getHeapUsage')).result.usedSize;
  const tex = await ev('Object.keys(GAME.textures.list).length');
  const extra = await ev(`({ tweens: GAME.scene.getScenes(false).reduce((a, s) => a + (s.tweens?.getTweens?.().length ?? 0), 0),
    objs: GAME.scene.getScenes(false).reduce((a, s) => a + (s.children?.list.length ?? 0), 0),
    pool: Phaser.Display.Canvas.CanvasPool.total(), poolFree: Phaser.Display.Canvas.CanvasPool.free(),
    sounds: GAME.sound.sounds.length })`);
  return { heap, tex, ...extra };
}
async function snapshot() {
  snapChunks = [];
  await send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
  const s = JSON.parse(snapChunks.join('')); snapChunks = null;
  // Сумма self_size и число объектов по (тип, имя)
  const f = s.snapshot.meta.node_fields, nf = f.length, types = s.snapshot.meta.node_types[0];
  const iT = f.indexOf('type'), iN = f.indexOf('name'), iS = f.indexOf('self_size');
  const agg = new Map();
  for (let i = 0; i < s.nodes.length; i += nf) {
    const k = `${types[s.nodes[i + iT]]}:${s.strings[s.nodes[i + iN]]}`.slice(0, 90);
    const a = agg.get(k) ?? { n: 0, size: 0 };
    a.n++; a.size += s.nodes[i + iS];
    agg.set(k, a);
  }
  return agg;
}

await send('Page.enable'); await send('Runtime.enable'); await send('HeapProfiler.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: true });
const open = async (q) => {
  await send('Page.navigate', { url: BASE + q });
  await until('(() => { if (window.game?.scene) window.GAME = window.game; return !!window.GAME?.scene.getScenes(true).some((s) => s.scene.key !== "Boot"); })()', `загрузка ${q}`, 60000);
};
await open('?debug');
await ev('localStorage.clear()');
await open('?debug&mode=auto');
await until(active('LeaderSelect'), 'выбор лидера');
await ev("GAME.scene.getScene('LeaderSelect').pick('aren')");
await sleep(600);
await ev("GAME.scene.getScene('LeaderSelect').start()");
await until(active('Battle'), 'первый бой');
await sleep(1500);

const rows = [];
let snapA = null;
for (let i = 1; i <= N; i++) {
  const run = RUNS[(i - 1) % RUNS.length];
  await ev(`document.querySelector('[data-dbg="run ${run}"]').click()`);
  await until(`${active('Battle')} && GAME.scene.getScene('Battle').state === 'fight'`, `бой ${i}`, 20000);
  await sleep(3000);
  const m = await measure();
  m.run = run;
  rows.push(m);
  const prev = rows[rows.length - 2];
  console.log(`бой ${String(i).padStart(2)} (run ${run}): текстур ${m.tex}${prev ? ` (${m.tex - prev.tex >= 0 ? '+' : ''}${m.tex - prev.tex})` : ''}, heap ${(m.heap / 1048576).toFixed(2)} МБ${prev ? ` (${((m.heap - prev.heap) / 1048576).toFixed(2)})` : ''}, твинов ${m.tweens}, объектов ${m.objs}, canvas-пул ${m.pool}/${m.poolFree} своб., звуков ${m.sounds}`);
  if (SNAP && i === 2) snapA = await snapshot();
  // до итогов: помощь по врагам
  const t0 = Date.now();
  while (!(await ev(active('Result'))) && Date.now() - t0 < 120000) {
    await ev("(() => { const b = GAME.scene.getScene('Battle'); if (b?.state === 'fight') b.aliveEnemies().forEach((e) => e.damage(80)); })()");
    await sleep(300);
  }
  await sleep(1500);
  if (errors.length) { console.error('FAIL:', errors[0]); cleanup(); process.exit(1); }
}

if (SNAP && snapA) {
  const snapB = await snapshot();
  const diff = [];
  for (const [k, b] of snapB) {
    const a = snapA.get(k) ?? { n: 0, size: 0 };
    if (b.size - a.size > 20000 || b.n - a.n > 200) diff.push([k, b.n - a.n, b.size - a.size]);
  }
  diff.sort((x, y) => y[2] - x[2]);
  console.log(`\nheap snapshot: бой 2 → бой ${N}, прибавилось (тип:имя, объектов, байт):`);
  for (const [k, n, sz] of diff.slice(0, 40)) console.log(`  ${k.padEnd(70)} ${String(n).padStart(7)} ${String(sz).padStart(10)}`);
}

// Рост за бой — по линейной регрессии с 3-го боя (первые бои догружают кэши)
const tail = rows.slice(2);
const slope = (ys) => {
  const n = ys.length, xs = ys.map((_, i) => i), mx = (n - 1) / 2, my = ys.reduce((a, b) => a + b, 0) / n;
  return xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
};
// Текстуры сравниваем у боёв одного похода (у разных походов разный состав карточек)
const last = tail[tail.length - 1], first = tail.find((r) => r.run === last?.run);
const texGrow = last && first !== last ? last.tex - first.tex : 0;
const heapSlope = tail.length > 1 ? slope(tail.map((r) => r.heap)) / 1048576 : 0;
console.log(`\nс 3-го боя: текстур ${texGrow >= 0 ? '+' : ''}${texGrow}, heap ${heapSlope.toFixed(3)} МБ/бой`);
cleanup();
const ok = texGrow <= 0 && heapSlope < 1;
console.log(ok ? 'OK' : 'FAIL: утечка');
process.exit(ok ? 0 : 1);
