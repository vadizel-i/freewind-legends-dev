// Ближний бой: melee, punch, lunge, bruteSmash, shieldBash (+ ударная волна щита).
// Часть src/battle/anim/ (реэкспорт — index.js, оттуда же таблица действий по архетипам).

import { CONFIG } from '../../config.js';
import * as fx from '../fx.js';
import * as sfx from '../../audio/sfx.js';
import { A, DEG, RIG_REST, dust, hitStop, once, particle, resetWeapon, rigPoseOf, rigTo, rigToOverlap, smear, stopLayer, tw, wait } from './core.js';

// Длина рывка до контакта: зазор между краями силуэтов + bite (заход внутрь), не больше maxDash.
// Милишник стоит в контакте (BattleScene), поэтому рывок короткий; без цели — maxDash / 2.
function dashLen(u, target, c) {
  if (!target || !u.edgeGapTo) return c.maxDash / 2;
  return Phaser.Math.Clamp(u.edgeGapTo(target) + c.bite, 0, c.maxDash);
}

export async function melee(u, { target, onImpact, power = 1 } = {}) {
  const c = A().melee, a = u.act, d = u.facingDir;
  const token = ++u.actToken;
  const impact = once(onImpact);
  u.depthBias = 1;
  const dash = dashLen(u, target, c);
  // Подготовка: присед и замах назад
  await tw(u, { targets: a, x: -d * c.windupBack, sy: 1 - c.windupSquash, sx: 1 + c.windupSquash * 0.6, rot: -c.leanDeg * DEG * 0.6, duration: c.windupMs, ease: 'Quad.Out' });
  if (token !== u.actToken) return impact();
  // Рывок до контакта с растяжением
  await tw(u, { targets: a, x: d * dash, sx: 1 + c.stretch, sy: 1 - c.stretch * 0.5, rot: c.leanDeg * DEG, duration: c.dashMs, ease: 'Quad.In' });
  if (token !== u.actToken) return impact();
  // Дуга удара до цели, onImpact в кадр контакта
  await slash(u, target, power, impact);
  if (token !== u.actToken) return;
  // Возврат с перелётом и оседанием
  await tw(u, { targets: a, x: -d * c.overshoot, sx: 1, sy: 1, rot: -c.leanDeg * DEG * 0.25, duration: c.returnMs, ease: 'Cubic.Out' });
  if (token === u.actToken) u.depthBias = 0;
  if (token !== u.actToken) return;
  await Promise.all([
    tw(u, { targets: a, x: 0, rot: 0, duration: c.settleMs, ease: 'Sine.Out' }),
    tw(u, { targets: a, sy: 1 - c.settleSquash, duration: c.settleMs / 2, yoyo: true, ease: 'Sine.InOut' }),
  ]);
}

function slash(u, target, power, onImpact) {
  const c = A().melee, s = u.scene, d = u.facingDir;
  const fromX = u.x + u.act.x + d * u.height * 0.18;
  const toX = target ? target.x : fromX + d * 100;
  const cx = (fromX + toX) / 2;
  const cy = u.y - u.height * 0.45;
  const r = Math.max(c.arcRadius, Math.abs(toX - fromX) / 2 + 12) * power;
  // Замах сверху-сзади вниз-вперёд
  const a0 = d > 0 ? -110 * DEG : -70 * DEG;
  const sweep = d > 0 ? 140 * DEG : -140 * DEG;
  const g = s.add.graphics().setDepth(Math.max(u.y, target?.y ?? 0) + 5);
  const st = { p: 0 };
  let hit = false;
  return new Promise((res) => {
    const t = s.tweens.add({
      targets: st, p: 1, duration: c.arcMs, ease: 'Cubic.Out',
      onUpdate: () => {
        g.clear();
        const end = a0 + sweep * st.p;
        const start = a0 + sweep * Math.max(0, st.p - 0.45);
        for (let i = 0; i < 3; i++) {
          g.lineStyle(c.arcWidth * power * (1 - i * 0.3), i === 0 ? 0xfff6dc : CONFIG.colors.gold, 0.85 - i * 0.25);
          g.beginPath();
          g.arc(cx, cy, r - i * 6, start, end, d < 0);
          g.strokePath();
        }
        if (!hit && st.p >= c.impactAt) { hit = true; onImpact?.(); }
      },
      onComplete: () => {
        u.tw.delete(t);
        if (!hit) onImpact?.();
        s.tweens.add({ targets: g, alpha: 0, duration: 140, ease: 'Quad.Out', onComplete: () => g.destroy() });
        res();
      },
    });
    u.tw.add(t);
  });
}

// ---------- Удар кулаком (лидер без оружия, SPEC §14, config.anim.punch) ----------
// Замах: присед, корпус назад, кулак (armFront) уходит за корпус, короткая пауза; выпад: задняя нога толкает (пыль),
// корпус разворачивается за кулаком, рука выпрямляется ровно к кадру контакта (без пружины: armSpring = false);
// контакт: hit-stop обоих, кольцо, звёздочки, след кулака, onImpact (враг получает squash и отброс в anim.hit);
// follow-through: корпус и рука доходят дальше, затем отдача и оседание. Позы — config.anim.punch.rig
// (или свои config.rig.<юнит>.poses.punch).
export async function punch(u, { target, onImpact, power = 1 } = {}) {
  const c = A().punch, a = u.act, d = u.facingDir, s = u.scene;
  const token = ++u.actToken;
  const impact = once(onImpact);
  u.depthBias = 1;
  const R = u.rig ? rigPoseOf(u, 'punch', c.rig) : null;
  const rg = (pose, ms, ease) => (R ? rigToOverlap(u, pose, ms, ease) : null);
  const dash = dashLen(u, target, c);
  const done = () => { if (token === u.actToken) u.depthBias = 0; u.rig?.setFront('armFront', false); u.rig?.setSpring('armFront', null); };
  u.rig?.setFront('armFront', true);   // рука-кулак поверх торса, иначе её не видно за грудью
  if (c.armSpring !== undefined) u.rig?.setSpring('armFront', c.armSpring);
  // 1. Замах: присед, корпус и кулак назад, держим holdMs
  await Promise.all([
    tw(u, { targets: a, x: -d * c.back, sy: 1 - c.crouch, sx: 1 + c.crouch * 0.6, rot: -c.windupLeanDeg * DEG, duration: c.windupMs, ease: 'Quad.Out' }),
    rg(R?.windup, c.windupMs, 'Sine.InOut'),
  ]);
  if (token !== u.actToken) { done(); return impact(); }
  await wait(u, c.holdMs);
  if (token !== u.actToken) { done(); return impact(); }
  // 2. Выпад до контакта: задняя нога толкает (пыль у ноги), корпус вперёд, кулак летит
  const from = u.rig?.fistWorld() ?? null;
  dust(u, c.dust);
  await Promise.all([
    tw(u, { targets: a, x: d * dash, sx: 1 + c.stretch, sy: 1 - c.stretch * 0.5, rot: c.leanDeg * DEG, duration: c.thrustMs, ease: 'Quad.In' }),
    rg(R?.thrust, c.thrustMs, 'Quad.Out'),
  ]);
  if (token !== u.actToken) { done(); return impact(); }
  // 3. Контакт: hit-stop обоих, кольцо, звёздочки, след кулака, глухой слой звука
  const p = { x: u.x + a.x + d * u.height * 0.42, y: u.y - u.height * 0.5 };
  hitStop([u, target], c.hitStopMs);
  fx.ring(s, p.x, p.y, { size: c.ringSize * power, tint: 0xfff6dc, ms: c.ringMs });
  fx.stars(s, p.x, p.y, c.stars, { tint: CONFIG.colors.goldLight, size: 22 });
  const to = u.rig?.fistWorld();
  if (from && to) smear(s, from, to, u.y + 6, c);
  if (c.sfx) sfx.play(c.sfx.name, { volume: c.sfx.volume, rate: Phaser.Math.FloatBetween(...c.sfx.rate) });
  if (c.sfxLayer) sfx.play(c.sfxLayer.name, { volume: c.sfxLayer.volume, rate: Phaser.Math.FloatBetween(...c.sfxLayer.rate) });
  impact();
  // 4. Follow-through: корпус и рука идут чуть дальше контакта (после hit-stop)
  await Promise.all([
    tw(u, { targets: a, x: d * (dash + c.follow), rot: (c.leanDeg + c.followLeanDeg) * DEG, sx: 1 + c.stretch * 0.4, sy: 1 - c.stretch * 0.2, duration: c.followMs, ease: 'Quad.Out' }),
    rg(R?.follow, c.followMs, 'Quad.Out'),
  ]);
  if (token !== u.actToken) { done(); return; }
  // 5. Отдача и оседание
  await Promise.all([
    tw(u, { targets: a, x: -d * c.overshoot, sx: 1, sy: 1, rot: 0, duration: c.returnMs, ease: 'Cubic.Out' }),
    rg({ ...RIG_REST, ...R?.back }, c.returnMs, 'Cubic.Out'),
  ]);
  if (token !== u.actToken) return;
  done();
  await Promise.all([
    tw(u, { targets: a, x: 0, duration: c.settleMs, ease: 'Sine.Out' }),
    tw(u, { targets: a, sy: 1 - c.settleSquash, duration: c.settleMs / 2, yoyo: true, ease: 'Sine.InOut' }),
    rg(RIG_REST, c.settleMs, 'Sine.InOut'),
  ]);
}

// heavy (def.heavy, кабан) — числа из anim.lungeHeavy: наклон, пыль, тряска, сильный отброс цели.
export async function lunge(u, { target, onImpact } = {}) {
  const heavy = !!u.def.heavy;
  const c = heavy ? A().lungeHeavy : A().lunge, a = u.act, d = u.facingDir;
  const lean = (c.leanDeg ?? 0) * DEG;
  const token = ++u.actToken;
  const impact = once(onImpact);
  await tw(u, { targets: a, x: -d * c.back, rot: -lean, sy: 1 - c.squash, sx: 1 + c.squash, duration: c.windupMs, ease: heavy ? 'Sine.InOut' : 'Quad.Out' });
  if (token !== u.actToken) return impact();
  await tw(u, { targets: a, x: d * dashLen(u, target, c), oy: -c.hop, rot: lean, sy: 1 + c.squash, sx: 1 - c.squash * 0.7, duration: c.dashMs, ease: 'Quad.In' });
  if (heavy) {
    u.heavyHit = { knockMul: c.knockMul, squashMul: c.squashMul };
    dust(u, c.dust);
    u.scene.cameras.main.shake(c.shakeMs, c.shakeIntensity);
    sfx.play('hit_heavy');
  }
  impact();
  u.heavyHit = null;
  if (token !== u.actToken) return;
  await tw(u, { targets: a, x: 0, oy: 0, rot: 0, sy: 1, sx: 1, duration: c.returnMs, ease: 'Back.Out' });
}

// ---------- Кабан: удар дубиной (anim.bruteSmash; риг — позы частей, цельный спрайт — наклон тела) ----------
// Наклон вокруг точки опоры: rot > 0 — вперёд по взгляду (Unit сам учитывает sprites.facing).
export async function bruteSmash(u, { target, onImpact } = {}) {
  const c = A().bruteSmash, a = u.act, d = u.facingDir, s = u.scene;
  const token = ++u.actToken;
  const impact = once(onImpact);
  // Риг: наклоны корпуса — вокруг бедра (позы anim.bruteSmash.rig или rig.<юнит>.poses.bruteSmash), ноги стоят;
  // дубина: замах назад-вверх → удар по дуге вниз-вперёд. Цельный спрайт — наклон всего тела вокруг опоры.
  const R = u.rig ? rigPoseOf(u, 'bruteSmash', c.rig) : null;
  const rk = R ? 0 : 1;
  if (R) stopLayer(u, u.rigAct);
  // Замах: корпус назад, присед, чуть вверх; рык на замахе
  sfx.play('brute_grunt');
  await Promise.all([
    tw(u, { targets: a, x: -d * c.back, oy: -c.rise, rot: -c.backDeg * DEG * rk, sy: 1 - c.squash, sx: 1 + c.squash, duration: c.windupMs, ease: 'Sine.InOut' }),
    R ? rigToOverlap(u, R.windup, c.windupMs) : null,
  ]);
  if (token !== u.actToken) return impact();
  if (c.holdMs > 0) await new Promise((res) => s.time.delayedCall(c.holdMs, res));
  if (token !== u.actToken) return impact();
  // Удар: резкий наклон вперёд с рывком к цели
  const dash = Phaser.Math.Clamp(target && u.edgeGapTo ? u.edgeGapTo(target) + c.bite : c.maxDash / 2, 0, c.maxDash);
  await Promise.all([
    tw(u, { targets: a, x: d * dash, oy: 0, rot: c.fwdDeg * DEG * rk, sy: 1 + c.stretch, sx: 1 - c.stretch * 0.7, duration: c.strikeMs, ease: 'Quad.In' }),
    R ? rigTo(u, R.strike, c.strikeMs, 'Quad.In') : null,
  ]);
  // Пыль у цели (точка удара перед кабаном) и под ногами, мягкая тряска
  const hx = u.x + a.x + d * u.height * c.dustReach, hy = u.y;
  for (let i = 0; i < c.dust; i++) {
    const dx = Phaser.Math.Between(-16, 16) * u.rowScale;
    particle(s, hx + dx, hy - 2, Phaser.Math.Between(6, 10) * u.rowScale, 0xd8bf94, 0.6, hy - 1, {
      x: hx + dx * 2.2, y: hy - Phaser.Math.Between(10, 24) * u.rowScale, scale: 1.9, alpha: 0, duration: Phaser.Math.Between(380, 560),
    }, false);
  }
  dust(u, c.dustFeet);
  s.cameras.main.shake(c.shakeMs, c.shakeIntensity);
  sfx.play('hit_heavy');
  u.heavyHit = { knockMul: c.knockMul, squashMul: c.squashMul };
  impact();
  u.heavyHit = null;
  if (token !== u.actToken) return;
  await tw(u, { targets: a, sy: 1, sx: 1, duration: c.impactHoldMs, ease: 'Sine.Out' });
  if (token !== u.actToken) return;
  await Promise.all([
    tw(u, { targets: a, x: 0, oy: 0, rot: 0, sy: 1, sx: 1, duration: c.returnMs, ease: 'Back.Out' }),
    R ? rigToOverlap(u, RIG_REST, c.returnMs, 'Sine.InOut') : null,
  ]);
}

// ---------- Босс: атака с заметной подготовкой ----------

// ---------- Удар щитом (Haldor) ----------
export async function shieldBash(u, { target, onImpact, power = 1 } = {}) {
  if (!u.weapon) return melee(u, { target, onImpact, power });
  const c = A().shieldBash, a = u.act, w = u.wpn, d = u.facingDir, s = u.scene;
  const token = ++u.actToken;
  const impact = once(onImpact);
  u.depthBias = 1;
  const done = () => { if (token === u.actToken) u.depthBias = 0; };
  const dash = dashLen(u, target, c);
  // Части рига: ноги в выпад, корпус вперёд, рука назад, плащ отлетает (config.anim.shieldBash.rig)
  const R = u.rig ? c.rig : null;
  const rg = (pose, ms, ease) => (R ? rigToOverlap(u, pose, ms, ease) : null);
  // 1. Щит к груди, присед
  await Promise.all([
    tw(u, { targets: w, x: c.pullX, rot: c.pullDeg * DEG, s: c.pullScale, duration: c.pullMs, ease: 'Quad.Out' }),
    tw(u, { targets: a, x: -d * c.back, sy: 1 - c.crouch, sx: 1 + c.crouch * 0.6, rot: -c.leanDeg * DEG * 0.6, duration: c.pullMs, ease: 'Sine.InOut' }),
    rg(R?.pull, c.pullMs, 'Sine.InOut'),
  ]);
  if (token !== u.actToken) { resetWeapon(u); return impact(); }
  // 2. Рывок до контакта
  await Promise.all([
    tw(u, { targets: a, x: d * dash, sx: 1 + c.stretch, sy: 1 - c.stretch * 0.5, rot: c.leanDeg * DEG, duration: c.dashMs, ease: 'Quad.In' }),
    rg(R?.dash, c.dashMs, 'Sine.In'),
  ]);
  if (token !== u.actToken) { resetWeapon(u); return impact(); }
  // 3. Щит выбрасывается вперёд (рука-держатель распрямляется: подмена картинки)
  const straight = (on) => u.rig?.holder && u.rig.swap(u.rig.holder.cfg.role, on ? c.straightArm : null);
  straight(true);
  await Promise.all([
    tw(u, { targets: w, x: c.thrustX * power, rot: c.thrustDeg * DEG, s: c.thrustScale, duration: c.thrustMs, ease: 'Quad.Out' }),
    rg(R?.thrust, c.thrustMs, 'Quad.Out'),
  ]);
  // 4. Кадр контакта: белый силуэт щита (ADD), кольцо, звёздочки, пыль; враг отлетает дальше
  const p = u.tipWorld;
  const ww = u.wWhite;
  s.tweens.killTweensOf(ww);
  ww.setBlendMode(Phaser.BlendModes.ADD).setAlpha(c.flashAlpha);
  s.tweens.add({ targets: ww, alpha: 0, duration: c.flashMs, ease: 'Quad.Out', onComplete: () => ww.setBlendMode(Phaser.BlendModes.NORMAL) });
  sfx.play('shield_bash');
  fx.ring(s, p.x + d * 14, p.y, { size: c.ringSize * power, tint: 0xfff6dc, ms: c.ringMs });
  fx.stars(s, p.x + d * 18, p.y, c.stars, { tint: CONFIG.colors.goldLight, size: 30 });
  dust(u, c.dust);
  u.heavyHit = { knockMul: c.knockMul * power, squashMul: c.squashMul };
  impact();
  u.heavyHit = null;
  if (token !== u.actToken) { straight(false); resetWeapon(u); return; }
  // 5. Возврат с перелётом
  straight(false);
  await Promise.all([
    tw(u, { targets: w, x: -c.overshoot * 0.5, rot: -3 * DEG, s: 1, duration: c.returnMs, ease: 'Back.Out' }),
    tw(u, { targets: a, x: -d * c.overshoot, sx: 1, sy: 1, rot: 0, duration: c.returnMs, ease: 'Cubic.Out' }),
    rg({ ...RIG_REST, ...R?.back }, c.returnMs, 'Cubic.Out'),
  ]);
  if (token !== u.actToken) return;
  done();
  await Promise.all([
    tw(u, { targets: w, x: 0, rot: 0, duration: c.settleMs, ease: 'Sine.Out' }),
    tw(u, { targets: a, x: 0, duration: c.settleMs, ease: 'Sine.Out' }),
    tw(u, { targets: a, sy: 1 - 0.035, duration: c.settleMs / 2, yoyo: true, ease: 'Sine.InOut' }),
    rg(RIG_REST, c.settleMs, 'Sine.InOut'),
  ]);
}

// ---------- Ударная волна щита (скилл Haldor) ----------
// Размер волны от точки удара (x, y — пол под щитом): вперёд до переднего врага frontX + waveCols ширин колонки colW,
// по высоте — до самой дальней из дорожек lanesY (+ yPad), чтобы волна накрывала все три дорожки.
export function shieldWaveSize({ x, y, frontX, colW, waveCols, lanesY = [] }) {
  const c = A().shieldWave;
  const rx = Math.max(colW, frontX - x + colW * waveCols);
  const ry = Math.max(rx * CONFIG.layout.zones.areaFlat, ...lanesY.map((ly) => Math.abs(ly - y) + c.yPad));
  return { rx, ry };
}

// Полуэллипс на полу вперёд (dir) растёт до rx/ry; по краю пыль и камешки, у щита трещина-вспышка, мягкая тряска.
// targets — юниты; onReach(u) — в момент, когда край волны доходит до юнита. gold — край мёдом (бонус за искру).
export function shieldWave(s, { x, y, rx, ry, dir = 1, gold = false, targets = [], onReach } = {}) {
  const c = A().shieldWave, fam = CONFIG.colors.fam.copper, honey = CONFIG.colors.fam.honey;
  const flat = CONFIG.layout.zones.areaFlat;
  const depth = y - ry - 2;   // под всеми, кто стоит на накрытых дорожках
  const g = s.add.graphics().setDepth(depth);
  // Мягкая заливка внутри (свечение, без жёсткой задней кромки)
  const fill = s.add.image(x + dir * rx * 0.35, y, 'fx_glow').setTint(fam.l).setAlpha(0).setDepth(depth - 0.5);
  const edgePt = (th, k) => ({ x: x + dir * Math.cos(th) * rx * k, y: y + Math.sin(th) * ry * k });
  const SEG = 28, SPAN = Math.PI / 2 + 0.3;
  const arc = (k, lw, color, alpha) => {
    for (let i = 0; i < SEG; i++) {
      const a0 = -SPAN + (2 * SPAN * i) / SEG, a1 = -SPAN + (2 * SPAN * (i + 1)) / SEG;
      // Концы дуги (за спиной) гаснут
      const fade = Math.min(1, (SPAN - Math.abs((a0 + a1) / 2)) / 0.6);
      const p0 = edgePt(a0, k), p1 = edgePt(a1, k);
      g.lineStyle(lw, color, alpha * fade).lineBetween(p0.x, p0.y, p1.x, p1.y);
    }
  };
  const st = { t: 0, a: 1 };
  const draw = () => {
    g.clear();
    const k = Math.max(0.05, st.t), A0 = c.edgeAlpha * st.a * (1 - st.t * 0.35);
    // Тёмная медная тень чуть снаружи (читается на светлой тропе), основная полоса, светлая кромка, отстающее эхо
    arc(k * 1.02, c.lineW * 1.4, fam.d, A0 * c.shadeAlpha);
    arc(k, c.lineW, fam.m, A0);
    arc(k * 0.985, c.lineW * 0.4, fam.l, A0);
    arc(k * c.echo, c.lineW * 0.6, fam.l, A0 * 0.55);
    if (gold) arc(k * 1.06, c.lineW * 0.5, honey.m, A0 * 0.9);
    fill.setScale((rx * 1.5 * k) / 64, (ry * 2 * k) / 64).setAlpha(c.fillAlpha * st.a * 4 * (1 - st.t * 0.5));
  };
  // Трещина-вспышка у щита: плоская звезда из ломаных лучей (ADD) и мягкое свечение
  const cr = s.add.graphics().setDepth(y - 0.5).setBlendMode(Phaser.BlendModes.ADD);
  for (let i = 0; i < c.cracks; i++) {
    const a = -Math.PI * 0.85 + (Math.PI * 1.7 * (i + Math.random() * 0.5)) / c.cracks;
    const len = c.crackLen * Phaser.Math.FloatBetween(0.6, 1.1);
    let px = x, py = y;
    cr.lineStyle(3, fam.l, 0.9).beginPath().moveTo(px, py);
    for (let j = 1; j <= 3; j++) {
      const r = (len * j) / 3, jit = Phaser.Math.FloatBetween(-0.25, 0.25);
      px = x + dir * Math.cos(a + jit) * r; py = y + Math.sin(a + jit) * r * flat;
      cr.lineTo(px, py);
    }
    cr.strokePath();
  }
  const cg = s.add.image(x, y, 'fx_glow').setTint(fam.l).setBlendMode(Phaser.BlendModes.ADD).setDepth(y - 0.4).setAlpha(0.7);
  cg.setScale(c.crackGlow / 64, (c.crackGlow * flat) / 64);
  s.tweens.add({ targets: [cr, cg], alpha: 0, duration: c.cracksMs, ease: 'Quad.Out', onComplete: () => { cr.destroy(); cg.destroy(); } });
  s.cameras.main.shake(c.shakeMs, c.shakeIntensity);
  sfx.play('shield_wave');
  // Пыль и камешки по краю, когда волна проходит доли dustAt
  const marks = [...c.dustAt];
  const pebblesEach = Math.ceil(c.pebbles / Math.max(1, marks.length));
  const kick = (k) => {
    for (let i = 0; i < c.dust; i++) {
      const p = edgePt(Phaser.Math.FloatBetween(-Math.PI / 2, Math.PI / 2), k);
      particle(s, p.x, p.y - 2, Phaser.Math.Between(6, 10), 0xd8bf94, 0.6, p.y + 1, {
        x: p.x + dir * Phaser.Math.Between(6, 18), y: p.y - Phaser.Math.Between(10, 22), scale: 1.9, alpha: 0, duration: Phaser.Math.Between(380, 560),
      }, false);
    }
    for (let i = 0; i < pebblesEach; i++) {
      const p = edgePt(Phaser.Math.FloatBetween(-Math.PI / 2, Math.PI / 2), k);
      fx.splash(s, p.x, p.y, 1, {
        key: 'fx_pebble', tint: i % 2 ? CONFIG.colors.shadow : CONFIG.colors.grassDark, size: c.pebbleSize * Phaser.Math.FloatBetween(0.7, 1.2),
        speed: c.pebbleSpeed, gravity: c.pebbleGravity, ms: 420, depth: p.y + 2, spread: 0.6, spin: Phaser.Math.FloatBetween(-9, 9),
      });
    }
  };
  // Удар по каждому юниту — когда до него доходит край (обратная Cubic.Out к доле радиуса)
  for (const u of targets) {
    const d = Math.min(1, Math.hypot((u.x - x) / rx, (u.y - y) / ry));
    const t = 1 - Math.cbrt(1 - d);
    s.time.delayedCall(t * c.growMs, () => onReach?.(u));
  }
  return new Promise((res) => s.tweens.add({
    targets: st, t: 1, duration: c.growMs, ease: 'Cubic.Out',
    onUpdate: () => { while (marks.length && st.t >= marks[0]) kick(marks.shift()); draw(); },
    onComplete: () => s.tweens.add({
      targets: st, a: 0, duration: c.fadeMs, ease: 'Sine.In', onUpdate: draw,
      onComplete: () => { g.destroy(); fill.destroy(); res(); },
    }),
  }));
}
