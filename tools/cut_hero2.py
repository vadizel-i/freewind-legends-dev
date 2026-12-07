"""Риг v2 (ART_BIBLE §2.1–2.2): нарезка гуманоида из цепочки правок (docs/art_prompts/00_rig_edits.md).

Запуск:  python tools/cut_hero2.py aren4 [--in art_in/leader/matched] [--out assets/rig2_test] [--debug docs/rig2_dbg]
Вход (одна канва, совмещены с pose): <id>_pose, _noarms (только для масок рук), _torso, _head, _head_blink,
_head_hurt, _head_joy, _open_hands. Старый tools/cut_hero.py (риг v1) не трогает.

Части (масштаб S, одна текстура = одна часть, всё в <out>/<id>_<часть>.png):
  torso        — torso (E2) выше линии подола; ноги ниже подола берутся из pose.
  collar       — передняя часть воротника из torso: то, что на pose лежит поверх шеи; рисуется над головой.
  head (+blink, hurt, joy) — голова с «пеньком» шеи (E3/E5–E7), уходит под collar.
  armL/armR: upper (рукав, верх продлён под наплечник, низ — под манжету), fore (манжета + наруч, над рукавом),
             hand (кулак из pose; open — ладонь из open_hands; верх продлён под ремешок наруча).
  legL/legR: thigh (штанина, верх продлён под подол, низ — в сапог), shin (сапог с отворотом, над штаниной).
Линии суставов (локоть, запястье, колено) — ломаные в px исходника в HEROES2; подол — по цвету каймы.
Пишет src/data/rig2/<id>.js: пивоты (px текстуры), at (сдвиг пивота части от пивота родителя, px текстуры), порядок.
Проверка совмещения правок с pose: сдвиг > 2 px — правка сдвигается обратно, в отчёт (печать) попадает сдвиг.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

sys.path.insert(0, os.path.dirname(__file__))
from cutout import cutout  # noqa: E402
from cut_hero import premult_resize, keep_big, nearest_fill, bilinear, bbox_of  # noqa: E402

# Линии — ломаные слева направо [(x, y), …] по исходнику 1024×1535; часть «ниже» линии — дальняя от плеча/бедра.
# L / R — экранные лево / право. Лицом вправо (3/4): L — ближняя рука и нога (рисуются поверх дальних).
HEROES2 = {
    'aren4': dict(
        S=0.44, hem=(1040, 1165), chin_y=420, arm_top_y=590,
        # локоть — верхний край манжеты (манжета — часть предплечья, лежит на рукаве); запястье — нижний край ремешка наруча
        # плечо — нижний край наплечника (накладка pad — торс выше линии в её пролёте по x, рисуется над рукавом)
        arms=dict(L=dict(shoulder=[(290, 648), (340, 638), (430, 652)], elbow=[(250, 703), (300, 703), (420, 740)], wrist=[(206, 893), (334, 868)]),
                  R=dict(shoulder=[(690, 650), (750, 652), (812, 640)], elbow=[(700, 746), (852, 699)], wrist=[(783, 903), (902, 883)])),
        knee=dict(L=[(300, 1173), (510, 1173)], R=[(530, 1173), (760, 1173)]),
        pad_h=130, shoulder_up=22, hip_up=55, ball=0.92,   # ball — радиус шарнира от полуширины части на линии сустава
    ),
    # Халдор (art_in/heroes/matched): куртка и штаны одного цвета — подол ломаной hem_line (низ куртки, ножны над ним);
    # E2 вернул торс С РУКАМИ — torso_from_noarms: в зоне рук торс берётся из noarms. open_hands нет (кулаки в касте).
    # Щит и плащ — отдельные картинки (не на канве pose): extras.
    'haldor5': dict(
        S=0.44, hem=(1060, 1140), chin_y=490, arm_top_y=620,
        hem_line=[(230, 1140), (330, 1118), (480, 1112), (500, 1106), (560, 1104), (575, 1086), (690, 1088), (700, 1104), (800, 1100)],
        torso_from_noarms=True,
        arms=dict(L=dict(shoulder=[(180, 678), (260, 674), (340, 674)], elbow=[(150, 742), (340, 778)], wrist=[(140, 905), (310, 885)]),
                  R=dict(shoulder=[(715, 674), (790, 674), (845, 670)], elbow=[(720, 810), (875, 748)], wrist=[(780, 902), (905, 898)])),
        knee=dict(L=[(290, 1170), (500, 1180)], R=[(550, 1178), (760, 1170)]),
        pad_h=150, shoulder_up=22, hip_up=55, ball=0.92,
        # щит: на дальнюю руку (R, к цели), центр в px исходника, диаметр, сжатие по x (3/4); плащ — за телом, канва pose
        shield=dict(file='art_in/heroes/haldor5_shield.png', center=(872, 842), d=330, sx=0.8, arm='R'),
        cape=dict(file='art_in/heroes/haldor5_cape.png', dx=0, dy=0),
    ),
    # Мира (art_in/leader/matched): как aren4 — второй облик лидера, тот же конфиг с её линиями (Л1c-1)
    'mira4': dict(
        S=0.44, hem=(1040, 1175), hem_rim=30, chin_y=440, arm_top_y=600,
        arms=dict(L=dict(shoulder=[(200, 640), (300, 655), (420, 645)], elbow=[(250, 712), (430, 700)], wrist=[(200, 885), (320, 893)]),
                  R=dict(shoulder=[(640, 645), (740, 652), (845, 632)], elbow=[(680, 728), (860, 705)], wrist=[(760, 882), (880, 890)])),
        knee=dict(L=[(190, 1218), (360, 1218)], R=[(400, 1218), (560, 1218)]),
        pad_h=130, shoulder_up=22, hip_up=55, ball=0.92,
    ),
    # Naia (art_in/heroes/matched) — архетип «подол» (Л1c-1): мантия до сапог. Торс — выше пояса (waist), подол — отдельная
    # часть ниже пояса (пивот — середина пояса, рантайм качает её пружиной); ноги — только сапоги (по цвету), шахта сапога
    # продлена под подол до колена, бедро — скрытая «штанина» (виден только при сильных позах). Рукав-колокол: предплечье
    # (нижний рукав + манжета) — ПОД рукавом (fore_under), тёмная изнанка колокола остаётся в рукаве. Волосы сзади
    # (E4, канва pose) — за всем телом, на пружине; посох — отдельная картинка, ребёнок кисти дальней руки (R).
    'naia5': dict(
        S=0.44, hem=(1280, 1340), chin_y=500, arm_top_y=640,
        robe=dict(waist=[(400, 788), (680, 784)], knee_y=1250, hip_y=1060, boot_y0=1280, arm_bottom=1000),
        fore_under=True, elbow_in=40, arm_diff=24,   # рука поверх волос: noarms дорисовал волосы похожего цвета
        arms=dict(L=dict(shoulder=[(310, 690), (370, 675), (450, 668)], elbow=[(240, 828), (340, 846)], wrist=[(220, 900), (330, 866)]),
                  R=dict(shoulder=[(640, 668), (700, 678), (730, 700)], elbow=[(680, 858), (800, 830)], wrist=[(740, 908), (840, 880)])),
        knee=dict(L=[(250, 1250), (480, 1250)], R=[(540, 1250), (760, 1250)]),
        pad_h=130, shoulder_up=22, hip_up=55, ball=0.92,
        hair_back=dict(file='art_in/heroes/naia5_hair_back.png'),
        # посох: длина (px исходника), хват — доля длины от верха, центр кулака, наклон (° по часовой: верх от тела)
        staff=dict(file='art_in/heroes/naia5_staff.png', length=1150, grip=0.55, center=(797, 930), angle=6, arm='R'),
    ),
}


def line_y(line, x):
    """y ломаной в столбцах x (снаружи — продолжение крайних отрезков)."""
    pts = np.array(line, float)
    x = np.asarray(x, float)
    if len(pts) == 2:
        (x0, y0), (x1, y1) = pts
        return y0 + (x - x0) * (y1 - y0) / (x1 - x0)
    return np.interp(x, pts[:, 0], pts[:, 1])


def below(line, shape):
    H, W = shape
    yl = line_y(line, np.arange(W))
    return np.arange(H)[:, None] >= yl[None, :]


def extend(rgb, M, cover, u, ext, gap=2.0, stretch=False, ball=None):
    """Продлить часть M за её край в направлении u (единичный вектор) на ext px, только внутри cover (cover уже
    сжат по внешнему силуэту, но не вдоль стыка с M). Цвета — зеркально от края внутрь части с повтором; stretch —
    растянуть цвет точки в gap px от края (для однотонной ткани: зеркало повторяет тени подола полосами).
    ball=(пивот, r) — «шарнир»: до плоскости пивота полоса, дальше только диск радиуса r вокруг пивота — при повороте
    скрытый конец не выходит углом из-под накрывающей детали."""
    H, W = M.shape
    ys, xs = np.nonzero(M)
    pts = np.stack([xs, ys], 1).astype(np.float64)
    c = pts.mean(0)
    v = np.array([-u[1], u[0]])
    s = (pts - c) @ u
    w = (pts - c) @ v
    wi = np.round(w).astype(int)
    wmin = wi.min()
    n = wi.max() - wmin + 1
    top = np.full(n, -1e9); bot = np.full(n, 1e9)
    np.maximum.at(top, wi - wmin, s)
    np.minimum.at(bot, wi - wmin, s)
    top[top < -1e8] = np.nan; bot[bot > 1e8] = np.nan
    topf = np.array([np.nanmax(top[max(0, i - 2):i + 3]) if np.isfinite(top[max(0, i - 2):i + 3]).any() else np.nan
                     for i in range(n)])
    gy, gx = np.mgrid[0:H, 0:W]
    ss = (gx - c[0]) * u[0] + (gy - c[1]) * u[1]
    ww = (gx - c[0]) * v[0] + (gy - c[1]) * v[1]
    wb = np.round(ww).astype(int) - wmin
    ok = (wb >= 0) & (wb < n)
    tp = np.full(M.shape, np.nan); bl = np.full(M.shape, np.nan)
    tp[ok] = topf[wb[ok]]
    bl[ok] = (topf - bot)[wb[ok]]
    dist = ss - tp
    # dist > -4: и щели у самого края (сглаженный край topf чуть выше настоящего) — иначе на стыке светлая нитка
    E = ok & np.isfinite(tp) & (dist > -4) & (dist <= ext) & cover & ~M
    if ball is not None:
        (bx, by), r = ball
        E &= (((gx - bx) * u[0] + (gy - by) * u[1]) <= 0) | ((gx - bx) ** 2 + (gy - by) ** 2 <= r * r)
    band = np.maximum(np.nan_to_num(bl, nan=8.0) - gap, 6.0)
    k = np.mod(dist + gap, 2 * band)
    back = np.where(k <= band, k, 2 * band - k)
    src_s = tp - (gap if stretch else back)
    sx = c[0] + src_s * u[0] + ww * v[0]
    sy = c[1] + src_s * u[1] + ww * v[1]
    F = nearest_fill(rgb, M)
    cols = np.zeros(M.shape + (3,), np.float32)
    cols[E] = bilinear(F, sy[E], sx[E])
    return E, cols


def inside(X, M, n=2):
    """X, сжатый на n px по внешнему краю, но не вдоль стыка с M (иначе между частью и продлением щель)."""
    return ndi.binary_erosion(X | M, iterations=n) & X


def line_half(line, M):
    """Половина длины отрезка линии внутри M (радиус «шарнира»)."""
    H, W = M.shape
    xs = np.arange(W)
    ys = np.round(line_y(line, xs)).astype(int)
    ok = (ys >= 0) & (ys < H)
    hit = np.zeros(W, bool)
    hit[ok] = M[ys[ok], xs[ok]]
    x = xs[hit]
    p0 = np.array([x.min(), line_y(line, x.min())]); p1 = np.array([x.max(), line_y(line, x.max())])
    return float(np.hypot(*(p1 - p0))) / 2


def axis_of(M):
    ys, xs = np.nonzero(M)
    pts = np.stack([xs, ys], 1).astype(np.float64)
    u = np.linalg.svd(pts - pts.mean(0), full_matrices=False)[2][0]
    return u if u[1] > 0 else -u                      # вниз по конечности


def line_center(line, M):
    """Середина отрезка линии, лежащего внутри маски M."""
    H, W = M.shape
    xs = np.arange(W)
    ys = np.round(line_y(line, xs)).astype(int)
    ok = (ys >= 0) & (ys < H)
    hit = np.zeros(W, bool)
    hit[ok] = M[ys[ok], xs[ok]]
    if not hit.any():
        raise SystemExit(f'линия {line} не пересекает часть')
    x = xs[hit].mean()
    return np.array([x, float(line_y(line, x))])


def comp_white(a):
    al = a[..., 3:4] / 255.0
    return a[..., :3] * al + 255 * (1 - al)


def best_shift(ref, mov, region, R=6):
    """Целочисленный сдвиг mov к ref по средней разнице цвета в region (на белом)."""
    r = comp_white(ref); m = comp_white(mov)
    ys, xs = np.nonzero(region)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    reg = region[y0:y1, x0:x1]
    rr = r[y0:y1, x0:x1]
    best = None
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1):
            mm = np.roll(m, (dy, dx), (0, 1))[y0:y1, x0:x1]
            d = float(np.abs(mm - rr).mean(2)[reg].mean())
            if best is None or d < best[0]:
                best = (d, dy, dx)
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('hero')
    ap.add_argument('--in', dest='src', default='art_in/leader/matched')
    ap.add_argument('--out', default='assets/rig2_test')
    ap.add_argument('--rig-out', default='src/data/rig2')
    ap.add_argument('--debug', default=None)
    a = ap.parse_args()
    cfg = HEROES2[a.hero]
    S = cfg['S']
    os.makedirs(a.out, exist_ok=True)

    def load(name, path=None):
        im, _, _, _ = cutout(path or os.path.join(a.src, f'{a.hero}_{name}.png'))
        arr = np.asarray(im).astype(np.float32).copy()
        # cutout.py заливает мелкие замкнутые просветы фона белым — крупные белые пятна убрать (блики глаз остаются)
        white = (arr[..., :3].min(axis=2) >= 238) & (arr[..., 3] > 0)
        lab_, n_ = ndi.label(white)
        if n_:
            sz_ = ndi.sum(white, lab_, range(1, n_ + 1))
            big_ = np.isin(lab_, [i + 1 for i, v in enumerate(sz_) if v > 80])
            arr[ndi.binary_dilation(big_, iterations=1), 3] = 0
        return arr

    names = ['pose', 'noarms', 'torso', 'head', 'head_blink', 'head_hurt', 'head_joy', 'open_hands']
    if not os.path.exists(os.path.join(a.src, f'{a.hero}_open_hands.png')):
        names.remove('open_hands')
        print('open_hands нет — без открытых ладоней')
    img = {n: load(n) for n in names}
    H, W = img['pose'].shape[:2]
    for n in names:
        if img[n].shape[:2] != (H, W):
            raise SystemExit(f'{n}: другой размер канвы {img[n].shape[:2]} ≠ {(H, W)}')
    gy, gx = np.mgrid[0:H, 0:W]
    P = img['pose']
    pa = P[..., 3] > 128

    # --- 1. совмещение правок: с чем сравнивать и в какой области (то, что правка обязана сохранить)
    na0 = img['noarms'][..., 3] > 128
    arms0 = pa & ~ndi.binary_dilation(na0, iterations=6)
    no_arms_zone = ~ndi.binary_dilation(arms0, iterations=10)
    hm0 = img['head'][..., 3] > 128
    checks = [
        ('noarms', 'pose', ndi.binary_dilation(pa | na0, iterations=4) & no_arms_zone & ((gy < cfg['chin_y']) | (gy > cfg['hem'][1]))),
        ('torso', 'pose', ndi.binary_dilation((img['torso'][..., 3] > 128) | na0, iterations=4) & (gy > cfg['chin_y'] + 140) & no_arms_zone),
        ('head', 'pose', ndi.binary_dilation(hm0, iterations=4) & (gy < cfg['chin_y'] - 90)),
        ('head_blink', 'head', ndi.binary_dilation(hm0, iterations=4) & (gy < cfg['chin_y'] - 190)),
        ('head_hurt', 'head', ndi.binary_dilation(hm0, iterations=4) & (gy < cfg['chin_y'] - 190)),
        ('head_joy', 'head', ndi.binary_dilation(hm0, iterations=4) & (gy < cfg['chin_y'] - 190)),
        ('open_hands', 'pose', ndi.binary_dilation(pa, iterations=4) & ~ndi.binary_dilation(arms0 & (gy > 850), iterations=12)),
    ]
    align = {}
    for mov, ref, region in checks:
        if mov not in img:
            continue
        d, dy, dx = best_shift(img[ref], img[mov], region)
        d0 = float(np.abs(comp_white(img[ref]) - comp_white(img[mov])).mean(2)[region].mean())
        shifted = max(abs(dx), abs(dy)) > 2
        if shifted:
            img[mov] = np.roll(img[mov], (dy, dx), (0, 1))
        align[mov] = dict(to=ref, dx=dx, dy=dy, diff=round(d0, 2), diff_best=round(d, 2), fixed=shifted)
        print(f'align {mov:11s} → {ref:7s}: сдвиг ({dx:+d},{dy:+d}) px, разница {d0:.2f} → {d:.2f}' + ('  ВЫРОВНЕНО' if shifted else ''))

    prgb = P[..., :3]
    pal = P[..., 3]
    T = img['torso']; ta = T[..., 3]
    na = img['noarms'][..., 3]

    # --- 2. подол: нижний край кремовой/оливковой ткани туники по столбцам (как в v1)
    robe = cfg.get('robe')
    if robe:                         # «подол»: торс режется по поясу, всё ниже — часть skirt (см. 5р)
        cut = line_y(robe['waist'], np.arange(W))
    elif 'hem_line' in cfg:          # подол задан ломаной (ткань куртки и штанов одного цвета)
        cut = line_y(cfg['hem_line'], np.arange(W))
    else:
        r0, r1 = cfg['hem']
        cr, cg = T[..., 0], T[..., 1]
        cream = (ta > 200) & (cr > 90) & (cg >= 0.74 * cr)
        cut = np.full(W, np.nan)
        for x in range(W):
            ys = np.nonzero(cream[r0:r1, x])[0]
            if len(ys):
                cut[x] = r0 + ys.max() + 1
        good = np.nonzero(np.isfinite(cut))[0]
        cut = ndi.median_filter(np.interp(np.arange(W), good, cut[good]), size=9, mode='nearest')
        # hem_rim: под кремом — светло-коричневая кайма-изнанка подола (у Миры); тёмная штанина (r < 112) — уже не подол
        for x in range(W) if cfg.get('hem_rim') else ():
            y = int(round(cut[x]))
            while y < cut[x] + cfg['hem_rim'] and y < H and ta[y, x] > 128 and T[y, x, 0] >= 112:
                y += 1
            cut[x] = y
        if cfg.get('hem_rim'):
            cut = ndi.grey_closing(ndi.median_filter(cut, size=5, mode='nearest'), size=13, mode='nearest')   # узкие провалы (щель между полами)
    hem_below = gy >= np.round(cut).astype(int)[None, :]
    arm_cut = (gy > robe['arm_bottom']) if robe else hem_below     # руки ищем выше этой границы

    # --- руки: pose минус noarms — вне его силуэта и там, где noarms дорисовал бок куртки на месте рукава (цвет другой)
    nm = ndi.binary_erosion(na > 128, iterations=2)
    nrgb = img['noarms'][..., :3]

    def arm_masks(X):
        xa = X[..., 3] > 128
        rp = xa & (na > 128) & (np.abs(X[..., :3] - nrgb).max(2) > cfg.get('arm_diff', 40))
        if cfg.get('arm_diff'):      # рука поверх волос (Naia): разница с noarms местами мала — порог ниже, дырки закрыть
            rp = ndi.binary_fill_holes(ndi.binary_closing(rp, iterations=4))
        repainted = ndi.binary_opening(rp, iterations=3)
        A = ndi.binary_opening((xa & ~nm) | repainted, iterations=4) & ~arm_cut & (gy >= cfg['arm_top_y'])
        cs = keep_big(A, 2)
        assert len(cs) == 2, 'не нашёл две руки'
        cs.sort(key=lambda m: np.nonzero(m)[1].mean())
        return cs
    comps = arm_masks(P)
    if cfg.get('torso_from_noarms'):
        # E2 оставил руки: в зоне рук (с запасом) торс = noarms (бока куртки дорисованы E1, наплечники пустые изнутри)
        zone_a = ndi.binary_dilation(comps[0] | comps[1], iterations=8)
        T = T.copy(); T[zone_a] = img['noarms'][zone_a]
        img['torso'] = T
        ta = T[..., 3]
        print('torso: зона рук взята из noarms (E2 вернул торс с руками)')
    torso_m = (ta > 20) & ~hem_below

    parts = {}   # key → dict(rgb, alpha, pivot(src), parent, under)

    def part(key, rgb, alpha, pivot, parent, alt_of=None):
        parts[key] = dict(rgb=rgb, alpha=alpha, pivot=np.asarray(pivot, float), parent=parent, alt_of=alt_of)

    # --- 3. голова и воротник
    Hd = img['head']
    hm = Hd[..., 3] > 128
    chin = cfg['chin_y']
    d_head = np.abs(prgb - Hd[..., :3]).max(2)
    d_torso = np.abs(prgb - T[..., :3]).max(2)
    stump = hm & (gy > chin)
    zone = ndi.binary_dilation(stump, iterations=14) & (gy > chin)
    pose_torso = (pal > 128) & (ta > 128) & (d_torso + 4 < d_head)
    collar_m = (ta > 20) & zone & ((hm & pose_torso) | (~hm & pose_torso))
    collar_m = ndi.binary_opening(collar_m, iterations=1)
    collar_m = ndi.binary_closing(collar_m, iterations=2) & (ta > 20)
    # пивот шеи: центр «пенька» на уровне верха воротника над ним
    cols_ = np.nonzero(stump.any(0))[0]
    top_c = np.array([np.nonzero(collar_m[:, x] & stump[:, x])[0].min() if (collar_m[:, x] & stump[:, x]).any() else np.nan for x in cols_])
    neck_y = float(np.nanmedian(top_c)) + 12
    row = np.nonzero(hm[int(neck_y)])[0]
    neck = np.array([(row.min() + row.max()) / 2, neck_y])

    # --- 4. руки (маски comps — выше, у подола)
    O = img.get('open_hands')
    Ao = arm_masks(O) if O is not None else [None, None]
    arm_pts = {}
    for side, M, Mo in zip(('L', 'R'), comps, Ao):
        L = cfg['arms'][side]
        el = below(L['elbow'], (H, W)); wr = below(L['wrist'], (H, W))
        if cfg.get('fore_under'):
            # рукав-колокол (Naia): линии локтя и запястья — только в своём пролёте по x (рука по диагонали, иначе их
            # продолжение режет колокол); тёмная изнанка колокола — часть рукава, предплечье — только светлый нижний рукав
            span = lambda ln: (gx >= ln[0][0] - 10) & (gx <= ln[-1][0] + 10)  # noqa: E731
            el &= span(L['elbow']); wr &= span(L['wrist'])
            dark = (prgb.max(2) < 160) & ((prgb[..., 0] - prgb[..., 2]) < 45)
            ha = keep_big(M & wr, 1)[0]
            fo = keep_big(ndi.binary_opening(M & el & ~wr & ~dark, iterations=2), 1)[0]
            up_src = M & ~fo & ~ha
        else:
            fo = M & el & ~wr
            ha = M & wr
            up_src = M & ~el
        # без полоски края наплечника (у noarms наплечник чуть уже, край с pose попадает в «руку»)
        up = keep_big(ndi.binary_opening(up_src & below(L['shoulder'], (H, W)), iterations=6), 1)[0]
        u = axis_of(M)                                   # вниз по руке
        # верх рукава — под наплечник: только в пролёте линии плеча и не выше pad_h (бок куртки рядом — не накладка)
        sl = L['shoulder']
        # (+ полоса до 25 px ниже линии: тёмная внутренность наплечника над рукавом — тоже накладка, иначе дырка в руке)
        sly = line_y(sl, np.arange(W))[None, :]
        padzone = (gx >= sl[0][0]) & (gx <= sl[-1][0]) & (gy >= sly - cfg['pad_h']) & (gy <= sly + 25) & (ta > 20) & ~up
        upd = ndi.binary_dilation(up, iterations=8)
        sh = line_center(sl, upd) + (-u) * cfg['shoulder_up']
        # рука по диагонали (Naia): продолжение линии задевает рукав — центр берём по своей части (предплечье / кисть)
        if cfg.get('fore_under'):
            # центр сустава — середина полосы ±5 px у своей линии в своей части (предплечье / кисть);
            # локоть — глубже в колокол на elbow_in px, иначе на сгибе предплечье выходит из рукава целиком
            def near_c(ln, X):
                ys_, xs_ = np.nonzero(X & (np.abs(gy - line_y(ln, gx)) <= 5))
                return np.array([(xs_.min() + xs_.max()) / 2, ys_.mean()])
            elbow = near_c(L['elbow'], fo | ha) - u * cfg.get('elbow_in', 0)
            wrist = near_c(L['wrist'], fo | ha)
        else:
            elbow = line_center(L['elbow'], M)
            wrist = line_center(L['wrist'], M)
        E1, c1 = extend(prgb, up, inside(padzone, up), -u, 400, gap=6, ball=(sh, line_half(sl, upd) * cfg['ball']))
        r_el = line_half(L['elbow'], up | fo) * cfg['ball']
        rgb_u = prgb.copy(); rgb_u[E1] = c1[E1]
        al_u = np.where(up, pal, 0); al_u[E1] = 255
        rgb_f = prgb.copy(); al_f = np.where(fo, pal, 0)
        if cfg.get('fore_under'):
            # верх предплечья — внутрь колокола рукава (рукав рисуется над ним, шарнир вокруг локтя)
            Ef, cf = extend(prgb, fo, inside(up, fo), -u, 400, gap=4, ball=(elbow, r_el))
            rgb_f[Ef] = cf[Ef]; al_f[Ef] = 255
        else:
            # низ рукава — под манжету (шарнир вокруг локтя)
            E2, c2 = extend(prgb, up, inside(fo, up), u, 400, gap=4, ball=(elbow, r_el))
            rgb_u[E2] = c2[E2]; al_u[E2] = 255
        part(f'arm{side}_upper', rgb_u, al_u, sh, 'torso')
        # наплечник: то, что на pose закрывает верх рукава (торс над продлением E1), рисуется над рукой
        pad = padzone & ~ndi.binary_dilation(M & ~up, iterations=0 or 1)   # весь наплечник: шарнир при повороте под ним
        part(f'pad{side}', T[..., :3], np.where(pad, ta, 0), sh, 'torso')
        part(f'arm{side}_fore', rgb_f, al_f, elbow, f'arm{side}_upper')
        # кулак и ладонь: верх — под ремешок наруча
        r_wr = line_half(L['wrist'], ha | fo) * cfg['ball']
        E3, c3 = extend(prgb, ha, inside(fo, ha), -u, 400, ball=(wrist, r_wr))
        rgb_h = prgb.copy(); rgb_h[E3] = c3[E3]
        al_h = np.where(ha, pal, 0); al_h[E3] = 255
        part(f'arm{side}_hand', rgb_h, al_h, wrist, f'arm{side}_fore')
        if O is not None:
            ho = Mo & wr
            E4, c4 = extend(O[..., :3], ho, inside(fo, ho), -u, 400, ball=(wrist, r_wr))
            rgb_o = O[..., :3].copy(); rgb_o[E4] = c4[E4]
            al_o = np.where(ho, O[..., 3], 0); al_o[E4] = 255
            part(f'arm{side}_hand_open', rgb_o, al_o, wrist, f'arm{side}_fore', alt_of=f'arm{side}_hand')
        arm_pts[side] = dict(shoulder=sh, elbow=elbow, wrist=wrist,
                             len_upper=float(np.hypot(*(elbow - sh))), len_fore=float(np.hypot(*(wrist - elbow))))

    # --- 5. ноги: pose ниже подола, по линии колена
    if robe:
        # --- 5р. «подол»: сапоги по цвету (коричневые, ниже boot_y0); шахта сапога продлена вверх под подол до колена,
        # бедро — скрытая «штанина» (капсула тёмного цвета сапога); подол — torso ниже пояса без сапог, пивот — пояс
        def bootc(X, al):
            r_, g_, b_ = X[..., 0], X[..., 1], X[..., 2]
            return (al > 128) & (gy > robe['boot_y0']) & (r_ > g_) & (g_ > b_) & (g_ < 0.72 * r_) & (r_ < 215)
        bm = keep_big(ndi.binary_opening(bootc(prgb, pal), iterations=2), 2, 3000)
        assert len(bm) == 2, 'не нашёл два сапога'
        bm.sort(key=lambda m: np.nonzero(m)[1].mean())
        hip_y, ky = float(robe['hip_y']), float(robe['knee_y'])
        leg_pts = {}
        for side, M in zip('LR', bm):
            top = np.nonzero(M.any(1))[0].min()
            xs_ = np.nonzero(M[top:top + 40].any(0))[0]
            cx_, half = (xs_.min() + xs_.max()) / 2, (xs_.max() - xs_.min()) / 2
            knee, hip = np.array([cx_, ky]), np.array([cx_, hip_y])
            cover = (np.abs(gx - cx_) <= half + 2) & (gy >= ky - half) & (gy <= top + 20)
            Eb, cb = extend(prgb, M, cover, np.array([0.0, -1.0]), 400, gap=10, stretch=True, ball=(knee, half * 0.95))
            rgb_s = prgb.copy(); rgb_s[Eb] = cb[Eb]
            al_s = np.where(M, pal, 0); al_s[Eb] = 255
            w_ = half * 0.8
            tm = ((np.abs(gx - cx_) <= w_) & (gy >= hip_y) & (gy <= ky)) | ((gx - cx_) ** 2 + (gy - hip_y) ** 2 <= w_ * w_) \
                | ((gx - cx_) ** 2 + (gy - ky) ** 2 <= w_ * w_)
            rgb_t = np.zeros_like(prgb); rgb_t[...] = np.median(prgb[M], axis=0) * 0.55
            part(f'leg{side}_thigh', rgb_t, np.where(tm, 255, 0), hip, 'root')
            part(f'leg{side}_shin', rgb_s, al_s, knee, f'leg{side}_thigh')
            leg_pts[side] = dict(knee=knee, hip=hip, boot_top=float(top), len_thigh=ky - hip_y)
        split = int((leg_pts['L']['knee'][0] + leg_pts['R']['knee'][0]) / 2)
        waist_c = line_center(robe['waist'], ta > 128)
        sk = (ta > 20) & hem_below & ~ndi.binary_dilation(bootc(T[..., :3], ta), iterations=2)
        # верх подола — под пояс на 40 px (торс рисуется над ним): при качании подола у пояса не открывается щель
        Es, cs_ = extend(T[..., :3], sk, inside(torso_m, sk), np.array([0.0, -1.0]), 40, gap=6)
        rgb_k = T[..., :3].copy(); rgb_k[Es] = cs_[Es]
        al_k = np.where(sk, ta, 0); al_k[Es] = 255
        part('skirt', rgb_k, al_k, waist_c, 'root')
    else:
        lx0, lx1 = 200, 840
        legM = pa & hem_below & (gx > lx0) & (gx < lx1)
        for c_ in comps:
            legM &= ~c_
        legM = ndi.binary_opening(legM, iterations=2)
        band = ~(pal[cfg['hem'][1]:cfg['hem'][1] + 250] > 20)[:, 430:620]
        score = band.sum(0)
        split = 430 + int(np.nonzero(score >= score.max() - 3)[0].mean())
        leg_pts = {}
        for side, sel in (('L', gx < split), ('R', gx >= split)):
            M = keep_big(legM & sel, 1, 3000)[0]
            kn = below(cfg['knee'][side], (H, W))
            # верхние 4 px под подолом — кромка подола с pose (кремовая): в штанину не берём, иначе её тянет в продление
            th = M & ~kn & (gy >= np.round(cut).astype(int)[None, :] + 4)
            xs_ = np.nonzero(th.any(0))[0]
            leg_pts[side] = dict(M=M, th=th, sn=M & kn, knee=line_center(cfg['knee'][side], M),
                                 hem=float(np.median([np.nonzero(th[:, x])[0].min() for x in xs_])))
        hip_y = (leg_pts['L']['hem'] + leg_pts['R']['hem']) / 2 - cfg['hip_up']
        for side in ('L', 'R'):
            lp = leg_pts[side]
            th, sn, knee = lp.pop('th'), lp.pop('sn'), lp['knee']
            lp.pop('M')
            hip = np.array([knee[0], hip_y])
            r_leg = line_half(cfg['knee'][side], th | sn) * cfg['ball']
            # верх штанины — под подол (шарнир вокруг бедра), низ — в сапог (шарнир вокруг колена)
            Et, ct = extend(prgb, th, inside(torso_m | (gy < np.round(cut).astype(int)[None, :] + 4), th), np.array([0.0, -1.0]), 400, gap=16, stretch=True, ball=(hip, r_leg))
            ct[Et] = np.median(prgb[ndi.binary_erosion(th, iterations=6)], axis=0)   # под подолом — ровный цвет штанины
            Eb, cb = extend(prgb, th, inside(sn, th), np.array([0.0, 1.0]), 400, gap=4, ball=(knee, r_leg))
            rgb_t = prgb.copy(); rgb_t[Et] = ct[Et]; rgb_t[Eb] = cb[Eb]
            al_t = np.where(th, pal, 0); al_t[Et | Eb] = 255
            part(f'leg{side}_thigh', rgb_t, al_t, hip, 'root')
            part(f'leg{side}_shin', prgb, np.where(sn, pal, 0), knee, f'leg{side}_thigh')
            lp['hip'] = hip
            lp['len_thigh'] = float(knee[1] - hip_y)

    # опора и торс
    ys, xs = np.nonzero(pa)
    foot = np.array([(xs[ys > ys.max() - 60].min() + xs[ys > ys.max() - 60].max()) / 2, ys.max() - 4.0])
    hipc = waist_c if robe else np.array([(leg_pts['L']['hip'][0] + leg_pts['R']['hip'][0]) / 2, hip_y])
    for side in ('L', 'R'):
        leg_pts[side]['len_shin'] = float(foot[1] - leg_pts[side]['knee'][1])
    part('torso', T[..., :3], np.where(torso_m, ta, 0), hipc, 'root')
    part('head', Hd[..., :3], Hd[..., 3], neck, 'torso')
    for emo in ('blink', 'hurt', 'joy'):
        X = img[f'head_{emo}']
        part(f'head_{emo}', X[..., :3], X[..., 3], neck, 'torso', alt_of='head')
    part('collar', T[..., :3], np.where(collar_m, ta, 0), neck, 'torso')

    # --- 5б. щит и плащ — отдельные картинки (своя канва): щит вписываем в канву pose по центру/диаметру из cfg,
    # плащ — на канве pose как есть (сдвиг dx, dy), за телом; его пивот = пивот торса (рантайм копирует позу торса)
    if 'shield' in cfg:
        sc_ = cfg['shield']
        Sh = load('shield', sc_['file'])
        box_ = bbox_of(Sh[..., 3])
        d_ = sc_['d']
        sim = premult_resize(Image.fromarray(np.clip(Sh, 0, 255).astype(np.uint8)).crop(box_), 1.0)
        sim = sim.resize((round(d_ * sc_['sx']), d_), Image.LANCZOS)
        cx, cy = sc_['center']
        canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        canvas.alpha_composite(sim, (round(cx - sim.width / 2), round(cy - sim.height / 2)))
        Sa = np.asarray(canvas).astype(np.float32)
        part('shield', Sa[..., :3], Sa[..., 3], (cx, cy), f"arm{sc_['arm']}_fore")
    if 'cape' in cfg:
        cc_ = cfg['cape']
        Ca = load('cape', cc_['file'])
        if Ca.shape[:2] != (H, W):
            raise SystemExit(f'cape: другой размер канвы {Ca.shape[:2]}')
        Ca = np.roll(Ca, (cc_['dy'], cc_['dx']), (0, 1))
        part('cape', Ca[..., :3], Ca[..., 3], hipc, 'root')
    # волосы сзади (E4, канва pose): за всем телом; пивот — шея, рантайм ставит их по позе торса и головы + пружина
    if 'hair_back' in cfg:
        Hb = load('hair_back', cfg['hair_back']['file'])
        if Hb.shape[:2] != (H, W):
            raise SystemExit(f'hair_back: другой размер канвы {Hb.shape[:2]}')
        reg = (Hb[..., 3] > 128) & pa & ~ndi.binary_dilation(hm | (ta > 20) | comps[0] | comps[1], iterations=6)
        d, dy, dx = best_shift(P, Hb, reg)
        d0 = float(np.abs(comp_white(P) - comp_white(Hb)).mean(2)[reg].mean())
        shifted = max(abs(dx), abs(dy)) > 2
        if shifted:
            Hb = np.roll(Hb, (dy, dx), (0, 1))
        align['hair_back'] = dict(to='pose', dx=dx, dy=dy, diff=round(d0, 2), diff_best=round(d, 2), fixed=shifted)
        print(f'align hair_back   → pose   : сдвиг ({dx:+d},{dy:+d}) px, разница {d0:.2f} → {d:.2f}' + ('  ВЫРОВНЕНО' if shifted else ''))
        part('hair_back', Hb[..., :3], Hb[..., 3], neck, 'root')
    # посох: отдельная картинка (вертикально); длина и хват из cfg, точка хвата — в центр кулака, наклон — по часовой
    if 'staff' in cfg:
        st = cfg['staff']
        Sf = load('staff', st['file'])
        sim = Image.fromarray(np.clip(Sf, 0, 255).astype(np.uint8)).crop(bbox_of(Sf[..., 3]))
        sim = premult_resize(sim, st['length'] / sim.height)
        sa_ = np.asarray(sim)[..., 3]
        gyy = int(round(st['grip'] * sim.height))
        row = np.nonzero(sa_[gyy] > 128)[0]
        gxx = (row.min() + row.max()) / 2
        cx, cy = st['center']
        canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        canvas.alpha_composite(sim, (int(round(cx - gxx)), int(round(cy - gyy))))
        canvas = canvas.convert('RGBa').rotate(-st['angle'], resample=Image.BICUBIC, center=(cx, cy)).convert('RGBA')
        Sa = np.asarray(canvas).astype(np.float32)
        part('staff', Sa[..., :3], Sa[..., 3], (cx, cy), f"arm{st['arm']}_hand")

    # --- 6. сохранение
    pivots_src = {'root': foot}
    for k, p in parts.items():
        pivots_src[k] = p['pivot']
    meta = {}
    for key, p in parts.items():
        rgba = np.zeros((H, W, 4), np.uint8)
        rgba[..., :3] = np.clip(p['rgb'], 0, 255).astype(np.uint8)
        al = np.clip(p['alpha'], 0, 255)
        lab_, n_ = ndi.label(al > 0)                  # островки — убрать
        if n_ > 1:
            sz_ = ndi.sum(al > 0, lab_, range(1, n_ + 1))
            keep = [i + 1 for i, v in enumerate(sz_) if v >= max(60, 0.02 * sz_.max())]
            al = np.where(np.isin(lab_, keep), al, 0)
        rgba[..., 3] = al.astype(np.uint8)
        box = bbox_of(rgba[..., 3])
        small = premult_resize(Image.fromarray(rgba).crop(box), S)
        name = f'{a.hero}_{key}'
        small.save(os.path.join(a.out, name + '.png'))
        pv = p['pivot']
        parent = p['parent']
        meta[key] = dict(texture=name, size=list(small.size), box=[int(v) for v in box],
                         pivot=[round((pv[0] - box[0]) * S, 1), round((pv[1] - box[1]) * S, 1)],
                         parent=parent, at=[round((pv[0] - pivots_src[parent][0]) * S, 1), round((pv[1] - pivots_src[parent][1]) * S, 1)],
                         **({'altOf': p['alt_of']} if p['alt_of'] else {}))
    premult_resize(Image.fromarray(np.clip(P, 0, 255).astype(np.uint8)), S).save(os.path.join(a.out, f'{a.hero}_ref.png'))

    # порядок отрисовки внутри каждого родителя ('self' — его собственная картинка); L — ближние рука и нога
    draw = dict(root=['legR_thigh', 'legL_thigh', 'torso'],
                legR_thigh=['self', 'legR_shin'], legL_thigh=['self', 'legL_shin'],
                torso=['self', 'armR_upper', 'padR', 'armL_upper', 'padL', 'head', 'collar'],
                armR_upper=['self', 'armR_fore'], armL_upper=['self', 'armL_fore'],
                armR_fore=['armR_hand', 'self'], armL_fore=['armL_hand', 'self'])
    if robe:
        draw['root'] = ['legR_thigh', 'legL_thigh', 'skirt', 'torso']
    if cfg.get('fore_under'):          # рукав-колокол над предплечьем
        for sd in 'LR':
            draw[f'arm{sd}_upper'] = [f'arm{sd}_fore', 'self']
    if 'staff' in parts:               # посох за кулаком
        draw[parts['staff']['parent']] = ['staff', 'self']
    if 'hair_back' in parts:
        draw['root'] = ['hair_back'] + draw['root']
    if 'cape' in parts:
        draw['root'] = ['cape'] + draw['root']
    if 'shield' in parts:
        draw[parts['shield']['parent']] = draw[parts['shield']['parent']] + ['shield']
    sc = lambda v: round(float(v) * S, 1)  # noqa: E731
    data = dict(
        id=a.hero, S=S, dir=a.out.replace('\\', '/') + '/',
        ref=dict(texture=f'{a.hero}_ref', foot=[sc(foot[0]), sc(foot[1])]),
        draw=draw, parts=meta,
        lengths=dict(upper=sc(np.mean([arm_pts[s]['len_upper'] for s in 'LR'])), fore=sc(np.mean([arm_pts[s]['len_fore'] for s in 'LR'])),
                     thigh=sc(np.mean([leg_pts[s]['len_thigh'] for s in 'LR'])), shin=sc(np.mean([leg_pts[s]['len_shin'] for s in 'LR']))),
        height=sc(foot[1] - ys.min()), align=align,
    )
    os.makedirs(a.rig_out, exist_ok=True)
    path = os.path.join(a.rig_out, f'{a.hero}.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(f'// Сгенерировано: python tools/cut_hero2.py {a.hero}. Не править руками — перезапустить команду.\n')
        f.write(f'export default {json.dumps(data, ensure_ascii=False, indent=1)};\n')
    print('rig2 →', path)
    print(json.dumps(dict(neck=neck.tolist(), hipc=hipc.tolist(), foot=foot.tolist(), split=split,
                          arms={s: {k: (v.tolist() if hasattr(v, 'tolist') else round(v, 1)) for k, v in d.items()} for s, d in arm_pts.items()},
                          legs={s: {k: (v.tolist() if hasattr(v, 'tolist') else round(v, 1)) for k, v in d.items()} for s, d in leg_pts.items()},
                          lengths=data['lengths']), ensure_ascii=False))

    if a.debug:
        debug_out(a, data, parts, P, H, W, cfg, cut)


def debug_out(a, data, parts, P, H, W, cfg, cut):
    """Сборка в покое против pose: карта разницы; части на сером; линии разреза поверх pose."""
    from PIL import ImageDraw
    os.makedirs(a.debug, exist_ok=True)
    S = data['S']

    def big(key):
        m = data['parts'][key]
        im = Image.open(os.path.join(a.out, m['texture'] + '.png'))
        return im.resize((round(im.width / S), round(im.height / S)), Image.LANCZOS), m['box']

    # порядок как в рантайме (data.draw)
    def walk(node):
        for k in data['draw'].get(node, ['self']):
            if k == 'self':
                yield node
            else:
                yield from walk(k)
    seq = [k for k in walk('root') if k != 'root']
    for bgc, name in (((255, 255, 255, 255), 'assembled'), ((110, 110, 150, 255), 'parts')):
        bg = Image.new('RGBA', (W, H), bgc)
        for k in seq:
            im, box = big(k)
            bg.alpha_composite(im, (box[0], box[1]))
        bg.convert('RGB').save(os.path.join(a.debug, f'{a.hero}_{name}.png'))
        if name == 'assembled':
            if any(k in ('shield', 'cape', 'staff') for k in seq):   # на pose их нет — разница без них
                bg = Image.new('RGBA', (W, H), bgc)
                for k in seq:
                    if k not in ('shield', 'cape', 'staff'):
                        im, box = big(k)
                        bg.alpha_composite(im, (box[0], box[1]))
            pose = Image.new('RGBA', (W, H), (255, 255, 255, 255)); pose.alpha_composite(Image.fromarray(np.clip(P, 0, 255).astype(np.uint8)))
            d = np.abs(np.asarray(bg.convert('RGB')).astype(int) - np.asarray(pose.convert('RGB')).astype(int)).max(axis=2)
            Image.fromarray(np.clip(d * 4, 0, 255).astype(np.uint8)).save(os.path.join(a.debug, f'{a.hero}_diff.png'))
            pm = P[..., 3] > 128
            print('mean diff in char area', round(float(d[pm].mean()), 2), '| px с разницей > 40:', int((d[pm] > 40).sum()))
    # линии
    im = Image.fromarray(np.clip(P, 0, 255).astype(np.uint8)).convert('RGB')
    dr = ImageDraw.Draw(im)
    for side in 'LR':
        for k in ('elbow', 'wrist'):
            dr.line(cfg['arms'][side][k], fill=(255, 0, 0), width=2)
        dr.line(cfg['knee'][side], fill=(255, 0, 0), width=2)
    dr.line([(x, cut[x]) for x in range(0, W, 4)], fill=(0, 120, 255), width=2)
    for k, m in data['parts'].items():
        if m.get('altOf'):
            continue
        px = m['box'][0] + m['pivot'][0] / S; py = m['box'][1] + m['pivot'][1] / S
        dr.ellipse([px - 6, py - 6, px + 6, py + 6], outline=(0, 200, 0), width=3)
    im.save(os.path.join(a.debug, f'{a.hero}_lines.png'))


if __name__ == '__main__':
    main()
