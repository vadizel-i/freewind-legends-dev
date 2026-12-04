// Реакции и концовки: hit, knockout, revive, victory, enemyDeath.
// Часть src/battle/anim/ (реэкспорт — index.js, оттуда же таблица действий по архетипам).

import * as sfx from '../../audio/sfx.js';
import { A, DEG, RIG_REST, chestPoint, hitStop, holdsInArm, particle, resetAct, resetWeapon, rigPoseOf, rigTo, rigToOverlap, scalePose, setIdle, staffRot, stopLayer, tw, wait } from './core.js';

export async function hit(u, { from = null, crit = false } = {}) {
  const c = A().hit, r = u.react, s = u.scene;
  const token = ++u.hitToken;
  stopLayer(u, r);
  stopLayer(u, u.rigReact);
  hitStop([u, from], c.hitStopMs);
  // Один белый тон (не мигание)
  const whites = u.whiteParts;
  whites.forEach((w) => s.tweens.killTweensOf(w));
  whites.forEach((w) => w.setAlpha(c.whiteAlpha));
  s.tweens.add({ targets: whites, alpha: 0, duration: c.whiteMs, ease: 'Quad.Out' });
  const dir = from ? (Math.sign(u.x - from.x) || -u.facingDir) : -u.facingDir;
  // Тяжёлый удар (щит): отброс и сплющивание сильнее
  const heavy = from?.heavyHit;
  // Тяжёлый удар озвучивает атакующий (hit_heavy / shield_bash), тут — обычный
  if (!heavy) sfx.play(u.jelly ? 'slime_hit' : 'hit_light');
  const k = (crit ? c.critMul : 1) * (heavy?.knockMul ?? 1);
  const q = heavy?.squashMul ?? 1;
  await wait(u, c.hitStopMs);
  if (token !== u.hitToken) return;
  // Корпус отклоняется назад, рука и плащ запаздывают (их пружины в rig.js), потом возврат с перелётом
  const rg = u.rig ? rigPoseOf(u, 'hit', c.rig) : null;   // своя отдача — rig.<юнит>.poses.hit
  // Слайм-сетка: вмятина со стороны удара, возврат с перелётом
  const J = u.jelly ? A().jelly.dent : null;
  if (J) {
    u.jelly.side(dir);
    u.scene.tweens.killTweensOf(u.jelly.s);
    tw(u, { targets: u.jelly.s, dent: Math.min(1.6, k), duration: J.inMs, ease: 'Quad.Out' })
      .then(() => token === u.hitToken && tw(u, { targets: u.jelly.s, dent: 0, duration: J.outMs, ease: 'Back.Out' }));
  }
  await Promise.all([
    tw(u, { targets: r, x: dir * c.knockback * k, sx: 1 + c.squash * q * (crit ? c.critMul : 1), sy: 1 - c.squash * q * (crit ? c.critMul : 1), duration: c.outMs, ease: 'Quad.Out' }),
    rg ? rigToOverlap(u, scalePose(rg, k), c.outMs, 'Quad.Out', u.rigReact) : null,
  ]);
  if (token !== u.hitToken) return;
  await Promise.all([
    tw(u, { targets: r, x: 0, sx: 1, sy: 1, duration: c.backMs, ease: 'Back.Out' }),
    rg ? rigToOverlap(u, RIG_REST, c.backMs, 'Sine.Out', u.rigReact) : null,
  ]);
}

// ---------- Выбывание героя ----------

export async function knockout(u) {
  const c = A().knockout;
  sfx.play('hero_ko');
  u.actToken++; u.hitToken++;
  stopLayer(u, u.act); stopLayer(u, u.react); stopLayer(u, u.rigAct); stopLayer(u, u.rigReact);
  u.depthBias = 0;
  resetWeapon(u, 300);
  setIdle(u, 'none', 300);
  u.bodyParts.forEach((b) => b.setTint(c.tint));
  // Риг: падение назад — корпус откидывается вокруг бедра, ноги подгибаются, рука и плащ обвисают
  const rg = u.rig ? c.rig : null;
  await Promise.all([
    tw(u, { targets: u.act, x: 0, oy: 0, sy: rg?.sy ?? c.sy, sx: rg?.sx ?? c.sx, rot: (rg?.leanDeg ?? c.leanDeg) * DEG, duration: c.ms, ease: 'Cubic.Out' }),
    tw(u, { targets: u.react, x: 0, sx: 1, sy: 1, duration: c.ms * 0.5, ease: 'Sine.Out' }),
    rg ? rigToOverlap(u, rg.pose, c.ms, 'Cubic.Out') : null,
    rg ? rigTo(u, RIG_REST, c.ms * 0.5, 'Sine.Out', u.rigReact) : null,
    tw(u, { targets: u.alphaParts, alpha: c.alpha, duration: c.ms, ease: 'Sine.Out' }),
    tw(u, { targets: u.hazeParts, alpha: 0, duration: c.ms, ease: 'Sine.Out' }),
    tw(u, { targets: u, shadowMul: c.shadow, duration: c.ms, ease: 'Sine.Out' }),
  ]);
}

// Для ?lab: вернуть героя после выбывания.
export async function revive(u) {
  u.alive = true;
  u.hp = u.maxHp;
  u.clearTints();
  setIdle(u, u.defaultIdle, 400);
  await Promise.all([
    tw(u, { targets: u.act, sy: 1, sx: 1, rot: 0, duration: 360, ease: 'Back.Out' }),
    u.rig ? rigTo(u, RIG_REST, 360, 'Back.Out') : null,
    tw(u, { targets: u.alphaParts, alpha: 1, duration: 300 }),
    tw(u, { targets: u.hazeParts, alpha: u.row.haze, duration: 300 }),
    tw(u, { targets: u, shadowMul: 1, duration: 300 }),
  ]);
}

// ---------- Смерть врага ----------
// Сплющивание, исчезновение, всплеск частиц. Искры удачи — luckSparks (летят в HUD).
export async function enemyDeath(u) {
  const c = A().enemyDeath, s = u.scene;
  sfx.play(u.jelly ? 'slime_die' : 'enemy_poof');
  u.actToken++; u.hitToken++;
  stopLayer(u, u.act);
  stopLayer(u, u.rigAct);
  setIdle(u, 'none', 100);
  const p = chestPoint(u);
  for (let i = 0; i < c.burst; i++) {
    const a = (Math.PI * 2 * i) / c.burst + Math.random() * 0.5;
    const d = Phaser.Math.Between(30, 70) * u.rowScale;
    particle(s, p.x, p.y, Phaser.Math.Between(4, 8) * u.rowScale, u.def.deathColor ?? c.burstColor, 0.9, u.y + 5, {
      x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.7, alpha: 0, scale: 0.3, duration: Phaser.Math.Between(320, 480),
    });
  }
  await Promise.all([
    tw(u, { targets: u.act, sy: 0.22, sx: 1.4, oy: 0, duration: c.squashMs, ease: 'Quad.In' }),
    // Риг: общая поза падения (anim.knockout.rig.pose; своя — rig.<юнит>.poses.knockout)
    u.rig ? rigTo(u, rigPoseOf(u, 'knockout', A().knockout.rig.pose), c.squashMs, 'Quad.In') : null,
    tw(u, { targets: u.root, alpha: 0, duration: c.fadeMs, delay: c.squashMs * 0.5, ease: 'Sine.In' }),
  ]);
}

// ---------- Победа ----------
// Оружие (щит) вверх, корпус распрямляется, свободная рука вскидывается, пара мягких подскоков; поза держится.
// holdMs — вернуть позу через столько мс (для ?lab); без него поза остаётся до конца забега.
export async function victory(u, { holdMs = 0 } = {}) {
  if (!u.alive) return;
  const c = A().victory, a = u.act, w = u.wpn;
  const token = ++u.actToken;
  setIdle(u, u.defaultIdle, 200);
  // У героя с посохом в кулаке — своя поза (rig.<юнит>.poses.victory: pose + staffDeg — наклон посоха на экране)
  const V = u.rig ? rigPoseOf(u, 'victory', holdsInArm(u) ? c.staff : null) : null;
  const R = V ? V.pose : u.rig ? c.rig : null;
  const wrot = V ? staffRot(u, V.staffDeg, V.pose.armFront) : -c.weaponDeg * DEG;
  await Promise.all([
    u.weapon ? tw(u, { targets: w, x: c.weaponX, y: -c.weaponLift, rot: wrot, s: c.weaponScale, duration: c.raiseMs, ease: 'Back.Out' }) : null,
    R ? rigToOverlap(u, R, c.raiseMs, 'Back.Out') : null,
    tw(u, { targets: a, oy: -c.hop, duration: c.raiseMs * 0.5, yoyo: true, repeat: c.hops - 1, ease: 'Sine.Out' }),
  ]);
  if (token !== u.actToken || !holdMs) return;
  await wait(u, holdMs);
  if (token !== u.actToken) return;
  await Promise.all([resetAct(u, 360), resetWeapon(u, 360)]);
}
