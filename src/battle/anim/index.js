// Анимации персонажей, разбитые по модулям. Вызовы `anim.x()` из сцен не меняются (src/battle/anim.js реэкспортирует отсюда).
//
// Какое действие к какому архетипу (ART_RULES §6). Новое действие пишем только если его нет в таблице.
//   Архетип            | Готовые действия                                             | Модуль
//   Гуманоид-боец      | walk/idle (core), punch, melee, shieldBash, hit, knockout, victory | core, melee, reactions
//   Гуманоид-маг       | staffCast, heal, waterOrb, leafVolley, tornado, starfall          | magic, ult
//   Тяжёлый            | stomp, bruteSmash, idle sway                                      | locomotion, melee
//   Парящий            | glide, hover (idle), cast (снаряд)                                | locomotion, core, magic
//   Капля / желе       | jelly (idle), slimeJump, lunge                                    | core, locomotion, melee
//   Босс-голем         | coreAttack, bossAttack, bossEntry, stomp                          | boss, locomotion
//   Предмет / объект   | покачивание, тряска, открытие (сундук) — idle-режимы в core       | core
//
// Модули: core — твины, слои позы, hit-stop, частицы, idle и походка рига; locomotion — move/stomp/glide/slimeJump;
// melee — ближний бой и волна щита; magic — касты, снаряды, лечение, смерч; boss — атаки ядром и выход;
// ult — звездопад, cut-in, портал; reactions — hit/knockout/revive/victory/enemyDeath.
// Зависимости идут только от core к остальным модулям, между модулями действий импортов нет.

export { tw, wait, resetAct, hitStop, particleShape, dust, handPoint, chestPoint, setIdle, idle, step, rigPoseOf, gaitRate, rigPose, idleOffsets, resetWeapon } from './core.js';
export { slimeJump, move, moveDist, stomp, glide } from './locomotion.js';
export { melee, punch, lunge, bruteSmash, shieldBash, shieldWaveSize, shieldWave } from './melee.js';
export { cast, projectile, waterOrb, luckSparks, staffCast, heal, leafVolley, windCast, tornado } from './magic.js';
export { bossAttack, coreAttack, bossEntry } from './boss.js';
export { starfall } from './ult.js';
export { hit, knockout, revive, enemyDeath, victory } from './reactions.js';
