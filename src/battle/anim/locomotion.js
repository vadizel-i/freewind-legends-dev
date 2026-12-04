// Перемещение и прыжки: move, stomp, glide, slimeJump.
// Часть src/battle/anim/ (реэкспорт — index.js, оттуда же таблица действий по архетипам).

import * as fx from '../fx.js';
import * as sfx from '../../audio/sfx.js';
import { A, DEG, RIG_REST, chestPoint, dust, rigTo, stopLayer, tw } from './core.js';

// ---------- Слайм: прыжок ----------
// присел → вылет с вытягиванием → полёт → приземление со сплющиванием → затухающее колебание.
export async function slimeJump(u, { dx = 0, durationMs = A().slimeJump.labDurationMs } = {}) {
  const c = A().slimeJump, a = u.act;
  const token = ++u.actToken;
  const tc = durationMs * c.crouchFrac;
  const ta = durationMs * c.airFrac;
  const tw0 = Math.max(80, durationMs - tc - ta - c.landMs);
  // Сетка (jelly.js): низ растекается в приседе, на взлёте собирается; верх и хвост запаздывают сами (пружина lag)
  const J = u.jelly?.s;
  if (u.scene.cameras.main.worldView.contains(u.x, u.y - 10)) sfx.play('slime_jump');
  const spread = (v, ms, ease) => (J ? tw(u, { targets: J, spread: v, duration: ms, ease }) : null);
  await Promise.all([
    tw(u, { targets: a, sy: 1 - c.crouch, sx: 1 + c.crouch * 0.8, duration: tc, ease: 'Quad.Out' }),
    spread(c.crouchSpread, tc, 'Sine.Out'),
  ]);
  if (token !== u.actToken) return;
  spread(-c.crouchSpread * 0.3, ta * 0.3, 'Quad.Out')?.then(() => spread(0, ta * 0.4, 'Sine.InOut'));
  // Полёт: x движется плавно, высота — вверх Quad.Out, вниз Quad.In, форма — вытянута на взлёте
  const fly = tw(u, { targets: u, x: u.x + dx, duration: ta, ease: 'Sine.InOut' });
  await tw(u, { targets: a, oy: -c.height, sy: 1 + c.stretch, sx: 1 - c.stretch * 0.7, duration: ta / 2, ease: 'Quad.Out' });
  if (token !== u.actToken) return;
  await tw(u, { targets: a, oy: 0, sy: 1 + c.stretch * 0.4, sx: 1 - c.stretch * 0.3, duration: ta / 2, ease: 'Quad.In' });
  await fly;
  if (token !== u.actToken) return;
  await Promise.all([
    tw(u, { targets: a, sy: 1 - c.land, sx: 1 + c.land * 0.8, duration: c.landMs, ease: 'Quad.Out' }),
    spread(c.landSpread, c.landMs, 'Quad.Out'),
  ]);
  if (token !== u.actToken) return;
  dust(u, 3);
  // Затухающее колебание 2–3 цикла
  const st = { t: 0 };
  await tw(u, {
    targets: st, t: 1, duration: tw0, ease: 'Linear',
    onUpdate: () => {
      const e = Math.exp(-c.wobbleDecay * st.t) * Math.cos(Math.PI * 2 * c.wobbleCycles * st.t);
      a.sy = 1 - c.land * e;
      a.sx = 1 + c.land * 0.8 * e;
      if (J) J.spread = c.landSpread * e;
    },
  });
  a.sx = 1; a.sy = 1;
  if (J) J.spread = 0;
}

// ---------- Общий набор врагов: выпад ----------

// ---------- Походки врагов (def.move) ----------
// Перемещение врага на dx за durationMs своей походкой: stomp — тяжёлые шаги, glide — парение, иначе прыжок слайма.
export function move(u, { dx = 0, durationMs = 600 } = {}) {
  if (u.def.move === 'stomp') return stomp(u, { dx, durationMs });
  if (u.def.move === 'glide') return glide(u, { dx, durationMs });
  return slimeJump(u, { dx, durationMs });
}
// Длина одного захода перемещения, px
export function moveDist(u) {
  const m = u.def.move;
  return (m === 'stomp' || m === 'glide') ? A()[m].dist : A().slimeJump.hopDist;
}

// Тяжёлые шаги: подъём на каждом шаге, переваливание с ноги на ногу, наклон вперёд, присед и пыль при касании
export async function stomp(u, { dx = 0, durationMs = 600 } = {}) {
  const c = A().stomp, a = u.act;
  const token = ++u.actToken;
  const steps = Math.max(1, Math.round(durationMs / c.stepMs));
  const x0 = u.x, st = { t: 0 };
  // Риг: корпус и ноги отдельно (anim.stomp.rig + config.rig.<юнит>.stomp)
  const R = u.rig ? { ...c.rig, ...u.rigCfg.stomp } : null, P = u.rigAct;
  if (R) stopLayer(u, P);
  let last = 0;
  await tw(u, {
    targets: st, t: 1, duration: durationMs, ease: 'Linear',
    onUpdate: () => {
      if (token !== u.actToken) return;
      const ph = st.t * steps * Math.PI;
      const up = Math.abs(Math.sin(ph));
      u.x = x0 + dx * st.t;
      a.sy = 1 - c.squash * (1 - up);
      a.sx = 1 + c.squash * 0.6 * (1 - up);
      if (R) {
        // Шаг n: чётный — нога A вперёд и вверх, B опорная (стоит на земле, чуть назад); нечётный — наоборот
        const even = Math.floor(ph / Math.PI) % 2 === 0;
        const [sw, pl] = even ? ['legA', 'legB'] : ['legB', 'legA'];
        P.ty = -c.lift * up;
        P.tr = c.leanDeg * Math.min(1, ph / (Math.PI * 0.5)) + c.rockDeg * Math.sin(ph);   // наклон набирается за полшага
        P[sw] = R.legDeg * up; P[`${sw}Y`] = -R.legLift * up;
        P[pl] = -R.plantBack * R.legDeg * up; P[`${pl}Y`] = c.lift * up;
        const sa = Math.sin(ph);                       // цикл из двух шагов: рука вперёд вместе с ногой другой стороны
        P[R.arms[0]] = R.armDeg * sa;
        P[R.arms[1]] = -R.armDeg * sa;
      } else {
        a.oy = -c.lift * up;
        a.rot = c.leanDeg * DEG + c.rockDeg * DEG * Math.sin(ph);
      }
      const n = Math.floor(ph / Math.PI + 0.001);
      if (n !== last) { last = n; dust(u, c.dust); sfx.step(u); }
    },
  });
  if (token === u.actToken) {
    await Promise.all([
      tw(u, { targets: a, oy: 0, rot: 0, sx: 1, sy: 1, duration: c.settleMs, ease: 'Sine.Out' }),
      R ? rigTo(u, RIG_REST, c.settleMs, 'Sine.Out') : null,
    ]);
  }
}

// Парение: плывёт с наклоном по ходу, чуть поднимается и растягивается, за собой оставляет пыльцу
export async function glide(u, { dx = 0, durationMs = 600 } = {}) {
  const c = A().glide, a = u.act, s = u.scene;
  const token = ++u.actToken;
  const x0 = u.x, st = { t: 0 };
  const dir = Math.sign(dx) || u.facingDir;
  // Наклон «вперёд» по ходу: если летит назад (от героев), наклон обратный
  const lean = dir === u.facingDir ? 1 : -1;
  let nextTrail = 0;
  await tw(u, {
    targets: st, t: 1, duration: durationMs, ease: 'Linear',
    onUpdate: () => {
      if (token !== u.actToken) return;
      const e = Phaser.Math.Easing.Sine.InOut(st.t);
      const arc = Math.sin(Math.PI * st.t);
      u.x = x0 + dx * e;
      a.rot = lean * c.tiltDeg * DEG * arc;
      a.oy = -c.rise * arc;
      a.sx = 1 + c.stretch * arc;
      a.sy = 1 - c.stretch * 0.6 * arc;
      const ms = st.t * durationMs;
      if (ms >= nextTrail) {
        nextTrail += c.trailEveryMs;
        const p = chestPoint(u);
        const bx = p.x - dir * 14 * u.rowScale, by = p.y + Phaser.Math.Between(-10, 16);
        fx.puff(s, 'fx_glow', bx, by, { size: 16, tint: c.trailColor, alpha: 0.8, depth: u.y - 1 },
          { x: bx - dir * 20, y: by + 14, scale: 0.01, alpha: 0, duration: 520 });
      }
    },
  });
  if (token === u.actToken) await tw(u, { targets: a, oy: 0, rot: 0, sx: 1, sy: 1, duration: c.settleMs, ease: 'Sine.Out' });
}
