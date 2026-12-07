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
    # Wren (art_in/heroes/matched) — маг (Л1c-2). Юбка из перьев с рваным краем поверх бёдер: подол не линией, а по цвету
    # (skirt_purple: ниже y0 фиолетовое (b − g > db) в torso — юбка, остальное — ноги). Рукав-волан над голой рукой и
    # перчаткой — как колокол Naia (fore_under), но перчатка тёмная: из предплечья исключается фиолетовое (волан), не тёмное.
    # Гримуар — отдельные картинки closed/open, парит у дальнего плеча (ребёнок root, за телом).
    'wren': dict(
        S=0.44, hem=(950, 1130), chin_y=410, arm_top_y=590,
        skirt_purple=dict(y0=950, db=11),
        fore_under=True, fore_excl='purple', elbow_in=30,
        arms=dict(L=dict(shoulder=[(280, 598), (330, 602), (380, 592)], elbow=[(180, 714), (380, 746)], wrist=[(180, 851), (310, 868)]),
                  R=dict(shoulder=[(680, 602), (725, 602), (760, 592)], elbow=[(660, 745), (870, 722)], wrist=[(745, 868), (870, 852)])),
        knee=dict(L=[(320, 1190), (470, 1190)], R=[(530, 1200), (690, 1200)]),
        pad_h=120, shoulder_up=22, hip_up=55, ball=0.92,
        # гримуар: ширина закрытого (px исходника), центр; open — тот же масштаб (одна канва у обеих картинок)
        grimoire=dict(closed='art_in/heroes/wren_grimoire_closed.png', open='art_in/heroes/wren_grimoire_open.png',
                      width=230, center=(875, 545)),
    ),
    # Thorne (art_in/heroes/matched) — лучник (Л1c-2): тело как у Арена (подол туники — ломаной, ткань и штаны рядом по
    # цвету), накладка плеча — листья мантии. Лук — отдельная картинка без тетивы, ребёнок кисти дальней руки (R), как посох;
    # bow_alt — альтернатива (подмена текстуры). Концы лука (tips) — в данных: тетива рисуется кодом.
    'thorne': dict(
        S=0.44, hem=(1060, 1140), chin_y=500, arm_top_y=600,
        hem_line=[(255, 1090), (300, 1108), (430, 1095), (470, 1135), (530, 1140), (600, 1135), (660, 1115), (720, 1100), (760, 1060)],
        arms=dict(L=dict(shoulder=[(170, 650), (250, 628), (340, 640)], elbow=[(155, 680), (335, 692)], wrist=[(140, 908), (270, 912)]),
                  R=dict(shoulder=[(700, 640), (780, 628), (855, 650)], elbow=[(700, 682), (858, 680)], wrist=[(775, 910), (890, 905)])),
        knee=dict(L=[(260, 1170), (470, 1170)], R=[(520, 1180), (735, 1175)]),
        pad_h=150, shoulder_up=22, hip_up=55, ball=0.92,
        bow=dict(file='art_in/heroes/thorne_bow.png', length=1000, grip=0.495, center=(832, 958), angle=0, arm='R'),
        bow_alt=dict(file='art_in/heroes/thorne_bow_alt.png', length=1000, grip=0.503, center=(832, 958), angle=0, arm='R'),
    ),
    # Vaelion (art_in/heroes/matched, фон серый #A0A0A0 — cutout берёт фон с краёв) — «подол» как Naia (Л1c-5).
    # Сапоги серебряные (по цвету как кайма подола и фон) — режутся геометрией: robe.boots — ниже ломаной line в своём
    # пролёте x. Рукав-колокол серебряный по краю: линия локтя — под нижним краем колокола, наруч — в предплечье.
    # Корона — своя канва, парит над головой (ребёнок head); плащ — на канве pose (как плащ Халдора), за телом;
    # меч — одна картинка, веер из 5 копий рисует код (fan: углы °, вынос рукояти от центра веера, px исходника).
    'vaelion': dict(
        S=0.44, hem=(1300, 1345), chin_y=440, arm_top_y=600, bg_tol=7,
        robe=dict(waist=[(430, 768), (650, 768)], knee_y=1275, hip_y=1000, arm_bottom=1000, thigh_hidden=True,
                  boots=dict(line=[(270, 1330), (420, 1334), (560, 1340), (780, 1336)], xs=[(285, 470), (570, 770)])),
        fore_under=True, elbow_in=30,
        arm_poly=dict(L=[(250, 680), (385, 655), (395, 770), (388, 818), (322, 822), (304, 890), (304, 922), (296, 968),
                         (228, 974), (193, 922), (213, 875), (242, 820), (258, 788), (225, 766), (218, 742), (240, 700)]),
        arms=dict(L=dict(shoulder=[(190, 700), (270, 684), (370, 665)], elbow=[(222, 774), (360, 832)], wrist=[(212, 888), (312, 900)]),
                  R=dict(shoulder=[(650, 670), (740, 676), (830, 690)], elbow=[(675, 820), (830, 762)], wrist=[(752, 893), (848, 902)])),
        knee=dict(L=[(285, 1290), (470, 1290)], R=[(570, 1290), (770, 1290)]),
        pad_h=150, shoulder_up=22, hip_up=55, ball=0.92,
        hair_back=dict(file='art_in/heroes/vaelion_hair_back.png'),
        cape=dict(file='art_in/heroes/vaelion_cloak.png', dx=0, dy=0),
        crown=dict(file='art_in/heroes/vaelion_crown.png', width=300, center=(440, -40)),
        sword=dict(file='art_in/heroes/vaelion_sword.png', length=600, grip=0.74, center=(470, 600),
                   fan=dict(angles=[-64, -33, 0, 33, 64], dist=[170, 200, 110, 200, 170])),
    ),
    # Nyx — архетип «летун» (Л1c-2): тело (+ моргание) и одно крыло; второе крыло — зеркало, темнее (дальнее).
    # Своя канва 1254², масштаб S подобран под рост Wren (Nyx ≈ голова Wren). wing_k — масштаб крыла к телу,
    # root — точка крепления крыла от центра тела (px исходника тела), у крыла корень — его нижний левый край.
    'nyx': dict(
        archetype='flyer', S=0.2, files='art_in/heroes/nyx',
        wing_k=0.5, root=(70, -40), far_dark=0.7,
    ),
    # Bramble — архетип «четвероногий» (Л1c-3), канва 1024², лицом вправо. Тело — nolegs (Q1), в зоне головы — torso
    # (вторая цепочка E2: голова снята, в гриве — «гнездо» шеи). Все 4 ноги видны на pose и режутся из неё
    # многоугольником poly; ноги ПОВЕРХ тела (брюхо у nolegs ниже верха манжет на 30–50 px — под телом манжеты
    # спрятались бы), верх ноги и бока в зоне шерсти тела — мягко (feather): при повороте лапы край не виден.
    # Нога = upper (от верха до манжеты) + lower (манжета из листьев и лапа, над upper; knee — линия по верху манжеты).
    # near — ближние (рисуются над дальними, бока мягкие). Пивоты: hip — плечо/бедро ноги, knee_c — центр на knee.
    # Хвост — над телом на пружине (пиксели из pose, см. tail_line).
    'bramble': dict(
        archetype='quad', S=0.6, F=26,
        legs=dict(
            HF=dict(near=False, poly=[(312, 735), (452, 735), (462, 990), (282, 990), (286, 815)], knee=[(285, 842), (460, 842)],
                    hip=(372, 772), knee_c=(368, 846)),
            FF=dict(near=False, poly=[(655, 705), (868, 705), (880, 990), (664, 990)], knee=[(660, 790), (880, 798)],
                    hip=(762, 735), knee_c=(758, 796)),
            HN=dict(near=True, poly=[(92, 668), (352, 668), (372, 740), (318, 800), (296, 990), (55, 990), (55, 760)],
                    knee=[(55, 782), (330, 790)], hip=(218, 712), knee_c=(185, 788)),
            FN=dict(near=True, poly=[(410, 680), (668, 680), (676, 990), (425, 990)], knee=[(420, 783), (676, 783)],
                    hip=(545, 718), knee_c=(540, 785)),
        ),
        # хвост: Q2 даёт только маску (+12 px) — у Q2 жёсткий обод по основанию и цвет темнее; пиксели — из pose.
        # tail_line — основание хвоста (x по y, сверху вниз): левее — хвост (с тела срезается), правее на F — мягкий
        # заход хвоста на круп (тело там остаётся).
        neck=(745, 585), tail_base=(200, 548), tail_line=[(238, 452), (200, 530), (158, 610)],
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
    if cfg.get('archetype') == 'flyer':
        return flyer(a, cfg)
    if cfg.get('archetype') == 'quad':
        return quad(a, cfg)

    def load(name, path=None):
        im, _, bg_, _ = cutout(path or os.path.join(a.src, f'{a.hero}_{name}.png'), tol=cfg.get('bg_tol', 18))
        arr = np.asarray(im).astype(np.float32).copy()
        if min(bg_) < 200:           # серый фон (Vaelion): белые пятна — блики волос и серебра, не фон
            return arr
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
    elif 'skirt_purple' in cfg:      # юбка из перьев (Wren): ниже y0 — по цвету, см. hem_below
        cut = np.full(W, float(cfg['skirt_purple']['y0']))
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
    sp = cfg.get('skirt_purple')
    if sp:
        # юбка из перьев (Wren): ниже y0 ноги — две крупные не-фиолетовые (b − g ≤ db) области pose (кожа бёдер + сапог);
        # всё остальное в pose ниже y0 — юбка: торс там = pose (E2 перерисовал рваный край иначе, тёмные тени перьев не
        # фиолетовые — по одному цвету они терялись). Под ногой торс прозрачен — бедро продлевается под юбку (5).
        cand = (gy >= sp['y0']) & (pal > 128) & ((P[..., 2] - P[..., 1]) <= sp['db'])
        cand = ndi.binary_opening(cand, iterations=4)
        # ноги касаются друг друга тёмной кромкой подъюбника — делим по просвету между сапогами (y 1150–1400)
        sx = 430 + int(np.argmin(cand[1150:1400, 430:620].sum(0)))
        lg = [keep_big(cand & sel_, 1, 3000)[0] for sel_ in (gx < sx, gx >= sx)]
        legm = ndi.binary_dilation(ndi.binary_fill_holes(lg[0] | lg[1]), iterations=3) & (pal > 0)
        hem_below = (gy >= sp['y0']) & legm
        low = gy >= sp['y0']
        T = T.copy(); T[low] = P[low]; T[low & legm, 3] = 0
        img['torso'] = T; ta = T[..., 3]
        cut = np.array([np.nonzero(hem_below[:, x] & (pal[:, x] > 128))[0].min() if (hem_below[:, x] & (pal[:, x] > 128)).any()
                        else sp['y0'] for x in range(W)], float)
    hem4 = hem_below & np.roll(hem_below, 4, 0)      # ниже подола на 4 px (кромка подола с pose — не в штанину)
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
        if cfg.get('arm_poly'):
            # рука на волосах, а noarms дорисовал волосы того же цвета (Vaelion): рука = разница с noarms (порог 40)
            # внутри многоугольника по контуру руки, дырки закрыты; в остальном кадре — как обычно
            from PIL import ImageDraw
            for poly in cfg['arm_poly'].values():
                zi = Image.new('L', (W, H), 0)
                ImageDraw.Draw(zi).polygon([tuple(q) for q in poly], fill=1)
                zm = np.asarray(zi) > 0
                d_ = xa & zm & ((np.abs(X[..., :3] - nrgb).max(2) > 40) | (na <= 128))
                d_ = ndi.binary_opening(ndi.binary_fill_holes(ndi.binary_closing(d_, iterations=5)), iterations=4) & zm
                A = (A & ~ndi.binary_dilation(zm, iterations=6)) | keep_big(d_, 1)[0]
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

    def part(key, rgb, alpha, pivot, parent, alt_of=None, off=(0, 0), extra=None, island=None):
        # off — где на канве pose лежит [0, 0] массива части (предметы на своей канве); extra — точки (px исходника) в meta
        parts[key] = dict(rgb=rgb, alpha=alpha, pivot=np.asarray(pivot, float), parent=parent, alt_of=alt_of,
                          off=np.asarray(off, float), extra=extra or {}, island=island)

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
            if cfg.get('fore_excl') == 'purple':   # Wren: волан фиолетовый, перчатка тёмная (b ≈ g) — в предплечье
                dark = (prgb[..., 2] - prgb[..., 1]) > 11
            else:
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
            if 'boots' in robe:      # Vaelion: серебряные сапоги — ниже ломаной в своём пролёте x (цвет как у каймы)
                bt = robe['boots']
                inx = np.zeros((H, W), bool)
                for x0_, x1_ in bt['xs']:
                    inx |= (gx >= x0_) & (gx <= x1_)
                return (al > 128) & inx & (gy >= line_y(bt['line'], gx))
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
            # thigh_hidden (Vaelion): подол шире не везде — на приседе колено выходит вбок, тёмная «штанина» видна; бедро
            # сведено к точке у бедра под подолом (кость для IK и пивот сапога остаются)
            if robe.get('thigh_hidden'):
                tm = (gx - cx_) ** 2 + (gy - hip_y) ** 2 <= 36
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
            th = M & ~kn & hem4
            if sp:                   # тонкие нитки края (сглаживание сапога и тени перьев) — не в бедро
                th = keep_big(ndi.binary_opening(th, iterations=2), 1)[0]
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
            Et, ct = extend(prgb, th, inside(torso_m | ~hem4, th), np.array([0.0, -1.0]), 400, gap=16, stretch=True, ball=(hip, r_leg))
            ct[Et] = np.median(prgb[ndi.binary_erosion(th, iterations=6)], axis=0)   # под подолом — ровный цвет штанины
            if sp:                       # Wren: бедро голое — под юбкой цвет кожи верхних 40 px бедра, не сапога
                ty0 = np.nonzero(th.any(1))[0].min()
                ct[Et] = np.median(prgb[ndi.binary_erosion(th, iterations=4) & (gy < ty0 + 40)], axis=0)
            Eb, cb = extend(prgb, th, inside(sn, th), np.array([0.0, 1.0]), 400, gap=4, ball=(knee, r_leg))
            rgb_t = prgb.copy(); rgb_t[Et] = ct[Et]; rgb_t[Eb] = cb[Eb]
            al_t = np.where(th, pal, 0); al_t[Et | Eb] = 255
            part(f'leg{side}_thigh', rgb_t, al_t, hip, 'root')
            part(f'leg{side}_shin', prgb, np.where(sn, pal, 0), knee, f'leg{side}_thigh')
            lp['hip'] = hip
            lp['len_thigh'] = float(knee[1] - hip_y)

    # изнанка юбки (Wren): за ногами, в области бёдер (legm) выше нижнего края юбки — тёмный цвет юбки; при повороте
    # бедра вместо фона в юбке видна изнанка. В покое закрыта бёдрами. Пивот — пивот торса (рантайм копирует его позу).
    if sp:
        skirt_px = torso_m & (gy >= sp['y0'])
        env = np.array([np.nonzero(skirt_px[:, x])[0].max() if skirt_px[:, x].any() else 0 for x in range(W)], float)
        env = ndi.median_filter(ndi.maximum_filter1d(env, 9), 5)
        env = np.minimum(env, sp['y0'] + 190)      # обрывки контура между сапогами — не юбка
        lin = legm & (gy <= env[None, :]) & (gy >= sp['y0'])
        lin = ndi.binary_dilation(lin, iterations=6) & (gy >= sp['y0']) & (gy <= env[None, :] + 4)
        lin = ndi.binary_opening(lin, iterations=8)   # узкие столбики у кончиков перьев при повороте бедра торчат из юбки
        rgb_l = np.zeros_like(prgb); rgb_l[...] = np.median(prgb[skirt_px], axis=0) * 0.5
    # опора и торс
    ys, xs = np.nonzero(pa)
    foot = np.array([(xs[ys > ys.max() - 60].min() + xs[ys > ys.max() - 60].max()) / 2, ys.max() - 4.0])
    hipc = waist_c if robe else np.array([(leg_pts['L']['hip'][0] + leg_pts['R']['hip'][0]) / 2, hip_y])
    if sp:
        part('skirt_back', rgb_l, np.where(lin, 255, 0), hipc, 'root')
    for side in ('L', 'R'):
        leg_pts[side]['len_shin'] = float(foot[1] - leg_pts[side]['knee'][1])
    # island: у Wren перья юбки сзади видны между бёдрами отдельным островком — не выкидывать
    part('torso', T[..., :3], np.where(torso_m, ta, 0), hipc, 'root', island=400 if sp else None)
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
    # лук (Thorne) — так же, плюс концы (tips: верх и низ палки — средний x верхних/нижних 2% высоты) для тетивы
    for key in ('staff', 'bow', 'bow_alt'):
        if key not in cfg:
            continue
        st = cfg[key]
        Sf = load(key, st['file'])
        sim = Image.fromarray(np.clip(Sf, 0, 255).astype(np.uint8)).crop(bbox_of(Sf[..., 3]))
        sim = premult_resize(sim, st['length'] / sim.height)
        sa_ = np.asarray(sim)[..., 3]
        gyy = int(round(st['grip'] * sim.height))
        row = np.nonzero(sa_[gyy] > 128)[0]
        gxx = (row.min() + row.max()) / 2
        cx, cy = st['center']
        ox, oy = int(round(cx - gxx)), int(round(cy - gyy))
        canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        canvas.alpha_composite(sim, (ox, oy))
        canvas = canvas.convert('RGBa').rotate(-st['angle'], resample=Image.BICUBIC, center=(cx, cy)).convert('RGBA')
        Sa = np.asarray(canvas).astype(np.float32)
        extra = None
        if key != 'staff':
            n_ = max(4, int(0.02 * sim.height))
            tips = []
            for rows in (range(0, n_), range(sim.height - n_, sim.height)):
                ys_, xs_ = np.nonzero(sa_[list(rows)] > 128)
                tx, ty = xs_.mean() + ox, (ys_.mean() + rows[0]) + oy
                an = np.deg2rad(st['angle'])            # rotate(-angle) — по часовой вокруг (cx, cy)
                tips.append([cx + (tx - cx) * np.cos(an) - (ty - cy) * np.sin(an), cy + (tx - cx) * np.sin(an) + (ty - cy) * np.cos(an)])
            extra = dict(tips=tips)
        part(key, Sa[..., :3], Sa[..., 3], (cx, cy), f"arm{st['arm']}_hand",
             alt_of='bow' if key == 'bow_alt' else None, extra=extra)
    # гримуар (Wren): closed + open (alt), своя канва — массивы части со смещением off; пивот — центр закрытой книги
    if 'grimoire' in cfg:
        gc = cfg['grimoire']
        G = {k: load(f'grimoire_{k}', gc[k]) for k in ('closed', 'open')}
        bc = bbox_of(G['closed'][..., 3])
        k_ = gc['width'] / (bc[2] - bc[0])
        cx, cy = gc['center']
        ccx, ccy = (bc[0] + bc[2]) / 2, (bc[1] + bc[3]) / 2     # центр закрытой — в (cx, cy); open — с той же канвы
        for k in ('closed', 'open'):
            im_ = premult_resize(Image.fromarray(np.clip(G[k], 0, 255).astype(np.uint8)), k_)
            ar = np.asarray(im_).astype(np.float32)
            part('grimoire' if k == 'closed' else 'grimoire_open', ar[..., :3], ar[..., 3], (cx, cy), 'root',
                 alt_of='grimoire' if k == 'open' else None, off=(cx - ccx * k_, cy - ccy * k_))

    # корона (Vaelion): своя канва, вписана по ширине, центр над головой; ребёнок head (пивот — её центр)
    if 'crown' in cfg:
        cr_ = cfg['crown']
        Cr = load('crown', cr_['file'])
        bc = bbox_of(Cr[..., 3])
        k_ = cr_['width'] / (bc[2] - bc[0])
        cx, cy = cr_['center']
        ccx, ccy = (bc[0] + bc[2]) / 2, (bc[1] + bc[3]) / 2
        ar = np.asarray(premult_resize(Image.fromarray(np.clip(Cr, 0, 255).astype(np.uint8)), k_)).astype(np.float32)
        part('crown', ar[..., :3], ar[..., 3], (cx, cy), 'head', off=(cx - ccx * k_, cy - ccy * k_))
    # меч (Vaelion): одна картинка, вертикально остриём вверх; длина по bbox, пивот — гарда (grip — доля от верха)
    # в центре веера. В дерево частей не входит: веер из 5 копий строит рантайм (data.fan)
    if 'sword' in cfg:
        sw_ = cfg['sword']
        Sw = load('sword', sw_['file'])
        bs_ = bbox_of(Sw[..., 3])
        k_ = sw_['length'] / (bs_[3] - bs_[1])
        gy_ = bs_[1] + sw_['grip'] * (bs_[3] - bs_[1])
        row = np.nonzero(Sw[int(round(gy_)), :, 3] > 128)[0]
        gx_ = (row.min() + row.max()) / 2
        cx, cy = sw_['center']
        ar = np.asarray(premult_resize(Image.fromarray(np.clip(Sw, 0, 255).astype(np.uint8)), k_)).astype(np.float32)
        part('sword', ar[..., :3], ar[..., 3], (cx, cy), 'torso', off=(cx - gx_ * k_, cy - gy_ * k_))

    # --- 6. сохранение
    pivots_src = {'root': foot}
    for k, p in parts.items():
        pivots_src[k] = p['pivot']
    meta = save_parts(a, parts, pivots_src, S)
    premult_resize(Image.fromarray(np.clip(P, 0, 255).astype(np.uint8)), S).save(os.path.join(a.out, f'{a.hero}_ref.png'))
    rest_of_main(a, cfg, parts, meta, S, P, H, W, foot, ys, robe, arm_pts, leg_pts, neck, hipc, split, align, cut)


def save_parts(a, parts, pivots_src, S):
    """Части → PNG (масштаб S, обрезка по bbox) и meta: пивот (px текстуры), at (сдвиг от пивота родителя), box (px исходника)."""
    meta = {}
    for key, p in parts.items():
        Hp, Wp = p['alpha'].shape
        rgba = np.zeros((Hp, Wp, 4), np.uint8)
        rgba[..., :3] = np.clip(p['rgb'], 0, 255).astype(np.uint8)
        al = np.clip(p['alpha'], 0, 255)
        lab_, n_ = ndi.label(al > 0)                  # островки — убрать
        if n_ > 1:
            sz_ = ndi.sum(al > 0, lab_, range(1, n_ + 1))
            keep = [i + 1 for i, v in enumerate(sz_) if v >= (p.get('island') or max(60, 0.02 * sz_.max()))]
            al = np.where(np.isin(lab_, keep), al, 0)
        rgba[..., 3] = al.astype(np.uint8)
        box0 = bbox_of(rgba[..., 3])
        small = premult_resize(Image.fromarray(rgba).crop(box0), S)
        name = f'{a.hero}_{key}'
        small.save(os.path.join(a.out, name + '.png'))
        ox, oy = p.get('off', (0, 0))
        box = [box0[0] + ox, box0[1] + oy, box0[2] + ox, box0[3] + oy]     # px исходника (канва pose)
        pv = p['pivot']
        parent = p['parent']
        tx = lambda q: [round((q[0] - box[0]) * S, 1), round((q[1] - box[1]) * S, 1)]  # noqa: E731
        meta[key] = dict(texture=name, size=list(small.size), box=[int(round(v)) for v in box],
                         pivot=tx(pv),
                         parent=parent, at=[round((pv[0] - pivots_src[parent][0]) * S, 1), round((pv[1] - pivots_src[parent][1]) * S, 1)],
                         **({'altOf': p['alt_of']} if p['alt_of'] else {}),
                         **{k: [tx(q) for q in v] for k, v in p.get('extra', {}).items()})
    return meta


def rest_of_main(a, cfg, parts, meta, S, P, H, W, foot, ys, robe, arm_pts, leg_pts, neck, hipc, split, align, cut):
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
    for k in ('staff', 'bow'):         # посох и лук за кулаком
        if k in parts:
            draw[parts[k]['parent']] = [k, 'self']
    if 'grimoire' in parts:            # гримуар парит за телом
        draw['root'] = ['grimoire'] + draw['root']
    if 'hair_back' in parts:
        draw['root'] = ['hair_back'] + draw['root']
    if 'skirt_back' in parts:          # изнанка юбки — за ногами
        draw['root'] = ['skirt_back'] + draw['root']
    if 'cape' in parts:
        draw['root'] = ['cape'] + draw['root']
    if 'shield' in parts:
        draw[parts['shield']['parent']] = draw[parts['shield']['parent']] + ['shield']
    if 'crown' in parts:               # корона парит над головой — поверх неё
        draw['head'] = ['self', 'crown']
    sc = lambda v: round(float(v) * S, 1)  # noqa: E731
    data = dict(
        id=a.hero, S=S, dir=a.out.replace('\\', '/') + '/',
        ref=dict(texture=f'{a.hero}_ref', foot=[sc(foot[0]), sc(foot[1])]),
        draw=draw, parts=meta,
        lengths=dict(upper=sc(np.mean([arm_pts[s]['len_upper'] for s in 'LR'])), fore=sc(np.mean([arm_pts[s]['len_fore'] for s in 'LR'])),
                     thigh=sc(np.mean([leg_pts[s]['len_thigh'] for s in 'LR'])), shin=sc(np.mean([leg_pts[s]['len_shin'] for s in 'LR']))),
        height=sc(foot[1] - ys.min()), align=align,
    )
    if 'sword' in parts:               # веер мечей: рантайм ставит 5 копий 'sword' за всем телом (вынос — px текстуры)
        fn = cfg['sword']['fan']
        data['fan'] = dict(angles=fn['angles'], dist=[sc(v) for v in fn['dist']])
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


def flyer(a, cfg):
    """Архетип «летун» (Nyx): тело (+ моргание) и одно крыло на своей канве. Крыло R — как нарисовано (корень — нижний
    левый край крыла), L — зеркало и темнее (дальнее); оба за телом. Пивоты: тело — центр масс силуэта, крылья — корень."""
    S = cfg['S']
    base = cfg['files']

    def load(name):
        im, _, _, _ = cutout(f'{base}_{name}.png')
        return np.asarray(im).astype(np.float32).copy()
    B, Bb, Wg = load('body'), load('body_blink'), load('wing')
    ba = B[..., 3] > 128
    d, dy, dx = best_shift(B, Bb, ndi.binary_dilation(ba, iterations=4))
    d0 = float(np.abs(comp_white(B) - comp_white(Bb)).mean(2)[ndi.binary_dilation(ba, iterations=4)].mean())
    print(f'align body_blink  → body   : сдвиг ({dx:+d},{dy:+d}) px, разница {d0:.2f} → {d:.2f}')
    if max(abs(dx), abs(dy)) > 2:
        Bb = np.roll(Bb, (dy, dx), (0, 1))
    # центр тела — по пушистому шару без усиков: центр масс нижних 75% силуэта
    ys, xs = np.nonzero(ba)
    lo = ys > ys.min() + 0.25 * (ys.max() - ys.min())
    c = np.array([xs[lo].mean(), ys[lo].mean()])
    parts = {}
    parts['body'] = dict(rgb=B[..., :3], alpha=B[..., 3], pivot=c, parent='root', alt_of=None)
    parts['body_blink'] = dict(rgb=Bb[..., :3], alpha=Bb[..., 3], pivot=c, parent='root', alt_of='body')
    # крыло: масштаб wing_k, корень (нижний левый край: max(y − x)) — в точку c + root
    wim = premult_resize(Image.fromarray(np.clip(Wg, 0, 255).astype(np.uint8)), cfg['wing_k'])
    wa = np.asarray(wim).astype(np.float32)
    wy, wx = np.nonzero(wa[..., 3] > 128)
    i = np.argmax(wy - wx)
    rt = np.array([wx[i] + 6.0, wy[i] - 6.0])               # чуть внутрь крыла
    att = c + np.array(cfg['root'], float)
    parts['wingR'] = dict(rgb=wa[..., :3], alpha=wa[..., 3], pivot=att, parent='root', alt_of=None, off=att - rt)
    wm = wa[:, ::-1].copy()
    wm[..., :3] *= cfg['far_dark']
    attL = c + np.array([-cfg['root'][0], cfg['root'][1]], float)
    rtL = np.array([wa.shape[1] - 1 - rt[0], rt[1]])
    parts['wingL'] = dict(rgb=wm[..., :3], alpha=wm[..., 3], pivot=attL, parent='root', alt_of=None, off=attL - rtL)
    pivots_src = {'root': c}
    for k, p in parts.items():
        pivots_src[k] = p['pivot']
    meta = save_parts(a, parts, pivots_src, S)
    premult_resize(Image.fromarray(np.clip(B, 0, 255).astype(np.uint8)), S).save(os.path.join(a.out, f'{a.hero}_ref.png'))
    sc = lambda v: round(float(v) * S, 1)  # noqa: E731
    data = dict(id=a.hero, archetype='flyer', S=S, dir=a.out.replace('\\', '/') + '/',
                ref=dict(texture=f'{a.hero}_ref', foot=[sc(c[0]), sc(c[1])]),
                draw=dict(root=['wingL', 'wingR', 'body']), parts=meta,
                height=sc(ys.max() - ys.min()), align=dict(body_blink=dict(to='body', dx=dx, dy=dy, diff=round(d0, 2), diff_best=round(d, 2))))
    path = os.path.join(a.rig_out, f'{a.hero}.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(f'// Сгенерировано: python tools/cut_hero2.py {a.hero}. Не править руками — перезапустить команду.\n')
        f.write(f'export default {json.dumps(data, ensure_ascii=False, indent=1)};\n')
    print('rig2 →', path, '| центр тела', c.round(1).tolist(), '| корень крыла', rt.round(1).tolist())


def quad(a, cfg):
    """Архетип «четвероногий» (Bramble, Л1c-3; ART_BIBLE §2.2). Вход (одна канва, после color_match):
    pose, nolegs (Q1), torso (E2 ко второй цепочке: без головы), head (+blink) (E3/E5), tail (Q2); noarms — только
    в сверку совмещения. Части: body (nolegs, в зоне головы — torso), head, head_blink, tail, leg<K>_upper/_lower
    для K = HN, HF, FN, FF (Hind/Front × Near/Far). Пивоты: root — опора (середина лап на земле), body — бедро задних
    ног (дыбы — поворот вокруг него), ноги — плечо/бедро и верх манжеты, голова — шея, хвост — корень."""
    from PIL import ImageDraw
    S, F = cfg['S'], cfg['F']

    def load(name):
        im, _, _, _ = cutout(os.path.join(a.src, f'{a.hero}_{name}.png'))
        arr = np.asarray(im).astype(np.float32).copy()
        white = (arr[..., :3].min(axis=2) >= 238) & (arr[..., 3] > 0)          # см. main: крупные белые пятна — фон
        lab_, n_ = ndi.label(white)
        if n_:
            sz_ = ndi.sum(white, lab_, range(1, n_ + 1))
            arr[ndi.binary_dilation(np.isin(lab_, [i + 1 for i, v in enumerate(sz_) if v > 80]), iterations=1), 3] = 0
        return arr

    names = ['pose', 'nolegs', 'torso', 'noarms', 'head', 'head_blink', 'tail']
    img = {n: load(n) for n in names}
    P = img['pose']
    H, W = P.shape[:2]
    for n in names:
        if img[n].shape[:2] != (H, W):
            raise SystemExit(f'{n}: другой размер канвы {img[n].shape[:2]} ≠ {(H, W)} — сначала tools/color_match.py')
        # край без белой каймы: ноги и хвост режутся из pose, их край ложится на тело — цвет полупрозрачной
        # каймы (смешан с белым фоном) заменить цветом ближайшего непрозрачного пикселя
        solid = ndi.binary_erosion(img[n][..., 3] >= 250, iterations=1)
        img[n][..., :3] = np.where(solid[..., None], img[n][..., :3], nearest_fill(img[n][..., :3], solid))
    gy, gx = np.mgrid[0:H, 0:W]
    pa = P[..., 3] > 128
    hm0 = img['head'][..., 3] > 128
    top = gy < 600                                   # выше брюха и ног: то, что Q1 / E2 обязаны сохранить
    dil = lambda m, k=4: ndi.binary_dilation(m, iterations=k)  # noqa: E731
    checks = [
        ('nolegs', 'pose', dil(pa | (img['nolegs'][..., 3] > 128)) & top),
        ('noarms', 'pose', dil(pa | (img['noarms'][..., 3] > 128)) & top),
        ('torso', 'pose', dil(pa | (img['torso'][..., 3] > 128)) & top & ~dil(hm0, 14)),
        ('head', 'pose', dil(hm0) & (gy < cfg['neck'][1] - 60)),
        ('head_blink', 'head', dil(hm0) & (gy < 400)),
        ('tail', 'pose', dil(img['tail'][..., 3] > 128)),
    ]
    align = {}
    for mov, ref, region in checks:
        d, dy, dx = best_shift(img[ref], img[mov], region)
        d0 = float(np.abs(comp_white(img[ref]) - comp_white(img[mov])).mean(2)[region].mean())
        shifted = max(abs(dx), abs(dy)) > 2
        if shifted:
            img[mov] = np.roll(img[mov], (dy, dx), (0, 1))
        align[mov] = dict(to=ref, dx=dx, dy=dy, diff=round(d0, 2), diff_best=round(d, 2), fixed=shifted)
        print(f'align {mov:11s} → {ref:7s}: сдвиг ({dx:+d},{dy:+d}) px, разница {d0:.2f} → {d:.2f}' + ('  ВЫРОВНЕНО' if shifted else ''))

    parts = {}
    # --- тело: nolegs; в зоне головы (её силуэт + 10 px, мягкий край) — torso; хвост, торчащий из тела, — срезать
    N, T = img['nolegs'], img['torso']
    hm = img['head'][..., 3] > 20
    w = np.clip(ndi.gaussian_filter(dil(hm, 10).astype(np.float32), 4) * 1.6 - 0.3, 0, 1)[..., None]
    brgb = N[..., :3] * (1 - w) + T[..., :3] * w
    balpha = N[..., 3] * (1 - w[..., 0]) + T[..., 3] * w[..., 0]
    tl = np.array(cfg['tail_line'], float)
    lx = np.interp(gy, tl[:, 1], tl[:, 0])                          # x основания хвоста в строке y
    tz = dil(img['tail'][..., 3] > 128, 12)
    left = gx < lx
    balpha = np.where(tz & left, 0, balpha)
    tail_rgb = P[..., :3]
    tail_a = P[..., 3] * tz * np.clip((lx + F - gx) / F, 0, 1)
    print('хвост: срезано с тела', int((tz & left & pa).sum()), 'px')
    legs = cfg['legs']
    hip_b = np.mean([legs['HN']['hip'], legs['HF']['hip']], 0)
    parts['body'] = dict(rgb=brgb, alpha=balpha, pivot=hip_b, parent='root', alt_of=None)
    # --- голова и хвост
    for key in ('head', 'head_blink'):
        parts[key] = dict(rgb=img[key][..., :3], alpha=img[key][..., 3], pivot=np.array(cfg['neck'], float), parent='body',
                          alt_of='head' if key == 'head_blink' else None)
    parts['tail'] = dict(rgb=tail_rgb, alpha=tail_a, pivot=np.array(cfg['tail_base'], float), parent='body', alt_of=None)
    # --- ноги из pose: многоугольник, мягкий верх (и бока у ближних — по шерсти тела), lower = манжета + лапа
    for k, L in legs.items():
        q = Image.new('L', (W, H), 0)
        ImageDraw.Draw(q).polygon([tuple(p) for p in L['poly']], fill=255)
        Q = np.asarray(q) > 0
        ky = line_y(L['knee'], np.arange(W))[None, :]
        y_top = min(p[1] for p in L['poly'])
        fade = np.clip((gy - y_top) / F, 0, 1)
        if L['near']:
            side = np.clip(ndi.distance_transform_edt(Q) / F, 0, 1)
            fade = np.minimum(fade, np.where(gy < ky - 20, side, 1))
        base = P[..., 3] * Q
        parts[f'leg{k}_upper'] = dict(rgb=P[..., :3], alpha=base * fade * (gy < ky + 30), pivot=np.array(L['hip'], float),
                                      parent='body', alt_of=None)
        parts[f'leg{k}_lower'] = dict(rgb=P[..., :3], alpha=base * np.clip((gy - (ky - 12)) / 16, 0, 1),
                                      pivot=np.array(L['knee_c'], float), parent=f'leg{k}_upper', alt_of=None)
    ys = np.nonzero(pa)[0]
    foot = np.array([np.mean([L['knee_c'][0] for L in legs.values()]), float(ys.max())])
    pivots_src = {'root': foot}
    for key, p in parts.items():
        pivots_src[key] = p['pivot']
    meta = save_parts(a, parts, pivots_src, S)
    premult_resize(Image.fromarray(np.clip(P, 0, 255).astype(np.uint8)), S).save(os.path.join(a.out, f'{a.hero}_ref.png'))
    sc = lambda v: round(float(v) * S, 1)  # noqa: E731
    order = ['legHF_upper', 'legFF_upper', 'legHN_upper', 'legFN_upper']     # дальние, потом ближние
    draw = dict(root=['body'], body=['self', 'tail'] + order + ['head'], **{f'leg{k}_upper': ['self', f'leg{k}_lower'] for k in legs})
    data = dict(id=a.hero, archetype='quad', S=S, dir=a.out.replace('\\', '/') + '/',
                ref=dict(texture=f'{a.hero}_ref', foot=[sc(foot[0]), sc(foot[1])]),
                draw=draw, parts=meta, legs={k: dict(near=L['near'], hind=k[0] == 'H') for k, L in legs.items()},
                height=sc(foot[1] - ys.min()), align=align)
    os.makedirs(a.rig_out, exist_ok=True)
    path = os.path.join(a.rig_out, f'{a.hero}.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(f'// Сгенерировано: python tools/cut_hero2.py {a.hero} --in art_in/heroes/matched. Не править руками — перезапустить команду.\n')
        f.write(f'export default {json.dumps(data, ensure_ascii=False, indent=1)};\n')
    print('rig2 →', path, '| опора', foot.round(1).tolist(), '| бедро тела', hip_b.round(1).tolist())
    if a.debug:
        debug_out(a, data, parts, P, H, W, cfg, None)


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
            if any(k in ('shield', 'cape', 'staff', 'bow', 'grimoire') for k in seq):   # на pose их нет — разница без них
                bg = Image.new('RGBA', (W, H), bgc)
                for k in seq:
                    if k not in ('shield', 'cape', 'staff', 'bow', 'grimoire'):
                        im, box = big(k)
                        bg.alpha_composite(im, (box[0], box[1]))
            pose = Image.new('RGBA', (W, H), (255, 255, 255, 255)); pose.alpha_composite(Image.fromarray(np.clip(P, 0, 255).astype(np.uint8)))
            d = np.abs(np.asarray(bg.convert('RGB')).astype(int) - np.asarray(pose.convert('RGB')).astype(int)).max(axis=2)
            Image.fromarray(np.clip(d * 4, 0, 255).astype(np.uint8)).save(os.path.join(a.debug, f'{a.hero}_diff.png'))
            pm = P[..., 3] > 128
            print('mean diff in char area', round(float(d[pm].mean()), 2), '| px с разницей > 40:', int((d[pm] > 40).sum()))
    # линии
    im = Image.fromarray(np.clip(comp_white(P), 0, 255).astype(np.uint8))      # на белом (у quad цвет фона под каймой залит)
    dr = ImageDraw.Draw(im)
    if cfg.get('archetype') == 'quad':           # ноги: многоугольник (жёлтый) и линия манжеты (красная)
        for L in cfg['legs'].values():
            dr.line(L['poly'] + L['poly'][:1], fill=(255, 220, 0), width=2)
            dr.line(L['knee'], fill=(255, 0, 0), width=2)
        side_list = ''
    else:
        side_list = 'LR'
    for side in side_list:
        for k in ('elbow', 'wrist'):
            dr.line(cfg['arms'][side][k], fill=(255, 0, 0), width=2)
        dr.line(cfg['knee'][side], fill=(255, 0, 0), width=2)
    if cut is not None:
        dr.line([(x, cut[x]) for x in range(0, W, 4)], fill=(0, 120, 255), width=2)
    for k, m in data['parts'].items():
        if m.get('altOf'):
            continue
        px = m['box'][0] + m['pivot'][0] / S; py = m['box'][1] + m['pivot'][1] / S
        dr.ellipse([px - 6, py - 6, px + 6, py + 6], outline=(0, 200, 0), width=3)
    im.save(os.path.join(a.debug, f'{a.hero}_lines.png'))


if __name__ == '__main__':
    main()
