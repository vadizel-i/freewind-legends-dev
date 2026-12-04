// Весь баланс и контент боя. Логика читает только отсюда (CONFIG).
// Точка сборки: данные лежат в src/data/*.js, импорты в коде не меняются.
// Метки: [ПРЕДЛОЖЕНИЕ] — значение/решение по умолчанию от Claude, автор может поменять.
import { heroes } from './data/heroes.js';
import { enemies } from './data/enemies.js';
import { items } from './data/items.js';
import { skills } from './data/skills.js';
import { locations } from './data/locations.js';
import { sprites, rig } from './data/rig.js';
import { anim } from './data/anim.js';
import { ui } from './data/ui.js';
import { audio } from './data/audio.js';
import { balance } from './data/balance.js';

export const CONFIG = {
  ...heroes,
  ...enemies,
  ...items,
  ...skills,
  ...locations,
  sprites, rig,
  ...anim,
  ...ui,
  ...audio,
  ...balance,
};
