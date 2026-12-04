// Числа анимаций. Часть CONFIG (собирается в src/config.js).

export const anim = {
  // Все числа анимаций (src/battle/anim.js). Углы в градусах, время в мс, смещения в px мира.
  // jitter — разброс периода у каждого персонажа (±), чтобы ничего не было синхронно.
  anim: {
    defaults: { hero: 'breath', slime: 'jelly' },
    // Пружина оружия (sprites.*.weapon.follow) считается подшагами не длиннее этого (с):
    // иначе на телефоне при длинном кадре она раскачивается. 1/120 устойчиво до stiffness ~2000.
    springMaxStep: 1 / 120,
    idle: {
      breath: { periodMs: 1800, sy: 0.026, sx: -0.01, leanDeg: 1.2, jitter: 0.15 },
      jelly:  { periodMs: 950, amp: 0.045, jitter: 0.15 },
      sway:   { periodMs: 1500, leanDeg: 3, oy: 3, jitter: 0.15 },
      hover:  { periodMs: 2300, base: 18, oy: 12, sy: 0.02, shadowAlpha: 0.45, jitter: 0.15 },
    },
    step: { periodMs: 560, lift: 7, leanDeg: 5, wobbleDeg: 1.5, squash: 0.04, jitter: 0.15, dustEvery: 2 },
    // Риг из частей (src/battle/rig.js, anim.js). Углы ° (вперёд = в сторону взгляда), смещения px мира.
    //   spring[role] — пружина части (stiffness, damping = доля критического, maxDeg — предел отставания);
    //   drag[role] — ° отставания на каждый px/с скорости вперёд (плащ отлетает назад), до dragMaxSpeed px/с.
    //   idle — покой: качание руки и плаща (период ms).
    //   walk — ходьба (цикл = periodMs у anim.step): ноги ±legDeg в противофазе, поднятая нога на lift px,
    //   legLenPx — длина ноги в px мира (бёдра опускаются на L·(1−cos θ), чтобы ступня стояла на земле),
    //   два подскока корпуса bob за цикл (в момент переноса ноги), наклон leanDeg ± wobbleDeg, рука в фазе ноги A
    //   (= противофаза ноге B) ±armDeg, плащ ±capeDeg с запаздыванием capeLag цикла и пружиной (на остановке
    //   1–2 затухающих колебания), squash в момент постановки (squashPow — острота пика), пыль через dustEvery
    //   постановок. minRate — доля скорости цикла в начале и конце марша.
    //   Органика (доли цикла): skew — перенос ноги быстрее опоры (0 — синус), liftPow — мягкость подъёма ступни,
    //   plantLag — вес (squash) приходит чуть после касания, bobLag/wobbleLag/armLag — подскок, качание корпуса
    //   и рука отстают от ног. startMs/stopMs — вход в ходьбу и выход в покой. hemDeg/hemBack/hemLag — подол мантии
    //   (только у рига с частью hem). Поправки персонажа — config.rig.<юнит>.walk / idle (поверх этих чисел).
    //   overlap — доля длительности фазы действия, на которую ключ стартует позже (корпус за ногами, рука и
    //   плащ за корпусом), догоняет к концу фазы.
    rig: {
      overlap: { tx: 0.08, ty: 0.08, tr: 0.12, armBack: 0.22, armFront: 0.22, cape: 0.3, hem: 0.3 },
      spring: {
        cape:     { stiffness: 300, damping: 0.28, maxDeg: 45 },
        hem:      { stiffness: 260, damping: 0.35, maxDeg: 8 },
        armBack:  { stiffness: 340, damping: 0.4, maxDeg: 35 },
        armFront: { stiffness: 340, damping: 0.4, maxDeg: 35 },
      },
      drag: { cape: 0.014 }, dragMaxSpeed: 500,
      // swayArmDeg/swayArmLag — руки в покое sway (кабан): корпус качается вокруг бедра, руки отстают (lag, рад)
      idle: { armDeg: 2.2, armMs: 2100, capeDeg: 2.5, capeMs: 2400, armFrontDeg: 1.2, hemDeg: 0.6, swayArmDeg: 2, swayArmLag: 0.7 },
      walk: {
        legDeg: 22, legLenPx: 60, lift: 7, bob: 2.5, leanDeg: 2.5, wobbleDeg: 1.5, armDeg: 16, capeDeg: 5, capeBack: 2, capeLag: 0.15,
        squash: 0.035, squashPow: 6, dustEvery: 2, minRate: 0.4,
        hemDeg: 2.5, hemBack: 0.8, hemLag: 0.2,
        armFrontDeg: 6, skew: 0.22, liftPow: 1.6, plantLag: 0.03, bobLag: 0.04, wobbleLag: 0.08, armLag: 0.05, startMs: 340, stopMs: 300,
      },
    },
    // [ПРЕДЛОЖЕНИЕ] Удар кулаком (лидер без оружия, anim.punch): замах (корпус назад, кулак за корпус, пауза holdMs) →
    // выпад (задняя нога толкает, пыль) → контакт (hit-stop hitStopMs обоих, кольцо, звёздочки, след кулака) →
    // follow-through (корпус и рука идут дальше) → отдача → оседание. Все тайминги ms, углы °, смещения px мира.
    // Бьёт левая рука без посоха — armFront с alt.bare (арты автора, решение 03.12). Рука не выше плеча (решение 03.12):
    // углы от покоя, + вперёд; покой — A-поза, рука отведена ~30° назад-вниз, потолок — плечо (~+120°), берём 105–110°
    // (кулак на уровне груди, ниже плеча). rig — фазы windup / thrust / follow / back.
    // armSpring: false — рука без пружины на время удара (общая anim.rig.spring.armFront с maxDeg 35 отставала на выпаде в 80 мс:
    // к контакту рука была на −10° вместо −78°). Звук: hit_light (rate ниже) + слой step_heavy — глухой «бум» (нет новых файлов).
    punch: {
      windupMs: 170, holdMs: 70, back: 12, crouch: 0.08, windupLeanDeg: 5,
      thrustMs: 80, maxDash: 54, bite: 8, stretch: 0.1, leanDeg: 8, dust: 3,
      hitStopMs: 50, follow: 6, followLeanDeg: 3, followMs: 90,
      ringSize: 70, ringMs: 240, stars: 3,
      smearWidth: 9, smearAlpha: 0.35, smearMs: 110, smearLen: 0.3,
      sfx: { name: 'hit_light', volume: 0.9, rate: [0.8, 0.95] },
      sfxLayer: { name: 'step_heavy', volume: 1, rate: [0.75, 0.9] },
      overshoot: 6, returnMs: 260, settleMs: 180, settleSquash: 0.03,
      armSpring: false,
      rig: {
        windup: { tr: -9, tx: -3, legA: -8, legB: 10, armFront: -40, armBack: 10, cape: 10, hem: 2 },
        thrust: { tr: 12, tx: 4, legA: -22, legB: 22, armFront: 108, armBack: -14, cape: -28, hem: -3 },
        follow: { tr: 15, tx: 5, legA: -24, legB: 24, armFront: 112, armBack: -16, cape: -32, hem: -4 },
        back:   { tr: -2, legA: -4, legB: 4, armFront: 10, armBack: 0, cape: 10 },
      },
    },
    melee: {
      windupMs: 170, windupBack: 16, windupSquash: 0.08, leanDeg: 8,
      dashMs: 120, bite: 8, maxDash: 60, stretch: 0.12,
      arcMs: 170, arcRadius: 62, arcWidth: 9, impactAt: 0.55,
      returnMs: 260, overshoot: 7, settleMs: 170, settleSquash: 0.035,
      bashPower: 1.3,
    },
    cast: {
      riseMs: 200, rise: 10, stretch: 0.05, leanDeg: 4, handX: 0.22, handY: 0.6,
      glowRadius: 30, glowAlpha: 0.45, recoilMs: 200, recoil: 9, settleMs: 220,
    },
    projectiles: {
      // stretch — вытягивание капли по полёту; splash — брызги при попадании (гравитация px/с²)
      water: { color: 0x5aa6d6, core: 0xe8f8ff, haloAlpha: 0.45, radius: 11, flightMs: 400, arcHeight: 80, trail: 12, stretch: 1.7, splash: 7, gravity: 900, ringSize: 90 },
      leaf:  { color: 0x8fae48, core: 0xd8f3a0, radius: 10, flightMs: 430, arcHeight: 100, trail: 10, spin: 2.5, ringSize: 70 },
      spark: { color: 0xe4c16b, core: 0xfff1c4, radius: 12, flightMs: 260, arcHeight: 50, trail: 10, ringSize: 80 },
      // Семечко духа: картинка texture (size — видимый размер, px), дуга с вращением, мягкое свечение
      // pistachio light; при попадании маленький всплеск листиков (leaves штук, leafColor — цвета травы).
      seed:  { texture: 'seed', color: 0xe3edb4, core: 0xe3edb4, haloAlpha: 0.35, radius: 12, size: 34, flightMs: 520, arcHeight: 110, trail: 8, spin: 2, ringSize: 60, leaves: 6, leafSize: 14, leafColor: [0x8fae48, 0xb1a944, 0x9db65e] },
    },
    // rig — реакция частей (слой rigReact, × силу удара): корпус назад (tr < 0), рука и плащ вперёд по инерции
    // (их пружины дают запаздывание и перелёт на возврате).
    hit: {
      hitStopMs: 50, whiteMs: 70, whiteAlpha: 0.55, knockback: 14, critMul: 1.5, squash: 0.1, outMs: 90, backMs: 240,
      rig: { tr: -8, tx: -2, armBack: 20, armFront: -12, cape: 24, hem: 6 },
    },
    // rig — падение назад у героя из частей: pose — поза частей (корпус откидывается вокруг бедра, ноги
    // подгибаются, рука и плащ обвисают), sy/sx/leanDeg — общее сжатие и наклон вместо цельного.
    knockout: {
      ms: 520, sy: 0.84, sx: 1.06, leanDeg: -9, tint: 0x9a9285, alpha: 0.6, shadow: 0.5,
      rig: { sy: 0.95, sx: 1, leanDeg: -4, pose: { tr: -34, tx: -10, ty: 12, legA: 14, legB: -10, armBack: 38, armFront: -20, cape: 34, hem: 8 } },
    },
    slimeJump: {
      hopDist: 70, crouchFrac: 0.16, airFrac: 0.5, crouch: 0.18, stretch: 0.2, height: 46,
      land: 0.22, landMs: 60, wobbleCycles: 2, wobbleDecay: 3.2, labDurationMs: 1100,
      // Только для сетки (anim.jelly): насколько растекается низ в приседе и при приземлении
      crouchSpread: 0.16, landSpread: 0.2,
    },
    // [ПРЕДЛОЖЕНИЕ] Слайм — деформация сетки (src/battle/jelly.js, docs/TASK_rig.md §3).
    //   mesh: false — откат на цельный спрайт и твины (если на телефоне просядет FPS).
    //   grid — клеток по ширине/высоте. idle — волна по высоте: amp (доля размера), waveLag — на сколько радиан верх
    //   отстаёт от низа, heightMul — доля сжатия по высоте, swayPx — качание верха вбок, хвост: tailPx, tailRate
    //   (× частота волны), tailLag (рад). tail — кончик завитка в долях текстуры и радиус его зоны.
    //   lag — пружина «верх догоняет основание» (inertia — доля скорости основания, которую верх «не успел»,
    //   pow — как быстро вес растёт к верху, tailMul — хвост запаздывает сильнее, maxPx — предел, px мира).
    //   dent — вмятина: px глубина, bulgePx выпуклость с другой стороны, y/edge/radius — где (доли текстуры),
    //   inMs/outMs — вдавливание и возврат. spreadFlatten — растекание заодно приплющивает верх.
    jelly: {
      mesh: true,
      grid: { cols: 8, rows: 6 },
      idle: { periodMs: 1100, amp: 0.035, waveLag: 1.3, heightMul: 0.8, swayPx: 7, tailPx: 16, tailRate: 1, tailLag: 1.1 },
      tail: { x: 0.76, y: 0.14, radius: 0.34 },
      lag: { stiffness: 140, damping: 0.32, inertia: 0.09, pow: 1.6, tailMul: 1.2, maxPx: 22, maxImpulse: 900 },
      dent: { px: 46, bulgePx: 12, y: 0.62, edge: 0.06, radius: 0.24, inMs: 70, outMs: 420 },
      spreadFlatten: 0.35,
    },
    lunge: { windupMs: 150, back: 10, squash: 0.08, dashMs: 100, bite: 10, maxDash: 70, hop: 8, returnMs: 240 },
    // Тяжёлый выпад (враг с heavy, кабан): долгий замах с наклоном назад, удар с наклоном вперёд,
    // пыль, мягкая тряска; цель отлетает и сплющивается сильнее (knockMul, squashMul).
    lungeHeavy: {
      windupMs: 300, back: 18, squash: 0.1, leanDeg: 6, dashMs: 120, bite: 12, maxDash: 80, hop: 4, returnMs: 380,
      knockMul: 1.6, squashMul: 1.4, dust: 4, shakeMs: 90, shakeIntensity: 0.002,
    },
    // Удар кабана (цельный спрайт, наклон вокруг точки опоры). Замах windupMs: корпус откидывается назад
    // (backDeg), отходит (back), приседает (squash) и чуть поднимается (rise); пауза holdMs. Удар strikeMs:
    // резкий наклон вперёд (fwdDeg) с рывком к цели (bite, maxDash), вытягивание (stretch). В момент удара —
    // пыль у цели (dust; на dustReach роста впереди) и под ногами (dustFeet), мягкая короткая тряска (shakeMs, shakeIntensity),
    // цель отлетает сильнее (knockMul, squashMul). Задержка в ударе impactHoldMs, возврат returnMs.
    bruteSmash: {
      windupMs: 340, backDeg: 9, back: 14, squash: 0.08, rise: 4, holdMs: 90,
      strikeMs: 110, fwdDeg: 15, bite: 12, maxDash: 70, stretch: 0.06,
      dust: 6, dustReach: 0.5, dustFeet: 3, shakeMs: 90, shakeIntensity: 0.0025, knockMul: 1.6, squashMul: 1.4,
      impactHoldMs: 110, returnMs: 380,
      // Риг (кабан из частей): наклоны backDeg/fwdDeg — корпусом вокруг бедра (tr), ноги стоят. windup — рука с
      // дубиной (armFront) поднята вперёд-вверх до уровня головы, дубина лежит над головой назад; корпус откинут и
      // присел, кулак (armBack) вперёд для равновесия. strike — рука вниз мимо покоя: дубина по дуге через верх
      // вперёд-вниз к цели (пружина руки даёт хлёст), корпус наклонён к цели. Через спину рука уходит под торс и
      // пропадает, поэтому замах — через перед. [ПРЕДЛОЖЕНИЕ]
      rig: {
        windup: { tr: -9, tx: -3, ty: 4, armFront: 120, armBack: 16, legA: -3, legB: 4 },
        strike: { tr: 15, tx: 6, ty: 3, armFront: -35, armBack: -14, legA: 5, legB: -5 },
      },
    },
    // Атака стража из ядра (sprites.guardian.core). Покой: ядро пульсирует (pulseMs, размер pulseSize в px
    // текстуры, яркость pulseMin..pulseMax). Замах windupMs: тело откидывается (leanDeg, back) и приседает
    // (crouch), ядро разгорается мёдом и pistachio (chargeSize, chargeAlpha), к ядру стягиваются искры (gather),
    // под стражем — кольцо на земле. Луч: из ядра в цель вырастает за beamGrowMs (три слоя: ореол pistachio,
    // мёд, светлая сердцевина; толщина beamWidth), держится beamHoldMs и дрожит (flicker), по нему бегут
    // искры (motes); тело отжимает назад (recoil). Урон — в момент касания. На цели мягкое свечение, кольцо,
    // долгая слабая тряска. Потом луч сужается за beamFadeMs.
    coreAttack: {
      pulseMs: 2600, pulseSize: 140, pulseMin: 0.3, pulseMax: 0.6, haloSize: 250, haloAlpha: 0.3,
      windupMs: 850, leanDeg: 6, back: 16, crouch: 0.06, chargeSize: 130, chargeAlpha: 0.35, gather: 10, gatherRadius: 130,
      groundRing: 260,
      // Риг (страж): windup — корпус откидывается и приседает, руки разводятся наружу (левая на +, правая на −), под
      // ядро; beam — на выбросе корпус подаётся вперёд, руки шире; recoil — отдача, руки частично возвращаются. [ПРЕДЛОЖЕНИЕ]
      rig: {
        windup: { tr: -5, tx: -3, ty: 4, armFront: 38, armBack: -38, legA: -2, legB: 2 },
        beam:   { tr: 4, tx: 3, ty: 0, armFront: 52, armBack: -52, legA: 2, legB: -2 },
        recoil: { tr: -3, tx: -2, ty: 1, armFront: 30, armBack: -30, legA: -1, legB: 1 },
      },
      beamGrowMs: 150, beamHoldMs: 560, beamFadeMs: 280, beamWidth: 40, flicker: 0.14, motes: 12,
      recoil: 10, thrust: 8, stretch: 0.04, returnMs: 460,
      flashSize: 210, flashAlpha: 0.6, shakeMs: 520, shakeIntensity: 0.0022,
    },
    // Походки врагов (def.move; нет — прыжки слайма anim.slimeJump). dist — шаг перемещения за один заход, px.
    // stomp (кабан, страж): тяжёлые шаги с подъёмом lift, переваливание с ноги на ногу (rockDeg), наклон вперёд,
    //   присед и пыль на каждом шаге.
    // glide (дух): плывёт с наклоном по ходу, чуть поднимается, за ним мерцающая пыльца.
    //   rig — шаги рига (кабан, страж; поверх — config.rig.<юнит>.stomp): корпус поднимается на lift, опорная нога
    //   стоит на земле (отклонена назад на plantBack × legDeg), шагающая идёт вперёд на legDeg и выше на legLift px;
    //   руки (arms: [в фазе ноги A, в противофазе]) качаются ±armDeg за цикл из двух шагов; наклон и переваливание —
    //   корпусом вокруг бедра (ноги не наклоняются вместе с ним). [ПРЕДЛОЖЕНИЕ]
    stomp: { dist: 60, stepMs: 360, lift: 7, leanDeg: 4, rockDeg: 4, squash: 0.06, dust: 2, settleMs: 180,
      rig: { legDeg: 12, legLift: 8, plantBack: 0.35, armDeg: 8, arms: ['armFront', 'armBack'] } },
    glide: { dist: 90, tiltDeg: 10, rise: 10, stretch: 0.05, trailEveryMs: 90, trailColor: 0xe3edb4, settleMs: 260 },
    boss: { windupMs: 400, rise: 14, leanDeg: -8, grow: 0.06, strikeMs: 110, dist: 40, squash: 0.12, shakeMs: 140, shakeIntensity: 0.004, returnMs: 340 },
    // Каст посохом (Naia — вода, Aren — лист): посох назад с приседом, свет стягивается к навершию,
    // взмах вперёд с перелётом, снаряд из tip, отдача, возврат пружиной.
    staffCast: {
      windupMs: 200, backDeg: 35, crouch: 0.06, leanDeg: 3, gather: 7, gatherRadius: 60, glowSize: 46,
      swingMs: 140, swingDeg: 20, overshootDeg: 6, stretch: 0.04, recoilMs: 170, recoil: 8, returnMs: 420,
      // [ПРЕДЛОЖЕНИЕ] Герой из частей с посохом в кулаке (Aren, Mira, Naia): фазы рук и корпуса (° вперёд +).
      // windup — рука с посохом назад-вверх, корпус откинут; swing — выброс вперёд; recoil — отдача корпуса.
      // Наклон самого посоха на экране — backDeg/swingDeg выше (поворот руки вычитается). Своя поза персонажа —
      // config.rig.<юнит>.poses.staffCast. flash — вспышка навершия в момент выброса (size, ringSize px).
      rig: {
        windup: { tr: -5, tx: -2, armFront: -70, armBack: 14, cape: 8, hem: 3 },
        swing:  { tr: 6, tx: 2, armFront: 55, armBack: -12, cape: -12, hem: -3 },
        recoil: { tr: -3, tx: -1, armFront: 30, armBack: 4, cape: 8, hem: 2 },
      },
      flash: { size: 70, ringSize: 60, alpha: 0.7, ms: 220 },
    },
    // Удар щитом (Haldor): щит к груди + присед → рывок → щит вперёд → вспышка-силуэт, кольцо, звёздочки.
    shieldBash: {
      pullMs: 170, pullX: -8, pullDeg: -6, pullScale: 0.95, crouch: 0.08, back: 12, leanDeg: 6,
      dashMs: 120, bite: 6, maxDash: 60, stretch: 0.1,
      thrustMs: 70, thrustX: 15, thrustDeg: 10, thrustScale: 1.1,
      flashMs: 90, flashAlpha: 0.85, ringSize: 130, ringMs: 320, stars: 4, dust: 5,
      knockMul: 1.7, squashMul: 1.6, overshoot: 7, returnMs: 320, settleMs: 170,
      // Рука-держатель (armFront с alt.straight): на пике выпада подменяется на прямую, на возврате — обратно
      straightArm: 'straight',
      // Части рига по фазам: pull — присед, dash — выпад (нога B вперёд, A назад), thrust — щит вперёд,
      // back — перелёт на возврате. tr — корпус вперёд (°), armBack — рука (вперёд +), cape — плащ (назад −;
      // к рывку добавляется отлёт от скорости, anim.rig.drag).
      rig: {
        pull:   { tr: -5, legA: -10, legB: 12, armBack: -10, armFront: -22, cape: 8 },
        dash:   { tr: 7, legA: -28, legB: 30, armBack: -26, armFront: -8, cape: -30 },
        thrust: { tr: 12, legA: -30, legB: 32, armBack: 8, armFront: 4, cape: -40 },
        back:   { tr: -3, legA: -6, legB: 6, armBack: 4, armFront: -6, cape: 14 },
      },
    },
    // [ПРЕДЛОЖЕНИЕ] Ударная волна щита (скилл Haldor): после рывка щит бьёт в землю. Полуэллипс на полу вперёд от
    // щита (медная семья), растёт за growMs (Cubic.Out) до радиуса скилла; по высоте — до всех дорожек + yPad px.
    // lineW — толщина края (px), shadeAlpha — тёмная тень края, fillAlpha — заливка внутри, echo — второй, отстающий край (доля радиуса).
    // По краю: пыль dust штук на каждом из dustAt (доли роста), камешки pebbles (размер pebbleSize, px) с гравитацией.
    // Трещина у щита: cracks лучей длиной crackLen px (cracksMs), мягкое свечение crackGlow px. Тряска shakeMs/shakeIntensity.
    shieldWave: {
      growMs: 420, fadeMs: 260, yPad: 22, lineW: 12, fillAlpha: 0.2, echo: 0.78, edgeAlpha: 0.9, shadeAlpha: 0.3,
      dust: 5, dustAt: [0.25, 0.5, 0.8], pebbles: 9, pebbleSize: 9, pebbleSpeed: [140, 260], pebbleGravity: 1100,
      cracks: 5, crackLen: 46, cracksMs: 320, crackGlow: 120, shakeMs: 90, shakeIntensity: 0.0025,
    },
    // [ПРЕДЛОЖЕНИЕ] Водяной сгусток (скилл Naia): крупная сфера (size px, ×2 от обычной капли с ability-масштабом),
    // летит дугой arcHeight за flightMs, дрожит (wobble — доля размера, wobbleHz) и переливается (бликами inner,
    // крутятся shimmerHz об/с), хвост из капель trail (каждые trailEvery кадров). При попадании — всплеск вверх
    // splashUp капель (скорость splashSpeed, gravity), кольцо, лужа на полу под группой: эллипс puddle × радиус скилла,
    // держится puddleMs, высыхает за dryMs.
    waterOrb: {
      size: 44, flightMs: 560, arcHeight: 130, wobble: 0.09, wobbleHz: 7, inner: 3, shimmerHz: 0.8, trail: 18, trailEvery: 1,
      splashUp: 14, splashSpeed: [220, 380], gravity: 950, ringSize: 150, puddle: 1.5, puddleAlpha: 0.5, puddleMs: 1500, dryMs: 500,
    },
    // [ПРЕДЛОЖЕНИЕ] Мокрый враг: оттенок tint (dusk light, не бирюза — слаймы бирюзовые), капли стекают вниз каждые
    // dripMs (размер dripSize, px, падают на dripFall px), пузырьки вверх каждые bubbleMs. Анимации покоя тоже медленнее (slow).
    wet: { tint: 0xc9d6f6, dripMs: 140, dripSize: 10, dripFall: [26, 48], bubbleMs: 320, bubbleSize: 9 },
    // Победа: оружие вверх (weaponLift px, наклон weaponDeg), корпус распрямляется, свободная рука вскидывается,
    // hops мягких подскоков высотой hop. rig — поза частей (свободная рука вверх-назад: вперёд она прячется за торсом).
    victory: {
      raiseMs: 360, weaponLift: 64, weaponX: 4, weaponDeg: 10, weaponScale: 1.12, hop: 7, hops: 2,
      rig: { tr: -4, armBack: -140, armFront: 95, cape: 10 },
      // [ПРЕДЛОЖЕНИЕ] Герой с посохом в кулаке: посох вверх рукой (pose), staffDeg — наклон посоха на экране
      staff: { pose: { tr: -4, armFront: 150, armBack: -25, cape: 10, hem: 3 }, staffDeg: -8 },
    },
    // [ПРЕДЛОЖЕНИЕ] Свечение шмоток лидера за телом (Unit.syncGearGlow): эллипс на высоте y роста, размер size роста
    // (widthMul — ширина к высоте), пульс pulseMs на pulseSize. necklace — зелёная аура, mantle — розово-золотое.
    gear: {
      necklace: { color: 0xa8d870, alpha: 0.45, size: 0.95, widthMul: 0.8, y: 0.5, pulseMs: 2600, pulseSize: 0.08 },
      mantle:   { color: 0xf0b48c, alpha: 0.26, size: 1.1, widthMul: 0.75, y: 0.52, pulseMs: 3400, pulseSize: 0.06 },
    },
    // Лечение (Aren): посох вертикально, навершие светится, светлячки к цели, кольцо на земле, искорки и листья.
    heal: {
      raiseMs: 220, lift: 10, glowSize: 60, color: 0xbff07a, color2: 0xffe39a,
      flies: 8, flySize: 30, flyMs: [520, 760], flyStaggerMs: 45, curve: 80,
      ringSize: 130, ringMs: 650, sparkles: 10, leaves: 3, riseMs: [600, 800], rise: [60, 110],
      pulseMs: 200, pulseAlpha: 0.35, holdMs: 200, returnMs: 340,
    },
    // «Залп листьев» (Aren, staff_wood): посох назад (как staffCast), свет pistachio у навершия, взмах — листья
    // веером из tip: у каждого своя высота дуги arcs; leafScale — размер к обычному листу; при попадании —
    // всплеск листиков burst и плоский эллипс на полу (floorRing × radius, flat = layout.zones.areaFlat).
    volley: { leafScale: 1.6, flightMs: 520, arcs: [70, 140, 210], spread: 0.55, burst: 7, floorRing: 2.0 },
    // «Смерч» (Aren, staff_wind): воронка из мятных полос layers ярусов (радиус низа rBase, верха rTop, px;
    // высота height × рост Haldor), полосы крутятся со скоростью spin рад/с, ось покачивается на wobble px.
    // Вокруг кружат листья leaves, у основания пыль каждые dustEveryMs, на полу эллипс тени. growMs/fadeMs —
    // появление и исчезновение. startGap — на сколько px перед передним героем появляется.
    tornado: {
      layers: 8, rBase: 16, rTop: 58, height: 0.75, spin: 7, wobble: 7, strip: 2.0, strips: 3, lineW: 6, bodyAlpha: 0.22,
      leaves: 6, dustEveryMs: 90, growMs: 260, fadeMs: 320, startGap: 60, shadowAlpha: 0.3,
    },
    // «Звездопад» (ульта лидера): замах → кат-ин → портал → звёзды → большая звезда → послевкусие.
    // Посох вверх (raiseMs, lift), сцена темнеет до shade (ink) за shadeMs; звезда бьёт мягкой вспышкой
    // flashSize (alpha flashAlpha), звёздочками sparkles и эллипсом на полу; slantDeg — наклон падения от вертикали.
    // mantle — «Ветер звёзд»: звёзд × starsMul, перья feathers на звезду по спирали (radius, turns), лучи rays из sky,
    // в конце розово-золотая волна по земле (waveMs), свечение лидера glow (Phaser preFX, WebGL).
    // Полировка (docs/TASK_ftue.md п.8), все числа [ПРЕДЛОЖЕНИЕ]: charge — замах (магический круг под лидером:
    // радиус r, кольца ringAlpha, точки dots/руны runes крутятся в разные стороны за spinMs; искры sparks
    // стягиваются к навершию за sparkMs, свечение навершия растёт в tipGrow раз).
    starfall: {
      raiseMs: 400, lift: 12, holdMs: 0, shade: 0.45, shadeMs: 380, returnMs: 320,
      // cutin — кат-ин (сцена CutIn поверх, бой на паузе): полоса h под углом angleDeg на высоте y (доля полосы сцены),
      // въезд inMs (Back.Out), держится holdMs, выезд outMs; портрет portrait px, надпись font px; линии скорости
      // lines (cream, lineAlpha); с мантией — feathers перьев в полосе и светлая розово-золотая гамма.
      cutin: { inMs: 180, holdMs: 260, outMs: 160, y: 0.34, angleDeg: -9, h: 190, portrait: 172, font: 78, lines: 26, lineAlpha: 0.2, feathers: 8 },
      charge: { r: 92, ringAlpha: 0.75, discAlpha: 0.3, dots: 10, runes: 6, spinMs: 2600, sparks: 12, sparkMs: [260, 380], sparkSize: 18, tipGrow: 1.9 },
      // [ПРЕДЛОЖЕНИЕ] Лидер из частей: посох над головой, обе руки вверх; поза держится до возврата.
      // staffDeg — наклон посоха на экране (почти вертикально). Своя — config.rig.<юнит>.poses.starfall.
      rig: { pose: { tr: -4, ty: -2, armFront: 165, armBack: 150, cape: 12, hem: 3 }, staffDeg: -6 },
      // Портал в sky над группой (y — доля sky, size px; открывается за openMs, руна крутится за spinMs):
      // из него волной падают stars звёзд размером size [от, до] — интервал от gapMs[0] до gapMs[1] (ускорение),
      // полёт fallMs, хвост tail × размера и trail частиц. Затем большая звезда big в центр группы врагов.
      portal: { y: 0.24, size: 200, openMs: 260, alpha: 0.85, spinMs: 2400, leadMs: 80, closeMs: 460 },
      stars: 7, gapMs: [110, 40], fallMs: 340, slantDeg: 28, size: [70, 90], trail: 6, tail: 2.6, flashSize: 150, flashAlpha: 0.55, sparkles: 4,
      big: { size: 170, fallMs: 420, delayMs: 40, trail: 10, tail: 3.2 },
      // Удар большой звезды: hit-stop всей сцены hitStopMs, зум камеры zoom → 1 за zoomMs, мягкая тряска shakeMs/shake,
      // волна по земле wave × ширины (waveMs), тёплая вспышка honey (ADD, flashAlpha) и лёгкий тёплый тон экрана
      // screenAlpha — не белый. Числа урона — fx.numbers.bigSize.
      impact: { hitStopMs: 80, zoom: 1.04, zoomMs: 460, shakeMs: 140, shake: 0.003, flashSize: 330, flashAlpha: 0.42, screenAlpha: 0.14, screenMs: 360, wave: 1.25, waveMs: 760, waveAlpha: 0.8 },
      // Послевкусие: dust пылинок взлетают на rise px от места удара (разброс spread) и медленно оседают за dustMs;
      // затемнение и круг гаснут за fadeMs.
      after: { dust: 16, dustMs: [900, 1250], rise: [40, 110], spread: 170, fadeMs: 600 },
      mantle: {
        starsMul: 1.3, feathers: 2, radius: 26, turns: 1.5, featherSize: 26, rays: 5, rayAlpha: 0.2,
        waveMs: 900, waveWidth: 1.2, glowStrength: 4, glowColor: 0xffe39a,
      },
    },
    enemyDeath: {
      squashMs: 220, fadeMs: 260, burst: 10, burstColor: 0xbfe8e0,
      luckSparks: [2, 4], flightMs: 700, arcHeight: 170, staggerMs: 80, pulseMs: 320,
    },
    // Открытие сундука (× chests.*.power): падение и приземление, тряска shakes раз (наклон shakeDeg, подскок hop),
    // присед, вспышка flashSize × высоты (под ней подмена кадра), луч beam, искры sparkles, оседание.
    chestOpen: {
      dropHeight: 90, dropMs: 380, land: 0.12, settleMs: 380,
      shakes: 3, shakeMs: 150, shakeDeg: 5, hop: 8, crouchMs: 160, crouch: 0.08,
      flashMs: 240, flashSize: 1.7, flashAlpha: 0.75, stretch: 0.1,
      beamAlpha: 0.35, beamLength: 2.2, beamHoldMs: 500, sparkles: 6,
    },
    bossEntry: {
      dropHeight: 650, fallMs: 420, stretch: 0.25, land: 0.3, landMs: 90, settleMs: 520,
      dust: 14, shakeMs: 180, shakeIntensity: 0.005, zoom: 1.05, zoomInMs: 140, zoomOutMs: 620,
    },
  },
};
