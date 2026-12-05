// Спрайты и риг героев/мобов. Часть CONFIG (собирается в src/config.js).
import generatedRigs from './rig/index.js';

// Фазы героев из pose-арта (Aren, Mira, Naia). Руки в кастах, ульте и победе НЕ поднимаются (решение автора
// 03.12: поднятые руки выглядят плохо) — armFront и armBack = 0 во всех фазах, двигаются только корпус (tr, tx), плащ и подол;
// посох наклоняется кистью (anim.staffCast.backDeg/swingDeg, staffDeg). Чтобы вернуть поднятие рук — задать armFront / armBack
// в нужной фазе (углы от покоя, + вперёд; покой — A-поза, armFront отведена ~40° наружу). Подставляется как
// config.rig.<юнит>.poses (anim.rigPoseOf).
const ARM_POSES = {
  staffCast: {
    windup: { tr: -3, tx: -1, cape: 6, hem: 2 },
    swing:  { tr: 3, tx: 1, cape: -8, hem: -2 },
    recoil: { tr: -2, tx: -1, cape: 6, hem: 2 },
  },
  starfall: { pose: { tr: -4, ty: -2, cape: 12, hem: 3 }, staffDeg: -6 },
  victory: { pose: { tr: -4, cape: 10, hem: 3 }, staffDeg: -8 },
};

const parts = {
  // height — рост героя относительно Haldor (см. formation.heroHeight); scale — запасной вариант без height.
  // Нормализация спрайтов: footX/footY — точка опоры (доли текстуры),
  // scale — масштаб текстуры в мире при ряде 1.0, facing — куда смотрит арт (1 вправо, -1 влево).
  sprites: {
  // bodyTexture — тело без оружия (откат: поставить исходную текстуру и weapon: null).
  // weapon — cutout-слой: grip — точка хвата в пикселях холста героя (туда встаёт pivot),
  // pivot — ось вращения в долях текстуры оружия, tip — навершие в пикселях текстуры оружия
  // (отсюда стартуют снаряды и свечение), angle — градусы (плюс = вперёд), scale — относительно
  // масштаба героя, depth — front | back. follow — запаздывание за телом (пружина) и покачивание.
    haldor: {
      footX: 0.486, footY: 0.986, scale: 0.40, facing: 1, bodyTexture: 'haldor_body', height: 1.0,
      weapon: {
        texture: 'shield', grip: { x: 331, y: 338 }, pivot: { x: 0.514, y: 0.495 }, tip: { x: 73, y: 108 },
        angle: 0, scale: 1, depth: 'front',
        follow: { stiffness: 650, damping: 0.6, maxLagPx: 5, swayDeg: 1.2, swayMs: 2300 },
      },
    },
    // Aren: тело без левой кисти (aren_body.webp, 897×1753) + посох + кулак (aren_hand.webp).
    // Старый aren.png — портрет карточки и откат (bodyTexture: 'aren', без hand, scale 0.36).
    aren: {
      footX: 0.514, footY: 0.993, scale: 0.105, facing: 1, bodyTexture: 'aren_body', height: 0.94,
      // Точка крепления оружия лидера; текстура потом берётся из экипировки (staff_wind и т.д.)
      weapon: {
        texture: 'staff_wood', grip: { x: 163, y: 1157 }, pivot: { x: 0.38, y: 0.373 }, tip: { x: 60, y: 42 },
        // rigid — посох не отходит от руки, только поворачивается вокруг хвата
        angle: -4, scale: 2.13, depth: 'front', rigid: true,
        follow: { stiffness: 600, damping: 0.55, maxLagPx: 0, swayDeg: 2, swayMs: 2000 },
        // Кулак: pivot — центр туннеля хвата в px текстуры кулака (встаёт на ось посоха),
        // scale — px тела на px кулака, follow — доля поворота посоха, которую повторяет кулак,
        // frontCrop — полоса текстуры (px по y), которая рисуется поверх древка (пальцы).
        hand: {
          texture: 'aren_hand', pivot: { x: 573, y: 720 }, scale: 0.25, angle: 0, follow: 0.7,
          frontCrop: { top: 470, bottom: 975 },
        },
      },
    },
    naia: {
      footX: 0.460, footY: 0.992, scale: 0.37, facing: 1, bodyTexture: 'naia_body', height: 0.96,
      weapon: {
        texture: 'naia_staff', grip: { x: 296, y: 273 }, pivot: { x: 0.345, y: 0.477 }, tip: { x: 88, y: 79 },
        angle: 0, scale: 1, depth: 'front',
        follow: { stiffness: 600, damping: 0.55, maxLagPx: 6, swayDeg: 2, swayMs: 2200 },
      },
    },
    // Mira — второй облик лидера (config.leader.look), собрана из частей (config.rig.mira); посох из экипировки
    // в кулаке armFront, как у Aren. Без рига (rig.mira = null) — цельный mira.png без посоха.
    mira: {
      footX: 0.454, footY: 0.992, scale: 0.36, facing: 1, height: 0.94,
      weapon: {
        texture: 'staff_wood', grip: { x: 0, y: 0 }, pivot: { x: 0.38, y: 0.373 }, tip: { x: 60, y: 42 },
        angle: 10, scale: 0.82, depth: 'front', rigid: true, armFollow: 0.3,
        follow: { stiffness: 600, damping: 0.55, maxLagPx: 0, swayDeg: 2, swayMs: 2000 },
      },
    },
    // слайм ×1.17 при unitScale 1.35 (было 0.185): иначе 6 слаймов не помещаются без наложений
    // Новый арт 676×512 смотрит влево. Опора — центр нижнего края капли (замер: x 250..377 → 0.464).
    // Высота непрозрачной части 501 px против 500 у старого, значит scale 0.16 даёт прежний рост на экране.
    slime:  { footX: 0.464, footY: 0.988, scale: 0.16, facing: -1 },
    // Новые враги (docs/TASK_art.md п.3): рост height — относительно Haldor, как у героев.
    // Кабан. Без рига (rig.brute = null) — цельный brute2.png 512×563 (дубина поднята): опора — середина между
    // ступнями (левая 117..217, правая 353..460 → 288 → 0.563), низ ступней y ≈ 552..559 → 0.99.
    // С ригом footX/footY/bodyTexture заменяет rig.brute.sprite. Рост height — как у старого brute.
    brute: { footX: 0.563, footY: 0.99, scale: 0.18, facing: -1, height: 0.92, bodyTexture: 'brute2' },
    // Дух парит (idle hover): опора — под ножками (x 119..288 → 0.41). hand — точка броска, доли текстуры:
    // между лапками (замер в ?lab: левая ≈ 0.11, 0.62, правая ≈ 0.32, 0.67).
    spirit: { footX: 0.41, footY: 0.99, scale: 0.2, facing: -1, height: 0.68, hand: { x: 0.22, y: 0.64 } },
    // Босс — древесный страж (п.4): смотрит на зрителя, не зеркалится (facing -1 у врага = без зеркала).
    // Опора — середина между ступнями (x 95..573 → 0.45). Рост 1.8 Haldor. core — ядро в груди (доли текстуры):
    // отсюда свечение покоя и сгусток атаки (anim.coreAttack).
    guardian: { footX: 0.45, footY: 0.99, scale: 0.3, facing: -1, height: 1.8, core: { x: 0.39, y: 0.51 } },
  },
  // Риг из частей (docs/TASK_anim3.md §0). Ключ — текстура персонажа (def.texture); rig: null (или нет записи) —
  // старый цельный спрайт из sprites.*. Все координаты — px: torso.foot/hip и part.attach — в текстуре торса
  // (начало слева-сверху), part.pivot — в текстуре самой части.
  //   torso: texture, foot — точка опоры (ноги на земле), hip — центр наклона корпуса, depth — слой торса
  //          среди частей (меньше — часть за торсом), shadowWidth — ширина для тени и spacingWidth — для расстановки
  //          отряда (px торса; торс рига уже цельного спрайта, значения взяты с него, чтобы строй не поехал).
  //   sprite: поправки sprites.* для рига (применяются при загрузке, applyRig): footX/footY — доли текстуры
  //          торса (footY > 1 — ноги ниже торса), bodyTexture, weapon.grip/scale (щит в новых координатах).
  //   parts[]: role (legA legB armBack armFront cape wingA wingB armL armR club), texture, pivot, attach,
  //          depth, angle (° в покое, как есть на картинке), scale, mirror (отразить по X), shade (затемнить 0..1),
  //          sign (+1/-1: куда вращается «вперёд», по умолчанию -1 = висит на pivot сверху), inherit (повторять
  //          наклон торса; по умолчанию да, кроме ног), range (° — предел качания от покоя в любой позе, вместе
  //          с пружиной; нет — без предела).
  //   weaponUnder: true — кулак без дырки (ART_RULES §3, обязательно для новых героев): оружие лежит над торсом и под
  //          рукой с hold целиком, без grip и alt.bare. Старые герои (без флага) — как раньше.
  // Откат Haldor на цельный спрайт: rig.haldor = null.
  rig: {
    haldor: {
      archetype: 'fighter',   // пресет из data/archetypes.js: список анимаций для ?lab
      torso: { texture: 'haldor_body2', foot: { x: 116, y: 519 }, hip: { x: 116, y: 380 }, depth: 10, shadowWidth: 405, spacingWidth: 360 },
      // Щит крепится как раньше, но хват в координатах нового торса (было 331,338 в haldor_body.png)
      sprite: { footX: 116 / 234, footY: 519 / 417, bodyTexture: 'haldor_body2', weapon: { grip: { x: 197, y: 319 }, scale: 1 } },
      parts: [
        { role: 'cape',     texture: 'haldor_cape', pivot: { x: 116, y: 13 }, attach: { x: 71, y: 227 },  depth: 0, angle: 16, scale: 0.95 },
        // Задняя рука (haldor_armb2) поверх торса: её наплечник закрывает нарисованный наплечник и обрубок
        // на левом плече торса. Ось — центр наплечника. range — качание не больше ±15° (дальше виден шов).
        { role: 'armBack',  texture: 'haldor_armb2', pivot: { x: 150, y: 115 }, attach: { x: 52, y: 248 }, depth: 11, angle: 0, scale: 0.38, range: 15 },
        { role: 'legA',     texture: 'haldor_lega', pivot: { x: 44, y: 17 },  attach: { x: 90, y: 380 },  depth: 2, angle: 0, scale: 1 },
        { role: 'legB',     texture: 'haldor_legb', pivot: { x: 48, y: 17 },  attach: { x: 141, y: 380 }, depth: 3, angle: 0, scale: 1 },
        // Передняя рука со щитом: hold — центр рукояти в кулаке (щит встаёт хватом сюда); на пике удара
        // щитом подменяется на прямую (alt.straight, anim.shieldBash.straightArm)
        // Передняя рука за торсом (как на haldor.png: наплечник выглядывает из-за шарфа, кулак закрыт щитом)
        { role: 'armFront', texture: 'haldor_armf', pivot: { x: 150, y: 115 }, attach: { x: 222, y: 248 }, depth: 9, angle: 40, scale: 0.28,
          hold: { x: 415, y: 338 },
          alt: { straight: { texture: 'haldor_armf_straight', pivot: { x: 112, y: 120 }, hold: { x: 520, y: 185 }, angle: 35 } } },
      ],
      // Победа: щит вверх-вперёд лицом к зрителю, как трофей (armFront — от покоя 40°, подобрано в ?lab:
      // 100 — щит низковат, 140 — закрывает лицо), корпус чуть назад, свободная рука в пределах range. staffDeg — наклон щита.
      poses: { victory: { pose: { tr: -6, armFront: 120, armBack: -25, cape: 10, hem: 3 }, staffDeg: -20 } },
    },
    // Aren, Mira, Naia (arт 03.12, tools/cut_hero.py): все части одного масштаба (Aren 0.44, Mira 0.445, Naia 0.48 от
    // art_in/<имя>_pose.png), scale = 1. Торс — <имя>_noarms до нижнего края подола; руки и ноги из pose, верх продлён
    // на ~18% (под торсом нет щели при повороте). Точки замерены на pose: pivot — плечо/бедро, attach — та же точка в торсе,
    // hold — середина кулака (посох), grip — строки кулака поверх древка (пальцы от верхнего края дырки).
    // armFront — левая на экране рука с кулаком (ближняя к зрителю, держит посох), armBack — правая, открытая; покой —
    // A-поза как на pose (рука отведена от тела), ref — pose того же роста для ?lab «референс».
    // Рост на экране и строй прежние: spacingWidth/shadowWidth пересчитаны со старого торса на рост нового.
    // gear — шмотки лидера (у Mira те же слоты, SPEC §15). poses — свои фазы анимаций вместо общих anim.*.rig
    // (у новой руки покой на ~40° от вертикали, общие числа под руку вдоль тела не подходят, см. ARM_POSES).
    aren: {
      archetype: 'mage',
      torso: { texture: 'aren3_torso', foot: { x: 151.8, y: 654.7 }, hip: { x: 151.8, y: 435.3 }, depth: 10, shadowWidth: 338, spacingWidth: 314 },
      ref: { texture: 'aren_pose', foot: { x: 0.508, y: 0.9766 } },
      // weapon.armFollow — посох повторяет только долю поворота руки (кисть держит его почти прямо в замахе)
      sprite: { footX: 151.8 / 276, footY: 654.7 / 468, bodyTexture: 'aren3_torso', weapon: { hand: null, scale: 0.8, angle: 4, armFollow: 0.3 } },
      parts: [
        { role: 'armBack',  texture: 'aren3_armb', pivot: { x: 27, y: 24.5 },    attach: { x: 223.3, y: 294.2 }, depth: 9, angle: 0, scale: 1 },
        { role: 'legA',     texture: 'aren3_legr', pivot: { x: 45.1, y: 54.6 }, attach: { x: 200.9, y: 450.6 }, depth: 2, angle: 0, scale: 1, shade: 0.14 },
        { role: 'legB',     texture: 'aren3_legl', pivot: { x: 50.4, y: 28.2 }, attach: { x: 93.5, y: 450.6 },  depth: 3, angle: 0, scale: 1 },
        { role: 'armFront', texture: 'aren3_armf', pivot: { x: 104.4, y: 23.7 }, attach: { x: 74, y: 293.9 }, depth: 8, angle: 0, scale: 1,
          hold: { x: 24.6, y: 139.5 }, grip: { top: 115 },
          // bare — рука без посоха (лидер без оружия): подменяется в Unit.equipWeapon(null); висит чуть наружу, ось — плечо
          alt: { bare: { texture: 'aren3_armf_bare_v3', pivot: { x: 34.5, y: 22 }, angle: 30, scale: 1, front: true } } },
      ],
      poses: {
        ...ARM_POSES,
        // Свой удар: ноги разворачиваются меньше общего (legA/legB 22 вытаскивали верх ноги из-под подола, SPEC-задача punch п.2)
        punch: {
          windup: { tr: -9, tx: -3, legA: -5, legB: 6, armFront: -40, armBack: 10, cape: 10, hem: 2 },
          thrust: { tr: 12, tx: 4, legA: -13, legB: 12, armFront: 108, armBack: -14, cape: -28, hem: -3 },
          follow: { tr: 15, tx: 5, legA: -15, legB: 14, armFront: 112, armBack: -16, cape: -32, hem: -4 },
          back:   { tr: -2, legA: -3, legB: 3, armFront: 10, armBack: 0, cape: 10 },
        },
      },
      gear: {
        costume: {
          cloak:  { texture: 'cape_cloak2', pivot: { x: 266, y: 4 }, attach: { x: 148, y: 262 }, depth: 0, angle: 0, scale: 0.78, range: 8 },
          mantle: { texture: 'cape_mantle2', pivot: { x: 231, y: 4 }, attach: { x: 148, y: 262 }, depth: 0, angle: 0, scale: 0.68, range: 8 },
        },
        necklace: { texture: 'necklace_worn', pivot: { x: 165, y: 40 }, attach: { x: 163, y: 240 }, depth: 10.5, angle: 0, scale: 0.3 },
      },
    },
    // Naia: длинные волосы слева лежат за рукой — часть braid (под рукой, под торсом, держится за торс). Мантия до подола
    // нарисована на торсе; нижняя часть — часть hem из той же текстуры (строки ниже crop.top), торс обрезан чуть ниже среза
    // (crop.bottom — нахлёст прячет шов); подол качается вокруг середины среза. Сапоги (naia3_leg?) выглядывают из-под
    // подола: ось далеко над ступнёй (pivot.y < 0), шаг короче (walk). Посох naia_staff2 — в кулаке armFront.
    // Рост торса 657 px; строй и тень — со старого naia_body (292 и 394 px при росте 502 px).
    naia: {
      archetype: 'mage',
      torso: { texture: 'naia3_torso', foot: { x: 196.3, y: 660.5 }, hip: { x: 196.3, y: 439.7 }, depth: 10, shadowWidth: 516, spacingWidth: 383,
        crop: { bottom: 499 } },
      ref: { texture: 'naia_pose', foot: { x: 0.467, y: 0.944 } },
      sprite: { footX: 196.3 / 344, footY: 660.5 / 620, bodyTexture: 'naia3_torso',
        weapon: { texture: 'naia_staff2', pivot: { x: 0.35, y: 0.486 }, tip: { x: 75, y: 90 }, scale: 0.8, angle: 4, rigid: true, armFollow: 0.3 } },
      walk: { legDeg: 11, lift: 4, legLenPx: 30, bob: 2, armDeg: 10 },
      parts: [
        { role: 'braid',    texture: 'naia3_braid', pivot: { x: 82.7, y: 2.4 }, attach: { x: 55.4, y: 247.7 }, depth: 7, angle: 0, scale: 1 },
        { role: 'armBack',  texture: 'naia3_armb', pivot: { x: 27, y: 26.3 },    attach: { x: 261.7, y: 309.5 }, depth: 9, angle: 0, scale: 1 },
        { role: 'legA',     texture: 'naia3_legr', pivot: { x: 40.6, y: -39.8 }, attach: { x: 259.4, y: 540.5 }, depth: 2, angle: 0, scale: 1, shade: 0.14 },
        { role: 'legB',     texture: 'naia3_legl', pivot: { x: 36.7, y: -41.3 }, attach: { x: 127.4, y: 536.6 }, depth: 3, angle: 0, scale: 1 },
        { role: 'hem',      texture: 'naia3_torso', pivot: { x: 200, y: 483 }, attach: { x: 200, y: 483 }, depth: 9.5, angle: 0, scale: 1,
          crop: { top: 483 } },
        { role: 'armFront', texture: 'naia3_armf', pivot: { x: 107.5, y: 29.5 }, attach: { x: 140.2, y: 309.3 }, depth: 8, angle: 0, scale: 1,
          hold: { x: 32.6, y: 126.2 }, grip: { top: 100 } },
      ],
      poses: ARM_POSES,
    },
    // Mira: те же роли и слоты шмоток, что у Aren (SPEC §15), числа — по mira_pose. Рост торса 661 px.
    // Коса слева (braid) — часть под рукой: на pose рука закрывает её.
    mira: {
      archetype: 'mage',
      torso: { texture: 'mira3_torso', foot: { x: 171.3, y: 663.9 }, hip: { x: 171.3, y: 441.8 }, depth: 10, shadowWidth: 343, spacingWidth: 318 },
      ref: { texture: 'mira_pose', foot: { x: 0.5088, y: 0.9766 } },
      sprite: { footX: 171.3 / 304, footY: 663.9 / 505, bodyTexture: 'mira3_torso', weapon: { scale: 0.72, angle: 4, armFollow: 0.3 } },
      parts: [
        { role: 'braid',    texture: 'mira3_braid', pivot: { x: 23.4, y: 2.2 }, attach: { x: 63, y: 303.5 }, depth: 7, angle: 0, scale: 1 },
        { role: 'armBack',  texture: 'mira3_armb', pivot: { x: 27.4, y: 27.7 }, attach: { x: 245.9, y: 307.6 }, depth: 9, angle: 0, scale: 1 },
        { role: 'legA',     texture: 'mira3_legr', pivot: { x: 49.8, y: 55 }, attach: { x: 216.3, y: 464.8 }, depth: 2, angle: 0, scale: 1, shade: 0.12 },
        { role: 'legB',     texture: 'mira3_legl', pivot: { x: 51.8, y: 57.7 }, attach: { x: 111.5, y: 464.8 }, depth: 3, angle: 0, scale: 1 },
        { role: 'armFront', texture: 'mira3_armf', pivot: { x: 108.9, y: 26.8 }, attach: { x: 95.1, y: 306.3 }, depth: 8, angle: 0, scale: 1,
          hold: { x: 26.3, y: 133.9 }, grip: { top: 116 },
          alt: { bare: { texture: 'mira3_armf_bare_v3', pivot: { x: 34.5, y: 20 }, angle: 30, scale: 1, front: true } } },
      ],
      poses: ARM_POSES,
      gear: {
        costume: {
          cloak:  { texture: 'cape_cloak2', pivot: { x: 266, y: 4 }, attach: { x: 170.5, y: 275 }, depth: 0, angle: 0, scale: 0.78, range: 8 },
          mantle: { texture: 'cape_mantle2', pivot: { x: 231, y: 4 }, attach: { x: 170.5, y: 275 }, depth: 0, angle: 0, scale: 0.68, range: 8 },
        },
        necklace: { texture: 'necklace_worn', pivot: { x: 165, y: 40 }, attach: { x: 183, y: 240 }, depth: 10.5, angle: 0, scale: 0.3 },
      },
    },
    // Кабан (арт 03.12, tools/cut_hero.py brute, S = 0.45 от art_in/brute_pose.png, scale = 1). Торс — brute_noarms до
    // низа лиственного пояса; руки и ноги из pose. armFront — левая на экране рука с дубиной (дубина нарисована в кулаке,
    // часть brute3_club), armBack — правая с кулаком; обе под торсом, верх продлён под гриву. legA — правая нога (темнее).
    // Рост и строй как у цельного brute2: spacingWidth/shadowWidth = ширины brute2 (508/512 px) × рост торса / рост brute2
    // (532 / 555). stomp — шаги рига (anim.stomp.rig, поверх), idle — качание рук в покое sway.
    brute: {
      archetype: 'heavy',
      torso: { texture: 'brute3_torso', foot: { x: 148.7, y: 533.2 }, hip: { x: 148.7, y: 380 }, depth: 10, shadowWidth: 490, spacingWidth: 487 },
      ref: { texture: 'brute_pose', foot: { x: 0.5195, y: 0.9601 } },
      sprite: { footX: 148.7 / 336, footY: 533.2 / 447, bodyTexture: 'brute3_torso' },
      parts: [
        { role: 'armBack',  texture: 'brute3_armb', pivot: { x: 59.6, y: 38.8 },  attach: { x: 295.8, y: 235.9 }, depth: 9, angle: 0, scale: 1 },
        { role: 'legA',     texture: 'brute3_legr', pivot: { x: 52, y: 48.3 },    attach: { x: 219.8, y: 389.4 }, depth: 2, angle: 0, scale: 1, shade: 0.12 },
        { role: 'legB',     texture: 'brute3_legl', pivot: { x: 61.9, y: 47.4 },  attach: { x: 76.3, y: 389.4 },  depth: 3, angle: 0, scale: 1 },
        { role: 'armFront', texture: 'brute3_club', pivot: { x: 154.6, y: 63.5 }, attach: { x: 17.8, y: 234.5 }, depth: 8, angle: 0, scale: 1 },
      ],
      idle: { swayArmDeg: 2.5, swayArmLag: 0.7 },
      stomp: { legDeg: 13, legLift: 9, plantBack: 0.35, armDeg: 9 },
    },
    // Страж (арт 03.12, tools/cut_hero.py guardian, S = 0.45 от art_in/guardian_pose.png, scale = 1). Лицом к камере.
    // Торс — noarms до низа лиственной юбки (с ядром и наплечниками), руки и ноги из pose, под торсом. Роли: armFront —
    // левая на экране рука (guardian3_arml), armBack — правая (guardian3_armr): + = вперёд по взгляду (влево на экране),
    // поэтому наружу левая идёт на +, правая на −. legA — правая нога (темнее), legB — левая. Плечо — под наплечником.
    // Рост: sprites.guardian.height 1.8 считается от макушки торса до опоры (как у цельного guardian); spacingWidth /
    // shadowWidth — ширины цельного стража (730 / 741) × рост торса / рост цельного (541 / 757). Ядро — доли текстуры торса.
    guardian: {
      archetype: 'golem',
      torso: { texture: 'guardian3_torso', foot: { x: 210.2, y: 542.7 }, hip: { x: 210.2, y: 389 }, depth: 10, shadowWidth: 530, spacingWidth: 522 },
      ref: { texture: 'guardian_pose', foot: { x: 0.4801, y: 0.9658 } },
      sprite: { footX: 210.2 / 430, footY: 542.7 / 451, bodyTexture: 'guardian3_torso', core: { x: 0.4217, y: 0.6144 } },
      parts: [
        { role: 'armBack',  texture: 'guardian3_armr', pivot: { x: 62.6, y: 67.5 }, attach: { x: 382.5, y: 240.8 }, depth: 9, angle: 0, scale: 1 },
        { role: 'legA',     texture: 'guardian3_legr', pivot: { x: 60.8, y: 31.8 }, attach: { x: 270, y: 389.1 },    depth: 2, angle: 0, scale: 1, shade: 0.12 },
        { role: 'legB',     texture: 'guardian3_legl', pivot: { x: 96.3, y: 20.1 }, attach: { x: 138.6, y: 389.1 }, depth: 3, angle: 0, scale: 1 },
        { role: 'armFront', texture: 'guardian3_arml', pivot: { x: 84.6, y: 72 },   attach: { x: 51.8, y: 240.8 },  depth: 8, angle: 0, scale: 1 },
      ],
      idle: { armDeg: -1.8, armFrontDeg: 1.8 },
      stomp: { legDeg: 9, legLift: 6, plantBack: 0.35, armDeg: 6 },
      // Попадание по стражу: корпус чуть назад, руки отдачей (обе разлетаются наружу, потом пружина возвращает)
      poses: { hit: { tr: -4, tx: -2, armFront: 16, armBack: -16 } },
    },
  },
};

// Поправки sprites.* для персонажей с ригом (rig.*.sprite): применяются один раз при загрузке.
// rig.<персонаж> = null оставляет цельный спрайт из sprites.* без изменений.
export const { sprites, rig } = parts;

// Сгенерированные риги (tools/cut_hero.py --archetype → src/data/rig/<имя>.js, реестр в src/data/rig/index.js).
// Ручная запись с тем же именем важнее: сгенерированный файл её не перекрывает.
for (const [tex, r] of Object.entries(generatedRigs)) {
  rig[tex] ??= r;
  sprites[tex] ??= { facing: -1, height: 1 };
}

for (const [tex, r] of Object.entries(rig)) {
  if (!r?.sprite) continue;
  const { weapon, ...rest } = r.sprite, sp = sprites[tex];
  Object.assign(sp, rest);
  if (weapon) Object.assign(sp.weapon, weapon);
}
