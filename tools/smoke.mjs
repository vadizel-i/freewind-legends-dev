// Дымовой тест (docs/TASK_techdebt.md ТД1): headless Chrome, любая ошибка консоли = провал.
//   node tools/smoke.mjs [--w 390] [--h 844] [--dpr 2] [--keep]
// Прогон 1: чистое сохранение → ?debug&mode=auto → выбор лидера → походы 1–4 (бой → итоги → сундук → лагерь,
//   следующий поход через Adventure → карточку похода) → Gear → лагерь.
// Прогон 2: ?lab — каждое действие стенда у каждого героя и врага по очереди.
// Кадры — tools/smoke_out/ (в .gitignore). Код выхода 0 — зелёно, 1 — провал.
// Сервер статики поднимает сам (порт случайный), Chrome — по пути ниже (CHROME=… переопределяет).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : def; };
const W = +arg('w', 390), H = +arg('h', 844), DPR = +arg('dpr', 2);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'tools', 'smoke_out');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const RUN_TIMEOUT_MS = 4 * 60 * 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

// ---------- статика ----------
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

// ---------- Chrome + CDP ----------
const port = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(join(tmpdir(), 'fwl-smoke-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run',
  '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--enable-gpu', 'about:blank'], { stdio: 'ignore' });
let list;
for (let i = 0; i < 50 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(200); } }
if (!list) { console.error('Chrome не запустился:', CHROME); cleanup(); process.exit(1); }
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map();
const errors = [];
const failNow = (msg) => { errors.push(msg); };
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails;
    failNow(`exception: ${d.exception?.description ?? d.text} (${d.url ?? ''}:${d.lineNumber})`);
  } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
    failNow(`console.error: ${m.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
  } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
    const en = m.params.entry;
    if (!/favicon/.test(en.url ?? '')) failNow(`log error: ${en.text} ${en.url ?? ''}`);
  }
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result;
  if (r?.exceptionDetails) throw new Error(`eval: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
  return r?.result?.value;
};
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(r.result.data, 'base64'));
};
function cleanup() { try { ws.close(); } catch { /* уже закрыт */ } proc.kill(); server.close(); try { rmSync(prof, { recursive: true, force: true }); } catch { /* занят */ } }
const fail = async (msg) => { console.error(`FAIL: ${msg}`); try { await shot('FAIL'); } catch { /* нет кадра */ } cleanup(); process.exit(1); };
const step = (s) => console.log(`• ${s}`);

// Ждём условие в странице; падаем по таймауту и при любой ошибке консоли
async function until(expr, what, ms = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (errors.length) await fail(errors[0]);
    if (await ev(expr)) return;
    await sleep(150);
  }
  await fail(`таймаут: ${what} (последнее значение: ${JSON.stringify(await ev(expr).catch((e) => String(e)))}; сцены: ${JSON.stringify(await ev('window.game?.scene.getScenes(true).map((s) => s.scene.key)').catch(() => null))})`);
}
const active = (key) => `GAME.scene.isActive('${key}')`;
const scene = (key) => `GAME.scene.getScene('${key}')`;

async function open(query, ready = 'GAME.scene.getScenes(true).some((s) => s.scene.key !== "Boot")') {
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: true });
  await send('Page.navigate', { url: 'about:blank' });   // старая игра выгружается целиком (иначе её GAME виден новой странице)
  await sleep(300);
  await send('Page.navigate', { url: BASE + query });
  await until(`(() => { try { if (window.game?.scene) window.GAME = window.game;   // до старта игры window.game — это <div id=game>
     return ${ready}; } catch { return false; } })()`, `загрузка ${query}`, 60000);
  await sleep(800);
  const zoomErr = await ev('window.cameraZoomErrors?.() ?? []');   // патч CameraManager (src/viewPatches.js): zoom всех камер = k
  if (zoomErr.length) await fail(`патч камер: ${zoomErr.join('; ')}`);
}

await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');

// =====================================================================================================
// Прогон 1: игровой цикл
// =====================================================================================================
const ONLY_LAB = arg('only', '') === 'lab';   // node tools/smoke.mjs --only lab — только прогон 2 (быстро)
if (!ONLY_LAB) {
step('прогон 1: цикл игры (чистое сохранение, ?mode=auto)');
await open('?debug');
await ev('localStorage.clear()');   // чистое сохранение: ключи игры живут на этом origin
await open('?debug&mode=auto');
await until(active('LeaderSelect'), 'экран выбора лидера');
await shot('01_leader_select');
await ev(`${scene('LeaderSelect')}.pick('aren')`);
await sleep(600);
await ev(`${scene('LeaderSelect')}.start()`);

// Итоги и сундук: тапы по сцене + нажатие кнопки «Continue / Later / Try again» (equip не трогаем — не нужно)
let assist = false;
async function playRun(n) {
  await until(active('Battle'), `бой, поход ${n}`, 20000);
  await sleep(2500);
  await shot(`run${n}_battle`);
  const t0 = Date.now();
  let shotResult = false;
  while (!(await ev(`${active('Camp')} && !${active('Result')}`))) {
    if (errors.length) await fail(errors[0]);
    if (Date.now() - t0 > RUN_TIMEOUT_MS) await fail(`таймаут: поход ${n} не дошёл до лагеря`);
    if (assist) await ev(`(() => { const b = ${scene('Battle')}; if (b?.state !== 'end') b.aliveEnemies().forEach((e) => e.damage(60)); })()`);
    if (await ev(active('Result'))) {
      if (!shotResult) { shotResult = true; await sleep(1500); await shot(`run${n}_result`); }
      await ev(`(() => {
        const r = ${scene('Result')};
        r.input.emit('pointerdown');   // nextTap: ульта, тапы по сундуку
        const b = r.children.list.find((o) => o.type === 'Container' && o.input?.enabled && o.label && /continue|later|try again/i.test(o.label.text));
        if (b && b.alpha > 0.9) b.emit('pointerdown');
      })()`);
    }
    await sleep(350);
  }
}

// Из лагеря в следующий поход: Adventure → карточка похода (карточки лежат в e.body; тап — pointerdown, как у сцены)
async function startFromCamp(n) {
  await until(`${scene('Camp')}.sys.isActive() && ${scene('Camp')}.joining.length === 0`, `лагерь перед походом ${n}`, 30000);
  await sleep(1200);
  await shot(`run${n}_camp`);
  await ev(`${scene('Camp')}.openExpedition()`);
  await until(`${active('Expedition')} && !${scene('Expedition')}.closing`, `выбор похода ${n}`, 10000);
  await sleep(900);
  await shot(`run${n}_expedition`);
  const q = `${scene('Expedition')}.body.list.filter((o) => o.type === 'Container' && o.input?.enabled)`;
  if (!(await ev(`${q}.length`))) await fail(`в выборе похода ${n} нет ни одной доступной карточки`);
  await ev(`${q}[0].emit('pointerdown')`);
}

for (let n = 1; n <= 4; n++) {
  let tries = 0;
  for (;;) {
    if (n > 1 || tries > 0) await startFromCamp(n);
    await playRun(n);
    const run = await ev('STATE.run');
    console.log(`  поход ${n}: STATE.run = ${run}, золото ${await ev('STATE.gold')}, вещей ${await ev('STATE.inventory.length')}`);
    if (run > n) break;                                   // победа: счётчик ушёл вперёд
    if (++tries >= 3) await fail(`поход ${n}: три поражения подряд в ?mode=auto`);
    // Страж (поход 3) в авто-режиме без искр не побеждается (герои гибнут или бой стоит) — это баланс, не поломка.
    // Для смоука включаем помощь: пока идёт бой, каждый опрос бьёт по живым врагам (Unit.damage), чтобы пройти цикл с наградами
    assist = true;
    console.log(`  поход ${n}: поражение, дальше с помощью по врагам, повтор ${tries}`);
  }
}

// Вещи и сундуки
const st = JSON.parse(await ev('JSON.stringify(STATE)'));
if (st.version !== 3) await fail(`STATE.version = ${st.version}, ждали 3`);
if (st.run < 5) await fail(`после четырёх походов STATE.run = ${st.run}`);
if (st.chests < 1) await fail('ни одного открытого сундука');
if (!st.inventory.length) await fail('инвентарь пуст после четырёх сундуков');

// Gear
step('Gear');
await until(`${scene('Camp')}.sys.isActive() && ${scene('Camp')}.joining.length === 0`, 'лагерь перед Gear', 20000);
await ev(`${scene('Camp')}.openGear()`);
await sleep(500);
if (!(await ev(active('Gear')))) await ev(`${scene('Camp')}.scene.launch('Gear')`);
await until(active('Gear'), 'экран Gear', 10000);
await sleep(1800);
await shot('05_gear');
await ev("GAME.scene.stop('Gear')");
await ev(`${scene('Camp')}.scene.restart()`);
await until(active('Camp'), 'возврат в лагерь', 10000);
await sleep(1800);
await shot('06_camp_final');

// Журнал событий: за прогон должны быть run_end и chest_open
const journal = await ev("(() => { try { return localStorage.getItem('freewind_events') || ''; } catch { return ''; } })()");
for (const name of ['run_end', 'chest_open', 'camp_enter']) if (!journal.includes(`"${name}"`) && !journal.includes(name)) await fail(`в журнале событий нет ${name}`);
if (errors.length) await fail(errors[0]);

// Миграция сейва: старый формат (v: 2) читается, а не сбрасывается
step('миграция сейва v2 → текущий');
await ev(`(() => {
  const k = 'freewind_save_v2', s = JSON.parse(localStorage.getItem(k));
  const { version, ...old } = s; old.v = 2; old.gold = 777;
  localStorage.setItem(k, JSON.stringify(old));
})()`);
await open('?debug&mode=auto');
await until(active('Camp'), 'лагерь после загрузки старого сейва', 30000);
const mig = JSON.parse(await ev('JSON.stringify(STATE)'));
if (mig.gold !== 777 || mig.version !== 3 || 'v' in mig) await fail(`миграция v2 сломана: gold=${mig.gold} version=${mig.version} v=${mig.v}`);
}

// =====================================================================================================
// Прогон 2: ?lab — все действия стенда
// =====================================================================================================
step('прогон 2: ?lab, все действия по очереди');
await open('?lab', "GAME.scene.isActive('Lab')");
await sleep(800);
const ids = await ev('Object.keys(' + scene('Lab') + '.units).filter((k) => ' + scene('Lab') + '.units[k].side === "hero")');
const actions = await ev('' + scene('Lab') + '.actions.filter((a) => a.run).map((a) => a.id)');
console.log(`  героев ${ids.length}, действий ${actions.length}`);
let played = 0;
for (const hero of ids) {
  await ev(`(() => { const l = ${scene('Lab')}; l.selected = '${hero}'; l.panel.render(); })()`);
  for (const a of actions) {
    if (errors.length) await fail(`${hero}/${a}: ${errors[0]}`);
    // play() ждёт окончания действия; сверху — таймаут, чтобы подвисшее действие не вешало прогон
    const ok = await ev(`Promise.race([${scene('Lab')}.play('${a}').then(() => true), new Promise((r) => setTimeout(() => r(false), 12000))])`);
    if (!ok) await fail(`${hero}/${a}: действие не завершилось за 12 с`);
    played++;
    await sleep(120);
  }
  await shot(`lab_${hero}`);
}
// Враги стенда: у каждого типа атака, шаг, удар по нему, выбывание
const types = await ev("import('/src/config.js').then((m) => Object.keys(m.CONFIG.enemies))");
for (const type of types) {
  await ev(`${scene('Lab')}.showEnemy('${type}')`);
  await sleep(500);
  for (const kind of ['attack', 'gait', 'hit', 'death']) {
    await ev(`${scene('Lab')}.enemyAction('${kind}')`);
    await sleep(1500);
    if (errors.length) await fail(`враг ${type}/${kind}: ${errors[0]}`);
  }
}
// Персонажи рига (ТД8): выбор с референсом поверх и все анимации архетипа одной кнопкой
const rigs = await ev("import('/src/config.js').then((m) => Object.keys(m.CONFIG.rig).filter((k) => m.CONFIG.rig[k]))");
for (const tex of rigs) {
  const u = await ev(`(() => { const l = ${scene('Lab')}; const u = l.showRig('${tex}'); l.panel.render(); return !!u; })()`);
  if (!u) { console.log(`  риг ${tex}: нет на стенде (нет записи в heroes/enemies)`); continue; }
  await sleep(400);
  const ok = await ev(`Promise.race([${scene('Lab')}.playArchetype().then(() => true), new Promise((r) => setTimeout(() => r(false), 40000))])`);
  if (!ok) await fail(`риг ${tex}: анимации архетипа не завершились за 40 с`);
  if (errors.length) await fail(`риг ${tex}: ${errors[0]}`);
  await shot(`lab_rig_${tex}`);
}
await shot('lab_final');
console.log(`  сыграно действий: ${played}`);
if (errors.length) await fail(errors[0]);

console.log('SMOKE OK');
cleanup();
process.exit(0);
