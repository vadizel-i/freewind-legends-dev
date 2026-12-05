// Фоны, походы, волны, скрипт первых забегов. Часть CONFIG (собирается в src/config.js).

export const locations = {
  // Фоны 1536×1024, масштаб по высоте полосы сцены. pathY — верх и низ тропы (доли высоты картинки).
  // focusX — какая точка картинки по ширине стоит в центре экрана (пока фон статичный).
  // floorY — пол для персонажей (тропа + трава вокруг), от него считаются глубины формации; нет — берётся pathY.
  backgrounds: {
    // Тропа замерена на новых фонах: 0.672–0.812 у всех трёх.
    forest_1: { key: 'bg_forest_1', file: 'assets/bg_forest_1.jpg', pathY: [0.67, 0.81], floorY: [0.635, 0.895], focusX: 0.5 },
    forest_2: { key: 'bg_forest_2', file: 'assets/bg_forest_2.jpg', pathY: [0.67, 0.81], floorY: [0.635, 0.895], focusX: 0.5 },
    forest_3: { key: 'bg_forest_3', file: 'assets/bg_forest_3.jpg', pathY: [0.67, 0.81], floorY: [0.635, 0.895], focusX: 0.5, static: true },
    // Закатные варианты для редкого похода (05.12): та же картинка (текстура одна), тон кодом (tint множится на пиксели),
    // живые эффекты берутся у ambient-фона. forest_3 остаётся только ареной босса.
    forest_1_dusk: { key: 'bg_forest_1', file: 'assets/bg_forest_1.jpg', pathY: [0.67, 0.81], floorY: [0.635, 0.895], focusX: 0.5, tint: 0xffc89a, ambient: 'forest_1' },
    forest_2_dusk: { key: 'bg_forest_2', file: 'assets/bg_forest_2.jpg', pathY: [0.67, 0.81], floorY: [0.635, 0.895], focusX: 0.5, tint: 0xffb98a, ambient: 'forest_2' },
  },
  stage: {
    background: 'forest_1',  // фон в начале боя (дальше по config.run)
    // Повтор фона при скролле: mirror — каждая вторая копия зеркальная;
    // blend — копии внахлёст, мягкая маска на стыке seamFrac ширины.
    tileMode: 'mirror',
    seamFrac: 0.1,
    // Приближение фона с привязкой к центру пола (floorY): верх кроны и низ травы уходят под HUD и панель.
    // anchorAt — на какой доле полосы сцены стоит центр пола. Если фон заметно мылится на телефоне — zoom 1.35.
    zoom: 1.2425,
    anchorAt: 0.72875,
    changeMs: 1000,          // новый фон проявляется поверх старого (0.8–1.2 с)

    // Живые эффекты на слое фона (src/battle/Ambient.js). Координаты — доли текстуры 1536×1024
    // (at: [u, v]); size/r/w/h — доли высоты текстуры; все эффекты в зоне неба/дальнего плана (v < 0.62).
    // enabled — глобальный флаг, у фона тоже можно enabled: false.
    ambient: {
      enabled: true,
      forest_1: {
        // дым из трубы: клубы поднимаются на rise (доли высоты), сносятся вправо на drift (доли ширины), alpha ≤ 0.35
        // дым продолжает нарисованную струйку (она заканчивается у v≈0.39): клубы стартуют на ней и уходят вверх
        smoke: { count: 5, at: [0.503, 0.425], lifeS: 7, rise: 0.09, drift: 0.03, wobble: 0.006, size: [0.014, 0.05], alpha: 0.35, color: 0xf6eedd },
        pulses: [
          { at: [0.475, 0.485], r: 0.022, color: 0xffc46a, alpha: [0.1, 0.3], periodS: 3.2, flicker: 0.25 }, // окно домика
          // нарисованные бабочки: только слабое дыхание свечения поверх (у каждой своя фаза)
          { at: [0.23, 0.554], r: 0.022, color: 0xffe2a0, alpha: [0.1, 0.3], periodS: 2.6 },
          { at: [0.855, 0.43], r: 0.022, color: 0xffe2a0, alpha: [0.1, 0.3], periodS: 3.1 },
          { at: [0.90, 0.53], r: 0.02, color: 0xffe2a0, alpha: [0.1, 0.3], periodS: 2.9 },
        ],
      },
      forest_2: {
        fireflies: { count: 10, y: [0.30, 0.60], driftU: 0.03, driftV: 0.025, twinkle: 1.1, size: 0.03, alpha: 0.85, color: 0xffd98a },
        // пульсация светящихся мест: фонарь, окно в дереве, грибы
        pulses: [
          { at: [0.19, 0.43], r: 0.05, color: 0xffc870, alpha: [0.12, 0.3], periodS: 4.5 },
          { at: [0.72, 0.44], r: 0.04, color: 0xffc870, alpha: [0.12, 0.3], periodS: 5.2 },
          { at: [0.61, 0.50], r: 0.035, color: 0xffb870, alpha: [0.1, 0.26], periodS: 3.8 },
          { at: [0.83, 0.47], r: 0.035, color: 0xffb870, alpha: [0.1, 0.26], periodS: 4.2 },
          { at: [0.76, 0.32], r: 0.03, color: 0xffb870, alpha: [0.1, 0.26], periodS: 3.4 },
        ],
      },
      forest_3: {
        pollen: { count: 6, x: [0.2, 0.8], y: [0.25, 0.58], lifeS: 14, size: 0.018, alpha: 0.6, color: 0xfff0b8 },
        // знамя: нарисованное полотно не гнём, по нему ходит мягкий тёплый отблеск
        sway: { at: [0.885, 0.40], w: 0.05, h: 0.12, amp: 0.004, periodS: 4, alpha: 0.12, color: 0xffd890 },
      },
    },
  },
  // Ход похода: марш между волнами, босс. Какой фон на каких волнах и какая музыка — config.routes (по типу похода).
  run: {
    marchMs: 2600,           // 2–3 с
    marchDistance: 900,      // px мира, на сколько уезжает основной слой
    sparksDuringMarch: false,
    bgChangeAt: 0.3,         // доля марша, когда начинается смена фона
    bossPauseMs: 500,        // пауза после смены фона перед приземлением босса
  },
  // Слои параллакса и атмосфера (всё кодом).
  parallax: {
    far: 0.3, main: 1.0, front: 1.6,
    fog: { count: 6, alpha: 0.07, yFrac: [0.344, 0.65], scale: [2.2, 3.6], driftPxS: 6 },
    rays: { count: 3, alpha: 0.06, pulseMs: 5200, angleDeg: 24, lengthFrac: 0.656 },
    frontBushes: { heightFrac: 0.131, alpha: 0.9, color: 0x3d3a22, offsetFrac: 0.031 },
    pollen: { count: 20, color: 0xfff1c4, alpha: [0.25, 0.85], radius: [1.6, 3.2], driftPxS: 10, twinkleMs: 2200 },
    vignette: { alpha: 0.28 },
    leaves: { perSecond: 7, colors: [0x8fae48, 0xb1a944, 0xc9a04e], flightMs: [1300, 1900] },
  },
  // Волны по походам (SPEC §14): 1 — только слаймы, 2 — слаймы + кабан, 3 — слаймы + кабан + дух.
  // spawnGapMs — пауза между появлением врагов внутри волны; порядок в spawns = порядок появления.
  // Набор на поход выбирает config.script[N].waves. Сетка держит до 9 врагов (3 дорожки × 3 колонки).
  waveSets: {
    // поход 1: было — отдельного набора не было; стало 2 / 3 / 4 слайма. Лидер один: без тапов
    // 3 слайма у него занимают ~15–20 с (слайм 40 HP, лидер ~8.4 урона/с), поэтому волны меньше, чем в походе 2.
    1: [
      { spawns: [{ type: 'slime', count: 2 }], spawnGapMs: 800 },
      { spawns: [{ type: 'slime', count: 3 }], spawnGapMs: 800 },
      { spawns: [{ type: 'slime', count: 4 }], spawnGapMs: 700 },
    ],
    // Порядок появления важен: слот i = дорожка i % 3 (середина, ближняя, дальняя), а ближний бой не обгоняет
    // союзника на своей дорожке. Кабан широкий: кто встал за ним, стоит за правым краем, поэтому кабан идёт
    // третьим (один на дальней дорожке). Дух дальний и стоит на слоте: идёт последним, чтобы никого не запереть.
    // поход 2: было — отдельного набора не было; стало 4 / 6 слаймов, затем 2 слайма + кабан + слайм.
    2: [
      { spawns: [{ type: 'slime', count: 4 }], spawnGapMs: 700 },
      { spawns: [{ type: 'slime', count: 6 }], spawnGapMs: 600 },
      { spawns: [{ type: 'slime', count: 2 }, { type: 'brute', count: 1 }, { type: 'slime', count: 1 }], spawnGapMs: 650 },
    ],
    3: [
      { spawns: [{ type: 'slime', count: 3 }], spawnGapMs: 800 },
      // было: кабан, 3 слайма (кабан на средней дорожке, 4-й слайм за ним за краем экрана);
      // стало: 2 слайма, кабан, слайм — состав тот же, кабан на дальней дорожке.
      { spawns: [{ type: 'slime', count: 2 }, { type: 'brute', count: 1 }, { type: 'slime', count: 1 }], spawnGapMs: 650 },
      // было: 2 слайма, кабан, 2 духа, 2 слайма (7 врагов; последние слаймы застревали за духом
      // и кабаном за правым краем, дух на кабане); стало: 2 слайма, кабан, 2 духа (5 врагов, всё на экране).
      { spawns: [{ type: 'slime', count: 2 }, { type: 'brute', count: 1 }, { type: 'spirit', count: 2 }], spawnGapMs: 550 },
    ],
  },
  get waves() { return this.waveSets[3]; },   // только для ?lab; в бою — config.script[N].waves
  // Маршрут по типу похода (BattleScene): какой фон на каких волнах, музыка боя, босс в конце.
  // Сегмент босса играется, только если в config.enemies есть запись enemy (guardian — древесный страж).
  // Редкий поход: волны 1–2 на закатном forest_1, волна 3 — закатный forest_2 (фон едет на марше), босс — арена
  // forest_3 (стоит на месте); музыка boss с первой волны.
  // обычный поход без стража: босс — только редкий (SPEC §14, поход 3).
  routes: {
    normal: {
      music: 'battle',
      segments: [
        { waves: [0, 1], bg: 'forest_1' },
        { waves: [2], bg: 'forest_2' },
      ],
    },
    rare: {
      music: 'boss',
      segments: [
        { waves: [0, 1], bg: 'forest_1_dusk' },
        { waves: [2], bg: 'forest_2_dusk' },
        { boss: true, enemy: 'guardian', bg: 'forest_3' },
      ],
    },
  },
  // Сценарий походов (SPEC §14, docs/TASK_meta.md п.6). Ключ — номер похода; after — всё, что дальше (случайные веса:
  // сундук по удаче — config.result.luck, карточки — expedition.all, замки по expedition.minPower).
  // party — кто в бою (порядок = ближайший к врагу первым); кто присоединился после похода — разница со следующим
  // составом (state.completeRun, сценка в лагере). cards — типы карточек похода; teaser — закрытая «Mountains»;
  // locks: false — замки «силы отряда» не проверяются. waves — ключ config.waveSets. chest { rarity, item } —
  // гарантированная награда (перекрывает бросок сундука). clutch — сценарный Clutch (SPEC §3): первый удар enemy
  // оставляет герою leaveHp × maxHp (ниже 25%, но не смертельный), сразу появляется лечащая искра: heal — доля maxHp,
  // score — очки в шкалу удачи, retries — сколько раз искра появится снова, если её упустили.
  script: {
    // sparks — поверх config.sparks в этом походе: реже искры (учим искры, поход 1); окна — config.sparks.ramp
    1: {
      camp: { gear: false, upgrade: false }, cards: ['normal'], party: ['aren'], waves: 1, locks: false, chest: { rarity: 'common', item: 'staff_wood' },
      sparks: { spawnEveryMs: 4200 },
    },
    2: {
      camp: { gear: true, upgrade: false, slots: ['weapon'] }, cards: ['normal'], party: ['aren'], waves: 2, locks: false, chest: { rarity: 'common', item: 'cloak' },
      clutch: { enemy: 'brute', leaveHp: 0.2, heal: 0.6, score: 5, retries: 2 },
    },
    3: { camp: { gear: true, upgrade: true, slots: ['weapon', 'costume'] }, cards: ['rare'], party: ['haldor', 'aren'], waves: 3, locks: false, unlockUlt: true, chest: { rarity: 'rare', item: 'restore' } },   // unlockUlt: победа над стражем открывает ульту
    4: {
      camp: { gear: true, upgrade: true, slots: ['weapon', 'costume', 'necklace'] }, cards: ['normal', 'rare'], teaser: true, party: ['haldor', 'aren', 'naia'], waves: 3, locks: false,
      chest: { rarity: 'legendary', item: 'mantle' },
    },
    after: { camp: { gear: true, upgrade: true, slots: ['weapon', 'costume', 'necklace'] }, cards: ['normal', 'rare'], teaser: true, party: ['haldor', 'aren', 'naia'], waves: 3, locks: true },
  },
  wavePauseMs: 1400,
};
