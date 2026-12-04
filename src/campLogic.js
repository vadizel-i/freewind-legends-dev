// Расчёты лагеря без Phaser и без сцены (ТД4): апгрейд героев, условия подсказок. CampScene только показывает.
import { CONFIG } from './config.js';
import { STATE, save, owns, spendGold } from './state.js';

export const heroLevel = (id) => STATE.levels[id] ?? 1;
export const isMaxLevel = (id) => heroLevel(id) >= CONFIG.camp.upgrade.maxLevel;
export const upgradeCost = (id) => CONFIG.camp.upgrade.costs[heroLevel(id) - 1];

// Купить уровень: { ok, level, cost } или { ok: false } (макс. уровень / не хватает золота — золото не тратится)
export function buyUpgrade(id) {
  if (isMaxLevel(id)) return { ok: false, reason: 'max' };
  const level = heroLevel(id), cost = upgradeCost(id);
  if (!spendGold(cost)) return { ok: false, reason: 'gold', cost };
  STATE.levels[id] = level + 1;
  save();
  return { ok: true, level: level + 1, cost };
}

// Условия подсказок первого раза; free — лагерь свободен (ввод включён, Gear закрыт, Adventure активна, нет сценки героя)
export function hintRules({ inputOn, gearOpen, free, hasGearBtn }) {
  const weaponOwned = Object.keys(CONFIG.items).some((k) => CONFIG.items[k].slot === 'weapon' && owns(k));
  const lead = Object.keys(CONFIG.heroes).find((id) => CONFIG.heroes[id].leader);
  return {
    gear: inputOn && !gearOpen && !STATE.equipped.weapon && weaponOwned && hasGearBtn,
    go: free && !!STATE.equipped.weapon && STATE.run === 2,
    upgrade: free && STATE.run >= 3 && !isMaxLevel(lead) && STATE.gold >= upgradeCost(lead),
  };
}
