"""Подгонка цвета частей рига к эталону (pose).

ChatGPT при каждой правке перерисовывает картинку целиком, и цвета чуть «уезжают» (обычно теплее и желтее),
а с каждой следующей правкой в цепочке — сильнее (pose → noarms → torso, head → blink/hurt/joy). В игре части
стоят вплотную и подменяются (моргание), поэтому разница видна на стыках и как «вспышка» волос при моргании.

Скрипт берёт <prefix>_pose.png как эталон и для каждой другой картинки <prefix>_*.png:
  1) совмещает её с pose целым сдвигом (если правка съехала на 1–8 px; больше — только предупреждение);
  2) по пикселям, которые на обеих картинках одинаковые по смыслу (тот же материал, не край, не изменённая
     правкой зона), подбирает цветовое преобразование: общее (матрица 3×4) + плавная поправка по цветам
     (сетка 17³), чтобы разные материалы (волосы, кожа, кожа ремней, кремовая ткань) подгонялись по-своему;
  3) применяет его ко всему персонажу; фон (белый) не трогает — tools/cutout.py вырезает как раньше.

Запуск:  python tools/color_match.py art_in/leader/aren4 [--out DIR] [--debug DIR] [--only noarms,torso]
Результат: DIR (по умолчанию <папка>/matched/) с теми же именами файлов + копия pose — папку можно отдать
tools/cut_hero.py через --in. Исходники не меняются. Не берёт concept*, portrait* (это не части рига).
Нужны numpy, scipy, Pillow (те же, что у cut_hero.py).
"""
import argparse
import glob
import os
import shutil

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SKIP = ('concept', 'portrait')
BG_TOL = 18          # как в cutout.py: ближе к фону — фон
MAX_SHIFT = 8        # больше — правка «поехала», переделывать по docs/art_prompts/00_rig_edits.md
GRID = 17            # узлов сетки поправки по каждому каналу (шаг 16)


def load(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.float32)


def border_bg(a):
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    return np.median(border, axis=0)


def fit_canvas(a, shape, bg):
    """Подогнать холст под размер эталона (лишнее обрезать, недостающее залить фоном). Те же пропорции, другой размер
    (ChatGPT вернул правку 1254² к pose 1024², Bramble head) — та же рамка: масштабировать целиком."""
    if a.shape[:2] != shape[:2] and abs(a.shape[0] / a.shape[1] - shape[0] / shape[1]) < 0.01:
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((shape[1], shape[0]), Image.LANCZOS)
        a = np.asarray(im).astype(np.float32)
    out = np.empty(shape, np.float32)
    out[:] = bg
    h, w = min(shape[0], a.shape[0]), min(shape[1], a.shape[1])
    out[:h, :w] = a[:h, :w]
    return out


def edges(a):
    g = a.mean(axis=2)
    return np.hypot(ndi.sobel(g, 0), ndi.sobel(g, 1))


def shift_img(a, dy, dx, bg):
    out = np.empty_like(a)
    out[:] = bg
    H, W = a.shape[:2]
    ys, yd = (slice(0, H - dy), slice(dy, H)) if dy >= 0 else (slice(-dy, H), slice(0, H + dy))
    xs, xd = (slice(0, W - dx), slice(dx, W)) if dx >= 0 else (slice(-dx, W), slice(0, W + dx))
    out[yd, xd] = a[ys, xs]
    return out


def find_shift(ref, img):
    """Целый сдвиг img → ref по фазовой корреляции контуров. Возвращает (dy, dx, пик вне окна?)."""
    A, B = edges(ref), edges(img)
    F = np.fft.fft2(A) * np.conj(np.fft.fft2(B))
    F /= np.abs(F) + 1e-6
    r = np.fft.fftshift(np.fft.ifft2(F).real)
    cy, cx = r.shape[0] // 2, r.shape[1] // 2
    gy, gx = np.unravel_index(np.argmax(r), r.shape)
    far = abs(gy - cy) > MAX_SHIFT or abs(gx - cx) > MAX_SHIFT
    win = r[cy - MAX_SHIFT:cy + MAX_SHIFT + 1, cx - MAX_SHIFT:cx + MAX_SHIFT + 1]
    y, x = np.unravel_index(np.argmax(win), win.shape)
    return int(y - MAX_SHIFT), int(x - MAX_SHIFT), far


def to_lab(a):
    c = a / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def matched_pixels(ref, img, bg):
    """Пиксели одного и того же материала на обеих картинках: внутри персонажа, не на контурах, без крупной разницы."""
    dr = np.abs(ref - bg).max(axis=2)
    di = np.abs(img - bg).max(axis=2)
    inside = ndi.binary_erosion((dr > 30) & (di > 30), iterations=3)
    flat = (edges(ref) < 40) & (edges(img) < 40)
    close = np.abs(ref - img).max(axis=2) < 40
    m = inside & flat & close
    return m, inside


def apply_affine(T, x):
    return x @ T[:3] + T[3]


def fit_affine(x, y, iters=4):
    keep = np.ones(len(x), bool)
    X = np.hstack([x, np.ones((len(x), 1))])
    for _ in range(iters):
        T, *_ = np.linalg.lstsq(X[keep], y[keep], rcond=None)
        res = np.linalg.norm(X @ T - y, axis=1)
        mad = np.median(np.abs(res[keep] - np.median(res[keep]))) * 1.4826
        keep = res < max(6.0, np.median(res[keep]) + 3 * mad)
    return T, keep


def fit_residual_grid(x, r):
    """Плавная поправка по цветам: средний остаток в ячейках сетки 17³, сглаженный; где данных мало — к нулю."""
    step = 256.0 / (GRID - 1)
    idx = np.clip(np.round(x / step).astype(int), 0, GRID - 1)
    flat = np.ravel_multi_index(idx.T, (GRID,) * 3)
    cnt = np.bincount(flat, minlength=GRID ** 3).reshape((GRID,) * 3).astype(np.float64)
    cnt_s = ndi.gaussian_filter(cnt, 1.0)
    grids = []
    for c in range(3):
        s = np.bincount(flat, weights=r[:, c], minlength=GRID ** 3).reshape((GRID,) * 3)
        grids.append(ndi.gaussian_filter(s, 1.0) / (cnt_s + 30.0))
    return grids


def apply_grid(grids, x):
    step = 256.0 / (GRID - 1)
    coords = (x / step).T
    return np.stack([ndi.map_coordinates(g, coords, order=1, mode='nearest') for g in grids], axis=1)


def median_de(ref, img, m):
    if not m.any():
        return float('nan'), float('nan')
    d = np.linalg.norm(to_lab(img[m]) - to_lab(ref[m]), axis=1)
    return float(np.median(d)), float(np.percentile(d, 90))


def process(ref, img, bg, name, debug=None):
    note = []
    dy, dx, far = find_shift(ref, img)
    if far:
        note.append('сильно съехала относительно pose — переделай правку (00_rig_edits.md, «Если правка поехала»)')
    if (dy, dx) != (0, 0):
        m0, _ = matched_pixels(ref, img, bg)
        sh = shift_img(img, dy, dx, bg)
        m1, _ = matched_pixels(ref, sh, bg)
        e0 = np.abs(ref - img).max(axis=2)[m0 | m1].mean()
        e1 = np.abs(ref - sh).max(axis=2)[m0 | m1].mean()
        if e1 < e0:
            img = sh
            note.append(f'сдвиг {dy:+d},{dx:+d} px исправлен')
    m, inside = matched_pixels(ref, img, bg)
    share = m.sum() / max(1, inside.sum())
    if share < 0.5:
        note.append(f'совпадает только {share:.0%} площади — проверь, что эталон правильный')
    x, y = img[m], ref[m]
    rng = np.random.default_rng(0)
    if len(x) > 250000:
        sel = rng.choice(len(x), 250000, replace=False)
        x, y = x[sel], y[sel]
    T, keep = fit_affine(x, y)
    grids = fit_residual_grid(x[keep], (y - apply_affine(T, x))[keep])

    before = median_de(ref, img, m)
    dist = np.abs(img - bg).max(axis=2)
    w = np.clip((dist - BG_TOL) / 24.0, 0, 1)[..., None]
    flat_px = img.reshape(-1, 3)
    corr = apply_affine(T, flat_px) + apply_grid(grids, flat_px)
    out = np.clip(img + w * (corr.reshape(img.shape) - img), 0, 255)
    after = median_de(ref, out, m)

    if debug:
        os.makedirs(debug, exist_ok=True)
        for tag, im in (('before', img), ('after', out)):
            d = np.abs(im - ref).max(axis=2) * 6
            d[~inside] = 0
            Image.fromarray(np.clip(d, 0, 255).astype(np.uint8)).save(os.path.join(debug, f'{name}_diff_{tag}.png'))
    return out, before, after, share, note


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('prefix', help='напр. art_in/leader/aren4 (эталон — aren4_pose.png)')
    ap.add_argument('--out', default=None, help='папка результата (по умолчанию <папка>/matched)')
    ap.add_argument('--debug', default=None, help='папка для карт разницы с pose до/после')
    ap.add_argument('--only', default=None, help='через запятую: noarms,torso,head...')
    a = ap.parse_args()

    folder, base = os.path.split(a.prefix)
    out_dir = a.out or os.path.join(folder, 'matched')
    os.makedirs(out_dir, exist_ok=True)
    ref_path = f'{a.prefix}_pose.png'
    ref = load(ref_path)
    bg = border_bg(ref)
    shutil.copyfile(ref_path, os.path.join(out_dir, os.path.basename(ref_path)))

    only = set(a.only.split(',')) if a.only else None
    paths = sorted(glob.glob(f'{a.prefix}_*.png'))
    print(f'эталон {ref_path}, фон {bg.astype(int).tolist()}')
    print('часть                 совпало   ΔE до (медиана/90%)   ΔE после    заметки')
    for p in paths:
        part = os.path.basename(p)[len(base) + 1:-4]
        if part == 'pose' or part.startswith(SKIP) or (only and part not in only):
            continue
        img = fit_canvas(load(p), ref.shape, border_bg(load(p)))
        out, before, after, share, note = process(ref, img, bg, part, a.debug)
        Image.fromarray(out.round().astype(np.uint8)).save(os.path.join(out_dir, os.path.basename(p)))
        print(f'{part:20s}  {share:6.0%}   {before[0]:5.1f} / {before[1]:5.1f}        '
              f'{after[0]:4.1f} / {after[1]:4.1f}   {"; ".join(note)}')
    print(f'→ {out_dir}  (ΔE < 2 — на глаз не отличить, 2–5 — видно рядом, > 5 — заметно)')


if __name__ == '__main__':
    main()
