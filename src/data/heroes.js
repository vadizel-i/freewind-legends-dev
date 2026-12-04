// Герои и отряд. Часть CONFIG (собирается в src/config.js).

export const heroes = {
  // Отряд слева, порядок = кто ближе к врагу (воин идёт первым).
  party: ['haldor', 'aren', 'naia'],
  // Экипировка лидера (пока вместо экрана лагеря; в ?lab — переключатели «Лидер»).
  // weapon — ключ config.weapons: текстура посоха в руке и скилл карточки лидера.
  // costume: null | 'cloak' (дорожный плащ) | 'mantle' — Мантия Вольного Ветра меняет ульту на «Ветер звёзд».
  // necklace: null | 'restore' — ожерелье восстановления (на груди + зелёная аура). На лидере видны через риг
  // (config.rig.<облик>.gear). look — облик лидера из looks (SPEC §15: Aren или Mira, только косметика).
  leader: {
    weapon: 'staff_wood', costume: null, necklace: null, look: 'aren', looks: ['aren', 'mira'],
    // [ПРЕДЛОЖЕНИЕ] Без оружия (новый игрок, поход 1, SPEC §14): ближний боец, идёт к врагу и бьёт кулаком (anim.punch).
    // melee — как у Haldor (reach — зазор силуэтов, moveSpeed px/с, leash — не дальше px от места в строю).
    unarmed: { atk: 8, attackMs: 950, attackAnim: 'punch', melee: { reach: 10, moveSpeed: 300, leash: 90 } },
  },
  heroes: {
    haldor: {
      name: 'Haldor', texture: 'haldor',
      hp: 220, atk: 8, attackMs: 1300, range: 220, attackAnim: 'shieldBash',
      // Милишник: идёт к ближайшему врагу (moveSpeed px/с), но не дальше leash px от места в строю;
      // без врагов возвращается в строй.
      melee: { reach: 14, moveSpeed: 320, leash: 80 },   // leash короче — справа больше места врагам
      portrait: { cx: 200, cy: 120, half: 108 },
      // [ПРЕДЛОЖЕНИЕ] удар щитом: ударная волна по полу на все три дорожки, урон и отброс передней колонки
      // (передний враг каждой дорожки). reach — передний враг ближней дорожки не дальше reach px от Haldor,
      // иначе скилл не срабатывает. Радиус волны — до переднего врага + waveCols ширин колонки врагов
      // (ширина врага × enemyGrid.colGap); враги получают удар, когда до них доходит край волны.
      fam: 'copper',
      ability: { type: 'bash', icon: 'bash', damage: 26, knockback: 110, stunMs: 450, reach: 260, waveCols: 1.5, cooldownMs: 7000 },
    },
    aren: {
      name: 'Aren', texture: 'aren',
      hp: 130, atk: 10, attackMs: 1100, range: 9999, attackAnim: 'staffCast', projectile: 'leaf',   // range: бьёт листом через всё поле (раньше 340 — не доставал)
      portrait: { cx: 152, cy: 136, half: 94 },
      // Лидер: способность и посох — от оружия (config.leader.weapon → config.weapons[...].skill).
      // Отдельного лечения нет: лечат ожерелье и искры.
      fam: 'pistachio', leader: true,
    },
    naia: {
      name: 'Naia', texture: 'naia',
      hp: 95, atk: 13, attackMs: 1500, range: 9999, attackAnim: 'staffCast', projectile: 'water',
      portrait: { cx: 186, cy: 116, half: 106 },
      // [ПРЕДЛОЖЕНИЕ] водяной сгусток по самой плотной группе (anim.waterOrb); задетые враги мокрые:
      // wet.ms — сколько, wet.slow — замедление движения и атак (0.3 = на 30% медленнее), вид — anim.wet.
      fam: 'dusk',
      ability: { type: 'splash', icon: 'splash', damage: 22, radius: 150, cooldownMs: 8000, wet: { ms: 2000, slow: 0.3 } },
    },
  },
};
