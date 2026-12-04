// Босс: атаки ядром и выход.
// Часть src/battle/anim/ (реэкспорт — index.js, оттуда же таблица действий по архетипам).

import { CONFIG } from '../../config.js';
import * as fx from '../fx.js';
import * as sfx from '../../audio/sfx.js';
import { camZoom } from '../../view.js';
import { A, DEG, RIG_REST, chestPoint, dust, once, rigPoseOf, rigTo, rigToOverlap, stopLayer, tw } from './core.js';

export async function bossAttack(u, { target, onImpact } = {}) {
  const c = A().boss, a = u.act, d = u.facingDir;
  const token = ++u.actToken;
  await tw(u, { targets: a, oy: -c.rise, rot: c.leanDeg * DEG, sx: 1 + c.grow, sy: 1 + c.grow, x: -d * c.dist * 0.3, duration: c.windupMs, ease: 'Sine.InOut' });
  if (token !== u.actToken) return;
  await tw(u, { targets: a, oy: 0, x: d * c.dist, rot: -c.leanDeg * DEG * 0.8, sy: 1 - c.squash, sx: 1 + c.squash, duration: c.strikeMs, ease: 'Quad.In' });
  u.scene.cameras.main.shake(c.shakeMs, c.shakeIntensity);
  sfx.play('hit_heavy');
  dust(u, 5);
  onImpact?.();
  if (token !== u.actToken) return;
  await tw(u, { targets: a, x: 0, rot: 0, sx: 1, sy: 1, duration: c.returnMs, ease: 'Back.Out' });
}

// ---------- Страж: луч энергии из ядра ----------
// Замах: искры стягиваются к ядру, ядро разгорается (u.core.charge), кольцо на земле, тело откидывается и
// приседает. Луч из ядра в цель (три слоя fx_beam), дрожит и искрит, тело отжимает назад; урон при касании.
export async function coreAttack(u, { target, point, onImpact } = {}) {
  const c = A().coreAttack, a = u.act, d = u.facingDir, s = u.scene, fam = CONFIG.colors.fam;
  const ADD = Phaser.BlendModes.ADD;
  const token = ++u.actToken;
  const impact = once(onImpact);
  const core = u.core;
  if (!core) return impact();
  // Риг: руки разводятся (windup), на выбросе — шире (beam), отдача (recoil), возврат; наклон — корпусом вокруг бедра
  const R = u.rig ? rigPoseOf(u, 'coreAttack', c.rig) : null;
  const rk = R ? 0 : 1;
  if (R) stopLayer(u, u.rigAct);
  for (let i = 0; i < c.gather; i++) {
    const ang = Math.random() * Math.PI * 2;
    const r = c.gatherRadius * (0.7 + Math.random() * 0.3) * u.rowScale;
    s.time.delayedCall((i * c.windupMs * 0.7) / c.gather, () => {
      const q = u.coreWorld;
      if (!q || token !== u.actToken || !u.root.active) return;
      fx.puff(s, 'fx_star', q.x + Math.cos(ang) * r, q.y + Math.sin(ang) * r, { size: 24, tint: i % 2 ? fam.pistachio.l : fam.honey.l, alpha: 0.9, depth: 6000 },
        { x: q.x, y: q.y, scale: 0.01, alpha: 0.2, duration: c.windupMs * 0.4, ease: 'Quad.In' });
    });
  }
  sfx.play('boss_charge');
  fx.ring(s, u.x, u.y, { size: c.groundRing * u.rowScale, tint: fam.honey.m, alpha: 0.6, ms: c.windupMs, depth: u.y - 1, flat: CONFIG.layout.zones.areaFlat });
  await Promise.all([
    tw(u, { targets: a, x: -d * c.back, rot: -c.leanDeg * DEG * rk, sy: 1 - c.crouch, sx: 1 + c.crouch * 0.6, duration: c.windupMs, ease: 'Sine.InOut' }),
    tw(u, { targets: core, charge: 1, duration: c.windupMs, ease: 'Sine.In' }),
    R ? rigToOverlap(u, R.windup, c.windupMs) : null,
  ]);
  if (token !== u.actToken || !u.root.active) { tw(u, { targets: core, charge: 0, duration: 200 }); if (R) rigTo(u, RIG_REST, 200, 'Quad.Out'); return impact(); }

  const from = u.coreWorld;
  const to = target ? chestPoint(target) : point;
  const len = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  const W = c.beamWidth * u.rowScale;
  const layers = [
    { tint: fam.pistachio.l, w: W * 2.4, alpha: 0.45 },
    { tint: fam.honey.m, w: W, alpha: 0.9 },
    { tint: fam.honey.l, w: W * 0.38, alpha: 1 },
  ].map((L, i) => {
    const im = s.add.image(from.x, from.y, 'fx_beam').setOrigin(0, 0.5).setRotation(ang)
      .setTint(L.tint).setBlendMode(ADD).setDepth(6000 + i).setAlpha(L.alpha);
    im.setScale(0.001, L.w / im.height);
    im.baseY = L.w / im.height;
    return im;
  });
  const lenScale = len / layers[0].width;
  const hitGlow = fx.glow(s, to.x, to.y, { size: c.flashSize, tint: fam.honey.l, alpha: 0, depth: 6004 });
  const hk = hitGlow.scaleX;
  // Выброс: тело подаётся вперёд, потом луч отжимает его назад
  sfx.play('boss_beam');
  tw(u, { targets: a, x: d * c.thrust, rot: c.leanDeg * 0.4 * DEG * rk, sy: 1 + c.stretch, sx: 1 - c.stretch * 0.5, duration: c.beamGrowMs, ease: 'Quad.Out' });
  if (R) rigToOverlap(u, R.beam, c.beamGrowMs, 'Quad.Out');
  await new Promise((res) => s.tweens.add({ targets: layers, scaleX: lenScale, duration: c.beamGrowMs, ease: 'Quad.Out', onComplete: res }));
  // Касание: урон, свечение и кольцо на цели, долгая слабая тряска
  impact();
  s.cameras.main.shake(c.shakeMs, c.shakeIntensity);
  fx.ring(s, to.x, to.y, { size: c.flashSize * 0.9, tint: fam.honey.m, ms: 360 });
  fx.stars(s, to.x, to.y, 5, { tint: fam.honey.l, size: 28 });
  s.tweens.add({ targets: hitGlow, alpha: c.flashAlpha, duration: 120, ease: 'Quad.Out' });
  tw(u, { targets: a, x: -d * c.recoil, rot: -c.leanDeg * 0.3 * DEG * rk, sy: 1, sx: 1, duration: c.beamHoldMs, ease: 'Sine.Out' });
  if (R) rigToOverlap(u, R.recoil, c.beamHoldMs, 'Sine.Out');
  // Удержание: луч дрожит по толщине, по нему бегут искры, у цели вспыхивают звёздочки
  const st = { t: 0 };
  let nextMote = 0;
  await new Promise((res) => s.tweens.add({
    targets: st, t: 1, duration: c.beamHoldMs, ease: 'Linear', onComplete: res,
    onUpdate: () => {
      const ms = st.t * c.beamHoldMs;
      const f = 1 + c.flicker * Math.sin(ms * 0.06) * Math.sin(ms * 0.023 + 1);
      layers.forEach((im) => im.setScale(lenScale, im.baseY * f));
      hitGlow.setScale(hk * (0.95 + 0.1 * Math.sin(ms * 0.05)));
      if (ms >= nextMote) {
        nextMote += c.beamHoldMs / c.motes;
        const k = Math.random();
        const px = from.x + (to.x - from.x) * k, py = from.y + (to.y - from.y) * k;
        const side = (Math.random() < 0.5 ? -1 : 1) * Phaser.Math.Between(10, 26);
        fx.puff(s, 'fx_star', px, py, { size: 18, tint: k > 0.5 ? fam.honey.l : fam.pistachio.l, alpha: 0.9, depth: 6003 },
          { x: px - Math.sin(ang) * side + Math.cos(ang) * 20, y: py + Math.cos(ang) * side + Math.sin(ang) * 20, scale: 0.01, alpha: 0, duration: 380 });
      }
    },
  }));
  // Затухание: луч сужается, ядро гаснет, тело возвращается
  tw(u, { targets: core, charge: 0, duration: c.beamFadeMs * 1.6, ease: 'Quad.Out' });
  s.tweens.add({ targets: hitGlow, alpha: 0, scale: hk * 1.3, duration: c.beamFadeMs * 1.4, ease: 'Sine.Out', onComplete: () => hitGlow.destroy() });
  s.tweens.add({ targets: layers, scaleY: 0.001, alpha: 0, duration: c.beamFadeMs, ease: 'Quad.In', onComplete: () => layers.forEach((im) => im.destroy()) });
  if (token === u.actToken) {
    await Promise.all([
      tw(u, { targets: a, x: 0, rot: 0, sx: 1, sy: 1, duration: c.returnMs, ease: 'Back.Out' }),
      R ? rigToOverlap(u, RIG_REST, c.returnMs, 'Sine.InOut') : null,
    ]);
  }
}

// ---------- Вход босса ----------
// Падает сверху с вытягиванием, тяжело приземляется: сплющивание, пыль, мягкая тряска,
// камера 1.0 → zoom → 1.0, затухающее оседание.
export async function bossEntry(u) {
  const c = A().bossEntry, a = u.act, s = u.scene, cam = camZoom(s.cameras.main);   // зум логический (src/view.js)
  u.actToken++;
  sfx.play('boss_entry');
  a.oy = -c.dropHeight; a.sy = 1 + c.stretch; a.sx = 1 - c.stretch * 0.6;
  u.root.setAlpha(1);
  await tw(u, { targets: a, oy: 0, duration: c.fallMs, ease: 'Quad.In' });
  // Удар о землю
  dust(u, c.dust);
  s.cameras.main.shake(c.shakeMs, c.shakeIntensity);
  s.tweens.add({
    targets: cam, zoom: c.zoom, duration: c.zoomInMs, ease: 'Quad.Out',
    onComplete: () => s.tweens.add({ targets: cam, zoom: 1, duration: c.zoomOutMs, ease: 'Sine.InOut' }),
  });
  await tw(u, { targets: a, sy: 1 - c.land, sx: 1 + c.land * 0.9, duration: c.landMs, ease: 'Quad.Out' });
  const st = { t: 0 };
  await tw(u, {
    targets: st, t: 1, duration: c.settleMs, ease: 'Linear',
    onUpdate: () => {
      const e = Math.exp(-4 * st.t) * Math.cos(Math.PI * 2 * 2 * st.t);
      a.sy = 1 - c.land * e;
      a.sx = 1 + c.land * 0.9 * e;
    },
  });
  a.sx = 1; a.sy = 1;
}

// ---------- Оружие: общие помощники ----------
