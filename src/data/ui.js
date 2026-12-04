// Раскладка, UI, HUD, тексты, экраны. Часть CONFIG (собирается в src/config.js).

export const ui = {
  // Ширина логическая фиксированная, высота подстраивается под экран от 16:9 до 20:9.
  // kMax — потолок резкости на DPR>1 (src/view.js): канвас 720·k, k = clamp(ширина на экране × DPR / 720, 1, kMax).
  // battle — защита FPS: в бою k ≤ kMax боя; FPS боя ниже minFps (60 − 15%) за windowMs → k боя × step (не ниже 1),
  // запоминается на устройстве (localStorage fwl_kBattle). UI-сцены остаются резкими. Числа — [ПРЕДЛОЖЕНИЕ].
  view: {
    width: 720, minAspect: 16 / 9, maxAspect: 20 / 9, kMax: 2,
    battle: { kMax: 2, minFps: 51, warmupMs: 2500, windowMs: 3000, step: 0.75 },
  },
  // Раскладка по вертикали: доли высоты между safe-area отступами.
  layout: {
    // HUD больше не отдельная полоса: сцена до верха экрана, плашки HUD рисуются поверх неё (config.hud).
    // hud — только зона плашек для служебных надписей (LAB); числа сцены ниже пересчитаны с полосы 0.70 на 0.80.
    hud: [0.0, 0.10],
    scene: [0.0, 0.80],    // диорама: фон + персонажи + искры
    panel: [0.80, 1.0],    // только LAB; в бою панели нет — карточки лежат на сцене (config.ui.card), сцена до низа экрана
    sceneDarken: { from: 0.606, alpha: 0.24 },  // затемнение низа сцены (от доли высоты сцены)
    // Зоны сцены (доли полосы сцены), см. layout.zoneBand(). sky — магия сверху, ульта, имя босса;
    // floor — пол персонажей (backgrounds.floorY, считается от фона); fore — передняя трава.
    // Правило для эффектов:
    //  - заклинания по площади — плоский эллипс на полу (высота × areaFlat) под группой;
    //  - снаряды летят через коридор formation.enemyGrid.engageGap между героем и врагом;
    //  - крупное (ульта, метеор, лучи) приходит из sky. Ничего крупного не рисовать перед лицами.
    zones: { sky: [0, 0.475], floor: null, fore: [0.93, 1], areaFlat: 0.35 },
    resizeDebounceMs: 150,
  },
  // Карточки боя v2 (src/ui/HeroCard.js, макеты docs/battle_cards_concept.png, card_states_concept.png):
  // портрет героя на фоне light → mid семьи, плашка имени снизу, значок способности справа снизу. Лежат прямо на сцене.
  // w, h — размер (логические px), gap — между карточками, bottom — отступ от низа (плюс safe-area); ряд сжимается, если не влезает.
  // face — ширина лица в долях ширины карточки, faceY — центр лица в долях высоты портрета.
  ui: {
    card: {
      w: 154, h: 200, gap: 12, bottom: 34, margin: 20, r: 16, frame: 5, bake: 2,   // bake — запекание ×2 (резкость на DPR>1, было 1.5)
      face: 1.0, faceY: 0.42,
      plate: { h: 42, font: 24, padX: 12 },
      badge: 0.15,            // радиус значка в долях ширины
      dim: 0.4,               // затемнение перезарядки; светлая линия на границе
      ready: { font: 22, glow: 0.6 },
      ko: { font: 46, dim: 0.65 },
      dots: { r: 10, gap: 28 },
      shade: { h: 420, alpha: 0.75 },   // тень ink снизу экрана под карточками
    },
  },
  // HUD: шкала удачи пока показывает очки за искры. [ПРЕДЛОЖЕНИЕ] luckMax — только для отображения.
  hud: {
    luckMax: 40,
    // Плашки поверх сцены: отступ сверху safe-area + topPad; под ними мягкий градиент ink (alpha → 0 на height px)
    topPad: 26,
    topShade: { alpha: 0.55, height: 230 },
    bannerAt: 0.265,   // надпись волны/босса по центру: доля полосы сцены
    showUlt: true,     // 4-я карточка — ульта лидера (config.ult)
    // Полоски HP: тонкие, видны только после урона, потом плавно гаснут
    hpBar: { height: 6, heroW: 86, enemyW: 64, showMs: 1500, fadeMs: 500, offsetY: 14 },
    // Слева: плашка «тропа похода» (src/ui/Hud.js). Верхняя строка — локация и Wave N/M (bold font, обводка
    // ink stroke), нижняя — узлы волн на пунктирной тропе (точки через dotGap), пройденное — сплошной мёд.
    // Узлы: пройденный r, текущий rCur с ореолом мёда (пульс pulseMs при начале волны), будущий r. В конце —
    // значок босса bossSize (если в config.run есть сегмент босса). На марше текущий узел переезжает к следующему.
    trail: {
      x: 20, w: 300, h: 96, font: 22, stroke: 7, rowY: 30, nodeY: 66, padL: 30, padR: 36,
      r: 12, rCur: 15, glow: 70, bossSize: 52, dotGap: 9, dotR: 1.8, lineW: 5, pulseMs: 420,
    },
    // Справа: удача — главный элемент гипотезы. Клевер icon px наполовину вылезает влево и вверх (iconX, iconY —
    // центр от левого верха плашки). Подпись Luck и очки (score px), шкала barW×barH, деления каждые tick доли,
    // 2–3 мерцающие искорки на кончике. Чип комбо под плашкой справа (только при комбо > 1).
    luck: {
      x: 352, w: 348, h: 96, icon: 110, iconX: 26, iconY: 36,
      labelX: 96, labelY: 28, font: 22, score: 24, stroke: 7,
      barX: 92, barY: 50, barW: 240, barH: 30, tick: 0.25, sparkles: 3,
      combo: { w: 128, h: 34, gap: 8, font: 18, popMs: 260 },
    },
    // Кнопка звука: круг size px справа под чипом комбо (gap — отступ от чипа), глушит музыку и SFX
    mute: { size: 44, gap: 10 },
  },
  colors: {
    grass: 0xb1a944, grassAlt: 0xa9a444, grassDark: 0x8b773a,
    shadow: 0x5e563c,
    wood: 0x7a5b45, woodDark: 0x6e5944,
    gold: 0xe4c16b, goldLight: 0xfff1c4,
    heroHp: 0x9cc25a, enemyHp: 0xd9744a, hpBack: 0x5e563c,
    text: '#fff6dc', textStroke: '#5e563c',
    haze: 0xf3ead0,        // воздушная перспектива дальнего ряда
    hudBand: 0x7a5b45,     // дерево UI из палитры спеки (было почти чёрное)
    // Палитра «семей» (docs/icons_concept.js): d — dark, m — mid, l — light. У всех mid одна светлота
    // и приглушённость, тени уходят в общую тёплую ink, а не в чёрный. Новые цвета UI берутся только отсюда.
    ink: 0x3b2a2e, cream: 0xfff3d6,
    panelTop: 0x5a4536,    // верх градиента нижней панели (низ — ink)
    fam: {
      copper:    { d: 0x6e3b26, m: 0xc8784a, l: 0xf6cfa4 },  // Haldor · удар щитом
      pistachio: { d: 0x4c5d2b, m: 0x9db65e, l: 0xe3edb4 },  // Aren · залп листьев
      dusk:      { d: 0x36447a, m: 0x7c95d0, l: 0xd6e0fa },  // Naia · водный всплеск
      rosewood:  { d: 0x66364f, m: 0xc77f9e, l: 0xf6d3df },  // ульта «Вольный ветер»
      honey:     { d: 0x8a6a2c, m: 0xe4c16b, l: 0xfff1c4 },  // удача, «готово» (золото = «можно жать»)
      mint:      { d: 0x2f5e52, m: 0x86c7b4, l: 0xd7f2ea },  // посох ветра · смерч
      lavender:  { d: 0x4e4380, m: 0xa99bd6, l: 0xe6e0f7 },  // резерв: иней
    },
    // Значки badge_<kind> (textures.js): какая семья у какого знака
    badgeFam: {
      bash: 'copper', heal: 'pistachio', volley: 'pistachio', splash: 'dusk', ult: 'rosewood', luck: 'honey', wind: 'mint', frost: 'lavender',
      sound: 'dusk', mute: 'dusk', boss: 'rosewood',   // значки HUD (docs/hud_icons.js)
    },
  },
  text: {
    wave: 'Wave',
    location: 'Forest',     // название локации на плашке тропы похода
    luck: 'Luck',
    combo: 'Combo',
    boss: 'Boss',
    clutch: 'Clutch!',
    joined: 'joined the party',
    victory: 'Victory',
    defeat: 'Defeat',
    retry: 'Tap to play again',
    tapChest: 'Tap!',
    pityIn: 'Rare guaranteed in',   // + число сундуков
    pityPlate: 'Guaranteed!',
    ultUnlocked: 'Starfall unlocked!',   // [ПРЕДЛОЖЕНИЕ] плашка сценки ульты
    ultCutin: 'Starfall!',               // [ПРЕДЛОЖЕНИЕ] надпись в кат-ине ульты (anim.starfall.cutin)
    equip: 'Equip',
    later: 'Later',
    equipped: 'Equipped',
    owned: 'Already owned',
    next: 'Continue',
    camp: 'Camp',
    adventure: 'Adventure',
    chooseRun: 'Choose expedition',
    luckBonus: 'Luck',
    needPower: 'Party power',
    slots: { weapon: 'Weapon', necklace: 'Necklace', costume: 'Costume' },
    gear: 'Gear',
    bag: 'Bag',
    max: 'MAX',
    tryAgain: 'Try again',
    noReward: 'No rewards this time',
    perfect: 'Perfect',
    good: 'Good',
    miss: 'Miss', early: 'Early!', late: 'Late!',
    ult: 'Ult',
    ready: 'READY',
  },
  // Лагерь (src/scenes/CampScene.js, TASK_meta п.4). [ПРЕДЛОЖЕНИЕ] все числа.
  // Фон bg_camp.jpg (1024×1536) заполняет экран, костёр стоит на fireY × высоты. Низ — деревянная панель
  // (шмотки, ряд героев, Adventure), стек считается от нижнего края. Герои: масштаб = рост по config.formation
  // относительно высоты heroH × H, ряд: x — доля ширины, y — от верха панели вверх (px), k — множитель роста.
  // Апгрейд героя: +meta.levelMul HP и урона за уровень, цена по уровню costs[lv - 1], максимум maxLevel.
  // Экран выбора лидера (src/scenes/LeaderSelectScene.js): карточка cardW×cardH, портрет portrait px, y — центр (доля
  // высоты), gap — между карточками, btnGap — от низа карточки до центра кнопки Start, dim — затемнение фона лагеря. [ПРЕДЛОЖЕНИЕ]
  leaderSelect: { cardW: 300, cardH: 400, portrait: 236, gap: 24, y: 0.42, btnW: 240, btnGap: 74, dim: 0.62 },
  camp: {
    // UI2: фон на всю высоту (масштаб H/1536, по центру), тени сверху и снизу ink (alpha → 0 на h px). [ПРЕДЛОЖЕНИЕ] числа — по макету camp_concept v4
    shade: { top: { alpha: 0.55, h: 230 }, bottom: { alpha: 0.7, h: 380 } },
    // Живой огонь (CampScene.buildFire), координаты — доли текстуры bg_camp. Пламя — кроп фона с мягким краем,
    // «дышит» от двух синусов разной частоты (freq, рад/мс): масштаб по y/x и лёгкий наклон (skew, рад). Свечение над костром
    // и эллипс света на земле мерцают тем же шумом (alpha [min, max]). Искры — один эмиттер, одновременно ~1250/gapMs.
    // Фонари: свечение с собственной фазой, шум lanterns.freq. [ПРЕДЛОЖЕНИЕ] все числа.
    fire: {
      center: [0.5, 0.49], base: 0.53, ground: 0.575,
      crop: { x: [0.41, 0.59], y: [0.4, 0.54] },
      breath: { scaleY: [0.96, 1.06], scaleX: [0.98, 1.03], skew: 0.05, freq: [0.0031, 0.0073] },
      glow: { size: 5.5, alpha: [0.09, 0.22] },
      floor: { w: 9, h: 2.4, alpha: [0.07, 0.18] },
      sparks: { gapMs: 300, life: [1000, 1500], rise: [90, 150], drift: 28, size: 0.24, spread: 0.02 },
      lanterns: { points: [[0.37, 0.27], [0.53, 0.29], [0.7, 0.27], [0.24, 0.34]], size: 2.6, alpha: [0.35, 0.75], freq: [0.002, 0.0051] },
    },
    fireflies: { n: 16, alpha: 0.9, size: [0.12, 0.28], driftMs: [3600, 7000] },
    // Место героя: u, v — точка ног в долях текстуры bg_camp, h — рост в долях высоты экрана (лицом к огню: правый зеркально)
    stand: {
      haldor: { u: 0.25, v: 0.60,  h: 0.157 },
      naia:   { u: 0.75, v: 0.60,  h: 0.154 },
      aren:   { u: 0.5,  v: 0.745, h: 0.183 },
    },
    // Герой = его карточка: плашка под ногами (dark семьи, имя cream слева, Lv light семьи справа) и мёдовая кнопка апгрейда
    plate: { h: 40, gap: 6, r: 14, stroke: 3, nameSize: 24, lvSize: 20, padX: 12, inner: 14, minW: 150 },
    upBtn: { w: 136, h: 50, gap: 8, coin: 34, size: 24, arrow: 26 },
    // Сценка присоединения героя (CampScene.playJoin): выходит из-за палатки (from — точка фона, доли текстуры),
    // идёт на своё место walkMs, над ним плашка с именем на plaqueMs. [ПРЕДЛОЖЕНИЕ] числа.
    join: { from: [0.22, 0.425], startScale: 0.5, delayMs: 700, walkMs: 1900, plaqueMs: 2300, plaqueY: 230 },
    upgrade: { costs: [30, 50, 80, 120], maxLevel: 5 },
    // Верх (тихая зона TASK_hud) и низ лагеря, логические px (720×1558): плашка золота, заголовок Camp, знак звука;
    // кнопка снаряжения (гнездо ui_socket с рюкзаком, точка «!» у новой вещи) и Adventure с подписью похода.
    top: { gold: { x: 40, y: 26, w: 236, h: 86, coin: 104, coinX: 54, textX: 72, size: 40, stroke: 7 }, title: { size: 44, stroke: 8, lineW: 120, lineH: 4, lineY: 28 }, sound: 86, soundPad: 20 },
    bag: { x: 100, w: 112, icon: 0.5, dot: 15 },
    button: { w: 420, h: 84, x: 420, bottom: 80, size: 40, labelY: -9, subSize: 19, subY: 24, sub: 'Forest · Expedition' },
  },
  // Экран снаряжения (src/scenes/GearScene.js, docs/TASK_ui.md п.6, макет gear_concept.png), логические px 720×H. [ПРЕДЛОЖЕНИЕ] числа по макету.
  // Низ считается от слотов (slotsY = 0.45 H, но не ниже, чем влезает сетка), лидер стоит над слотами: рост ≤ leaderH × H.
  gear: {
    dim: 0.62, back: 86, leaderH: 0.27, glow: 6.5, slot: 124, slotGap: 62, cardH: 196, cardW: 672, cell: 150, cellGap: 24, cardCell: 152, minCells: 8,
  },
  // Итоги похода и сундук (src/scenes/ResultScene.js). [ПРЕДЛОЖЕНИЕ] все числа.
  // Удача (SPEC §6) = base + typeBonus[тип похода] + meterMax × заполнение шкалы из боя (очки / hud.luckMax),
  // не больше cap. Шкала даёт до meterMax = 50 из максимума 90 — больше трети итога. Редкость сундука —
  // по порогам rarityAt (тип похода задаёт минимум: minRarity). Золото за победу — meta.gold, по шкале.
  // Вещь — из items этой редкости, сначала те, которых ещё нет; дубль превращается в dupGold золота.
  result: {
    delayMs: 1100,           // после победной позы до итогов
    shade: 0.72,             // затемнение боя (ink)
    cardY: 0.6, buttonsY: 0.77,   // карточка вещи и кнопки, доли высоты
    goldCountMs: 900,
    luck: {
      base: 10, typeBonus: { normal: 0, rare: 15, legendary: 30 }, meterMax: 50, cap: 100,
      rarityAt: { rare: 45, legendary: 85 }, minRarity: { normal: 'common', rare: 'rare', legendary: 'legendary' },
      barW: 520, barH: 30, meterMs: 500, fillMs: 1100,
    },
    dupGold: 20,
    // Гарантия (пити-таймер, вернули из бэклога 04.12): после n сундуков подряд без rare+ следующий — минимум minRarity.
    // [ПРЕДЛОЖЕНИЕ] n = 4. Считаются только сундуки без сценария (походы 5+): сценарные 1–4 счётчик не двигают
    // (rare+ из них его сбрасывает), так что гарантия не ломает config.script. Счётчик — STATE.pity.
    pity: { n: 4, minRarity: 'rare', plateMs: 1100 },
    // Сундук: низ на chestY × высоты, высота chestH × высоты; taps — тапов до открытия, тряска × shakeMul[i]
    chestY: 0.7, chestH: 0.2, taps: 3, shakeMul: [0.8, 1.3, 1.9],
    // Заливка мёдом под вспышкой (вместо белой): до alpha за inMs, спад outMs
    honey: { alpha: 0.42, inMs: 260, outMs: 900 },
    // Вещь вылетает к itemY, крутится spins оборотов за spinMs; лучи цвета редкости вращаются (raySpinMs на оборот)
    item: { y: 0.39, size: 190, riseMs: 700, spins: 2, spinMs: 1300, rays: 9, rayLen: 300, rayAlpha: 0.32, raySpinMs: 16000 },
    // Легендарный сундук: свечение растёт с каждым тапом, затем заряд chargeMs (дрожь, перья стягиваются к сундуку),
    // две встречные короны лучей, перья и звёзды вокруг вещи
    legendary: {
      tapGlow: [0.9, 1.4, 2.0], chargeMs: 1300, tremble: 0.35, inFeathers: 16,
      rays: 14, rayLen: 420, rayAlpha: 0.4, feathers: 14, starEveryMs: 260,
    },
  },
  // Выбор похода (src/scenes/ExpeditionScene.js, TASK_meta п.5). [ПРЕДЛОЖЕНИЕ]
  // Какие карточки в походе — config.script[N].cards (после сценария — script.after); all — запас, если cards нет.
  // minPower — минимум «силы отряда» (сумма уровней героев отряда) для карточки; недоступная — с замком.
  // Иллюстрация — кроп фона (bg: ключ config.backgrounds, cropY — доли высоты картинки сверху/снизу).
  expedition: {
    all: ['normal', 'rare'],
    minPower: { normal: 0, rare: 4, legendary: 6 },
    types: {
      normal:    { label: 'Normal',    bg: 'forest_1', cropY: [0.3, 0.86] },
      rare:      { label: 'Rare',      bg: 'forest_3', cropY: [0.3, 0.86] },
      legendary: { label: 'Legendary', bg: 'forest_3', cropY: [0.3, 0.86] },
    },
    teaser: { name: 'Mountains', note: 'Coming soon' },
    card: { w: 620, h: 210, teaserH: 120, gap: 16, titleH: 84 },
  },
  // Подсказки первого раза (src/ui/Hint.js, docs/hints_concept.png, TASK_ftue п.6). Вид один на всю игру: три кольца cream
  // расходятся за ringMs, плашка wood с хвостиком, текст cream bold. Экран не затемняется, игра не на паузе.
  // [ПРЕДЛОЖЕНИЕ] все числа ниже. Флаги — STATE.hints.<id>; тексты ≤ 3 слов.
  // text — текст; from — номер похода (STATE.run), с которого подсказка актуальна (?debug «поход N» гасит флаги тех, что раньше);
  // urgent — срочная: вытесняет несрочную, что висит сейчас; slow — множитель времени искр, пока подсказка висит (только spark); autoMs — гаснет сама и больше не покажется (luck).
  hints: {
    ringMs: 1200, ringAlpha: [0.9, 0.45, 0.2], ringGrow: 0.9,   // кольца: прозрачность, прирост радиуса (доля r)
    ttlMs: 6000,      // не сделал за это время — гаснет, возвращается через retryMs, пока условие верно
    retryMs: 2500,
    plaque: { h: 56, padX: 24, tail: 16, gap: 12, fontSize: 28, stroke: 5, bobPx: 4, bobMs: 900 },
    spark:   { text: 'Tap the spark!',   from: 1, slow: 0.5, r: 46, urgent: true },
    luck:    { text: 'Perfect = luck!',  from: 1, autoMs: 2500, r: 30, urgent: true },
    chest:   { text: 'Tap to open',      from: 1, r: 110 },
    gear:    { text: 'New gear!',        from: 2, r: 52, side: 'above', edge: 50 },   // над кнопкой снаряжения
    equip:   { text: 'Equip',            from: 2, r: 44 },
    // gear / go: плашка над кнопкой (edge — от центра кнопки до плашки), кнопки снизу экрана [ПРЕДЛОЖЕНИЕ]
    go:      { text: 'Adventure!',       from: 2, r: 70, side: 'above', edge: 50 },
    card:    { text: 'Use skill!',       from: 2, r: 70 },
    heal:    { text: 'Catch the heal!',  from: 2, r: 46, urgent: true },
    // upgrade: плашка под кнопкой апгрейда лидера, не на герое и не на плашке имени [ПРЕДЛОЖЕНИЕ]
    upgrade: { text: 'Level up',         from: 3, r: 44, side: 'below', edge: 30 },   // под кнопкой лидера: земля, героя не закрывает
    ult:     { text: 'Starfall!',        from: 4, r: 70 },
  },
};
