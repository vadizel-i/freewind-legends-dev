// Способности, ульта, искры. Часть CONFIG (собирается в src/config.js).

export const skills = {
  // Ульта лидера «Звездопад» (4-я карточка, hud.showUlt). Заряд — Perfect-тапы: chargePerfects[номер похода],
  // последний — для всех следующих. Один раз за поход. damage — всем врагам; мантия — × mantleMul. [ПРЕДЛОЖЕНИЕ]
  ult: { chargeBy: { 4: 5, after: 5 }, damage: 40, mantleMul: 1.4,   // сколько Perfect нужно по номеру похода (SPEC §3) [ПРЕДЛОЖЕНИЕ: 5 с первого раза]
    unlock: { size: 200, flyMs: 800, spins: 2, spinMs: 1300, rays: 9, rayLen: 300, rayAlpha: 0.34, y: 0.4 } },   // сценка «ульта открыта» в итогах (ResultScene)
  // Общие правила способностей. sparkBonus [ПРЕДЛОЖЕНИЕ]: нажатая, пока на экране есть искра, — сильнее
  // в sparkBonusMul и с золотой окантовкой эффекта. Выключается одной строкой: sparkBonus: false.
  abilities: { sparkBonus: true, sparkBonusMul: 1.3 },
  abilityStartCharge: 0.5,   // карточки стартуют наполовину заряженными
  sparks: {
    lifeMs: 1400,           // сколько живёт искра
    closeMs: 1000,          // в этот момент кольцо совпадает с ядром
    perfectWindowMs: 110,   // БАЗА и нижняя граница: |тап - closeMs| <= окна => Perfect (реальные окна — ramp × typeMul, см. ниже)
    goodWindowMs: 280,      // БАЗА и нижняя граница: |тап - closeMs| <= окна => Good, иначе Miss (Early!/Late! по знаку)
    // Прогрессия сложности [ПРЕДЛОЖЕНИЕ, решение автора 04.12 по плейтесту 1: тестер жала на ~0.5 с раньше и бросила тапать].
    // Окна по номеру похода (STATE.run) линейно от from (поход 1) к to (поход ramp.runs и дальше), потом × typeMul типа
    // похода (редкий строже, легендарный ещё строже); perfect/good не уже базовых выше (perfectWindowMs/goodWindowMs).
    // earlyGraceMs — прощение раннего тапа: тап раньше окна Good, но не дальше grace за ним — засчитывается как Good.
    ramp: {
      runs: 8,
      from: { perfectWindowMs: 170, goodWindowMs: 380, earlyGraceMs: 300 },
      to:   { perfectWindowMs: 120, goodWindowMs: 300, earlyGraceMs: 120 },
    },
    typeMul: { normal: 1, rare: 0.9, legendary: 0.8 },   // легендарный пока заперт, множитель заранее
    coreRadius: 30,
    glowRadius: 46,         // видимый размер искры (ядро + ореол)
    ringStartRadius: 96,
    hitScale: 1.5,          // зона касания = 1.5 × glowRadius
    firstDelayMs: 2200,
    spawnEveryMs: 3000,     // ~один момент в 3 секунды
    maxActive: 2,
    minDistance: 190,
    // Искра не садится на непрозрачную рамку героя или врага (+ pad px); проверяется до tries позиций.
    avoid: { tries: 8, pad: 20 },
    // Внутри полосы сцены, в её нижней половине; отступы от краёв и от низа сцены.
    zone: { xMin: 90, xMax: 630, yMinFrac: 0.5625, yMaxPad: 50 },
    perfect: { damage: 30, heal: 8, score: 3 },
    good: { damage: 14, heal: 0, score: 1 },
    comboStep: 0.25,        // множитель растёт на шаг за каждое попадание подряд
    comboMax: 2,
  },
};
