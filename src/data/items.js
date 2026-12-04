// Шмотки, редкости, сундуки, оружие. Часть CONFIG (собирается в src/config.js).

export const items = {
  // Шмотки лидера (SPEC §5). Ключ = значение слота в state.equipped / config.leader (weapon — ключ
  // config.weapons, costume — 'cloak' | 'mantle', necklace — 'restore'). icon — текстура значка в карточке,
  // desc — что даёт (одна строка в карточке сундука). Эффекты в бою [ПРЕДЛОЖЕНИЕ] числа:
  // partyHpMul — HP всего отряда; regen — доля maxHp каждому живому герою раз в tickMs (тихо, без цифр);
  // perfectHeal — доля maxHp всему отряду за каждый Perfect. Скилл оружия — config.weapons, ульта мантии — ult.mantleMul.
  items: {
    staff_wood: { slot: 'weapon',   rarity: 'common',    name: 'Wooden Staff',            icon: 'staff_wood',     desc: 'Skill: Leaf Volley' },
    cloak:      { slot: 'costume',  rarity: 'common',    name: 'Travel Cloak',            icon: 'costume_cloak',  desc: 'Party +10% HP', partyHpMul: 1.1 },
    restore:    { slot: 'necklace', rarity: 'rare',      name: 'Necklace of Restoration', icon: 'necklace',       desc: 'Party regen · heal on Perfect',
      regen: { frac: 0.01, tickMs: 1000 }, perfectHeal: 0.04 },
    staff_wind: { slot: 'weapon',   rarity: 'rare',      name: 'Wind Staff',              icon: 'staff_wind',     desc: 'Skill: Tornado' },
    mantle:     { slot: 'costume',  rarity: 'legendary', name: 'Mantle of the Free Wind', icon: 'costume_mantle', desc: 'Ult becomes Wind of Stars ×1.4' },
  },
  // Цвет редкости — семья палитры (рамки, лучи, свет сундука) и подпись в карточке
  rarities: {
    common:    { fam: 'honey',     label: 'Common' },
    rare:      { fam: 'pistachio', label: 'Rare' },
    legendary: { fam: 'rosewood',  label: 'Legendary' },
  },
  // Сундуки (src/ui/Chest.js; пока только данные и ?lab). closed/open — текстуры; оба кадра выравниваются по центру
  // нижнего края непрозрачной части. openScale — масштаб открытого кадра к закрытому: кадрированы по-разному
  // (открытый выше из-за крышки), замер по ширине короба у низа. closed: null или нет файла — сундук сразу
  // открытый под вспышкой. fam — свет из палитры семей, по цвету арта; power — сила открытия [ПРЕДЛОЖЕНИЕ].
  chests: {
    height: 0.2,   // высота закрытого кадра, доля полосы сцены
    common:    { closed: 'chest_common_closed',    open: 'chest_common_open',    openScale: 1.15, fam: 'honey',     power: 1 },
    rare:      { closed: 'chest_rare_closed',      open: 'chest_rare_open',      openScale: 1.12, fam: 'pistachio', power: 1.25 },
    legendary: { closed: 'chest_legendary_closed', open: 'chest_legendary_open', openScale: 0.99, fam: 'rosewood',  power: 1.6 },
  },
  // Оружие лидера. rig — поправки к sprites.aren.weapon под эту текстуру (pivot — доли, tip — px текстуры).
  // skill — способность карточки лидера (тип = функция в BattleScene.castAbility). [ПРЕДЛОЖЕНИЕ] числа.
  weapons: {
    // «Залп листьев»: 3 листа веером с задержкой staggerMs, дугой в самую плотную группу; каждый бьёт по площади radius.
    staff_wood: {
      texture: 'staff_wood', rig: {},
      skill: { type: 'volley', icon: 'volley', leaves: 3, damage: 12, radius: 110, staggerMs: 70, cooldownMs: 6000 },
    },
    // «Смерч»: появляется перед отрядом и durationMs едет по всем врагам слева направо, задевая каждого
    // (в полосе hitHalfW px от оси) раз в tickMs.
    staff_wind: {
      texture: 'staff_wind', rig: { pivot: { x: 0.514, y: 0.373 }, tip: { x: 72, y: 86 } },
      skill: { type: 'tornado', icon: 'wind', damage: 6, tickMs: 400, durationMs: 2000, hitHalfW: 70, cooldownMs: 8000 },
    },
  },
};
