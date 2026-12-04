// Награды за поход без Phaser и без сцены (ТД4): удача, редкость сундука, гарантия (пити), вещь, золото.
// ResultScene только показывает; всё «сколько» и «что выпало» считается здесь и вызывается из node / баланс-скриптов.
import { CONFIG } from './config.js';
import { STATE, save, addGold, addItem, owns } from './state.js';

export const RARITY_ORDER = ['common', 'rare', 'legendary'];
const rank = (r) => RARITY_ORDER.indexOf(r);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Удача сундука (SPEC §6) и её части; fill — заполнение шкалы боя 0..1
export function computeLuck(score, type = 'normal') {
  const L = CONFIG.result.luck;
  const fill = clamp(score / CONFIG.hud.luckMax, 0, 1);
  const meter = L.meterMax * fill;
  const extra = L.base + (L.typeBonus[type] ?? 0);
  return { fill, meter, total: Math.min(L.cap, meter + extra) };
}

// Сценарный сундук: итог удачи подгоняется под редкость награды (шкала не обгоняет сундук и не отстаёт от него):
// не меньше порога этой редкости и меньше порога следующей
export function fitLuck(total, rarity) {
  const L = CONFIG.result.luck, i = rank(rarity);
  const lo = i > 0 ? L.rarityAt[rarity] : 0, nextR = RARITY_ORDER[i + 1];
  const hi = nextR ? L.rarityAt[nextR] - 1 : L.cap;
  return clamp(total, lo, hi);
}

export function rarityForLuck(luck, type = 'normal') {
  const L = CONFIG.result.luck;
  let r = luck >= L.rarityAt.legendary ? 'legendary' : luck >= L.rarityAt.rare ? 'rare' : 'common';
  const min = L.minRarity[type] ?? 'common';
  if (rank(min) > rank(r)) r = min;
  return r;
}

// Вещь редкости: сначала те, которых нет; все есть — любая (дубль → золото)
export function rollItem(rarity) {
  const pool = Object.keys(CONFIG.items).filter((k) => CONFIG.items[k].rarity === rarity);
  const fresh = pool.filter((k) => !owns(k));
  const from = fresh.length ? fresh : pool;
  return from.length ? from[Math.floor(Math.random() * from.length)] : null;
}

// Золото за поход: meta.gold [min, max] по заполнению шкалы
export function goldForFill(fill) {
  const [g0, g1] = CONFIG.meta.gold;
  return Math.round(g0 + (g1 - g0) * fill);
}

// Редкость гарантии достигнута (rare+ сбрасывает счётчик)
export const isPityRarity = (rarity) => rank(rarity) >= rank(CONFIG.result.pity.minRarity);

// Сколько сундуков до гарантии, показать под шкалой: что будет со счётчиком после этого сундука
export function pityCountdown(rarity) {
  const P = CONFIG.result.pity;
  const after = isPityRarity(rarity) ? 0 : STATE.pity + 1;
  return Math.max(1, P.n - after + 1);
}

// Итог похода-победы: редкость, гарантия, удача, вещь. res — { score, type, chest: { rarity?, item? } }. STATE не меняет.
export function planChest(res) {
  const type = res.type ?? 'normal', P = CONFIG.result.pity;
  const luck = computeLuck(res.score ?? 0, type);
  const scripted = !!res.chest?.rarity;
  let rarity = res.chest?.rarity ?? rarityForLuck(luck.total, type);
  // Гарантия: только для сундуков без сценария
  const pityHit = !scripted && STATE.pity >= P.n && rank(rarity) < rank(P.minRarity);
  if (pityHit) rarity = P.minRarity;
  if (scripted || pityHit) luck.total = fitLuck(luck.total, rarity);
  luck.meter = Math.min(luck.meter, luck.total);
  return { luck, rarity, scripted, pityHit, pityOn: !scripted, itemId: res.chest?.item ?? rollItem(rarity) };
}

// Сундук открыт: счётчик сундуков и пити (rare+ — сброс; иначе +1; сценарные без rare+ его не двигают)
export function settleChest(rarity, pityOn) {
  STATE.chests++;
  if (isPityRarity(rarity)) STATE.pity = 0; else if (pityOn) STATE.pity++;
  save();
}

// Вещь выдана: дубль → золото вместо вещи (addItem зовётся в любом случае, как раньше)
export function claimItem(itemId) {
  const dup = owns(itemId);
  addItem(itemId);
  if (dup) addGold(CONFIG.result.dupGold);
  return { dup };
}
