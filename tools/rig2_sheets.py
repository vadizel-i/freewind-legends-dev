"""Листы кадров для отчёта рига v2 (docs/rig2_test_report.md): docs/rig2_rest.png, _faces, _actions, _joints.

Порядок:  python tools/cut_hero2.py aren4 --debug tools/smoke_out/rig2_dbg
          node tools/rig2_shots.mjs aren4
          python tools/rig2_sheets.py aren4
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ID = sys.argv[1] if len(sys.argv) > 1 else 'aren4'
# имя листа: docs/rig2_<имя>.png для aren4 (первый отчёт), docs/rig2_<герой>_<имя>.png для остальных (haldor5 → haldor)
TAG = '' if ID == 'aren4' else ''.join(c for c in ID if not c.isdigit()) + '_'
SRC = f'tools/smoke_out/rig2/{ID}'
DBG = 'tools/smoke_out/rig2_dbg'
OUT = 'docs'
try:
    FONT = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 22)
except OSError:
    FONT = ImageFont.load_default()
labels = {s['name']: s['label'] for s in json.load(open(os.path.join(SRC, 'shots.json'), encoding='utf-8'))}


def tile(im, label, scale):
    im = im.convert('RGB')
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, im.width, 30], fill=(59, 52, 40))
    d.text((8, 4), label, fill=(243, 230, 196), font=FONT)
    return im


def sheet(name, items, cols, scale):
    tiles = [tile(im, lab, scale) for im, lab in items]
    w = max(t.width for t in tiles); h = max(t.height for t in tiles)
    rows = (len(tiles) + cols - 1) // cols
    o = Image.new('RGB', (w * cols + 4 * (cols - 1), h * rows + 4 * (rows - 1)), (40, 36, 30))
    for k, t in enumerate(tiles):
        o.paste(t, ((k % cols) * (w + 4), (k // cols) * (h + 4)))
    path = os.path.join(OUT, f'rig2_{TAG}{name}.png')
    o.save(path, optimize=True)
    print(path, o.size)


def shot(n, box):
    return Image.open(os.path.join(SRC, f'{n}.png')).crop(box), labels.get(n, n)


BODY = (60, 260, 660, 1260)
if has_flyer := os.path.exists(os.path.join(SRC, 'fly_rest.png')):
    FLY = (60, 200, 660, 860)
    sheet('rest', [shot(n, FLY) for n in ('fly_rest', 'fly_ref', 'fly_blink', 'fly_up', 'fly_down', 'fly_fold')], 3, 0.5)
    sys.exit(0)
if os.path.exists(os.path.join(SRC, 'joint_q_tail.png')):         # четвероногий (Bramble): свои листы
    QB = (0, 420, 720, 1220)
    diff = Image.open(os.path.join(DBG, f'{ID}_diff.png')).convert('RGB')
    asm = Image.open(os.path.join(DBG, f'{ID}_assembled.png')).convert('RGB')
    lines = Image.open(os.path.join(DBG, f'{ID}_lines.png')).convert('RGB')
    k = 800 / diff.height
    big = lambda im: im.resize((round(im.width * k), 800))  # noqa: E731
    sheet('rest', [shot('rest', QB), shot('rest_ref', QB), (big(asm), 'сборка (исходник)'), (big(diff), 'разница с pose ×4'),
                   (big(lines), 'линии ног и пивоты')], 5, 0.5)
    sheet('faces', [shot(n, (0, 160, 720, 960)) for n in ('face_neutral', 'face_blink')], 2, 0.5)
    sheet('actions', [shot(n, QB) for n in ('walk_0', 'walk_1.57', 'walk_3.14', 'walk_4.71', 'act_lunge_wind', 'act_lunge_hit',
                                           'act_swipe_up', 'act_swipe_hit', 'act_rear', 'act_roar', 'act_hurt', 'act_fall_buckle',
                                           'act_fall')], 5, 0.4)
    sheet('joints', [shot(n, (0, 160, 720, 960)) for n in ('joint_q_neck_down', 'joint_q_neck_up', 'joint_q_tail', 'joint_q_tail_back',
                                                          'joint_q_legs_fwd', 'joint_q_legs_back', 'joint_q_knee')], 4, 0.5)
    sys.exit(0)
# покой: сборка, сборка + pose 50%, карта разницы сборки с pose (cut_hero2 --debug, канва исходника)
diff = Image.open(os.path.join(DBG, f'{ID}_diff.png')).convert('RGB')
asm = Image.open(os.path.join(DBG, f'{ID}_assembled.png')).convert('RGB')
k = 1000 / diff.height
has = lambda n: os.path.exists(os.path.join(SRC, f'{n}.png'))  # noqa: E731
extra = [shot(n, BODY) for n in ('rest_noshield', 'rest_nostaff', 'rest_nobow', 'rest_bow_alt', 'rest_nobook', 'rest_book_open',
                                  'rest_nocrown') if has(n)]
sheet('rest', [shot('rest', BODY), shot('rest_ref', BODY)] + extra +
      [(asm.resize((round(asm.width * k), 1000)), 'сборка (исходник)'),
       (diff.resize((round(diff.width * k), 1000)), 'разница с pose ×4')], 4 + len(extra), 0.5)
FACE = (110, 430, 610, 930)
sheet('faces', [shot(n, FACE) for n in ('face_neutral', 'face_blink', 'face_hurt', 'face_joy')], 4, 0.6)
sheet('actions', [shot(n, BODY) for n in ('act_punch_wind', 'act_punch_hit', 'act_cast', 'act_crouch', 'act_kneel', 'act_fall',
                                         'act_hurt', 'act_joy', 'walk_0', 'walk_1.57', 'walk_3.14', 'act_block',
                                         'act_staff', 'swing_back', 'swing_fwd', 'act_bow_nock', 'act_bow_draw', 'act_bow_release',
                                         'act_bow_draw_alt', 'act_book_cast', 'pet_front', 'pet_back', 'fan_in', 'fan_half',
                                         'act_fan_cast') if has(n)], 6, 0.4)
ZM = (0, 160, 720, 1160)
zs = [shot(n, ZM) for n in ('zoom_bow_draw', 'zoom_book', 'zoom_book_open', 'zoom_pet', 'zoom_crown', 'zoom_crown_tilt',
                            'zoom_fan') if has(n)]
if zs:
    sheet('items', zs, len(zs), 0.5)
JB = (60, 280, 660, 1000)
sheet('joints', [shot(n, JB) for n in ('seam_rest_upper', 'seam_rest_lower', 'joint_neck_down', 'joint_neck_up', 'joint_shoulder_fwd',
                                      'joint_shoulder_back', 'joint_elbow', 'joint_elbow_out', 'joint_wrist', 'joint_hip_fwd',
                                      'joint_hip_back', 'joint_knee')], 4, 0.6)
