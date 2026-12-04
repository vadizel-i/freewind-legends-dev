// Магия: cast, staffCast, projectile, waterOrb, heal, leafVolley, tornado.
// Часть src/battle/anim/ (реэкспорт — index.js, оттуда же таблица действий по архетипам).

import { CONFIG } from '../../config.js';
import * as fx from '../fx.js';
import * as sfx from '../../audio/sfx.js';
import { A, DEG, RIG_REST, castPose, chestPoint, handPoint, once, resetWeapon, rigTo, rigToOverlap, staffRot, stickToTip, tipFlash, tw, wait } from './core.js';

export async function cast(u, { target, point, kind = 'water', onImpact, scale = 1 } = {}) {
  const c = A().cast, a = u.act, d = u.facingDir, s = u.scene;
  const token = ++u.actToken;
  const impact = once(onImpact);
  const pr = A().projectiles[kind];
  sfx.play(kind === 'seed' ? 'spirit_cast' : 'staff_swing');
  const hp = handPoint(u);
  const glow = fx.glow(s, hp.x, hp.y - c.rise, { size: c.glowRadius * 3 * scale, tint: pr.color, alpha: 0, depth: u.y + 3 });
  const gBase = glow.scaleX;
  glow.setScale(gBase * 0.3);
  // Подъём и свечение
  await Promise.all([
    tw(u, { targets: a, oy: -c.rise, sy: 1 + c.stretch, sx: 1 - c.stretch * 0.5, rot: -c.leanDeg * DEG, duration: c.riseMs, ease: 'Sine.Out' }),
    tw(u, { targets: glow, alpha: c.glowAlpha, scale: gBase, duration: c.riseMs, ease: 'Sine.Out' }),
  ]);
  if (token !== u.actToken) { glow.destroy(); return impact(); }
  // Снаряд по дуге со шлейфом; отдача в момент выпуска
  const from = handPoint(u);
  const to = target ? chestPoint(target) : point;
  const flight = projectile(s, from, to, kind, { onImpact: impact, scale });
  s.tweens.add({ targets: glow, alpha: 0, scale: gBase * 1.5, duration: c.recoilMs, ease: 'Quad.Out', onComplete: () => glow.destroy() });
  await tw(u, { targets: a, x: -d * c.recoil, oy: 0, sy: 1 - c.stretch * 0.6, sx: 1 + c.stretch * 0.4, rot: c.leanDeg * DEG * 0.4, duration: c.recoilMs, ease: 'Quad.Out' });
  if (token === u.actToken) await tw(u, { targets: a, x: 0, sy: 1, sx: 1, rot: 0, duration: c.settleMs, ease: 'Back.Out' });
  await flight;
}

// Снаряд по квадратичной кривой со шлейфом, на мягких текстурах (ADD).
// water — капля, вытянутая по полёту, шлейф капель, при попадании кольцо и брызги с гравитацией;
// leaf — листик с вращением и искрами; spark — звезда-искра со свечением.
// arcHeight / flightMs — поверх config (веер листьев); gold — золотая окантовка (бонус за искру): ореол мёда
// вокруг снаряда и кольцо мёда при попадании.
export function projectile(scene, from, to, kind, { onImpact, scale = 1, arcHeight, flightMs, gold = false } = {}) {
  const p = A().projectiles[kind];
  const r = p.radius * scale;
  const ADD = Phaser.BlendModes.ADD;
  const honey = CONFIG.colors.fam.honey;
  const rim = gold ? scene.add.image(from.x, from.y, 'fx_glow').setTint(honey.m).setBlendMode(ADD).setDepth(5998).setAlpha(0.55).setScale((r * 7) / 64) : null;
  const halo = scene.add.image(from.x, from.y, 'fx_glow').setTint(p.color).setBlendMode(ADD).setDepth(6000).setAlpha(p.haloAlpha ?? 0.75);
  let shine = null;
  halo.setScale((r * 4.5) / 64);
  let body;
  if (kind === 'water') {
    // Тело капли — обычный режим в цвет воды (ADD на светлом лесу выбеливает синий), блик — ADD
    body = scene.add.image(from.x, from.y, 'fx_drop').setTint(p.color).setDepth(6001);
    body.setScale((r * 2 * p.stretch) / 64, (r * 2) / 40);
    shine = scene.add.image(from.x, from.y, 'fx_drop').setTint(p.core).setBlendMode(ADD).setDepth(6002).setAlpha(0.9);
    shine.setScale((r * 1.1 * p.stretch) / 64, (r * 0.9) / 40);
  } else if (kind === 'leaf') {
    body = scene.add.image(from.x, from.y, 'fx_leaf').setTint(p.color).setDepth(6001);
    body.setScale((r * 2.2) / 32);
  } else if (p.texture) {
    // Снаряд-картинка (семечко духа): size — видимый размер по большей стороне
    body = scene.add.image(from.x, from.y, p.texture).setDepth(6001);
    body.setScale((p.size * scale) / Math.max(body.width, body.height));
  } else {
    body = scene.add.image(from.x, from.y, 'fx_star').setTint(p.core).setBlendMode(ADD).setDepth(6001);
    body.setScale((r * 3) / 64);
  }
  const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - (arcHeight ?? p.arcHeight) };
  const st = { t: 0 };
  let trail = 0, frame = 0;
  return new Promise((res) => scene.tweens.add({
    targets: st, t: 1, duration: flightMs ?? p.flightMs, ease: 'Sine.InOut',
    onUpdate: () => {
      const t = st.t, m = 1 - t;
      const x = m * m * from.x + 2 * m * t * ctrl.x + t * t * to.x;
      const y = m * m * from.y + 2 * m * t * ctrl.y + t * t * to.y;
      // Направление полёта (производная кривой)
      const dx = 2 * m * (ctrl.x - from.x) + 2 * t * (to.x - ctrl.x);
      const dy = 2 * m * (ctrl.y - from.y) + 2 * t * (to.y - ctrl.y);
      const ang = Math.atan2(dy, dx);
      halo.setPosition(x, y);
      rim?.setPosition(x, y);
      body.setPosition(x, y);
      if (kind === 'water') { body.setRotation(ang); shine.setPosition(x, y).setRotation(ang); }
      else if (p.spin) body.setRotation(t * Math.PI * 2 * p.spin);
      else body.setRotation(t * 3);
      if (trail < p.trail && (frame++ % 2 === 0)) {
        trail++;
        if (kind === 'water') {
          fx.puff(scene, 'fx_drop', x, y, { size: r * 1.6, tint: p.color, alpha: 0.75, depth: 5999, rotation: ang, add: false }, { scaleX: 0.01, scaleY: 0.01, alpha: 0, duration: 300 });
        } else {
          fx.puff(scene, kind === 'leaf' ? 'fx_star' : 'fx_glow', x, y, { size: r * 1.6, tint: p.core, alpha: 0.8, depth: 5999 }, { scale: 0.01, alpha: 0, duration: 300 });
        }
      }
    },
    onComplete: () => {
      halo.destroy();
      body.destroy();
      shine?.destroy();
      rim?.destroy();
      fx.ring(scene, to.x, to.y, { size: p.ringSize * scale, tint: p.color, ms: 320 });
      if (gold) fx.ring(scene, to.x, to.y, { size: p.ringSize * scale * 1.35, tint: honey.m, alpha: 0.8, ms: 420 });
      if (kind === 'water') fx.splash(scene, to.x, to.y, p.splash, { tint: p.color, size: r * 1.4, gravity: p.gravity });
      else if (p.leaves) fx.leafBurst(scene, to.x, to.y, p.leaves, { tints: p.leafColor, size: p.leafSize * scale });
      else fx.stars(scene, to.x, to.y, 3, { tint: p.core, size: r * 2.2 });
      onImpact?.();
      res();
    },
  }));
}

// ---------- Водяной сгусток (скилл Naia) ----------
// Крупная сфера (anim.waterOrb.size) летит дугой: дрожит (вытягивается по полёту и обратно), внутри переливаются
// блики, сверху светлый блик, за ней хвост капель. При попадании — кольцо, всплеск вверх с гравитацией и лужа
// на полу (floorY) шириной radius × puddle. gold — ореол и кольцо мёда (бонус за искру).
export function waterOrb(s, from, to, { floorY = to.y, radius = 120, gold = false, onImpact } = {}) {
  const c = A().waterOrb, p = A().projectiles.water, dusk = CONFIG.colors.fam.dusk, honey = CONFIG.colors.fam.honey;
  const ADD = Phaser.BlendModes.ADD, R = c.size / 2;
  const rim = gold ? s.add.image(from.x, from.y, 'fx_glow').setTint(honey.m).setBlendMode(ADD).setDepth(5998).setAlpha(0.55).setScale((R * 5) / 64) : null;
  const halo = s.add.image(from.x, from.y, 'fx_glow').setTint(dusk.m).setBlendMode(ADD).setDepth(6000).setAlpha(0.4).setScale((R * 3.6) / 64);
  const body = s.add.image(from.x, from.y, 'fx_orb').setTint(p.color).setDepth(6001);
  const base = c.size / 64;
  const inner = Array.from({ length: c.inner }, (_, i) => s.add.image(from.x, from.y, 'fx_glow')
    .setTint(i % 2 ? dusk.l : p.core).setBlendMode(ADD).setDepth(6002).setAlpha(0.6).setScale((R * 0.9) / 64));
  const shine = s.add.image(from.x, from.y, 'fx_glow').setTint(0xffffff).setBlendMode(ADD).setDepth(6003).setAlpha(0.8).setScale((R * 0.6) / 64);
  const parts = [rim, halo, body, ...inner, shine].filter(Boolean);
  const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - c.arcHeight };
  const st = { t: 0 };
  let frame = 0;
  sfx.play('water_orb');
  const T = c.flightMs / 1000;
  return new Promise((res) => s.tweens.add({
    targets: st, t: 1, duration: c.flightMs, ease: 'Sine.InOut',
    onUpdate: () => {
      const t = st.t, m = 1 - t, sec = t * T;
      const x = m * m * from.x + 2 * m * t * ctrl.x + t * t * to.x;
      const y = m * m * from.y + 2 * m * t * ctrl.y + t * t * to.y;
      const ang = Math.atan2(2 * m * (ctrl.y - from.y) + 2 * t * (to.y - ctrl.y), 2 * m * (ctrl.x - from.x) + 2 * t * (to.x - ctrl.x));
      // Дрожь: сфера попеременно вытягивается по полёту и сплющивается
      const wob = c.wobble * Math.sin(sec * c.wobbleHz * Math.PI * 2);
      rim?.setPosition(x, y);
      halo.setPosition(x, y);
      body.setPosition(x, y).setRotation(ang).setScale(base * (1 + wob + 0.06), base * (1 - wob));
      inner.forEach((im, i) => {
        const a = (i / inner.length) * Math.PI * 2 + sec * c.shimmerHz * Math.PI * 2 * (i % 2 ? -1 : 1);
        im.setPosition(x + Math.cos(a) * R * 0.32, y + Math.sin(a) * R * 0.32)
          .setAlpha(0.35 + 0.3 * Math.sin(sec * 9 + i * 2));
      });
      shine.setPosition(x - R * 0.3, y - R * 0.34);
      // Хвост: капли гаснут на месте, каждая третья — падает вниз
      if (frame++ % c.trailEvery === 0 && frame < c.trail * c.trailEvery) {
        fx.puff(s, 'fx_drop', x - Math.cos(ang) * R * 0.7, y - Math.sin(ang) * R * 0.7, { size: R * Phaser.Math.FloatBetween(0.6, 0.9), tint: p.color, alpha: 0.7, depth: 5999, rotation: ang, add: false },
          { scaleX: 0.01, scaleY: 0.01, alpha: 0, duration: 320 });
        if (frame % 3 === 0) fx.splash(s, x, y + R * 0.4, 1, { tint: p.color, size: R * 0.45, speed: [10, 50], gravity: c.gravity * 0.7, ms: 420, depth: 5999, spread: 0.5 });
      }
    },
    onComplete: () => {
      parts.forEach((o) => o.destroy());
      fx.ring(s, to.x, to.y, { size: c.ringSize, tint: p.color, ms: 360 });
      if (gold) fx.ring(s, to.x, to.y, { size: c.ringSize * 1.3, tint: honey.m, alpha: 0.8, ms: 440 });
      fx.splash(s, to.x, to.y, c.splashUp, { tint: p.color, size: R * 0.55, speed: c.splashSpeed, gravity: c.gravity, ms: 720, spread: 0.55 });
      fx.splash(s, to.x, to.y, Math.round(c.splashUp / 3), { tint: p.core, size: R * 0.4, speed: c.splashSpeed, gravity: c.gravity, ms: 640, spread: 0.7, add: true });
      puddle(s, to.x, floorY, radius * c.puddle);
      sfx.play('splash');
      onImpact?.();
      res();
    },
  }));
}

// Лужа-эллипс на полу (ширина w): растекается, держится puddleMs, высыхает за dryMs (бледнеет и сжимается).
function puddle(s, x, y, w) {
  const c = A().waterOrb, p = A().projectiles.water, flat = CONFIG.layout.zones.areaFlat;
  const depth = y - (w * flat) / 2 - 1;
  const k = w / 128;
  const pool = s.add.image(x, y, 'fx_puddle').setTint(p.color).setAlpha(0).setDepth(depth).setScale(k * 0.4, k * flat * 0.4);
  const gloss = s.add.image(x - w * 0.12, y - w * flat * 0.1, 'fx_puddle').setTint(CONFIG.colors.fam.dusk.l).setAlpha(0).setDepth(depth + 0.1).setScale(k * 0.18, k * flat * 0.12);
  s.tweens.add({ targets: pool, alpha: c.puddleAlpha, scaleX: k, scaleY: k * flat, duration: 220, ease: 'Back.Out' });
  s.tweens.add({ targets: gloss, alpha: c.puddleAlpha * 0.6, scaleX: k * 0.45, scaleY: k * flat * 0.3, duration: 260, ease: 'Sine.Out' });
  s.tweens.add({
    targets: [pool, gloss], alpha: 0, scaleX: '*=0.85', scaleY: '*=0.85', delay: c.puddleMs, duration: c.dryMs, ease: 'Sine.In',
    onComplete: () => { pool.destroy(); gloss.destroy(); },
  });
}

// ---------- Реакция на удар ----------

// 2–4 искры удачи летят по дуге из точки from в точку to; onArrive на каждой.
export function luckSparks(scene, from, to, onArrive) {
  const c = A().enemyDeath;
  const n = Phaser.Math.Between(c.luckSparks[0], c.luckSparks[1]);
  for (let i = 0; i < n; i++) {
    scene.time.delayedCall(i * c.staggerMs, () => {
      const start = { x: from.x + Phaser.Math.Between(-20, 20), y: from.y + Phaser.Math.Between(-16, 10) };
      const ctrl = { x: Phaser.Math.Linear(start.x, to.x, 0.35) + Phaser.Math.Between(-60, 60), y: Math.min(start.y, to.y) - c.arcHeight };
      const dot = scene.add.image(start.x, start.y, 'fx_star').setTint(CONFIG.colors.goldLight).setBlendMode(Phaser.BlendModes.ADD).setDepth(9600).setScale(26 / 64);
      const glow = fx.glow(scene, start.x, start.y, { size: 40, tint: CONFIG.colors.gold, alpha: 0.6, depth: 9599 });
      const st = { t: 0 };
      scene.tweens.add({
        targets: st, t: 1, duration: c.flightMs + i * 40, ease: 'Sine.In',
        onUpdate: () => {
          const t = st.t, m = 1 - t;
          const x = m * m * start.x + 2 * m * t * ctrl.x + t * t * to.x;
          const y = m * m * start.y + 2 * m * t * ctrl.y + t * t * to.y;
          dot.setPosition(x, y); glow.setPosition(x, y);
          dot.setScale((26 / 64) * (1 - t * 0.4)).setRotation(t * 4);
        },
        onComplete: () => { dot.destroy(); glow.destroy(); sfx.play('luck_twinkle'); onArrive?.(); },
      });
    });
  }
}

// ---------- Каст посохом (Naia — вода, Aren — лист) ----------
// посох назад 30–40° с приседом, свет стягивается к навершию → взмах вперёд с перелётом →
// снаряд из tip → отдача → возврат пружиной.
// orb — водяной сгусток вместо обычного снаряда (скилл Naia): { floorY, radius } для лужи (anim.waterOrb).
export async function staffCast(u, { target, point, kind = 'water', onImpact, scale = 1, gold = false, orb = null } = {}) {
  if (!u.weapon) return cast(u, { target, point, kind, onImpact, scale });
  const c = A().staffCast, a = u.act, w = u.wpn, d = u.facingDir, s = u.scene;
  const token = ++u.actToken;
  const impact = once(onImpact);
  const pr = A().projectiles[kind];
  const tip0 = u.tipWorld;
  sfx.play('staff_swing');
  const glowImg = fx.glow(s, tip0.x, tip0.y, { size: c.glowSize * scale, tint: pr.color, alpha: 0, depth: 6000 });
  const gBase = glowImg.scaleX;
  glowImg.setScale(gBase * 0.3);
  stickToTip(u, glowImg);
  const core = fx.glow(s, tip0.x, tip0.y, { size: c.glowSize * 0.45 * scale, tint: pr.core, alpha: 0, depth: 6001 });
  stickToTip(u, core);
  // Частицы света стягиваются к навершию
  for (let i = 0; i < c.gather; i++) {
    const ang = Math.random() * Math.PI * 2, rr = c.gatherRadius * Phaser.Math.FloatBetween(0.7, 1.2);
    const tp = u.tipWorld;
    fx.puff(s, 'fx_glow', tp.x + Math.cos(ang) * rr, tp.y + Math.sin(ang) * rr, { size: 14, tint: pr.core, alpha: 0.9, depth: 6001 },
      { x: tp.x, y: tp.y, scale: 0.05, alpha: 0.2, duration: c.windupMs * Phaser.Math.FloatBetween(0.7, 1), delay: i * 12, ease: 'Quad.In' });
  }
  const R = castPose(u);
  const cleanup = () => { glowImg.destroy(); core.destroy(); };
  const abort = () => { cleanup(); resetWeapon(u); if (R) rigTo(u, RIG_REST, 200, 'Quad.Out'); return impact(); };
  // 1. Подготовка: у рига рука с посохом уходит назад-вверх, корпус откидывается
  await Promise.all([
    tw(u, { targets: w, rot: staffRot(u, -c.backDeg, R?.windup.armFront), duration: c.windupMs, ease: 'Quad.Out' }),
    tw(u, { targets: a, sy: 1 - c.crouch, sx: 1 + c.crouch * 0.6, rot: -c.leanDeg * DEG, duration: c.windupMs, ease: 'Quad.Out' }),
    R ? rigToOverlap(u, R.windup, c.windupMs, 'Quad.Out') : null,
    tw(u, { targets: glowImg, scale: gBase, alpha: 0.95, duration: c.windupMs, ease: 'Sine.Out' }),
    tw(u, { targets: core, alpha: 0.9, duration: c.windupMs, ease: 'Sine.Out' }),
  ]);
  if (token !== u.actToken) return abort();
  // 2. Выброс вперёд с перелётом
  await Promise.all([
    tw(u, { targets: w, rot: staffRot(u, c.swingDeg + c.overshootDeg, R?.swing.armFront), duration: c.swingMs, ease: 'Quad.In' }),
    tw(u, { targets: a, sy: 1 + c.stretch, sx: 1 - c.stretch * 0.5, rot: c.leanDeg * DEG, duration: c.swingMs, ease: 'Quad.In' }),
    R ? rigToOverlap(u, R.swing, c.swingMs, 'Quad.In') : null,
  ]);
  if (token !== u.actToken) return abort();
  // 3. Снаряд из навершия, вспышка навершия
  const from = u.tipWorld;
  const to = target ? chestPoint(target) : point;
  const flight = orb
    ? waterOrb(s, from, to, { ...orb, gold, onImpact: impact })
    : projectile(s, from, to, kind, { onImpact: impact, scale, gold });
  tipFlash(u, pr.color, pr.core);
  if (orb) sfx.play('cast_magic');
  s.tweens.add({ targets: glowImg, scale: gBase * 1.6, alpha: 0, duration: c.recoilMs, ease: 'Quad.Out', onComplete: () => glowImg.destroy() });
  s.tweens.add({ targets: core, alpha: 0, duration: c.recoilMs, ease: 'Quad.Out', onComplete: () => core.destroy() });
  // 4. Отдача корпуса
  await Promise.all([
    tw(u, { targets: a, x: -d * c.recoil, sy: 1, sx: 1, rot: 0, duration: c.recoilMs, ease: 'Quad.Out' }),
    tw(u, { targets: w, rot: staffRot(u, c.swingDeg, R?.recoil.armFront), duration: c.recoilMs, ease: 'Sine.Out' }),
    R ? rigToOverlap(u, R.recoil, c.recoilMs, 'Quad.Out') : null,
  ]);
  // 5. Возврат пружиной
  if (token === u.actToken) {
    await Promise.all([
      tw(u, { targets: a, x: 0, duration: c.returnMs, ease: 'Back.Out' }),
      tw(u, { targets: w, rot: 0, duration: c.returnMs, ease: 'Back.Out' }),
      R ? rigToOverlap(u, RIG_REST, c.returnMs, 'Sine.InOut') : null,
    ]);
  }
  await flight;
}

// ---------- Лечение (Aren) — без летящего снаряда ----------
// Посох вертикально, навершие светится; светлячки по изогнутым траекториям к цели;
// у цели — кольцо на земле, искорки и листья вверх, мягкий пульс подсветки. onImpact — с первым светлячком.
export async function heal(u, { target, onImpact } = {}) {
  const c = A().heal, a = u.act, w = u.wpn, s = u.scene;
  const token = ++u.actToken;
  const impact = once(onImpact);
  const wcfg = u.sp.weapon;
  const tip0 = u.tipWorld ?? handPoint(u);
  const glowImg = fx.glow(s, tip0.x, tip0.y, { size: c.glowSize, tint: c.color, alpha: 0, depth: 6000 });
  const core = fx.glow(s, tip0.x, tip0.y, { size: c.glowSize * 0.45, tint: c.color2, alpha: 0, depth: 6001 });
  if (u.weapon) { stickToTip(u, glowImg); stickToTip(u, core); }
  sfx.play('heal');
  // 1. Посох поднимается вертикально
  await Promise.all([
    u.weapon ? tw(u, { targets: w, rot: -(wcfg.angle * DEG), y: -c.lift, duration: c.raiseMs, ease: 'Back.Out' }) : null,
    tw(u, { targets: a, oy: -4, sy: 1.03, sx: 0.99, duration: c.raiseMs, ease: 'Sine.Out' }),
    tw(u, { targets: glowImg, alpha: 0.9, duration: c.raiseMs, ease: 'Sine.Out' }),
    tw(u, { targets: core, alpha: 0.9, duration: c.raiseMs, ease: 'Sine.Out' }),
  ]);
  if (token !== u.actToken) { glowImg.destroy(); core.destroy(); resetWeapon(u); return impact(); }
  // 2. Светлячки
  const from = u.tipWorld ?? handPoint(u);
  const arrivals = [];
  let first = true;
  for (let i = 0; i < c.flies; i++) {
    arrivals.push(new Promise((res) => s.time.delayedCall(i * c.flyStaggerMs, () => {
      const to = target ? chestPoint(target) : { x: from.x + 150, y: from.y };
      firefly(s, from, to, c, i % 2 ? c.color : c.color2, () => {
        if (first && target) { first = false; impact(); healTargetFx(target, c); }
        res();
      });
    })));
  }
  await wait(u, c.holdMs + c.flies * c.flyStaggerMs);
  s.tweens.add({ targets: [glowImg, core], alpha: 0, duration: 260, ease: 'Sine.In', onComplete: () => { glowImg.destroy(); core.destroy(); } });
  // 3. Возврат
  await Promise.all([
    u.weapon ? tw(u, { targets: w, rot: 0, y: 0, duration: c.returnMs, ease: 'Back.Out' }) : null,
    tw(u, { targets: a, oy: 0, sy: 1, sx: 1, duration: c.returnMs, ease: 'Sine.Out' }),
  ]);
  await Promise.all(arrivals);
  impact();
}

// Светлячок: мягкое свечение по изогнутой кривой с лёгким дрожанием
function firefly(s, from, to, c, tint, onArrive) {
  const ADD = Phaser.BlendModes.ADD;
  const g = s.add.image(from.x, from.y, 'fx_glow').setTint(tint).setBlendMode(ADD).setDepth(6050).setScale(c.flySize / 64);
  const st = s.add.image(from.x, from.y, 'fx_star').setTint(0xffffff).setBlendMode(ADD).setDepth(6051).setScale((c.flySize * 0.6) / 64);
  const side = Math.random() < 0.5 ? -1 : 1;
  const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
  const nx = -(to.y - from.y), ny = to.x - from.x;
  const nl = Math.hypot(nx, ny) || 1;
  const off = side * c.curve * Phaser.Math.FloatBetween(0.5, 1.2);
  const ctrl = { x: mx + (nx / nl) * off, y: my + (ny / nl) * off - 30 };
  const o = { t: 0 };
  const ph = Math.random() * 6;
  s.tweens.add({
    targets: o, t: 1, duration: Phaser.Math.Between(c.flyMs[0], c.flyMs[1]), ease: 'Sine.InOut',
    onUpdate: () => {
      const t = o.t, m = 1 - t;
      const x = m * m * from.x + 2 * m * t * ctrl.x + t * t * to.x + Math.sin(t * 14 + ph) * 3;
      const y = m * m * from.y + 2 * m * t * ctrl.y + t * t * to.y + Math.cos(t * 12 + ph) * 3;
      g.setPosition(x, y); st.setPosition(x, y).setRotation(t * 5);
    },
    onComplete: () => { g.destroy(); st.destroy(); onArrive?.(); },
  });
}

// Эффект у цели лечения
function healTargetFx(t, c) {
  const s = t.scene;
  // Кольцо света на земле под ногами
  fx.ring(s, t.x, t.y - 2, { size: c.ringSize * t.rowScale, tint: c.color, ms: c.ringMs, flat: 0.32, depth: t.y - 1 });
  // Искорки и листья поднимаются
  for (let i = 0; i < c.sparkles; i++) {
    const x = t.x + Phaser.Math.Between(-40, 40) * t.rowScale;
    const y = t.y - Phaser.Math.Between(0, 30);
    fx.puff(s, 'fx_star', x, y, { size: Phaser.Math.Between(14, 24), tint: i % 2 ? c.color : c.color2, depth: t.y + 3 },
      { y: y - Phaser.Math.Between(c.rise[0], c.rise[1]), scale: 0.02, alpha: 0, rotation: '+=2', duration: Phaser.Math.Between(c.riseMs[0], c.riseMs[1]), ease: 'Sine.Out', delay: i * 25 });
  }
  for (let i = 0; i < c.leaves; i++) {
    const x = t.x + Phaser.Math.Between(-30, 30) * t.rowScale;
    fx.puff(s, 'fx_leaf', x, t.y - 6, { size: 16, tint: 0x8fae48, depth: t.y + 3, add: false, rotation: Math.random() * 3 },
      { x: x + Phaser.Math.Between(-30, 30), y: t.y - Phaser.Math.Between(c.rise[0], c.rise[1]) - 20, rotation: '+=3', alpha: 0, duration: Phaser.Math.Between(c.riseMs[0], c.riseMs[1]), ease: 'Sine.Out', delay: 60 + i * 60 });
  }
  // Мягкий пульс подсветки (белый слой, окрашенный в цвет лечения)
  const whites = t.whiteParts;
  whites.forEach((wi) => { s.tweens.killTweensOf(wi); wi.setTintFill(c.color).setAlpha(0); });
  s.tweens.add({
    targets: whites, alpha: c.pulseAlpha, duration: c.pulseMs / 2, yoyo: true, ease: 'Sine.InOut',
    onComplete: () => whites.forEach((wi) => wi.setTintFill(0xffffff).setAlpha(0)),
  });
}

// ---------- Скиллы лидера от оружия ----------

// Посох назад с приседом, свет tint стягивается к навершию, взмах вперёд. Возвращает false, если прервали.
async function staffSwing(u, tint, core) {
  const c = A().staffCast, a = u.act, w = u.wpn, s = u.scene;
  const token = u.actToken;
  const tip0 = u.tipWorld ?? handPoint(u);
  const glowImg = fx.glow(s, tip0.x, tip0.y, { size: c.glowSize * 1.2, tint, alpha: 0, depth: 6000 });
  const coreImg = fx.glow(s, tip0.x, tip0.y, { size: c.glowSize * 0.5, tint: core, alpha: 0, depth: 6001 });
  if (u.weapon) { stickToTip(u, glowImg); stickToTip(u, coreImg); }
  sfx.play('staff_swing');
  sfx.play('cast_magic', { delay: c.windupMs });
  for (let i = 0; i < c.gather; i++) {
    const ang = Math.random() * Math.PI * 2, rr = c.gatherRadius * Phaser.Math.FloatBetween(0.7, 1.2);
    fx.puff(s, 'fx_glow', tip0.x + Math.cos(ang) * rr, tip0.y + Math.sin(ang) * rr, { size: 14, tint: core, alpha: 0.9, depth: 6001 },
      { x: tip0.x, y: tip0.y, scale: 0.05, alpha: 0.2, duration: c.windupMs * Phaser.Math.FloatBetween(0.7, 1), delay: i * 12, ease: 'Quad.In' });
  }
  const fade = () => s.tweens.add({ targets: [glowImg, coreImg], alpha: 0, duration: c.recoilMs, ease: 'Quad.Out', onComplete: () => { glowImg.destroy(); coreImg.destroy(); } });
  const R = castPose(u);
  await Promise.all([
    u.weapon ? tw(u, { targets: w, rot: staffRot(u, -c.backDeg, R?.windup.armFront), duration: c.windupMs, ease: 'Quad.Out' }) : null,
    tw(u, { targets: a, sy: 1 - c.crouch, sx: 1 + c.crouch * 0.6, rot: -c.leanDeg * DEG, duration: c.windupMs, ease: 'Quad.Out' }),
    R ? rigToOverlap(u, R.windup, c.windupMs, 'Quad.Out') : null,
    tw(u, { targets: [glowImg, coreImg], alpha: 0.95, duration: c.windupMs, ease: 'Sine.Out' }),
  ]);
  if (token !== u.actToken) { fade(); resetWeapon(u); if (R) rigTo(u, RIG_REST, 200, 'Quad.Out'); return false; }
  await Promise.all([
    u.weapon ? tw(u, { targets: w, rot: staffRot(u, c.swingDeg + c.overshootDeg, R?.swing.armFront), duration: c.swingMs, ease: 'Quad.In' }) : null,
    tw(u, { targets: a, sy: 1 + c.stretch, sx: 1 - c.stretch * 0.5, rot: c.leanDeg * DEG, duration: c.swingMs, ease: 'Quad.In' }),
    R ? rigToOverlap(u, R.swing, c.swingMs, 'Quad.In') : null,
  ]);
  tipFlash(u, tint, core);
  fade();
  return token === u.actToken;
}

// Отдача и возврат пружиной после взмаха
async function staffRecover(u, token) {
  const c = A().staffCast, a = u.act, w = u.wpn, d = u.facingDir;
  const R = castPose(u);
  await Promise.all([
    tw(u, { targets: a, x: -d * c.recoil, sy: 1, sx: 1, rot: 0, duration: c.recoilMs, ease: 'Quad.Out' }),
    u.weapon ? tw(u, { targets: w, rot: staffRot(u, c.swingDeg, R?.recoil.armFront), duration: c.recoilMs, ease: 'Sine.Out' }) : null,
    R ? rigToOverlap(u, R.recoil, c.recoilMs, 'Quad.Out') : null,
  ]);
  if (token !== u.actToken) return;
  await Promise.all([
    tw(u, { targets: a, x: 0, duration: c.returnMs, ease: 'Back.Out' }),
    u.weapon ? tw(u, { targets: w, rot: 0, duration: c.returnMs, ease: 'Back.Out' }) : null,
    R ? rigToOverlap(u, RIG_REST, c.returnMs, 'Sine.InOut') : null,
  ]);
}

// «Залп листьев» (деревянный посох): взмах → points.length листьев веером из навершия с задержкой staggerMs,
// у каждого своя дуга; при попадании — всплеск листиков и эллипс на полу (радиус radius).
// points: [{ x, y, floorY }] — точки попадания (грудь) и пол под ними; onLeaf(i) — урон в кадр попадания.
export async function leafVolley(u, { points = [], onLeaf, radius = 110, staggerMs = 70, gold = false } = {}) {
  const c = A().volley, s = u.scene, fam = CONFIG.colors.fam.pistachio, honey = CONFIG.colors.fam.honey;
  const token = ++u.actToken;
  const hits = points.map((_, i) => once(() => onLeaf?.(i)));
  const ok = await staffSwing(u, fam.m, fam.l);
  if (!ok) { hits.forEach((h) => h()); return; }
  const flat = CONFIG.layout.zones.areaFlat;
  const flights = points.map((pt, i) => new Promise((res) => s.time.delayedCall(i * staggerMs, () => {
    const from = u.tipWorld ?? handPoint(u);
    sfx.play('leaf');
    projectile(s, from, pt, 'leaf', {
      scale: c.leafScale, arcHeight: c.arcs[i % c.arcs.length], flightMs: c.flightMs + i * 25, gold,
      onImpact: () => {
        fx.leafBurst(s, pt.x, pt.y, c.burst, { tints: [0x8fae48, 0xb1a944, fam.m], size: 16 });
        const fy = pt.floorY ?? pt.y + 40;
        fx.ring(s, pt.x, fy, { size: radius * c.floorRing, tint: fam.l, alpha: 0.7, ms: 460, flat, depth: fy - 1 });
        if (gold) fx.ring(s, pt.x, fy, { size: radius * c.floorRing * 1.15, tint: honey.m, alpha: 0.6, ms: 540, flat, depth: fy - 1 });
        hits[i]();
      },
    }).then(res);
  })));
  await staffRecover(u, token);
  await Promise.all(flights);
}

// «Смерч» (посох ветра): взмах, перед отрядом в x0 вырастает смерч и едет до x1 (на полу y).
// onTick(x, halfW) — раз в tickMs, пока едет (урон по врагам в полосе ±halfW). Promise — до исчезновения.
export async function windCast(u, { x0, x1, y, rowScale = 1, durationMs = 2000, tickMs = 400, hitHalfW = 70, onTick, gold = false } = {}) {
  const fam = CONFIG.colors.fam.mint;
  const token = ++u.actToken;
  const ok = await staffSwing(u, fam.m, fam.l);
  const run = tornado(u.scene, { x0, x1, y, rowScale, durationMs, tickMs, hitHalfW, onTick, gold });
  if (ok) await staffRecover(u, token);
  await run;
}

// Смерч на полу: воронка из мятных полос (ярусы крутятся, ось покачивается), листья по кругу, пыль у основания,
// эллипс тени. Глубина — по полу y (ближняя дорожка рисуется поверх, дальняя — под ним).
export function tornado(s, { x0, x1, y, rowScale = 1, durationMs = 2000, tickMs = 400, hitHalfW = 70, onTick, gold = false } = {}) {
  const c = A().tornado, f = CONFIG.colors.fam.mint, honey = CONFIG.colors.fam.honey, ADD = Phaser.BlendModes.ADD;
  const H = CONFIG.formation.heroHeight * s.layout.scene.h * c.height * rowScale;
  const rb = c.rBase * rowScale, rt = c.rTop * rowScale, flat = CONFIG.layout.zones.areaFlat;
  const depth = y + 1;
  const shadow = s.add.ellipse(x0, y, rt * 2.4, rt * 2.4 * flat, CONFIG.colors.shadow, 1).setDepth(y - 2).setAlpha(0);
  const glow = s.add.image(x0, y - H * 0.5, 'fx_glow').setTint(f.l).setBlendMode(ADD).setDepth(depth - 1).setAlpha(0);
  const g = s.add.graphics().setDepth(depth);
  const tints = [0x8fae48, 0xb1a944, CONFIG.colors.fam.pistachio.m];
  const leaves = Array.from({ length: c.leaves }, (_, i) => s.add.image(x0, y, 'fx_leaf').setTint(tints[i % 3]).setScale((15 * rowScale) / 48).setAlpha(0));
  const total = durationMs + c.fadeMs;
  const st = { t: 0 };
  // Звук на всю жизнь смерча, гаснет вместе с ним
  const snd = sfx.play('tornado', { loop: true });
  s.time.delayedCall(durationMs, () => sfx.fadeOut(snd, s, c.fadeMs));
  let nextTick = tickMs * 0.5, nextDust = 0;
  const draw = () => {
    const el = st.t * total, tm = el / 1000;
    const move = Math.min(1, el / durationMs);
    const x = x0 + (x1 - x0) * Phaser.Math.Easing.Sine.InOut(move);
    const grow = Phaser.Math.Easing.Back.Out(Math.min(1, el / c.growMs));
    const alpha = el > durationMs ? Math.max(0, 1 - (el - durationMs) / c.fadeMs) : Math.min(1, el / (c.growMs * 0.6));
    const h = H * grow;
    shadow.setPosition(x, y).setScale(Math.max(0.01, grow)).setAlpha(c.shadowAlpha * alpha);
    glow.setPosition(x, y - h * 0.5).setScale((rt * 3) / 64, Math.max(0.01, (h * 1.3) / 64)).setAlpha(0.25 * alpha);
    g.clear();
    const N = 8, L = c.layers;
    const axis = (q) => x + Math.sin(tm * 5 + q * 3) * c.wobble * q * rowScale;
    const radius = (q) => (rb + (rt - rb) * Math.pow(q, 1.3)) * grow;
    // Тело воронки: полупрозрачный мятный конус (держит форму между полосами)
    const left = [], right = [];
    for (let i = 0; i < L; i++) {
      const q = i / (L - 1), ly = y - q * h;
      left.push({ x: axis(q) - radius(q) * 0.92, y: ly });
      right.unshift({ x: axis(q) + radius(q) * 0.92, y: ly });
    }
    g.fillStyle(f.l, c.bodyAlpha * alpha).fillPoints([...left, ...right], true);
    const ring = (i, rMul, col, a, lw) => {
      const q = i / (L - 1);
      const ly = y - q * h;
      const rx = radius(q) * rMul, ry = rx * 0.3;
      const cx = axis(q);
      for (let j = 0; j < c.strips; j++) {
        const a0 = tm * c.spin * (1 - q * 0.3) + i * 0.9 + (j * Math.PI * 2) / c.strips;
        for (let n = 0; n < N; n++) {
          const aa = a0 + (n / N) * c.strip, ab = a0 + ((n + 1) / N) * c.strip;
          const front = Math.sin((aa + ab) / 2) > 0;
          const taper = Math.sin(((n + 0.5) / N) * Math.PI);
          g.lineStyle(lw * (0.6 + q * 0.6), col ?? (front ? f.l : f.m), a * alpha * taper * (front ? 1 : 0.5));
          g.lineBetween(cx + rx * Math.cos(aa), ly + ry * Math.sin(aa), cx + rx * Math.cos(ab), ly + ry * Math.sin(ab));
        }
      }
    };
    for (let i = 0; i < L; i++) {
      if (gold) ring(i, 1.12, honey.m, 0.55, c.lineW * rowScale * 0.6);
      ring(i, 1, null, 1, c.lineW * rowScale);
    }
    // Листья кружат и поднимаются, у краёв воронки гаснут
    leaves.forEach((lf, i) => {
      const q = (i / leaves.length + tm * 0.35) % 1;
      const ang = tm * c.spin * 0.8 + (i * Math.PI * 2) / leaves.length;
      const rx = radius(q) * 1.15, cx = axis(q);
      const sn = Math.sin(ang);
      lf.setPosition(cx + rx * Math.cos(ang), y - q * h + rx * 0.3 * sn).setRotation(tm * 6 + i)
        .setDepth(depth + (sn > 0 ? 1 : -2)).setAlpha(alpha * Math.sin(q * Math.PI));
    });
    // Пыль у основания
    if (el >= nextDust && el < durationMs) {
      nextDust = el + c.dustEveryMs;
      const side = Math.random() < 0.5 ? -1 : 1;
      fx.puff(s, 'fx_glow', x + side * rb, y - 2, { size: 16 * rowScale, tint: 0xd8bf94, alpha: 0.55, depth: y - 1, add: false },
        { x: x + side * (rb + 34 * rowScale), y: y - Phaser.Math.Between(6, 16), scale: (36 * rowScale) / 64, alpha: 0, duration: 440 });
    }
    // Урон: раз в tickMs, пока едет
    while (el >= nextTick && nextTick <= durationMs) { nextTick += tickMs; try { onTick?.(x, hitHalfW * rowScale); } catch (err) { console.error('[tornado] onTick', err); } }   // исключение в тике (смерть врага) не должно ронять твин и весь кадр
  };
  return new Promise((res) => s.tweens.add({
    targets: st, t: 1, duration: total, ease: 'Linear', onUpdate: draw,
    onComplete: () => { g.destroy(); shadow.destroy(); glow.destroy(); leaves.forEach((l) => l.destroy()); if (snd?.manager) snd.stop(); res(); },
  }));
}
