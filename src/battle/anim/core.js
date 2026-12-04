// Ядро: твины, слои позы, hit-stop, частицы, idle-слой и походка рига.
// Часть src/battle/anim/ (реэкспорт — index.js, оттуда же таблица действий по архетипам).

import { CONFIG } from '../../config.js';
import * as fx from '../fx.js';
import { rigZero, rigAdd, RIG_KEYS } from '../rig.js';

export const A = () => CONFIG.anim;
export const DEG = Math.PI / 180;

// ---------- Базовые помощники ----------

// Твин юнита: регистрируется в u.tw (для hit-stop), резолвится по окончании или остановке.
export function tw(u, cfg) {
  return new Promise((resolve) => {
    let t = null;
    const done = () => { if (t) u.tw.delete(t); resolve(); };
    t = u.scene.tweens.add({ ease: 'Sine.InOut', ...cfg, onComplete: done, onStop: done });
    u.tw.add(t);
  });
}

export const wait = (u, ms) => tw(u, { targets: { v: 0 }, v: 1, duration: ms });

// Поза частей рига: покой (все ключи в ноль) и твин слоя позы (rigAct — действие, rigReact — реакция).
export const RIG_REST = Object.fromEntries(RIG_KEYS.map((k) => [k, 0]));
export const rigTo = (u, pose, ms, ease = 'Sine.InOut', layer = u.rigAct) => tw(u, { targets: layer, ...pose, duration: ms, ease });
// То же с перекрытием: вторичные ключи (anim.rig.overlap: доля длительности) стартуют позже основных и
// догоняют к концу фазы — корпус идёт за ногами, рука и плащ за корпусом (их пружины дают ещё и перелёт).
export function rigToOverlap(u, pose, ms, ease = 'Sine.InOut', layer = u.rigAct) {
  if (!pose) return null;
  const O = A().rig.overlap, groups = new Map();
  for (const [k, v] of Object.entries(pose)) {
    const f = O[k.replace(/Y$/, '')] ?? 0;
    if (!groups.has(f)) groups.set(f, {});
    groups.get(f)[k] = v;
  }
  return Promise.all([...groups].map(([f, p]) =>
    tw(u, { targets: layer, ...p, delay: ms * f, duration: Math.max(1, ms * (1 - f)), ease })));
}
export const scalePose = (pose, k) => Object.fromEntries(Object.entries(pose).map(([key, v]) => [key, v * k]));

// Остановить твины слоя (например, react перед новой реакцией).
export function stopLayer(u, layer) {
  for (const t of u.scene.tweens.getTweensOf(layer)) t.stop();
}

// onImpact, который срабатывает ровно один раз: если действие прервали до контакта
// (например, способностью), урон всё равно наносится — числа геймплея не теряются.
export function once(fn) {
  let done = false;
  return () => { if (!done) { done = true; fn?.(); } };
}

// Прервать текущее действие и плавно вернуть позу (отброс, смена действия).
export function resetAct(u, ms = 160) {
  u.actToken++;
  u.depthBias = 0;
  u.rig?.setFront('armFront', false);
  stopLayer(u, u.act);
  stopLayer(u, u.rigAct);
  return Promise.all([
    tw(u, { targets: u.act, x: 0, oy: 0, sx: 1, sy: 1, rot: 0, duration: ms, ease: 'Quad.Out' }),
    u.rig ? rigTo(u, RIG_REST, ms, 'Quad.Out') : null,
    u.jelly ? tw(u, { targets: u.jelly.s, spread: 0, duration: ms, ease: 'Quad.Out' }) : null,
  ]);
}

// Hit-stop: оба участника замирают (твины на паузе, idle-часы стоят).
export function hitStop(units, ms) {
  const list = units.filter((u) => u && u.root.active);
  if (!list.length || ms <= 0) return;
  const paused = [];
  for (const u of list) {
    u.freezeMs = Math.max(u.freezeMs, ms);
    for (const t of u.tw) if (!t.isPaused()) { t.pause(); paused.push(t); }
  }
  list[0].scene.time.delayedCall(ms, () => paused.forEach((t) => t.isPaused() && t.resume()));
}

// Частицы с общим потолком на сцену (мягкое свечение; add=false — обычный режим, для пыли).
const canSpawn = fx.canSpawn;
export function particle(scene, x, y, r, color, alpha, depth, tween, add = true) {
  const size = r * 2.6;
  const base = size / 64;
  const t = typeof tween.scale === 'number' ? { ...tween, scale: base * tween.scale } : tween;
  return fx.puff(scene, 'fx_glow', x, y, { size, tint: color, alpha, depth, add }, t);
}

// Частица любой формы (make создаёт объект), с тем же потолком.
export function particleShape(scene, make, tween) {
  if (!canSpawn(scene)) return null;
  scene.__particles++;
  const p = make();
  scene.tweens.add({
    ease: 'Quad.Out', ...tween, targets: p,
    onComplete: () => { p.destroy(); scene.__particles--; },
  });
  return p;
}

export function dust(u, n = 3) {
  const s = u.scene;
  for (let i = 0; i < n; i++) {
    const back = -u.facingDir * Phaser.Math.Between(4, 22) * u.rowScale;
    particle(s, u.x + back, u.y - 2, Phaser.Math.Between(5, 9) * u.rowScale, 0xd8bf94, 0.6, u.y - 1, {
      x: u.x + back * 2, y: u.y - Phaser.Math.Between(8, 18), scale: 1.8, alpha: 0, duration: Phaser.Math.Between(360, 520),
    }, false);
  }
}

// Точки на теле юнита в мире.
export function handPoint(u) {
  const tip = u.tipWorld;
  if (tip) return tip; // снаряды и свечение — из навершия оружия
  const hand = u.sp.hand; // точка броска в долях текстуры (дух — лапки)
  if (hand) return u.worldOf(u.body, hand.x * u.body.width, hand.y * u.body.height);
  const c = A().cast;
  return { x: u.x + u.act.x + u.facingDir * u.height * c.handX, y: u.y + u.act.oy - u.height * c.handY };
}
export function chestPoint(u) {
  return { x: u.x + u.act.x + u.react.x, y: u.y - u.height * 0.5 };
}

// ---------- Idle-слой (процедурный) ----------

export function setIdle(u, mode, blendMs = 220) {
  if (u.idle.mode === mode) return Promise.resolve();
  if (u.rig) {
    const W = walkCfg(u);
    // Ходьба из полного покоя стартует с нейтральной фазы (ноги вместе, нога A начинает перенос), без рывка;
    // если ходьба ещё не успела затухнуть — фаза продолжается
    if (mode === 'step') {
      if (u.idle.blend >= 1) u.walkClock = (-u.phase / (Math.PI * 2)) * A().step.periodMs * u.tempo;
      blendMs = W.startMs;
    } else if (u.idle.mode === 'step' && mode === u.defaultIdle) blendMs = W.stopMs;
  }
  // Разворот незаконченного перехода (ходьба ↔ покой туда-обратно): продолжаем с той же смеси, без скачка позы
  const b = u.idle.blend;
  const reverse = b < 1 && u.idle.prev === mode;
  u.idle.prev = u.idle.mode;
  u.idle.mode = mode;
  u.idle.blend = reverse ? 1 - b : 0;
  u.scene.tweens.killTweensOf(u.idle);
  return new Promise((res) => u.scene.tweens.add({
    targets: u.idle, blend: 1, duration: reverse ? Math.max(60, blendMs * b) : blendMs,
    ease: reverse ? 'Sine.Out' : 'Sine.InOut', onComplete: res,
  }));
}

export const idle = (u, mode = u.defaultIdle) => setIdle(u, mode);
export const step = (u) => setIdle(u, 'step', 260);

const ZERO = () => ({ oy: 0, sx: 1, sy: 1, rot: 0, shadow: 1 });

function modeOffsets(u, mode) {
  const o = ZERO();
  if (!mode || mode === 'none') return o;
  const c = mode === 'step' ? A().step : A().idle[mode];
  if (!c) return o;
  const ph = (u.idleClock / (c.periodMs * u.tempo)) * Math.PI * 2 + u.phase;
  const s = Math.sin(ph);
  switch (mode) {
    case 'breath': {
      const k = 0.5 + 0.5 * s;
      o.sy = 1 + c.sy * k;
      o.sx = 1 + c.sx * k;
      o.rot = c.leanDeg * DEG * Math.sin(ph * 0.5);
      break;
    }
    case 'jelly':
      if (u.jelly) break;   // колыхание делает сетка (jelly.js)
      o.sx = 1 + c.amp * s;
      o.sy = 1 - c.amp * s;
      break;
    case 'sway':
      // У рига корпус качается вокруг бедра, ноги стоят (rigIdleInto)
      if (u.rig) break;
      o.rot = c.leanDeg * DEG * s;
      o.oy = -c.oy * Math.abs(Math.cos(ph));
      break;
    case 'hover':
      o.oy = -c.base - c.oy * (0.5 + 0.5 * s);
      o.sy = 1 + c.sy * s;
      o.shadow = c.shadowAlpha;
      break;
    case 'step': {
      if (u.rig) { rigWalkGlobal(u, o, c); break; }
      const a = Math.abs(Math.sin(ph));
      o.oy = -c.lift * a;
      o.rot = c.leanDeg * DEG + c.wobbleDeg * DEG * Math.sin(ph);
      o.sy = 1 - c.squash * (1 - a);
      o.sx = 1 + c.squash * 0.6 * (1 - a);
      // Пыль в момент касания земли (каждые dustEvery шагов)
      const n = Math.floor(ph / Math.PI);
      if (n !== u.lastStep) {
        u.lastStep = n;
        if (n % c.dustEvery === 0) dust(u, 2);
      }
      break;
    }
  }
  return o;
}

// ---------- Поза частей рига ----------

// Ходьба и покой рига: общие числа anim.rig.walk/idle + поправки персонажа (config.rig.<юнит>.walk/idle)
const walkCfg = (u) => (u.rigCfg?.walk ? { ...A().rig.walk, ...u.rigCfg.walk } : A().rig.walk);
const idleCfg = (u) => (u.rigCfg?.idle ? { ...A().rig.idle, ...u.rigCfg.idle } : A().rig.idle);
// Поза действия для рига: своя у персонажа (config.rig.<юнит>.poses[name]) или общая
export const rigPoseOf = (u, name, common) => u.rigCfg?.poses?.[name] ?? common;

// Поворот оружия (рад) так, чтобы на экране его наклон был deg (° от покоя, + вперёд): у рига оружие в кулаке
// armFront уже повернулось вместе с рукой на armFollow × armP° (вперёд = против часовой), это вычитаем.
export const holdsInArm = (u) => u.rig?.holder?.cfg.role === 'armFront';
export const staffRot = (u, deg, armP = 0) => (holdsInArm(u) ? deg + (u.wcfg.armFollow ?? 1) * armP : deg) * DEG;
// Поза каста посохом: у рига с кулаком — фазы из anim.staffCast.rig (или свои rig.<юнит>.poses.staffCast)
export const castPose = (u) => (holdsInArm(u) ? rigPoseOf(u, 'staffCast', A().staffCast.rig) : null);

// Вспышка навершия в момент выброса: мягкое ядро и кольцо (без резкого белого)
export function tipFlash(u, tint, core) {
  const c = A().staffCast.flash, s = u.scene, p = u.tipWorld;
  if (!p) return;
  fx.puff(s, 'fx_glow', p.x, p.y, { size: c.size * 0.4, tint: core, alpha: c.alpha, depth: 6002 },
    { scale: c.size / 64, alpha: 0, duration: c.ms, ease: 'Quad.Out' });
  fx.ring(s, p.x, p.y, { size: c.ringSize, tint, alpha: c.alpha * 0.8, ms: c.ms + 80 });
}

// Скорость часов ходьбы: в марше привязана к скорости фона (в начале и конце медленнее), иначе 1
export function gaitRate(u) {
  const st = u.scene.stage;
  if (!st?.marching) return 1;
  return Phaser.Math.Linear(A().rig.walk.minRate, 1, st.speedNorm ?? 1);
}

// Итоговая поза частей: idle/ходьба (io.rig) + действие + реакция
export function rigPose(u, io) {
  const P = rigZero(u.rigP);
  if (io.rig) rigAdd(P, io.rig);
  rigAdd(P, u.rigAct);
  rigAdd(P, u.rigReact);
  return P;
}

export function idleOffsets(u) {
  const cur = modeOffsets(u, u.idle.mode);
  const b = u.idle.blend;
  const blend = b < 1 && u.idle.prev;
  const p = blend ? modeOffsets(u, u.idle.prev) : null;
  if (u.rig) {
    // Поза частей: текущий режим в u.rigA, предыдущий в u.rigB, при переходе смешиваются
    rigIdleInto(u, u.idle.mode, u.rigA);
    if (blend) {
      rigIdleInto(u, u.idle.prev, u.rigB);
      for (const k of RIG_KEYS) u.rigA[k] = Phaser.Math.Linear(u.rigB[k], u.rigA[k], b);
    }
    cur.rig = u.rigA;
  }
  if (!blend) return cur;
  const L = Phaser.Math.Linear;
  return { oy: L(p.oy, cur.oy, b), sx: L(p.sx, cur.sx, b), sy: L(p.sy, cur.sy, b), rot: L(p.rot, cur.rot, b), shadow: L(p.shadow, cur.shadow, b), rig: cur.rig };
}

// Фаза ходьбы рига: часы идут со скоростью марша (Unit.walkClock), цикл = step.periodMs
function walkPhase(u) {
  return (u.walkClock / (A().step.periodMs * u.tempo)) * Math.PI * 2 + u.phase;
}

// Фаза ноги с перекосом: перенос вперёд (cos > 0) быстрее, опора медленнее (skew 0 — чистый синус)
const legPhase = (ph, skew) => ph + skew * Math.sin(ph);
// Вес на постановке: острый пик чуть после того, как ступня встала (нога A — sin ψ = 1 на переднем краю)
function plantPulse(ph, W) {
  const f = (x) => Math.pow(Math.max(0, Math.sin(x)), W.squashPow);
  const lag = W.plantLag * Math.PI * 2;
  return f(legPhase(ph - lag, W.skew)) + f(legPhase(ph - lag + Math.PI, W.skew));
}

// Ходьба, общая часть: корпус на ногах не прыгает, только squash в момент постановки (ступня встала —
// ног не видно под телом) и пыль. Подскоки и качание частей — в rigIdleInto.
function rigWalkGlobal(u, o) {
  const W = walkCfg(u);
  const ph = walkPhase(u);
  // Постановки ступней — на крайних точках шага, два за цикл; вес приходит чуть позже касания
  const plant = plantPulse(ph, W);
  o.sy = 1 - W.squash * plant;
  o.sx = 1 + W.squash * 0.6 * plant;
  const n = Math.floor((ph + Math.PI / 2) / Math.PI);
  if (n !== u.lastStep) {
    u.lastStep = n;
    if (n % W.dustEvery === 0) dust(u, 2);
  }
}

// Поза частей в покое и при ходьбе → out (плоский объект ключей рига)
function rigIdleInto(u, mode, out) {
  rigZero(out);
  if (mode === 'step') {
    const W = walkCfg(u), ph = walkPhase(u), TAU = Math.PI * 2;
    // Ноги в противофазе, с перекосом фазы: перенос быстрее опоры. Нога в переносе (cos ψ > 0) приподнята,
    // подъём — плавный горб cos^liftPow (без излома на отрыве и постановке)
    const pa = legPhase(ph, W.skew), pb = legPhase(ph + Math.PI, W.skew);
    out.legA = W.legDeg * Math.sin(pa);
    out.legB = W.legDeg * Math.sin(pb);
    out.legAY = -W.lift * Math.pow(Math.max(0, Math.cos(pa)), W.liftPow);
    out.legBY = -W.lift * Math.pow(Math.max(0, Math.cos(pb)), W.liftPow);
    // Два подскока за цикл: корпус выше всего в момент переноса ноги, ниже всего на постановке. Бёдра опускаются
    // ровно настолько, насколько укорачивает ногу наклон (L·(1−cos θ)) — стоящая ступня остаётся на земле.
    // Подскок корпуса чуть отстаёт от ног (bobLag), качание корпуса — ещё позже (wobbleLag): перекрытие движений.
    const s = Math.sin(pa), sb = Math.sin(legPhase(ph - W.bobLag * TAU, W.skew));
    out.ty = W.legLenPx * (1 - Math.cos(W.legDeg * Math.abs(s) * DEG)) - W.bob * (1 - Math.abs(sb));
    out.tr = W.leanDeg + W.wobbleDeg * Math.sin(ph - W.wobbleLag * TAU);
    out.armBack = W.armDeg * Math.sin(ph - W.armLag * TAU);   // в противофазе ноге B, с запаздыванием
    out.armFront = -W.armFrontDeg * Math.sin(ph - W.armLag * TAU); // рука со щитом — слабее, в противофазе задней
    out.cape = -W.capeBack + W.capeDeg * Math.sin(ph - W.capeLag * TAU);
    // Подол мантии (Naia): качается за шагом, с запаздыванием и пружиной (anim.rig.spring.hem)
    out.hem = -W.hemBack + W.hemDeg * Math.sin(ph - W.hemLag * TAU);
  } else if (mode === 'sway') {
    // Покой кабана: корпус качается вокруг бедра и чуть приседает (ступни на месте: ноги опускаются обратно),
    // руки отстают от корпуса (swayArmLag), задняя — чуть позже передней
    const c = A().idle.sway, I = idleCfg(u);
    const ph = (u.idleClock / (c.periodMs * u.tempo)) * Math.PI * 2 + u.phase;
    out.tr = c.leanDeg * Math.sin(ph);
    out.ty = c.oy * (1 - Math.abs(Math.cos(ph)));
    out.legAY = out.legBY = -out.ty;
    out.armFront = -I.swayArmDeg * Math.sin(ph - I.swayArmLag);
    out.armBack = -I.swayArmDeg * Math.sin(ph - I.swayArmLag - 0.5);
  } else if (mode === 'breath') {
    const I = idleCfg(u), t = u.idleClock / u.tempo;
    out.armBack = I.armDeg * Math.sin((t / I.armMs) * Math.PI * 2 + u.phase);
    out.cape = I.capeDeg * Math.sin((t / I.capeMs) * Math.PI * 2 + u.phase + 1.3);
    out.armFront = I.armFrontDeg * Math.sin((t / I.armMs) * Math.PI * 2 + u.phase + 2.1);
    out.hem = I.hemDeg * Math.sin((t / I.capeMs) * Math.PI * 2 + u.phase + 0.6);
  }
}


// ---------- Ближняя атака (воин) ----------

// Смазанный след кулака [ПРЕДЛОЖЕНИЕ]: два мягких штриха от точки замаха к точке контакта, гаснут за smearMs
export function smear(s, from, to, depthY, c) {
  const g = s.add.graphics().setDepth(depthY + 8);
  const ADD = Phaser.BlendModes.ADD;
  g.setBlendMode(ADD);
  const k = c.smearLen, sx = to.x + (from.x - to.x) * k, sy = to.y + (from.y - to.y) * k;
  g.lineStyle(c.smearWidth, 0xfff6dc, c.smearAlpha).lineBetween(sx, sy, to.x, to.y);
  g.lineStyle(c.smearWidth * 0.5, 0xffffff, c.smearAlpha * 0.8).lineBetween(sx, sy - 2, to.x, to.y - 2);
  s.tweens.add({ targets: g, alpha: 0, duration: c.smearMs, ease: 'Quad.Out', onComplete: () => g.destroy() });
}

// ---------- Каст (лидер, маг) ----------

// Держать картинку на навершии оружия, пока она жива
export function stickToTip(u, img) {
  const s = u.scene;
  const fn = () => { const t = u.tipWorld; if (t && img.active) img.setPosition(t.x, t.y); };
  s.events.on('postupdate', fn);
  img.once('destroy', () => s.events.off('postupdate', fn));
  fn();
}

// Вернуть оружие в покой (после прерывания или выбывания)
export function resetWeapon(u, ms = 200) {
  stopLayer(u, u.wpn);
  return tw(u, { targets: u.wpn, x: 0, y: 0, rot: 0, s: 1, duration: ms, ease: 'Back.Out' });
}
