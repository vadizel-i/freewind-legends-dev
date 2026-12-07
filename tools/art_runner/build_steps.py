"""Собирает tools/art_runner/steps.json из docs/art_prompts/*.md (текст промптов — только в md, здесь порядок шагов,
референсы и имена файлов). Запуск из корня проекта: python tools/art_runner/build_steps.py
Разделы: 01 лидер, 02 герои, 03 M0 Hearthwood, параллельно 07 B0 и 09 U1–U4 (+ цепочки 00); дальше — сюда же."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'docs', 'art_prompts')
def blocks(fn):
    s = open(f"{P}/{fn}", encoding="utf-8").read()
    # секции по заголовкам ## / ###: ключ = первое слово заголовка без точки
    out = {}
    hs = list(re.finditer(r"^#{2,3} ([^\n]+)$", s, re.M))
    for i, h in enumerate(hs):
        end = hs[i+1].start() if i+1 < len(hs) else len(s)
        body = s[h.end():end]
        words = h.group(1).split()
        out[words[0].rstrip('.')] = re.findall(r"```\n(.*?)\n```", body, re.S)
        out.setdefault(' '.join(words[:2]), out[words[0].rstrip('.')])   # «Правка S» / «Правка N» в 07
    return out, s

L, _ = blocks("01_leader.md")
H, htext = blocks("02_heroes.md")
E, _ = blocks("00_rig_edits.md")
REDO = H["Перегенерация"][0]
MOVED = E["Если"][0]
ANCHOR = "art_in/leader/aren4_pose.png"
steps = []
def add(**k): steps.append(k)

BATCH_HEAD = E["B"][0]
OPT_NOTE = {"E4": "только если есть длинные волосы, хвост или коса сзади", "Q4": "только звери с рёвом или укусом",
            "E8": "только у магов и лидера (открытые ладони)"}


def chain(prefix, folder, chat, seq, pose=None, noarms=None, optional=(), suffix=""):
    """Цепочка правок рига. Правки от одного оригинала — одним сообщением (пачка, шаблон B в 00_rig_edits.md):
    от pose (E1 E3 E4 E8 Q1 Q2) → E2 к noarms → от head (E5 E6 E7). Пачка из одной правки — обычный шаг."""
    pose = pose or f"{folder}/{prefix}_pose.png"
    head = f"{folder}/{prefix}_head.png"
    src = {"E1": ("noarms", pose, "Без рук"), "E2": ("torso", f"{folder}/{prefix}_noarms.png", "Торс без головы"),
           "E3": ("head", pose, "Голова отдельно"), "E4": ("hair_back", pose, "Волосы сзади"),
           "E5": ("head_blink", head, "Моргание"), "E6": ("head_hurt", head, "Эмоция: боль"),
           "E7": ("head_joy", head, "Эмоция: радость"), "E8": ("open_hands", pose, "Открытые ладони"),
           "Q1": ("nolegs", pose, "Без ног (четвероногий)"), "Q2": ("tail", pose, "Хвост отдельно"),
           "Q3": ("nohead", f"{folder}/{prefix}_nolegs.png", "Тело без головы (четвероногий)"),
           "Q4": ("head_roar", head, "Пасть открыта (рёв)")}
    groups = [[c for c in seq if src[c][1] == base]
              for base in (pose, f"{folder}/{prefix}_noarms.png", f"{folder}/{prefix}_nolegs.png", head)]
    for codes in filter(None, groups):
        base = src[codes[0]][1]
        if len(codes) == 1:
            code = codes[0]
            part, _, title = src[code]
            add(id=f"{prefix}.{code}{suffix}", chat=chat, type="edit", title=f"{prefix}: {title} ({code})",
                refs=[{"path": base, "role": "Оригинал для правки"}], prompt=E[code][0],
                outputs=[f"{folder}/{prefix}_{part}.png"], optional=code in optional,
                note=(f"Только если: {OPT_NOTE[code]} — иначе «Пропустить»." if code in optional and code in OPT_NOTE else ""))
            continue
        members = [dict(code=c, id=f"{prefix}.{c}{suffix}", title=src[c][2], part=src[c][0], prompt=E[c][0],
                        output=f"{folder}/{prefix}_{src[c][0]}.png", optional=c in optional,
                        note=OPT_NOTE.get(c, "") if c in optional else "") for c in codes]
        add(id=f"{prefix}.{'+'.join(codes)}{suffix}", chat=chat, type="edit",
            title=f"{prefix}: пачка от {os.path.basename(base)[len(prefix) + 1:-4]} ({', '.join(codes)})",
            refs=[{"path": base, "role": "Оригинал для правки (один на всю пачку)"}], batch=members,
            outputs=[m["output"] for m in members], optional=all(m["optional"] for m in members),
            note="Пачка: все правки одним сообщением, ChatGPT вернёт по картинке на каждую. Если какую-то смешал — "
                 "«Перегенерация» с её номером или кнопка «Отдельной правкой» под ячейкой.")

# ---------- Лидер ----------
C = "Лидер (Aren и Mira)"
add(id="L1", chat=C, type="gen", title="Концепт Aren — 4 варианта", newChat=True,
    refs=[{"path": "art_in/naia_pose.png", "role": "Reference 1 — направление стиля"},
          {"path": "assets/haldor.png", "role": "Reference 2 — только конструкция"}],
    prompt=L["L1"][0], outputs=[f"art_in/leader/aren4_concept_{c}.png" for c in "abcd"],
    choose={"label": "Какой Aren лучше?"},
    check=["4 разных варианта, у всех A-поза и кулаки без дырки", "суставы закрыты: воротник, манжеты у локтя, сапоги до колена", "шарф за спиной не пересекает руки"])
add(id="L1m", chat=C, type="edit", title="(по желанию) Смешать варианты Aren", optional=True,
    refs=[{"path": "@choice:L1", "role": "Reference 1 — выбранный Aren"}, {"path": "", "role": "Reference 2 — вариант, откуда берём деталь (выбери файл)", "pick": True}],
    prompt=L["L1"][1], outputs=["@choice:L1"], note="Впиши в CHANGE, что взять. Результат перезапишет выбранный вариант.")
add(id="L2", chat=C, type="gen", title="Концепт Mira — 2 варианта",
    refs=[{"path": "@choice:L1", "role": "Reference 1 — выбранный Aren (одежда, поза, кадр)"},
          {"path": "art_in/naia_pose.png", "role": "Reference 2 — стиль и вайб"}],
    prompt=L["L2"][0], outputs=[f"art_in/leader/mira4_concept_{c}.png" for c in "ab"],
    choose={"label": "Какая Mira лучше?"}, check=["тот же костюм, что у Aren", "волосы не падают на плечи спереди"])
add(id="L3", chat=C, type="gen", title="Портреты Aren и Mira",
    refs=[{"path": "@choice:L1", "role": "Reference 1 — Aren"}, {"path": "@choice:L2", "role": "Reference 2 — Mira"}],
    prompt=L["L3"][0], outputs=["art_in/leader/aren4_portrait.png", "art_in/leader/mira4_portrait.png"])
add(id="L4a", chat=C, type="edit", title="Рабочая поза Aren — снять шарф",
    refs=[{"path": "@choice:L1", "role": "Оригинал для правки"}], prompt=L["L4."][0] if "L4." in L else L["L4"][0],
    outputs=["art_in/leader/aren4_pose.png"], check=["шарфа нет, на шее высокий воротник", "плечи и бёдра закрыты, спина свободна"],
    note="После этого шага aren4_pose — главный эталон стиля (ANCHOR_HERO) для всего арта.")
add(id="L4b", chat=C, type="edit", title="Рабочая поза Mira — снять шарф",
    refs=[{"path": "@choice:L2", "role": "Оригинал для правки"}], prompt=L["L4"][0], outputs=["art_in/leader/mira4_pose.png"])
chain("aren4", "art_in/leader", C, ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"], optional=("E4",))
chain("mira4", "art_in/leader", C, ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"], optional=("E4",))
add(id="L6", chat=C, type="gen", title="Базовый шарф (пустой слот)",
    refs=[{"path": "art_in/leader/aren4_pose.png", "role": "Reference 1 — холст и место"}, {"path": "@choice:L1", "role": "Reference 2 — дизайн шарфа"}],
    prompt=L["L6"][0], outputs=["art_in/gear/scarf_base.png"], compareWith="art_in/leader/aren4_pose.png",
    check=["узел на шее, концы назад-влево на высоте плеч", "наложи на позу — сидит на шее"])
add(id="L7", chat=C, type="edit", title="(по желанию) Проверка костюма правкой", optional=True,
    refs=[{"path": "art_in/leader/aren4_pose.png", "role": "Оригинал для правки"}], prompt=L["L7"][0],
    outputs=["art_in/leader/aren4_costume_test.png"], note="Если контур совпал с позой — будущие костюмы можно делать правкой.")
add(id="L-check", chat=C, type="note", title="Стоп: встройка Л1 в Claude Code",
    note="Лидер готов. Перед героями стоит проверить риг v2 в игре: в Claude Code — «Прочитай CLAUDE.md и docs/ART_BIBLE.md. Подгони цвета (tools/color_match.py для aren4 и mira4) и встрой лидера (Л1) по частям из art_in/leader/matched». Можно продолжать героев параллельно.")

# ---------- Герои ----------
def gen(id, chat, title, refs, key, outs, **k):
    add(id=id, chat=chat, type="gen", title=title, refs=refs, prompt=H[key][0], outputs=outs, **k)
A = {"path": ANCHOR, "role": "Reference 1 — эталон стиля (лидер)"}
F = "art_in/heroes"
C = "Haldor"
gen("H1", C, "Haldor: поза, плащ, щит", [A, {"path": "assets/haldor.png", "role": "Reference 2 — identity (старый Haldor)"}], "H1",
    [f"{F}/haldor5_pose.png", f"{F}/haldor5_cape.png", f"{F}/haldor5_shield.png"], newChat=True,
    check=["тот же Haldor, но в стиле лидера", "шарф на шее, наплечники, наручи, сапоги до колена", "кулаки без дырки"])
chain("haldor5", F, C, ["E1", "E2", "E3", "E5", "E6", "E7"])
gen("H1p", C, "Haldor: портрет", [{"path": f"{F}/haldor5_pose.png", "role": "Reference 1 — Haldor"}, {"path": f"{F}/haldor5_shield.png", "role": "Reference 2 — щит"}], "H1p", [f"{F}/haldor5_portrait.png"])
C = "Naia"
gen("H2", C, "Naia: поза и посох", [A, {"path": "art_in/naia_pose.png", "role": "Reference 2 — identity (старая Naia)"}], "H2",
    [f"{F}/naia5_pose.png", f"{F}/naia5_staff.png"], newChat=True, check=["та же Naia, вайб сохранён", "волосы за спиной, кулаки без дырки"])
chain("naia5", F, C, ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"])
gen("H2p", C, "Naia: портрет", [{"path": f"{F}/naia5_pose.png", "role": "Reference 1 — Naia"}], "H2p", [f"{F}/naia5_portrait.png"])
C = "Wren"
gen("H3", C, "Wren: 3 варианта", [A, {"path": f"{F}/naia5_pose.png", "role": "Reference 2 — герой-маг (рост)"}], "H3",
    [f"{F}/wren_var_{c}.png" for c in "abc"], newChat=True, choose={"label": "Какая Wren?", "copyTo": f"{F}/wren_pose.png"})
chain("wren", F, C, ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"], optional=("E4",))
gen("H3p", C, "Wren: портрет", [{"path": f"{F}/wren_pose.png", "role": "Reference 1 — Wren"}], "H3p", [f"{F}/wren_portrait.png"])
gen("H3i", C, "Wren: гримуар ×2, фея Nyx (тело и крыло)", [{"path": f"{F}/wren_pose.png", "role": "Reference 1 — Wren"}], "H3i",
    [f"{F}/wren_grimoire_closed.png", f"{F}/wren_grimoire_open.png", f"{F}/nyx_body.png", f"{F}/nyx_wing.png"])
add(id="nyx.E5", chat=C, type="edit", title="Nyx: моргание (E5)", refs=[{"path": f"{F}/nyx_body.png", "role": "Оригинал для правки"}],
    prompt=E["E5"][0], outputs=[f"{F}/nyx_body_blink.png"])
C = "Thorne"
gen("H4", C, "Thorne: 3 варианта", [A, {"path": f"{F}/haldor5_pose.png", "role": "Reference 2 — широкий герой (рост)"}], "H4",
    [f"{F}/thorne_var_{c}.png" for c in "abc"], newChat=True, choose={"label": "Какой Thorne?", "copyTo": f"{F}/thorne_pose.png"})
chain("thorne", F, C, ["E1", "E2", "E3", "E5", "E6", "E7", "E8"])
add(id="thorne.E9", chat=C, type="edit", title="thorne: Рука натяжения лука (E9)",
    refs=[{"path": f"{F}/thorne_pose.png", "role": "Оригинал для правки"}], prompt=E["E9"][0],
    outputs=[f"{F}/thorne_draw_arm.png"], compareWith=f"{F}/thorne_pose.png",
    check=["меняется только ближняя рука (слева)", "локоть назад на высоте плеча, кулак у щеки, ПОВЕРХ листьев мантии", "нет лука, тетивы и стрелы"],
    note="Решение автора 07.12 (Л1c-2): натяжение к щеке. Если pose уже готов — можно делать сразу.")
gen("H4p", C, "Thorne: портрет", [{"path": f"{F}/thorne_pose.png", "role": "Reference 1 — Thorne"}], "H4p", [f"{F}/thorne_portrait.png"])
main = H["H4i"][0]
m = re.search(r"Запаска для пункта 3 \(на двух ногах\): «(.*?)»", htext, re.S)
alt_item = m.group(1)
alt = re.sub(r"3\) Bramble, the druid's summoned bear \(ally\): .*?(?=\n\nART STYLE)", alt_item.replace("\\", "\\\\"), main, flags=re.S)
assert alt != main
gen("H4i", C, "Thorne: лук ×2 и медведь Bramble", [{"path": f"{F}/thorne_pose.png", "role": "Reference 1 — Thorne"}], "H4i",
    [f"{F}/thorne_bow.png", f"{F}/thorne_bow_alt.png", f"{F}/bramble_pose.png"], altPrompt=alt,
    note="Bramble на четырёх лапах — предложение. Если хочешь на двух ногах — кнопка «Запаска», и ниже делай цепочку «двуногий».")
q0 = len(steps)
chain("bramble", F, C, ["Q1", "E3", "Q2", "E5"])
for st in steps[q0:]: st["group"] = "четвероногий"
before = len(steps)
chain("bramble", F, C, ["E1", "E2", "E3", "E5"], optional=("E1", "E2", "E3", "E5"), suffix="b")
for st in steps[before:]:
    st["group"] = "двуногий (запаска)"; st["note"] = "Только если выбрал запаску (Bramble на двух ногах)."
    for m in st.get("batch", []):
        m["optional"] = False; m["note"] = ""      # шаг целиком по желанию; внутри пачки — все правки
    st["optional"] = True
C = "Vaelion"
gen("H5", C, "Vaelion: 3 варианта (серый фон)", [A, {"path": f"{F}/naia5_pose.png", "role": "Reference 2 — длинное одеяние (рост)"}], "H5",
    [f"{F}/vaelion_var_{c}.png" for c in "abc"], newChat=True, choose={"label": "Какой Vaelion?", "copyTo": f"{F}/vaelion_pose.png"})
chain("vaelion", F, C, ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"])
gen("H5i", C, "Vaelion: корона, меч, плащ", [{"path": f"{F}/vaelion_pose.png", "role": "Reference 1 — Vaelion"}], "H5i",
    [f"{F}/vaelion_crown.png", f"{F}/vaelion_sword.png", f"{F}/vaelion_cloak.png"])
gen("H5p", C, "Vaelion: портрет (витрина)", [{"path": f"{F}/vaelion_pose.png", "role": "Reference 1 — Vaelion"},
    {"path": f"{F}/vaelion_crown.png", "role": "Reference 2 — корона"}, {"path": f"{F}/vaelion_sword.png", "role": "Reference 3 — меч"}], "H5p", [f"{F}/vaelion_portrait.png"])

# ---------- 03 Мобы: M0 Hearthwood (эталоны ANCHOR_MOB / BLOB / FLY) ----------
Mo, motext = blocks("03_mobs_normal.md")
MF = "art_in/mobs/hearthwood"
C = "Мобы: Hearthwood (M0)"
main = Mo["M0"][0]
m = re.search(r"Запаска для пункта 2 \(кабан на двух ногах\): «(.*?)»", motext, re.S)
alt = re.sub(r"2\) Boar \(large four-legged enemy, a charging tank\): .*?(?=\n3\) Forest spirit)", m.group(1).replace("\\", "\\\\"), main, flags=re.S)
assert alt != main
add(id="M0", chat=C, type="gen", title="Hearthwood: слайм, кабан, дух (тело и крыло)", newChat=True,
    refs=[A, {"path": "assets/slime.png", "role": "Reference 2 — identity слайма"},
          {"path": "assets/brute.png", "role": "Reference 3 — identity кабана"},
          {"path": "assets/spirit.png", "role": "Reference 4 — identity духа"}],
    prompt=main, altPrompt=alt, redoPrompt=Mo["Перегенерация"][0],
    outputs=[f"{MF}/slime4.png", f"{MF}/boar4_pose.png", f"{MF}/spirit4_body.png", f"{MF}/spirit4_wing.png"],
    check=["все смотрят ВЛЕВО, стиль как у лидера, милые и смешные",
           "кабан: 4 прямые ноги видны, просвет между ногами и под брюхом, копыта на одной линии",
           "кабан: щетинистые манжеты над копытами прямой полосой, клыки на морде, хвост торчит из-за крупа, пасть закрыта",
           "дух без крыльев; крыло — одно, корень справа внизу"],
    note="После утверждения: boar4_pose = ANCHOR_MOB, slime4 = ANCHOR_BLOB, spirit4_body = ANCHOR_FLY для всех остальных "
         "мобов. Кабан на четырёх ногах — предложение ART_BIBLE §2.4; на двух ногах — кнопка «Запаска», ниже цепочка «двуногий» "
         "(дубина boar4_club — отдельной картинкой по правилам оружия, промпта пока нет).")
add(id="slime4.E5", chat=C, type="edit", title="slime4: Моргание по всей картинке (E5)",
    refs=[{"path": f"{MF}/slime4.png", "role": "Оригинал для правки"}], prompt=E["E5"][0], outputs=[f"{MF}/slime4_blink.png"])
q0 = len(steps)
chain("boar4", MF, C, ["Q1", "Q3", "E3", "E5", "Q4"])
for st in steps[q0:]: st["group"] = "четвероногий"
before = len(steps)
chain("boar4", MF, C, ["E1", "E2", "E3", "E5"], suffix="b")
for st in steps[before:]:
    st["group"] = "двуногий (запаска)"; st["note"] = "Только если выбрал запаску (кабан на двух ногах)."
    st["optional"] = True
add(id="spirit4.E5", chat=C, type="edit", title="spirit4: Моргание по телу (E5)",
    refs=[{"path": f"{MF}/spirit4_body.png", "role": "Оригинал для правки"}], prompt=E["E5"][0], outputs=[f"{MF}/spirit4_body_blink.png"])
add(id="M0-check", chat=C, type="note", title="Стоп: цвета и нарезка M0 в Claude Code",
    note="Мобы Hearthwood готовы. В Claude Code: «Подгони цвета (tools/color_match.py для slime4, boar4, spirit4) и нарежь "
         "мобов M0 через cut_hero2». Остальные локации (M1–M7) — после утверждения эталонов; фоны B0 и UI U1–U4 ниже можно делать в любой момент.")

# ---------- 07 Фоны: B0 Hearthwood (эталон ANCHOR_BG) — параллельно ----------
Bg, _ = blocks("07_backgrounds.md")
BF = "art_in/bg/hearthwood"
C = "Фоны: Hearthwood (B0)"
add(id="B0", chat=C, type="gen", title="Hearthwood: 3 мастера фона (шаги 1–3)", newChat=True, group="параллельно",
    refs=[A, {"path": "assets/bg_forest_1.jpg", "role": "Reference 2 — identity места и раскладка полос"}],
    prompt=Bg["B0"][0], redoPrompt=Bg["Перегенерация"][0],
    outputs=[f"{BF}/bg_hearthwood_{i}.png" for i in (1, 2, 3)],
    check=["тропа на 67–82% высоты, пустая, спокойная в центре", "любая половина ширины выглядит законченной",
           "края без обрезанных крупных объектов", "верх 12% спокойный (там UI)"],
    note="Можно делать параллельно с мобами (ART_QUEUE «Параллельно можно»). После утверждения bg_hearthwood_1 = ANCHOR_BG.")
add(id="B0.S", chat=C, type="edit", title="Hearthwood: небо и даль (правка S, к шагу 1)", group="параллельно",
    refs=[{"path": f"{BF}/bg_hearthwood_1.png", "role": "Оригинал для правки"}], prompt=Bg["Правка S"][0],
    outputs=[f"{BF}/bg_hearthwood_sky.png"], check=["небо и даль те же, ниже — спокойная даль без объектов"])
for i in (1, 2, 3):
    add(id=f"B0.N{i}", chat=C, type="edit", title=f"Hearthwood: ближний слой шага {i} (правка N)", group="параллельно",
        refs=[{"path": f"{BF}/bg_hearthwood_{i}.png", "role": "Оригинал для правки"}], prompt=Bg["Правка N"][0],
        outputs=[f"{BF}/bg_hearthwood_{i}_near.png"],
        check=["небо и даль — ровный серый #808080 по краям деревьев", "средний план, тропа и передний план не сдвинулись"])

# ---------- 09 UI-кит: U1–U4 (эталон ANCHOR_UI) — параллельно, U1 после B0 ----------
U, _ = blocks("09_ui_promo.md")
UF = "art_in/ui"
C = "UI-кит (U1–U4)"
URED = U["Перегенерация"][0]
def ui(id, title, refs, names, check, **k):
    add(id=id, chat=C, type="gen", title=title, refs=refs, prompt=U[id][0], redoPrompt=URED, group="параллельно",
        outputs=[f"{UF}/{n}.png" for n in names], check=check, **k)
ui("U1", "Панели (9-slice) — 6", [A, {"path": f"{BF}/bg_hearthwood_1.png", "role": "Reference 2 — ANCHOR_BG (стиль)"},
                                  {"path": "docs/gear_after.png", "role": "Reference 3 — нынешний UI (только направление)"}],
   ["panel_wood", "panel_parchment", "banner_title", "plate_name", "bar_frame", "tooltip"],
   ["рамка одной толщины со всех сторон, середина ровная (тянется)", "орнамент только в углах/на концах", "нет текста и значков"],
   newChat=True, note="Нужен ANCHOR_BG (шаг B0). После утверждения panel_wood и btn_primary (U2) = ANCHOR_UI.")
ui("U2", "Кнопки — 6", [{"path": f"{UF}/panel_wood.png", "role": "Reference 1 — панель кита"}, dict(A, role="Reference 2 — стиль игры")],
   ["btn_primary", "btn_primary_pressed", "btn_primary_disabled", "btn_secondary", "btn_round", "tab"],
   ["нажатая и выключенная — тот же размер и контур", "середина ровная, детали только на концах", "нет текста и значков"])
ui("U3", "Слоты и рамки редкости — 6", [{"path": f"{UF}/panel_wood.png", "role": "Reference 1 — кит"}, {"path": f"{UF}/btn_primary.png", "role": "Reference 2 — кит"}],
   ["slot_socket", "frame_common", "frame_rare", "frame_legendary", "frame_astral", "frame_herocard"],
   ["рамки 2–5 одного внешнего размера, лесенка богатства", "центр ровный тёмный #3b3428", "камни бледные (тонирует код)"])
ui("U4", "Мелкие значки — 6", [{"path": f"{UF}/btn_round.png", "role": "Reference 1 — кит"}, {"path": f"{UF}/frame_legendary.png", "role": "Reference 2 — кит"}],
   ["ico_star_full", "ico_star_empty", "ico_lock", "ico_back", "ico_close", "ico_settings"],
   ["одна простая крупная форма, читается в 24 px", "белый фон, без рамки и текста"])

for st in steps:
    st.setdefault("check", []); st.setdefault("note", ""); st.setdefault("optional", False); st.setdefault("outputs", []); st.setdefault("refs", []); st.setdefault("prompt", "")
    if st["type"] == "edit":
        st["check"] = st["check"] or ["наложи на оригинал: неизменное совпадает, размер холста тот же"]
START = re.findall(r"```\n(.*?)\n```", open(f"{P}/00_chat_start.md", encoding="utf-8").read(), re.S)[0]
data = {"version": 2, "stage": "Лидер и герои → мобы M0, фоны B0, UI U1–U4", "chatStart": START, "redoPrompt": REDO, "movedPrompt": MOVED,
        "batchHead": BATCH_HEAD, "steps": steps}
json.dump(data, open(os.path.join(HERE, "steps.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(steps), "steps;", sum(len(s["outputs"]) for s in steps), "outputs")
