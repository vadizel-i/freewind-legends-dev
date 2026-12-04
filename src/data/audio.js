// Музыка и SFX. Часть CONFIG (собирается в src/config.js).

export const audio = {
  // Музыка (src/audio/music.js): треки зациклены, смена — кроссфейд fadeMs. files — ogg первым
  // (бесшовный цикл), mp3 — для браузеров без ogg (старый iOS Safari). volume трека — множитель к общему.
  // [ПРЕДЛОЖЕНИЕ] camp играет и на экране победы/поражения, пока нет сцены лагеря.
  music: {
    volume: 0.5,
    fadeMs: 1200,
    tracks: {
      camp:   { key: 'music_camp',   files: ['assets/music/music_camp.ogg', 'assets/music/music_camp.mp3'] },
      battle: { key: 'music_battle', files: ['assets/music/music_battle.ogg', 'assets/music/music_battle.mp3'] },
      boss:   { key: 'music_boss',   files: ['assets/music/music_boss.ogg', 'assets/music/music_boss.mp3'] },
    },
  },
  // Звуки (src/audio/sfx.js, docs/TASK_sfx.md): assets/sfx/<id>[_N].ogg|mp3. volume — общая (≈0.7 от музыки),
  // у id: n — число вариантов (_1.._n, случайный без повтора подряд), v — множитель громкости, noPitch — без
  // разброса высоты (pitch ±pitch), duck — приглушить музыку на duck.amount на время звука.
  // maxSame — сколько одинаковых id звучат одновременно, minGapMs — минимальный интервал одного id.
  // [ПРЕДЛОЖЕНИЕ] cast_magic — только скиллы посохом (сгусток Naia, залп и смерч Aren), на выбросе; обычный каст — staff_swing.
  // v частых звуков (удары, касты, слаймы, шаги, искры удачи) снижены на 25–35% (03.12, по слуху автора).
  // low — фоновые звуки: не играют, если всего звучит maxTotal и больше (каша в волне).
  sfx: {
    volume: 0.35,
    pitch: 0.04,
    maxSame: 3,
    maxTotal: 10,
    minGapMs: 40,
    stepGapMs: 250,              // step_heavy — не чаще раза в stepGapMs на юнита
    duck: { amount: 0.3, fadeMs: 200 },
    ids: {
      ui_click: { n: 3, noPitch: true }, ui_confirm: { noPitch: true }, ui_back: { noPitch: true }, ui_deny: { noPitch: true },
      card_tap: { n: 3 }, card_ready: { noPitch: true, v: 0.6 },
      spark_perfect: {}, spark_good: {}, spark_miss: { v: 0.8 },
      luck_twinkle: { n: 3, v: 0.5, low: true }, combo_up: { noPitch: true },
      hit_light: { n: 3, v: 0.55, low: true }, hit_heavy: { n: 2, v: 0.85 }, brute_grunt: { v: 0.8 },
      shield_bash: { n: 2, v: 0.65 }, shield_wave: {},
      step_heavy: { n: 2, v: 0.35, low: true },
      staff_swing: { n: 3, v: 0.55 }, cast_magic: { v: 0.7 },
      leaf: { n: 3, v: 0.45, low: true }, tornado: { v: 0.9 }, heal: {},
      spirit_cast: { v: 0.7 }, seed_hit: { v: 0.6 },
      water_orb: { n: 2 }, splash: { n: 2 },
      slime_jump: { n: 3, v: 0.3, low: true }, slime_hit: { n: 2, v: 0.55, low: true }, slime_die: { v: 0.7 }, enemy_poof: { n: 2, v: 0.75 },
      boss_entry: { noPitch: true }, boss_charge: {}, boss_beam: {},
      ult_charge: { noPitch: true }, star: { n: 3, v: 0.7 }, starfall_chord: { noPitch: true, duck: true },
      wave_start: { noPitch: true }, hero_join: { noPitch: true }, hero_ko: {},
      victory: { noPitch: true, duck: true }, defeat: { noPitch: true, duck: true },
      chest_drop: {}, chest_shake: { n: 3 }, chest_open: { noPitch: true, duck: true }, item_reveal: { noPitch: true },
      coins: {}, level_up: { noPitch: true }, equip: {},
    },
    // Мокрый враг (скилл Naia): тихий всплеск в момент, когда враг намок
    wetVolume: 0.45,
  },
};
