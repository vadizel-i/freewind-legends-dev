# Резкость на DPR>1 — замеры

Инструменты: `node tools/dpr_shots.mjs <url> docs/dpr_<до|после>_ <w> <h> <dpr>` — кадры боя (поход 5), лагеря и Gear
в headless Chrome с честным DPR (CDP Emulation); `node tools/dpr_fps.mjs <url> - <w> <h> <dpr>` — бой, 3 героя, ульта + скиллы:
rAF FPS и стоимость кадра (prestep → postrender + gl.finish, CPU+GPU), 3 повтора.

## До (04.12, canvas 720×1558 при 390×844 DPR 3)
| | FPS | кадр, мс (ср.) | p95, мс |
|---|---|---|---|
| бой, покой | 280 (потолок headless) | 1.98–2.09 | 2.3–2.5 |
| бой, ульта + скиллы | 280 | 1.96–2.03 | 2.4–2.7 |
