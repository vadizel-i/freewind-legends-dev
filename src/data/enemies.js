// Враги. Часть CONFIG (собирается в src/config.js).

export const enemies = {
  enemies: {
    slime: {
      texture: 'slime', hp: 40, atk: 4, attackMs: 1400,
      speed: 110,                // px/с (прыжками). было 60 — бой должен завязываться быстро
      melee: { reach: 8 }, aggro: 'front',
      attackAnim: 'lunge', idle: 'jelly',
      tint: null,                // слайм уже бирюзовый и читается на траве; можно задать оттенок
    },
    // hp/atk/темп/скорость новых врагов — первые прикидки, утверждены автором 05.12; враги в волнах (config.waveSets).
    // deathColor — цвет всплеска при смерти (иначе anim.enemyDeath.burstColor).
    // Кабан-задира (танк): медленный, толстый, бьёт дубиной с наклоном корпуса (anim.bruteSmash).
    // Риг из частей (config.rig.brute, п.4е); rig.brute = null — цельный brute2.
    brute: {
      texture: 'brute', hp: 120, atk: 9, attackMs: 2000, speed: 80,
      melee: { reach: 10 }, aggro: 'front',
      attackAnim: 'bruteSmash', idle: 'sway', move: 'stomp', tint: null, deathColor: 0xd8bf94,
    },
    // Лесной дух (дальнобой): парит на своём слоте и бросает семечко (anim.projectiles.seed) из лапок.
    spirit: {
      texture: 'spirit', hp: 35, atk: 6, attackMs: 2200, speed: 90, aggro: 'nearest',
      attackAnim: 'cast', projectile: 'seed', idle: 'hover', move: 'glide', tint: null, deathColor: 0xe3edb4,
    },
    // Древесный страж (босс, сегмент босса в config.run включается этой записью): стоит на месте
    // и бьёт издалека лучом энергии из ядра (anim.coreAttack).
    guardian: {
      texture: 'guardian', hp: 600, atk: 16, attackMs: 3200, speed: 60, aggro: 'front',
      attackAnim: 'coreAttack', idle: 'breath', move: 'stomp', tint: null, deathColor: 0xd8bf94,
    },
  },
};
