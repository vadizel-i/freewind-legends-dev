// Логика боя без Phaser и без сцены (ТД4): цели, урон, волны, очки искр, шмотки, авто-режим.
// Юниты — любые объекты с полями Unit (x, y, alive, hp, maxHp, hpRatio, def, ladderPos, attackTimer, busyUntil,
// isBusy(), edgeGapTo(), frameRect()), так что функции можно звать из сцены, ?lab, баланс-скриптов и node.
// Анимации, звук, аналитика и отрисовка остаются в BattleScene: здесь только «кого», «сколько» и «что дальше».
import { CONFIG } from '../config.js';

// Как Phaser.Math.Distance.Between (та же формула — результаты совпадают до бита)
export const dist = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); };
const unitDist = (a, b) => dist(a.x, a.y, b.x, b.y);
const nearestTo = (u, list) => list.reduce((a, b) => (unitDist(u, b) < unitDist(u, a) ? b : a));

// ---------- Отряд и шмотки ----------
const isLeader = (id) => !!CONFIG.heroes[id]?.leader;
export const partyIds = (party) => party.filter((id) => CONFIG.heroes[id]);

// Сколько карточек будет в бою (до создания героев): герои отряда со скиллом, лидер — если надет посох, ульта — если открыта
export function plannedCards({ party, equipped, ultUnlocked }) {
  const heroes = partyIds(party);
  const n = heroes.filter((id) => (CONFIG.heroes[id].leader ? !!equipped.weapon : !!CONFIG.heroes[id].ability)).length;
  return n + (CONFIG.hud.showUlt && ultUnlocked && heroes.some(isLeader) ? 1 : 0);
}

// Надетые шмотки лидера (config.items); без лидера в отряде пассивки не действуют
export function gearItems(party, loadout) {
  if (!party.some(isLeader)) return [];
  return ['weapon', 'necklace', 'costume'].map((s) => CONFIG.items[loadout[s]]).filter(Boolean);
}

// Герой с учётом уровня (k = meta.levelMul) и надетых шмоток (items.*.partyHpMul — дорожный плащ)
export function heroDef(id, { party, loadout, k }) {
  const d = CONFIG.heroes[id];
  const hpMul = gearItems(party, loadout).reduce((m, it) => m * (it.partyHpMul ?? 1), 1);
  // Лидер без оружия — ближний боец (config.leader.unarmed): те же melee/leash, что у Haldor, удар кулаком
  const bare = d.leader && !loadout.weapon ? CONFIG.leader.unarmed : null;
  return { ...d, ...(bare ?? {}), hp: Math.round(d.hp * k * hpMul), atk: (bare?.atk ?? d.atk) * k };
}

// Реген отряда от шмоток (items.*.regen), раз в tickMs. acc — { regenAcc }, копится между кадрами.
export function gearRegen(acc, items, heroes, delta) {
  for (const it of items) {
    if (!it.regen) continue;
    acc.regenAcc = (acc.regenAcc ?? 0) + delta;
    if (acc.regenAcc < it.regen.tickMs) continue;
    acc.regenAcc -= it.regen.tickMs;
    for (const h of alive(heroes)) h.heal(h.maxHp * it.regen.frac, { quiet: true });
  }
}

// Perfect: лечение всему отряду от шмоток (items.*.perfectHeal — ожерелье восстановления)
export function gearPerfectHeal(items, heroes) {
  for (const it of items) {
    if (!it.perfectHeal) continue;
    for (const h of alive(heroes)) if (h.hp < h.maxHp) h.heal(h.maxHp * it.perfectHeal);
  }
}

// ---------- Ход похода (config.routes, config.waveSets) ----------
export const segmentForWave = (route, i) => route.segments.find((s) => s.waves?.includes(i));
export const bgForWave = (route, i) => segmentForWave(route, i)?.bg ?? CONFIG.stage.background;
// Сегмент босса играется, только если его враг есть в config.enemies
export function bossSegment(route) {
  const s = route.segments.find((x) => x.boss);
  return s && CONFIG.enemies[s.enemy] ? s : null;
}

// Очередь выхода волны: типы врагов по порядку
export const waveQueue = (wave) => wave.spawns.flatMap((s) => Array(s.count).fill(s.type));

// Самый широкий тип очереди (по нему считается сетка); widthOf(def) — полуширина тела
export const widestType = (queue, widthOf) =>
  [...new Set(queue)].reduce((a, b) => (widthOf(CONFIG.enemies[b]) > widthOf(CONFIG.enemies[a]) ? b : a));

// Что после зачистки волны: 'win' — конец похода, 'boss' — выход босса, 'march' — марш к следующей волне
export function afterWave({ waveIndex, waveCount, bossActive, hasBoss }) {
  const last = waveIndex + 1 >= waveCount;
  if (bossActive || (last && !hasBoss)) return 'win';
  return last ? 'boss' : 'march';
}

// Волна зачищена: всё вышло, никого живого
export const waveDone = ({ spawning, waveCleared, waveIndex, enemies }) =>
  !spawning && !waveCleared && waveIndex >= 0 && alive(enemies).length === 0;

// Первый свободный слот сетки (порядок: середина → ближняя → дальняя); нет — null
export function freeSlot(ladder, enemies) {
  const busy = new Set(alive(enemies).map((e) => e.slot));
  const i = ladder.findIndex((_, k) => !busy.has(k));
  return i < 0 ? null : i;
}

// ---------- Цели ----------
export const alive = (list) => list.filter((u) => u.alive);
// На экране — не ждёт за правым краем
export const onScreen = (u, W) => u.x < W - 20;

export function frontHero(heroes) {
  const a = alive(heroes);
  return a.reduce((p, b) => (b.x > p.x ? b : p), a[0]);
}

export function frontEnemy(enemies, W) {
  const a = alive(enemies).filter((e) => onScreen(e, W));
  return a.reduce((p, b) => (b.x < p.x ? b : p), a[0]);
}

// Передний враг каждой дорожки (по ladderPos.t) среди стоящих на экране
export function laneFronts(enemies, W) {
  const best = new Map();
  for (const e of alive(enemies)) {
    if (!onScreen(e, W)) continue;
    const key = e.ladderPos ? e.ladderPos.t.toFixed(2) : Math.round(e.y);
    const b = best.get(key);
    if (!b || e.x < b.x) best.set(key, e);
  }
  return [...best.values()];
}

export function mostWounded(heroes) {
  const hurt = alive(heroes).filter((h) => h.hp < h.maxHp);
  return hurt.reduce((a, b) => (b.hpRatio < a.hpRatio ? b : a), hurt[0]);
}

// Враг, вокруг которого больше всего врагов в radius (только на экране: ждущие за краем не цель)
export function densestEnemy(enemies, W, radius) {
  let best = null, bestN = -1;
  const all = alive(enemies);
  for (const e of all.filter((o) => onScreen(o, W))) {
    const n = all.filter((o) => unitDist(e, o) <= radius).length;
    if (n > bestN) { best = e; bestN = n; }
  }
  return best;
}

// Цель врага держится, пока жива; новая — по def.aggro: front — передний герой, nearest — ближайший.
export function enemyTarget(e, heroes) {
  if (e.target?.alive) return e.target;
  const a = alive(heroes);
  if (!a.length) return null;
  e.target = e.def.aggro === 'nearest' ? nearestTo(e, a) : frontHero(heroes);
  return e.target;
}

// Цель героя-милишника: держится, пока жива и на экране; новая — ближайший враг на экране.
export function heroMeleeTarget(h, enemies, W) {
  if (h.target?.alive && onScreen(h.target, W)) return h.target;
  const list = alive(enemies).filter((e) => onScreen(e, W));
  h.target = list.length ? nearestTo(h, list) : null;
  return h.target;
}

// Ближайший впереди враг той же дорожки (стоят друг за другом, не насквозь)
export function allyAhead(e, enemies) {
  let best = null;
  for (const o of alive(enemies)) {
    if (o === e || !o.ladderPos || Math.abs(o.ladderPos.t - e.ladderPos.t) > 0.01 || o.x >= e.x) continue;
    if (!best || o.x > best.x) best = o;
  }
  return best;
}

// Живые враги в радиусе от точки; at(e) — точка врага (по умолчанию ноги)
export const enemiesNear = (enemies, x, y, radius, at = (e) => e) =>
  alive(enemies).filter((e) => { const p = at(e); return dist(x, y, p.x, p.y) <= radius; });

// Залп: враги на экране не дальше radius × 1.5 от центра, ближние первыми
export function volleyTargets(enemies, W, center, radius) {
  const d = (e) => unitDist(e, center);
  return alive(enemies).filter((e) => onScreen(e, W) && d(e) <= radius * 1.5).sort((a, b) => d(a) - d(b));
}

// ---------- Удары и движение ----------
// Готов ли удар; если да — взводит таймеры (занят на busyMs). Урон — в кадр контакта (у сцены, через анимацию).
export function takeSwing(u, time) {
  if (u.attackTimer < u.def.attackMs || u.isBusy(time)) return false;
  u.attackTimer = 0;
  u.busyUntil = time + (u.side === 'hero' ? 800 : 500);
  return true;
}

// Ход врага за кадр (после стана и таймера атаки). Возвращает { hop: dist } — шаг к цели, { strike: true } — удар,
// null — стоять. maxStep — длина одного захода своей походкой (anim.moveDist).
export function enemyMove(e, t, { time, W, enemies, maxStep }) {
  const M = CONFIG.melee;
  if (e.def.melee) {
    // Милишник: прыжками прямо к цели и держит контакт; свою дорожку не обгоняет
    const gap = e.edgeGapTo(t);
    let room = gap - e.def.melee.reach;
    const ahead = allyAhead(e, enemies);
    if (ahead) room = Math.min(room, e.frameRect().x - ahead.frameRect().right - M.queueGap);
    if (room > M.tolerance) return e.isBusy(time) ? null : { hop: Math.min(maxStep, room) };
    return gap <= e.def.melee.reach + M.tolerance ? { strike: true } : null;
  }
  // Дальник: встаёт на свой слот сетки (не дальше правого края) и бьёт оттуда
  const half = (e.body.width * e.bodyScale * e.rowScale) / 2;
  const stopX = Math.min(e.ladderPos.x, W - CONFIG.formation.edgeMargin - half);
  if (e.x > stopX + 2) return e.isBusy(time) ? null : { hop: Math.min(maxStep, e.x - stopX) };
  return { strike: true };
}

// Длительность захода врага на dist (мокрый — медленнее: speedMul)
export const hopMs = (e, d) => Math.max(350, (d / (e.def.speed * e.speedMul)) * 1000);

// Герой-милишник: идёт к цели (не дальше leash от места в строю) и держит контакт; без врагов — в строй.
// Двигает h.advance; возвращает { moving, strike }.
export function meleeHeroMove(h, t, time, delta) {
  const D = h.def.melee, M = CONFIG.melee;
  const step = (D.moveSpeed * delta) / 1000;
  h.advance ??= 0;
  let moving = false, strike = false;
  if (!t) {
    if (h.advance > 0.5) { h.advance = Math.max(0, h.advance - step); moving = true; }
  } else if (!h.isBusy(time)) {
    const gap = h.edgeGapTo(t);
    const want = Math.min(gap - D.reach, D.leash - h.advance);
    if (gap > D.reach + M.tolerance && want > 0.5) { h.advance += Math.min(step, want); moving = true; }
    else if (gap <= D.reach + M.tolerance) strike = true;
  }
  return { moving, strike };
}

// Дальник-герой: цель — передний враг в range; иначе таймер держится взведённым. null — не бьёт.
export function rangedHeroTarget(h, enemies, W, time) {
  if (h.attackTimer < h.def.attackMs || h.isBusy(time)) return null;
  const t = frontEnemy(enemies, W);
  if (!t || t.x - h.x > h.def.range) { h.attackTimer = h.def.attackMs; return null; }
  return t;
}

// ---------- Урон способностей ----------
// Бонус за тайминг (config.abilities.sparkBonus): на экране есть искра → сильнее
export const sparkBonus = (sparksOnScreen) => !!CONFIG.abilities.sparkBonus && sparksOnScreen > 0;
export const abilityDamage = (v, bonus) => Math.round(v * (bonus ? CONFIG.abilities.sparkBonusMul : 1));
// Ульта «Звездопад» (config.ult); с мантией (leader.costume) — «Ветер звёзд»
export const ultDamage = (mantle, bonus) =>
  Math.round(CONFIG.ult.damage * (mantle ? CONFIG.ult.mantleMul : 1) * (bonus ? CONFIG.abilities.sparkBonusMul : 1));

// Сценарный Clutch (config.script[N].clutch): удар оставляет герою leaveHp × maxHp; если он уже ниже — обычный урон
export function clutchHit(hero, C, atk) {
  const amount = hero.hp - hero.maxHp * C.leaveHp;
  return amount > 0 ? amount : atk;
}

// ---------- Искры и очки (config.sparks) ----------
export function comboMult(streak) {
  const s = CONFIG.sparks;
  return Math.min(s.comboMax, 1 + s.comboStep * Math.max(0, streak - 1));
}

// Попадание по искре (perfect | good): новая серия, очки с множителем, вырос ли множитель; r — config.sparks[result]
export function sparkHit(result, streak) {
  const r = CONFIG.sparks[result];
  const next = streak + 1;
  const mult = comboMult(next);
  return { r, streak: next, comboUp: mult > comboMult(streak), gained: Math.round(r.score * mult) };
}

// ---------- Авто-режим (?mode=auto, config.playtest.auto) ----------
// Виртуальный слот раз в spawnEveryMs: очки в шкалу как у среднего ручного игрока, perfectRate слотов — «Perfect».
// acc — { slot, perfect, pts }; возвращает { score, perfects } за кадр.
export function autoSlots(acc, delta, spawnEveryMs) {
  const A = CONFIG.playtest.auto;
  let score = 0, perfects = 0;
  acc.slot += delta / spawnEveryMs;
  while (acc.slot >= 1) {
    acc.slot -= 1;
    acc.pts += A.scorePerSlot;   // в шкале — целые очки, дробь копится
    const whole = Math.floor(acc.pts);
    acc.pts -= whole;
    score += whole;
    acc.perfect += A.perfectRate;
    if (acc.perfect >= 1) { acc.perfect -= 1; perfects++; }
  }
  return { score, perfects };
}
