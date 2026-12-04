import { VIEW, fitCamera } from './view.js';

// Единственное место, где мы меняем прототипы Phaser. Штатного способа нет: CameraManager создаёт камеры с zoom 1
// и не знает про k (канвас 720·k, мир 720×H), а Shake считает амплитуду от размера канваса. Патчи:
//   CameraManager.add / onResize — каждая камера (в т.ч. создаваемая сценой позже) получает zoom k и центр мира;
//   Shake.start — амплитуда в логических px, как при k = 1.
// Страховка: ставятся один раз, при другой форме Phaser (обновили lib/) — громкая ошибка сразу при старте,
// а smoke.mjs дополнительно сверяет zoom всех камер с VIEW.k (cameraZoomErrors).
let installed = false;

export function installViewPatches() {
  if (installed) return;
  const CM = Phaser.Cameras?.Scene2D?.CameraManager?.prototype;
  const Shake = Phaser.Cameras?.Scene2D?.Effects?.Shake?.prototype;
  if (!CM?.add || !CM?.onResize || !Shake?.start) throw new Error('[viewPatches] форма Phaser изменилась: CameraManager/Shake не найдены');
  installed = true;
  const add = CM.add, onResize = CM.onResize;
  CM.add = function (...a) { const cam = add.apply(this, a); fitCamera(cam); return cam; };
  CM.onResize = function (...a) { onResize.apply(this, a); this.cameras.forEach(fitCamera); };
  // Shake: смещение = intensity × ширина игры (720·k) × zoom (k) в единицах мира → делим на k², чтобы было как при k = 1
  const start = Shake.start;
  Shake.start = function (d, i, ...a) {
    const kk = VIEW.k * VIEW.k;
    if (typeof i === 'number') i /= kk;
    else if (i) i = { x: i.x / kk, y: i.y / kk };
    return start.call(this, d, i, ...a);
  };
}

// Для автотеста: камеры активных сцен, у которых zoom ≠ k × zoomMul (патч не сработал). Пустой массив — всё в порядке.
export function cameraZoomErrors(game) {
  const bad = [];
  for (const sc of game.scene.getScenes(true)) {
    for (const cam of sc.cameras.cameras) {
      const want = VIEW.k * (cam.zoomMul ?? 1);
      if (Math.abs(cam.zoom - want) > 1e-6) bad.push(`${sc.scene.key}: zoom ${cam.zoom} ≠ ${want}`);
    }
  }
  return bad;
}
