// Ульта: звездопад, cut-in, портал, магический круг.
// Часть src/battle/anim/ (реэкспорт — index.js, оттуда же таблица действий по архетипам).

import { CONFIG } from '../../config.js';
import * as fx from '../fx.js';
import { zoneBand } from '../layout.js';
import * as sfx from '../../audio/sfx.js';
import { camZoom } from '../../view.js';
import { A, DEG, RIG_REST, chestPoint, handPoint, holdsInArm, once, rigPoseOf, rigToOverlap, staffRot, stickToTip, tw, wait } from './core.js';

// ---------- Ульта «Звездопад» ----------
// Лидер поднимает посох, сцена темнеет (ink, config.anim.starfall.shade), из зоны sky по диагонали падают золотые
// звёзды с хвостами; каждая бьёт врага мягкой вспышкой, звёздочками и эллипсом на полу. onStar(target) — один раз
// на цель (урон). mantle — «Ветер звёзд»: звёзд больше, перья по спирали, лучи из sky, розово-золотая волна в конце.
// gold — золотая окантовка (бонус за искру).
export async function starfall(u, { targets = [], onStar, mantle = false, gold = false } = {}) {
  const c = A().starfall, M = c.mantle, s = u.scene, a = u.act, w = u.wpn, ADD = Phaser.BlendModes.ADD;
  const honey = CONFIG.colors.fam.honey, rose = CONFIG.colors.fam.rosewood, flat = CONFIG.layout.zones.areaFlat;
  const token = ++u.actToken;
  const hit = new Map(targets.map((t) => [t, once(() => onStar?.(t))]));
  const L = s.layout, band = L.scene, sky = zoneBand(L, 'sky');
  // Лидер остаётся светлым над затемнением
  u.depthBias = 5000;
  const shade = s.add.rectangle(L.W / 2, band.top + band.h / 2, L.W, band.h, CONFIG.colors.ink, 1).setDepth(5000).setAlpha(0);
  s.tweens.add({ targets: shade, alpha: c.shade, duration: c.shadeMs, ease: 'Sine.Out' });
  const tip0 = u.tipWorld ?? handPoint(u);
  const tipGlow = fx.glow(s, tip0.x, tip0.y, { size: 70, tint: honey.m, alpha: 0, depth: 6000 });
  const tipCore = fx.glow(s, tip0.x, tip0.y, { size: 30, tint: honey.l, alpha: 0, depth: 6001 });
  if (u.weapon) { stickToTip(u, tipGlow); stickToTip(u, tipCore); }
  // Замах: магический круг под лидером, искры со всего экрана стягиваются к навершию, звук ult_charge
  sfx.play('ult_charge');
  const circle = magicCircle(u, c.charge, mantle);
  chargeSparks(u, c.charge, band, () => u.tipWorld ?? handPoint(u));
  const kTip = c.charge.tipGrow;
  s.tweens.add({ targets: [tipGlow, tipCore], scaleX: `*=${kTip}`, scaleY: `*=${kTip}`, duration: c.raiseMs + 200, ease: 'Sine.Out' });
  let glowFx = null;
  if (mantle && CONFIG.fx.phaserFx && s.renderer.type === Phaser.WEBGL && u.body.preFX) {
    glowFx = u.body.preFX.addGlow(M.glowColor, 0, 0, false, 0.1, 12);
    s.tweens.add({ targets: glowFx, outerStrength: M.glowStrength, duration: c.raiseMs, ease: 'Sine.Out' });
  }
  // 1. Посох вверх. Риг: посох над головой, обе руки вверх (anim.starfall.rig или rig.<юнит>.poses.starfall),
  // поза держится до возврата
  const wcfg = u.wcfg;
  const U = holdsInArm(u) ? rigPoseOf(u, 'starfall', c.rig) : null;
  const wrot = U ? staffRot(u, U.staffDeg, U.pose.armFront) : -((wcfg?.angle ?? 0) + 8) * DEG;
  await Promise.all([
    u.weapon ? tw(u, { targets: w, rot: wrot, y: -c.lift, duration: c.raiseMs, ease: 'Back.Out' }) : null,
    U ? rigToOverlap(u, U.pose, c.raiseMs, 'Back.Out') : null,
    tw(u, { targets: a, oy: -6, sy: 1.04, sx: 0.98, rot: -3 * DEG, duration: c.raiseMs, ease: 'Sine.Out' }),
    tw(u, { targets: [tipGlow, tipCore], alpha: 0.95, duration: c.raiseMs, ease: 'Sine.Out' }),
  ]);
  // Кат-ин: полоса с портретом и «Starfall!» поверх паузы боя (сцена CutIn)
  const pk = s.textures.exists(`portrait_${u.tex}`) ? `portrait_${u.tex}` : `portrait_${u.def?.texture}`;
  await cutIn(s, { y: band.top + band.h * c.cutin.y, portrait: pk, mantle });
  const slant = c.slantDeg * DEG;
  const groundY = targets.length ? targets.reduce((m, t) => m + t.y, 0) / targets.length : u.y;
  await wait(u, c.holdMs);
  // 2. Портал в sky над группой врагов (по наклону slant, чтобы звёзды падали из него на группу)
  const list = targets.filter((t) => t.alive);
  const xs = list.length ? list.map((t) => t.x) : [L.W * 0.7];
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const P = c.portal, py = sky.top + (sky.bottom - sky.top) * P.y;
  const px = Phaser.Math.Clamp(cx - Math.tan(slant) * (groundY - py), L.W * 0.18, L.W * 0.82);
  const portal = openPortal(s, px, py, P, mantle);
  // Лучи (мантия): мягкий веер из портала на группу врагов
  const rays = [];
  if (mantle) {
    for (let i = 0; i < M.rays; i++) {
      const tx = cx + (i / Math.max(1, M.rays - 1) - 0.5) * L.W * 0.5;
      const ang = Math.atan2(groundY - py, tx - px), len = Math.hypot(tx - px, groundY - py);
      const r = s.add.image(px, py, 'fx_beam').setOrigin(0, 0.5)
        .setTint(i % 2 ? rose.l : honey.l).setBlendMode(ADD).setDepth(5001).setAlpha(0)
        .setRotation(ang).setScale(len / 128, (40 + (i % 3) * 10) / 64);
      rays.push(r);
      s.tweens.add({ targets: r, alpha: M.rayAlpha, duration: 380, delay: i * 50, ease: 'Sine.Out' });
      s.tweens.add({ targets: r, rotation: r.rotation + (i % 2 ? 0.04 : -0.04), duration: 1400, yoyo: true, ease: 'Sine.InOut' });
    }
  }
  await wait(u, P.leadMs);
  // 3. Звёзды волной с ускорением: интервал от gapMs[0] к gapMs[1]; урон — на большой звезде
  const n = Math.round(c.stars * (mantle ? M.starsMul : 1));
  const falls = [];
  let at = 0, last = 0;
  for (let i = 0; i < n; i++) {
    last = at;
    const t = list.length ? list[i % list.length] : null;
    falls.push(new Promise((res) => s.time.delayedCall(at, () => {
      const to = t?.alive ? chestPoint(t) : { x: cx + Phaser.Math.Between(-90, 90), y: groundY - 40 };
      const fy = t ? t.y : groundY;
      to.x += Phaser.Math.Between(-26, 26); to.y += Phaser.Math.Between(-14, 14);
      const from = { x: px + Phaser.Math.Between(-P.size * 0.18, P.size * 0.18), y: py + Phaser.Math.Between(-P.size * 0.08, P.size * 0.08) };
      const size = Phaser.Math.Between(c.size[0], c.size[1]);
      fallingStar(s, from, to, { ...c, size }, { mantle, gold }, () => {
        fx.puff(s, 'fx_glow', to.x, to.y, { size: c.flashSize * 0.3, tint: honey.l, alpha: c.flashAlpha, depth: 6500 },
          { scale: c.flashSize / 64, alpha: 0, duration: 440, ease: 'Sine.Out' });
        fx.stars(s, to.x, to.y, c.sparkles, { tint: honey.l, size: 24 });
        sfx.play('star');
        fx.ring(s, to.x, fy - 2, { size: 130 * (t?.rowScale ?? 1), tint: mantle ? rose.l : honey.m, alpha: 0.75, ms: 480, flat, depth: fy - 1 });
        if (gold) fx.ring(s, to.x, to.y, { size: c.flashSize * 0.9, tint: honey.m, alpha: 0.7, ms: 460 });
        res();
      });
    })));
    at += c.gapMs[0] + (c.gapMs[1] - c.gapMs[0]) * (i / Math.max(1, n - 2));
  }
  // Большая звезда — в центр группы, через delayMs после последней
  const B = c.big, bigTo = { x: cx, y: groundY - 30 };
  const big = new Promise((res) => s.time.delayedCall(last + B.delayMs, () =>
    fallingStar(s, { x: px, y: py }, bigTo, { ...c, size: B.size, fallMs: B.fallMs, trail: B.trail, tail: B.tail }, { mantle, gold, big: true }, res)));
  await big;
  // Удар большой звезды: урон всем целям сразу (крупные числа), затем пауза кадра, зум и тряска
  sfx.play('starfall_chord');
  starImpact(s, bigTo, groundY, c, mantle);
  hit.forEach((h) => h());
  portal.close(P.closeMs);
  const I = c.impact, cam = camZoom(s.cameras.main);   // зум логический (src/view.js)
  cam.zoom = I.zoom;
  await freezeScene(s, I.hitStopMs);
  s.tweens.add({ targets: cam, zoom: 1, duration: I.zoomMs, ease: 'Sine.Out' });
  s.cameras.main.shake(I.shakeMs, I.shake);
  await Promise.all(falls);
  // 3. Мантия: розово-золотая волна по земле и перья с неё
  if (mantle) {
    fx.ring(s, cx, groundY, { size: L.W * M.waveWidth, tint: rose.l, alpha: 0.8, ms: M.waveMs, flat, depth: groundY - 1 });
    s.time.delayedCall(140, () => fx.ring(s, cx, groundY, { size: L.W * M.waveWidth * 0.9, tint: honey.l, alpha: 0.7, ms: M.waveMs, flat, depth: groundY - 1 }));
    for (let i = 0; i < 8; i++) {
      const x = cx + Phaser.Math.Between(-L.W * 0.35, L.W * 0.35);
      fx.puff(s, 'fx_feather', x, groundY - 4, { size: M.featherSize, tint: i % 2 ? rose.l : honey.l, alpha: 0.95, depth: 6400, add: false, rotation: Phaser.Math.FloatBetween(-0.6, 0.6) },
        { x: x + Phaser.Math.Between(-30, 30), y: groundY - Phaser.Math.Between(90, 160), rotation: `+=${Phaser.Math.FloatBetween(-1.5, 1.5)}`, alpha: 0, duration: Phaser.Math.Between(800, 1100), delay: i * 50, ease: 'Sine.Out' });
    }
  }
  // 4. Возврат
  circle.fade(c.after.fadeMs);
  s.tweens.add({ targets: [tipGlow, tipCore], alpha: 0, duration: 300, onComplete: () => { tipGlow.destroy(); tipCore.destroy(); } });
  s.tweens.add({ targets: shade, alpha: 0, duration: c.after.fadeMs, delay: mantle ? 200 : 0, ease: 'Sine.InOut', onComplete: () => shade.destroy() });
  s.tweens.add({ targets: rays, alpha: 0, duration: 500, ease: 'Sine.In', onComplete: () => rays.forEach((r) => r.destroy()) });
  await Promise.all([
    u.weapon ? tw(u, { targets: w, rot: 0, y: 0, duration: c.returnMs, ease: 'Back.Out' }) : null,
    tw(u, { targets: a, oy: 0, sy: 1, sx: 1, rot: 0, duration: c.returnMs, ease: 'Sine.Out' }),
    U ? rigToOverlap(u, RIG_REST, c.returnMs, 'Sine.InOut') : null,
  ]);
  if (token === u.actToken) u.depthBias = 0;
  // Свечение мантии догорает уже после ульты (не держит лидера)
  if (glowFx) s.tweens.add({ targets: glowFx, outerStrength: 0, duration: 300, ease: 'Sine.In', onComplete: () => u.body.preFX?.remove(glowFx) });
}

// Кат-ин ульты: сцена s (бой или лаборатория) встаёт на паузу целиком — твины, часы, искры, волны, update;
// поверх идёт сцена CutIn, по её окончании s продолжает с того же места (часы Phaser и твины считают delta,
// искры — свои часы с потолком 100 мс на кадр, так что скачка времени после паузы нет).
function cutIn(s, data) {
  const mgr = s.scene;
  if (!mgr.get('CutIn') || mgr.isActive('CutIn')) return Promise.resolve();
  return new Promise((res) => {
    mgr.pause();
    mgr.launch('CutIn', { ...data, onDone: () => { if (s.sys.isPaused()) mgr.resume(); res(); } });
    mgr.bringToTop('CutIn');
  });
}

// Hit-stop всей сцены на ms (по часам игрового цикла: сцена на паузе своих часов не ведёт)
function freezeScene(s, ms) {
  if (ms <= 0 || s.sys.isPaused()) return Promise.resolve();
  const game = s.game, t0 = game.loop.time;
  s.scene.pause();
  return new Promise((res) => {
    const step = (time) => {
      if (time - t0 < ms) return;
      game.events.off('step', step);
      if (s.sys.isPaused()) s.scene.resume();
      res();
    };
    game.events.on('step', step);
  });
}

// Удар большой звезды: тёплая вспышка honey (ADD, низкая альфа), лёгкий тёплый тон всего экрана (не белый),
// две плоские волны по земле, звёздочки. Свои картинки, а не fx.* — не зависят от потолка частиц.
function starImpact(s, at, groundY, c, mantle) {
  const I = c.impact, L = s.layout, ADD = Phaser.BlendModes.ADD, flat = CONFIG.layout.zones.areaFlat;
  const honey = CONFIG.colors.fam.honey, rose = CONFIG.colors.fam.rosewood;
  const fade = (o, cfg) => s.tweens.add({ targets: o, ease: 'Sine.Out', ...cfg, onComplete: () => o.destroy() });
  const flash = s.add.image(at.x, at.y, 'fx_glow').setTint(honey.m).setBlendMode(ADD).setDepth(6500).setAlpha(I.flashAlpha).setScale((I.flashSize * 0.4) / 64);
  fade(flash, { scale: I.flashSize / 64, alpha: 0, duration: 560 });
  const tone = s.add.rectangle(L.W / 2, L.scene.top + L.scene.h / 2, L.W, L.scene.h, honey.m, 1).setBlendMode(ADD).setDepth(6490).setAlpha(I.screenAlpha);
  fade(tone, { alpha: 0, duration: I.screenMs, ease: 'Sine.In' });
  [[mantle ? rose.l : honey.m, 1, 0], [honey.l, 0.78, 110]].forEach(([tint, k, delay]) => {
    const r = s.add.image(at.x, groundY, 'fx_ring').setTint(tint).setBlendMode(ADD).setDepth(5000 + groundY).setAlpha(I.waveAlpha);
    const sc = (L.W * I.wave * k) / r.width;
    r.setScale(sc * 0.15, sc * 0.15 * flat);
    fade(r, { scaleX: sc, scaleY: sc * flat, alpha: 0, duration: I.waveMs, delay, ease: 'Cubic.Out' });
  });
  fx.stars(s, at.x, at.y, c.sparkles * 2, { tint: honey.l, size: 30, dist: [40, 110] });
  stardust(s, at, groundY, c.after, mantle);
}

// Звёздная пыль после удара: взлетает и медленно оседает к земле, покачиваясь, гаснет и уничтожается.
function stardust(s, at, groundY, A, mantle) {
  const ADD = Phaser.BlendModes.ADD, honey = CONFIG.colors.fam.honey, rose = CONFIG.colors.fam.rosewood;
  for (let i = 0; i < A.dust; i++) {
    const x0 = at.x + Phaser.Math.Between(-A.spread / 2, A.spread / 2), y0 = at.y + Phaser.Math.Between(-20, 30);
    const star = i % 3 === 0;
    const o = s.add.image(x0, y0, star ? 'fx_star' : 'fx_glow').setBlendMode(ADD).setDepth(6300)
      .setTint(mantle && i % 2 ? rose.l : honey.l).setAlpha(0.9).setScale((star ? Phaser.Math.Between(12, 18) : Phaser.Math.Between(8, 14)) / 64);
    const top = y0 - Phaser.Math.Between(...A.rise), ms = Phaser.Math.Between(...A.dustMs), sway = Phaser.Math.Between(-24, 24);
    const p = { t: 0 };
    s.tweens.add({
      targets: p, t: 1, duration: ms, ease: 'Linear',
      onUpdate: () => {
        const t = p.t, up = Math.min(1, t / 0.25), ease = 1 - (1 - up) * (1 - up);
        // Вверх за первую четверть, дальше медленное оседание к земле с покачиванием
        const y = t < 0.25 ? y0 + (top - y0) * ease : top + (groundY - 10 - top) * Math.pow((t - 0.25) / 0.75, 1.6) * 0.8;
        o.setPosition(x0 + Math.sin(t * Math.PI * 2) * sway * t, y).setAlpha(0.9 * (1 - Math.pow(t, 2))).setRotation(t * 3);
      },
      onComplete: () => o.destroy(),
    });
  }
}

// Портал в sky: мягкое золотое свечение, кольцо и большая руна-звезда, которая медленно крутится.
// close(ms) — расширяется и гаснет, всё уничтожается.
function openPortal(s, x, y, P, mantle) {
  const ADD = Phaser.BlendModes.ADD, honey = CONFIG.colors.fam.honey, rose = CONFIG.colors.fam.rosewood;
  const make = (key, size, tint, alpha, add = true) => {
    const o = s.add.image(x, y, key).setTint(tint).setDepth(6100).setAlpha(0);
    if (add) o.setBlendMode(ADD);
    const k = size / o.width;
    o.setScale(k * 0.2);
    s.tweens.add({ targets: o, alpha, scale: k, duration: P.openMs, ease: 'Back.Out' });
    return o;
  };
  const parts = [
    // Диск — обычным смешением (тёплый, а не белый на светлом небе), кольца и руна — ADD
    make('fx_glow', P.size * 1.7, mantle ? rose.d : honey.d, P.alpha * 0.55, false),
    make('fx_ring', P.size, honey.m, P.alpha),
    make('fx_ring', P.size * 0.7, mantle ? rose.m : honey.m, P.alpha * 0.8),
    make('fx_star', P.size * 0.95, honey.m, P.alpha * 0.6),
    make('fx_glow', P.size * 0.36, honey.m, P.alpha * 0.8),
  ];
  const spin = s.tweens.add({ targets: parts[3], rotation: Math.PI * 2, duration: P.spinMs, repeat: -1, ease: 'Linear' });
  const pulse = s.tweens.add({ targets: parts[4], alpha: P.alpha * 0.6, duration: 320, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  return {
    close(ms) {
      pulse.remove();
      s.tweens.add({
        targets: parts, alpha: 0, scale: '*=1.3', duration: ms, ease: 'Sine.In',
        onComplete: () => { spin.remove(); parts.forEach((o) => o.destroy()); },
      });
    },
  };
}

// Магический круг на земле под юнитом (над затемнением, под самим юнитом): мягкий диск, два плоских кольца,
// по внешнему бегут точки, по внутреннему — руны-звёздочки в другую сторону. fade(ms) гасит и уничтожает всё.
function magicCircle(u, C, mantle) {
  const s = u.scene, ADD = Phaser.BlendModes.ADD, flat = CONFIG.layout.zones.areaFlat;
  const honey = CONFIG.colors.fam.honey, rose = CONFIG.colors.fam.rosewood;
  const x = u.x, y = u.y, r = C.r * (u.rowScale ?? 1), depth = 5000 + y - 2;
  const img = (key, size, tint, alpha) => {
    const o = s.add.image(x, y, key).setTint(tint).setBlendMode(ADD).setDepth(depth).setAlpha(0);
    o.setScale(size / o.width, (size / o.width) * flat);
    s.tweens.add({ targets: o, alpha, duration: 260, ease: 'Sine.Out' });
    return o;
  };
  const parts = [
    img('fx_glow', r * 2.6, mantle ? rose.m : honey.m, C.discAlpha),
    img('fx_ring', r * 2, honey.l, C.ringAlpha),
    img('fx_ring', r * 1.3, mantle ? rose.l : honey.m, C.ringAlpha * 0.8),
  ];
  const dot = (key, size, tint) => {
    const o = s.add.image(x, y, key).setTint(tint).setBlendMode(ADD).setDepth(depth + 1).setAlpha(0).setScale(size / 64);
    s.tweens.add({ targets: o, alpha: 0.95, duration: 300, ease: 'Sine.Out' });
    return o;
  };
  const dots = Array.from({ length: C.dots }, () => dot('fx_glow', 14, honey.l));
  const runes = Array.from({ length: C.runes }, (_, i) => dot('fx_star', 20, i % 2 && mantle ? rose.l : honey.l));
  parts.push(...dots, ...runes);
  const ph = { a: 0 };
  const place = () => {
    dots.forEach((o, i) => { const t = ph.a + (i / dots.length) * Math.PI * 2; o.setPosition(x + Math.cos(t) * r, y + Math.sin(t) * r * flat); });
    runes.forEach((o, i) => {
      const t = -ph.a * 1.4 + (i / runes.length) * Math.PI * 2;
      o.setPosition(x + Math.cos(t) * r * 0.65, y + Math.sin(t) * r * 0.65 * flat).setRotation(t);
    });
  };
  place();
  const spin = s.tweens.add({ targets: ph, a: Math.PI * 2, duration: C.spinMs, repeat: -1, ease: 'Linear', onUpdate: place });
  return {
    fade(ms) {
      s.tweens.add({
        targets: parts, alpha: 0, duration: ms, ease: 'Sine.In',
        onComplete: () => { spin.remove(); parts.forEach((o) => o.destroy()); },
      });
    },
  };
}

// Искры со всего поля стягиваются к точке tip() (навершие; читается каждый кадр — посох в это время поднимается).
function chargeSparks(u, C, band, tip) {
  const s = u.scene, honey = CONFIG.colors.fam.honey, W = s.layout.W;
  for (let i = 0; i < C.sparks; i++) {
    const a = (i / C.sparks) * Math.PI * 2 + Math.random() * 0.4;
    const t0 = tip();
    const fx0 = Phaser.Math.Clamp(t0.x + Math.cos(a) * W * 0.6, 10, W - 10);
    const fy0 = Phaser.Math.Clamp(t0.y + Math.sin(a) * band.h * 0.4, band.top + 10, band.bottom - 10);
    const img = fx.puff(s, 'fx_star', fx0, fy0, { size: C.sparkSize * Phaser.Math.FloatBetween(0.7, 1.2), tint: i % 3 ? honey.l : honey.m, alpha: 0, depth: 6002, rotation: a }, {
      alpha: 0.95, rotation: a + 2, duration: Phaser.Math.Between(...C.sparkMs), delay: Phaser.Math.Between(0, 140), ease: 'Cubic.In',
      onUpdate: (tw) => {
        if (!img?.active) return;
        const k = tw.progress * tw.progress, t = tip();
        img.setPosition(fx0 + (t.x - fx0) * k, fy0 + (t.y - fy0) * k).setScale((C.sparkSize * (1 - 0.6 * k)) / 64);
      },
    });
  }
}

// Звезда-искра с хвостом летит по прямой из from в to с ускорением; с мантией вокруг вьются перья по спирали.
function fallingStar(s, from, to, c, { mantle, gold, big = false }, onArrive) {
  const M = c.mantle, ADD = Phaser.BlendModes.ADD, honey = CONFIG.colors.fam.honey, rose = CONFIG.colors.fam.rosewood;
  const glow = s.add.image(from.x, from.y, 'fx_glow').setTint(gold ? honey.l : honey.m).setBlendMode(ADD).setDepth(6200).setAlpha(0).setScale((c.size * 2.4) / 64);
  const star = s.add.image(from.x, from.y, 'fx_star').setTint(honey.l).setBlendMode(ADD).setDepth(6201).setScale(c.size / 64);
  const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  // Хвост кометы: растёт с разгоном, гаснет к концу (fx_tail, яркий у головы); у большой — второй, розовый с мантией
  const tails = [honey.m, big ? (mantle ? rose.l : honey.l) : null].filter((x) => x != null).map((tint, k) =>
    s.add.image(from.x, from.y, 'fx_tail').setOrigin(1, 0.5).setTint(tint).setBlendMode(ADD).setDepth(6199 - k)
      .setRotation(Math.atan2(uy, ux)).setAlpha(k ? 0.5 : 0.75).setScale(0.01, (c.size * (k ? 0.5 : 0.8)) / 32));
  const feathers = mantle ? Array.from({ length: M.feathers }, (_, k) => s.add.image(from.x, from.y, 'fx_feather')
    .setTint(k % 2 ? rose.l : honey.l).setDepth(6199).setScale(M.featherSize / 64)) : [];
  const st = { t: 0 };
  let frame = 0, trail = 0;
  s.tweens.add({
    targets: st, t: 1, duration: c.fallMs, ease: 'Quad.In',
    onUpdate: () => {
      const t = st.t, x = from.x + dx * t, y = from.y + dy * t;
      // Из портала звезда проявляется (иначе свечения только что вылетевших складываются в белое пятно)
      const k = Math.min(1, t * 5);
      star.setPosition(x, y).setRotation(t * 5).setScale((c.size * (0.4 + 0.6 * k)) / 64);
      glow.setPosition(x, y).setAlpha(0.8 * k);
      const tl = Math.min(len * t, c.size * (c.tail ?? 2) * (0.4 + t));
      tails.forEach((o, k) => o.setPosition(x, y).setScale(tl / 128 * (k ? 0.8 : 1), o.scaleY));
      feathers.forEach((f, k) => {
        const ph = t * M.turns * Math.PI * 2 + k * Math.PI, r = M.radius * (1 - t * 0.4);
        f.setPosition(x - ux * 18 - uy * Math.cos(ph) * r + ux * Math.sin(ph) * r * 0.35, y - uy * 18 + ux * Math.cos(ph) * r + uy * Math.sin(ph) * r * 0.35)
          .setRotation(Math.atan2(uy, ux) + Math.PI / 2 + Math.sin(ph) * 0.6);
      });
      if (trail < c.trail && frame++ % 3 === 0) {
        trail++;
        fx.puff(s, 'fx_glow', x, y, { size: c.size * 0.8, tint: honey.m, alpha: 0.6, depth: 6198 }, { scale: 0.01, alpha: 0, duration: 420 });
        if (trail % 3 === 0) fx.puff(s, 'fx_star', x, y, { size: c.size * 0.4, tint: honey.l, alpha: 0.9, depth: 6198 }, { y: y - 6, scale: 0.01, alpha: 0, duration: 420 });
      }
    },
    onComplete: () => {
      star.destroy(); glow.destroy();
      // Хвост догорает за звездой
      s.tweens.add({ targets: tails, alpha: 0, scaleX: 0.01, duration: 220, ease: 'Sine.In', onComplete: () => tails.forEach((o) => o.destroy()) });
      // Перья после удара разлетаются и плавно опадают
      feathers.forEach((f) => s.tweens.add({
        targets: f, x: f.x + Phaser.Math.Between(-50, 50), y: f.y + Phaser.Math.Between(10, 50), rotation: f.rotation + Phaser.Math.FloatBetween(-2, 2),
        alpha: 0, duration: Phaser.Math.Between(700, 1000), ease: 'Sine.Out', onComplete: () => f.destroy(),
      }));
      onArrive?.();
    },
  });
}
