import { CONFIG } from './config.js';
import { DEBUG } from './analytics.js';
import { recordError } from './playtest.js';
import { initDebugTools } from './debugTools.js';
import { gameHeightFor } from './battle/layout.js';
import { viewSizeFor, resizeGame, VIEW } from './view.js';
import { installViewPatches, cameraZoomErrors } from './viewPatches.js';
import { BootScene } from './scenes/BootScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { LabScene } from './scenes/LabScene.js';
import { ResultScene } from './scenes/ResultScene.js';
import { LeaderSelectScene } from './scenes/LeaderSelectScene.js';
import { CampScene } from './scenes/CampScene.js';
import { GearScene } from './scenes/GearScene.js';
import { ExpeditionScene } from './scenes/ExpeditionScene.js';
import { CutInScene } from './scenes/CutInScene.js';
import { Rig2LabScene } from './scenes/Rig2LabScene.js';

export const LAB = new URLSearchParams(location.search).has('lab');

// Резкость на DPR>1 (src/view.js): канвас 720·k × H·k, камеры с zoom k, мир — прежние логические 720×H.
installViewPatches();
const size0 = viewSizeFor();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#3b3428',
  width: size0.width,
  height: size0.height,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  render: { antialias: true, roundPixels: false },
  scene: [BootScene, LeaderSelectScene, CampScene, GearScene, ExpeditionScene, BattleScene, ResultScene, LabScene, CutInScene, Rig2LabScene],
  callbacks: { preBoot: (g) => g.registry.set('lab', LAB) },
});

// Высота игры подстраивается под экран (16:9 … 20:9); сцены пересчитывают раскладку по событию resize.
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeGame(game, true);   // k тоже пересчитывается (поворот, другой экран)
  }, CONFIG.layout.resizeDebounceMs);
});

// Потеря WebGL-контекста (iOS при нехватке памяти) — в журнал событий; стек — откуда пришло событие
const hookGL = () => {
  game.canvas.addEventListener('webglcontextlost', (e) => recordError('webgl_lost', {
    msg: e.statusMessage || 'webglcontextlost', stack: new Error('webglcontextlost').stack, textures: Object.keys(game.textures.list).length,
  }));
  game.canvas.addEventListener('webglcontextrestored', () => recordError('webgl_restored', { msg: 'webglcontextrestored' }));
};
if (game.canvas) hookGL(); else game.events.once('boot', hookGL);

if (DEBUG || LAB) { window.game = game; window.VIEW = VIEW; window.cameraZoomErrors = () => cameraZoomErrors(game); }
if (DEBUG) initDebugTools(game);
