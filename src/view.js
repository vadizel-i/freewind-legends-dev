import { CONFIG } from './config.js';
import { gameHeightFor } from './battle/layout.js';

// Резкость на DPR>1 (BACKLOG → «Вернули»): канвас рендерится в k раз крупнее логического 720×H,
// камеры всех сцен смотрят на прежний мир 720×H с zoom k. Вся раскладка, тапы и твины — в логических координатах.
// k = clamp(ширина канваса на экране в CSS px × DPR / 720, 1, kMax): канвас ≈ 1:1 с пикселями экрана,
// на ПК (DPR 1, канвас ýже 720 CSS px) k = 1 и лишних затрат нет. Ширина игры 720·k — целое число.
export const VIEW = { k: 1, H: 0, bake: 1 };

// Отладка: ?k=1.5 — принудительный k (замеры FPS), ?k=1 — как до DPR.
const forced = parseFloat(new URLSearchParams(location.search).get('k'));

export function kFor(cssW, cssH, logicalH) {
  const V = CONFIG.view;
  if (forced > 0) return Math.round(V.width * forced) / V.width;
  const dispW = Math.min(cssW, cssH * V.width / logicalH);   // Scale.FIT: ширина канваса на экране, CSS px
  const k = Phaser.Math.Clamp(dispW * (window.devicePixelRatio || 1) / V.width, 1, V.kMax);
  return Math.round(V.width * k) / V.width;
}

// Потолок k для текущей сцены (бой — kBattle, см. ниже); Infinity — без потолка (UI-сцены).
VIEW.cap = Infinity;

// Размер игры под текущее окно с учётом потолка; меняет game size, только если он изменился.
export function viewSizeFor(game) {
  const h = gameHeightFor(window.innerWidth, window.innerHeight);
  const k = Math.max(1, Math.min(kFor(window.innerWidth, window.innerHeight, h), VIEW.cap));
  return applyView(h, Math.round(CONFIG.view.width * k) / CONFIG.view.width);
}
export function resizeGame(game, refresh = false) {
  const { width, height } = viewSizeFor(game);
  if (width !== game.scale.gameSize.width || height !== game.scale.gameSize.height) game.scale.setGameSize(width, height);
  else if (refresh) game.scale.refresh();
}

// ---------- Бой: защита FPS ----------
// В бою k не выше kBattle (запоминается на устройстве). Если FPS боя ниже minFps (60 − 15%), k боя — ступенью вниз
// (× step, не ниже 1). UI-сцены (лагерь, Gear, выбор похода) остаются на полном k. config.view.battle.
const LS_KEY = 'fwl_kBattle';
const kBattleSaved = () => { try { return parseFloat(localStorage.getItem(LS_KEY)) || Infinity; } catch { return Infinity; } };

export class BattleView {
  constructor(scene) {
    this.scene = scene;
    this.cfg = CONFIG.view.battle;
    this.t = 0; this.frames = 0; this.acc = 0;
    this.setCap(Math.min(this.cfg.kMax, kBattleSaved()));
    // После выхода из боя — полный k; размер меняем на следующем кадре, когда сцена боя уже сняла свои слушатели
    // (иначе её onResize успевает раскладывать уничтоженные объекты). Если следом снова бой — он сам поставит свой потолок.
    scene.events.once('shutdown', () => {
      VIEW.cap = Infinity;
      scene.game.events.once('prestep', () => resizeGame(scene.game));
    });
  }

  setCap(cap) {
    VIEW.cap = forced > 0 ? Infinity : cap;   // ?k= — замер без защиты
    resizeGame(this.scene.game);
  }

  // Каждый кадр боя (только пока идёт сражение и вкладка видна).
  // Время — сырое (loop.rawDelta, без сглаживания Phaser); кадр длиннее 250 мс (пауза сцены под кат-ином,
  // свёрнутая вкладка) обнуляет окно, чтобы не принять паузу за тормоза.
  tick() {
    const C = this.cfg, delta = this.scene.game.loop.rawDelta;
    if (forced > 0 || VIEW.k <= 1 || document.hidden) return;
    if (delta > 250) { this.frames = 0; this.acc = 0; return; }
    this.t += delta;
    if (this.t < C.warmupMs) return;
    this.frames++; this.acc += delta;
    if (this.acc < C.windowMs) return;
    const fps = this.frames * 1000 / this.acc;
    this.frames = 0; this.acc = 0;
    if (fps >= C.minFps) return;
    const from = VIEW.k, to = Math.max(1, Math.round(CONFIG.view.width * from * C.step) / CONFIG.view.width);
    try { localStorage.setItem(LS_KEY, String(to)); } catch { /* без сохранения */ }
    console.info(`[view] FPS боя ${fps.toFixed(1)} < ${C.minFps}: k боя ${from.toFixed(3)} → ${to.toFixed(3)}`);
    this.t = 0;   // новая разминка после смены размера
    this.setCap(to);
  }
}

// Размер игры (в px канваса) под логическую высоту и k; запоминает VIEW.
export function applyView(logicalH, k) {
  VIEW.k = k;
  const w = Math.round(CONFIG.view.width * k), h = Math.round(logicalH * k);
  VIEW.H = h / k;
  return { width: w, height: h };
}

// Логический размер экрана сцены (вместо scene.scale.width/height).
export const viewW = () => CONFIG.view.width;
export const viewH = () => VIEW.H;

// Камеры: zoom k, центр на середине логического мира. Ставится на каждую новую камеру и после ресайза.
// zoomMul — логический зум (эффекты: вход босса, удар ульты), см. setCamZoom.
export function fitCamera(cam) {
  cam.zoom = VIEW.k * (cam.zoomMul ?? 1);
  cam.centerOn(CONFIG.view.width / 2, VIEW.H / 2);
}

// Логический зум камеры для эффектов: 1 = обычный вид. Объект-прокси для твинов: { zoom } в логических единицах.
export function camZoom(cam) {
  return {
    get zoom() { return cam.zoomMul ?? 1; },
    set zoom(z) { cam.zoomMul = z; cam.zoom = VIEW.k * z; },
  };
}

// Один раз до создания игры: патчи CameraManager (zoom k на всех камерах) и Shake (амплитуда в логических px).
export function installViewPatches() {
  const CM = Phaser.Cameras.Scene2D.CameraManager.prototype;
  const add = CM.add, onResize = CM.onResize;
  CM.add = function (...a) { const cam = add.apply(this, a); fitCamera(cam); return cam; };
  CM.onResize = function (...a) { onResize.apply(this, a); this.cameras.forEach(fitCamera); };
  // Shake: смещение = intensity × ширина игры (720·k) × zoom (k) в единицах мира → делим на k², чтобы было как при k = 1
  const Shake = Phaser.Cameras.Scene2D.Effects.Shake.prototype, start = Shake.start;
  Shake.start = function (d, i, ...a) {
    const kk = VIEW.k * VIEW.k;
    if (typeof i === 'number') i /= kk;
    else if (i) i = { x: i.x / kk, y: i.y / kk };
    return start.call(this, d, i, ...a);
  };
}
