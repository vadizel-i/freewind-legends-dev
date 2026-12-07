// Кадры стенда рига v2 (docs/TASK_rig2_test.md, Л1a): headless Chrome, ?lab&rig2=<id>&still → rig2Lab.shot(…).
//   node tools/rig2_shots.mjs [aren4]
// Сырые кадры — tools/smoke_out/rig2/ (не в git); листы для отчёта собирает python tools/rig2_sheets.py.
// Любая ошибка консоли — провал (код 1). Сервер статики и Chrome — как в tools/smoke.mjs.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ID = process.argv[2] || 'aren4';
const W = 360, H = 760, DPR = 2;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'tools', 'smoke_out', 'rig2', ID);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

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
const prof = mkdtempSync(join(tmpdir(), 'fwl-rig2-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run',
  '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--enable-gpu', 'about:blank'], { stdio: 'ignore' });
let list;
for (let i = 0; i < 50 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(200); } }
if (!list) { console.error('Chrome не запустился:', CHROME); cleanup(); process.exit(1); }
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map();
const errors = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') errors.push(`exception: ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(`console.error: ${m.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
  else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon/.test(m.params.entry.url ?? '')) errors.push(`log error: ${m.params.entry.text} ${m.params.entry.url ?? ''}`);
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result;
  if (r?.exceptionDetails) throw new Error(`eval: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
  return r?.result?.value;
};
function cleanup() { try { ws.close(); } catch { /* закрыт */ } proc.kill(); server.close(); try { rmSync(prof, { recursive: true, force: true }); } catch { /* занят */ } }
const fail = (msg) => { console.error(`FAIL: ${msg}`); cleanup(); process.exit(1); };

await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: true });
await send('Page.navigate', { url: `${BASE}?lab&rig2=${ID}&still` });
const t0 = Date.now();
while (!(await ev('!!window.rig2Lab?.rig').catch(() => false))) {
  if (errors.length) fail(errors[0]);
  if (Date.now() - t0 > 60000) fail('стенд не загрузился');
  await sleep(200);
}
await sleep(500);

const shots = [];
const shot = async (name, opts) => {
  await ev(`rig2Lab.shot(${JSON.stringify(opts)})`);
  await sleep(120);
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(r.result.data, 'base64'));
  shots.push({ name, label: opts.label ?? name });
  if (errors.length) fail(errors[0]);
};

// летун (Nyx): свой стенд — покой, моргание, взмахи вверх/вниз, сложенные крылья
if (await ev("rig2Lab.rd.archetype === 'flyer'")) {
  await shot('fly_rest', { label: 'покой' });
  await shot('fly_ref', { ref: true, label: 'покой + body 50%' });
  await shot('fly_blink', { face: 'blink', label: 'моргание' });
  await shot('fly_up', { fly: { wing: -22, fold: 0.3, sy: -0.035, y: -4 }, label: 'крылья вверх' });
  await shot('fly_down', { fly: { wing: 30, fold: 0, sy: 0.04, y: 3 }, label: 'крылья вниз' });
  await shot('fly_fold', { fly: { wing: 0, fold: 1 }, label: 'крылья ребром' });
  writeFileSync(join(OUT, 'shots.json'), JSON.stringify(shots, null, 1));
  console.log(`кадров: ${shots.length} → ${OUT}`);
  if (errors.length) fail(errors[0]);
  cleanup();
  process.exit(0);
}
// четвероногий (Bramble): покой, моргание, ходьба, рывок, лапа, дыбы и рёв, боль, падение, крайние углы суставов
if (await ev("rig2Lab.rd.archetype === 'quad'")) {
  await shot('rest', { label: 'покой' });
  await shot('rest_ref', { ref: true, label: 'покой + pose 50%' });
  const hz = [2.2, 175, -290];
  await shot('face_neutral', { zoom: hz, label: 'нейтрально' });
  await shot('face_blink', { zoom: hz, face: 'blink', label: 'моргание' });
  for (const ph of [0, 1.57, 3.14, 4.71]) await shot(`walk_${ph}`, { walk: ph, label: `ходьба φ=${ph}` });
  for (const [name, pose, face] of [['act_lunge_wind', 'lungeWind'], ['act_lunge_hit', 'lungeHit'], ['act_swipe_up', 'swipeUp'],
    ['act_swipe_hit', 'swipeHit'], ['act_rear', 'rear'], ['act_roar', 'roar'], ['act_hurt', 'hurt', 'blink'],
    ['act_fall_buckle', 'fallBuckle', 'blink'], ['act_fall', 'fallDown', 'blink']]) await shot(name, { pose, face, label: name.replace('act_', '') });
  const qj = await ev(`(async () => (await import('./src/scenes/Rig2LabScene.js')).QJOINTS)()`);
  for (const j of qj) await shot(`joint_${j.id}`, { pose: j.pose, zoom: j.zoom, label: j.label });
  await shot('joint_q_tail_back', { pose: { tail: -20 }, zoom: [2.2, -140, -250], label: 'хвост −20°' });
  writeFileSync(join(OUT, 'shots.json'), JSON.stringify(shots, null, 1));
  console.log(`кадров: ${shots.length} → ${OUT}`);
  if (errors.length) fail(errors[0]);
  cleanup();
  process.exit(0);
}
// покой и референс
await shot('rest', { label: 'покой' });
await shot('rest_ref', { ref: true, label: 'покой + pose 50%' });
// лицо: моргание и эмоции (крупно)
const headZ = [2.4, 0, -520];
await shot('face_neutral', { zoom: headZ, label: 'нейтрально' });
await shot('face_blink', { zoom: headZ, face: 'blink', label: 'моргание' });
await shot('face_hurt', { zoom: headZ, face: 'hurt', label: 'боль' });
await shot('face_joy', { zoom: headZ, face: 'joy', label: 'радость' });
// действия: ключевые позы
for (const [name, pose, extra] of [
  ['act_punch_wind', 'punchWind'], ['act_punch_hit', 'punchHit'], ['act_cast', 'castPush', { hands: 'open' }],
  ['act_crouch', 'crouch'], ['act_kneel', 'kneel'], ['act_fall', 'fallDown', { face: 'hurt' }],
  ['act_hurt', 'hurt', { face: 'hurt' }], ['act_joy', 'joy', { face: 'joy' }],
]) await shot(name, { pose, label: name.replace('act_', ''), ...(extra ?? {}) });
for (const ph of [0, 1.57, 3.14]) await shot(`walk_${ph}`, { walk: ph, label: `ходьба φ=${ph}` });
// щит (если есть у рига): блок — дальняя рука со щитом вперёд и вверх
if (await ev('!!rig2Lab.rig.nodes.shield')) {
  await shot('act_block', { pose: { armR: [-55, -75, 0], tr: 4, head: 4, hipY: 10 }, label: 'блок щитом' });
  await shot('rest_noshield', { shield: false, label: 'покой без щита' });
}
// посох (Naia): каст — ближняя ладонь и посох вперёд; покой без посоха
if (await ev('!!rig2Lab.rig.nodes.staff')) {
  await shot('act_staff', { pose: 'castPush', hands: 'open', label: 'каст с посохом' });
  await shot('rest_nostaff', { shield: false, label: 'покой без посоха' });
}
// лук (Thorne): взять тетиву, натяжение, отпуск (дрожь тетивы), лук alt, без лука
if (await ev('!!rig2Lab.rig.nodes.bow')) {
  await shot('act_bow_nock', { pose: 'bowNock', label: 'лук: взять тетиву' });
  await shot('act_bow_draw', { pose: 'bowDraw', label: 'лук: натяжение' });
  await shot('act_bow_release', { pose: { armR: [-74, -6, 0], armL: [28, -92, 0], tr: -8, head: -2, twang: 7 }, label: 'лук: отпуск, дрожь' });
  await shot('act_bow_draw_alt', { pose: 'bowDraw', bowAlt: true, label: 'натяжение, лук alt' });
  await shot('rest_bow_alt', { bowAlt: true, label: 'покой, лук alt' });
  await shot('rest_nobow', { shield: false, label: 'покой без лука' });
  await shot('zoom_bow_draw', { pose: 'bowDraw', zoom: [1.6, 60, -420], label: 'натяжение крупно' });
}
// гримуар и Nyx (Wren): закрыт/открыт, каст с книгой; Nyx спереди/сзади, крылья вверх/вниз
if (await ev('!!rig2Lab.rig.nodes.grimoire')) {
  await shot('act_book_cast', { pose: { armL: [-70, -15, -25], armR: [-70, -15, -25], tr: 3, head: 9, by: -24, br: -8, bx: -6 }, hands: 'open', book: 'open', label: 'каст: гримуар открыт' });
  await shot('rest_book_open', { book: 'open', label: 'гримуар открыт' });
  await shot('rest_nobook', { shield: false, label: 'без гримуара' });
  await shot('pet_front', { pet: 1.2, wing: 24, label: 'Nyx спереди, крылья вниз' });
  await shot('pet_back', { pet: -1.6, wing: -20, label: 'Nyx сзади, крылья вверх' });
  await shot('zoom_book', { zoom: [2.2, 160, -470], book: null, label: 'гримуар крупно' });
  await shot('zoom_book_open', { zoom: [2.2, 160, -470], book: 'open', label: 'гримуар открыт' });
  await shot('zoom_pet', { zoom: [2.2, 160, -470], pet: 0.25, wing: 24, label: 'Nyx у плеча, взмах' });
}
// корона и веер мечей (Vaelion): веер сложен / раскрывается (середина) / вспышка каста; корона на наклоне головы, крупно
if (await ev('!!rig2Lab.rig.fan')) {
  await shot('fan_in', { fanIn: 1, label: 'веер сложен (спрятан)' });
  await shot('fan_half', { fanIn: 0.45, label: 'веер раскрывается' });
  await shot('act_fan_cast', { pose: { armL: [-70, -15, -25], armR: [-70, -15, -25], tr: 3, head: 9, fanS: 10, cy: -12 }, hands: 'open', label: 'каст: веер шире, корона выше' });
  await shot('rest_nocrown', { crown: false, fanIn: 1, label: 'без короны и веера' });
  await shot('zoom_crown', { zoom: [2.2, 0, -560], label: 'корона крупно' });
  await shot('zoom_crown_tilt', { zoom: [2.2, 0, -560], pose: { head: 15, cy: -8 }, label: 'голова +15°: корона наполовину' });
  await shot('zoom_fan', { zoom: [1.3, 0, -520], label: 'веер крупно' });
}
// подол и волосы сзади на пружинах: крайние качания (цель пружины ±7° подол, ±10° волосы)
if (await ev('!!rig2Lab.rig.nodes.skirt')) {
  await shot('swing_back', { spring: { skirt: -7, hair: -10 }, label: 'подол −7°, волосы −10°' });
  await shot('swing_fwd', { spring: { skirt: 7, hair: 10 }, label: 'подол +7°, волосы +10°' });
}
// стыки крупно: покой и крайние углы суставов (данные — JOINTS в Rig2LabScene.js); щит скрыт — он закрывает руку
await shot('seam_rest_upper', { zoom: [1.8, 0, -340], shield: false, label: 'стыки: шея, плечи, локти, запястья' });
await shot('seam_rest_lower', { zoom: [2.2, 0, -150], shield: false, label: 'стыки: подол, колени' });
const joints = await ev(`(async () => (await import('./src/scenes/Rig2LabScene.js')).JOINTS)()`);
for (const j of joints) await shot(`joint_${j.id}`, { pose: j.pose, zoom: j.zoom, shield: false, label: j.label });

writeFileSync(join(OUT, 'shots.json'), JSON.stringify(shots, null, 1));
console.log(`кадров: ${shots.length} → ${OUT}`);
if (errors.length) fail(errors[0]);
cleanup();
process.exit(0);
