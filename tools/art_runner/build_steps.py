"""Собирает tools/art_runner/steps.json из docs/art_prompts/*.md (текст промптов — только в md, здесь порядок шагов,
референсы и имена файлов). Запуск из корня проекта: python tools/art_runner/build_steps.py
Сейчас этап «Лидер и герои» (01, 02 + цепочки 00); следующие разделы добавляются сюда же."""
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
        key = h.group(1).split()[0].rstrip('.')
        out[key] = re.findall(r"```\n(.*?)\n```", body, re.S)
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
OPT_NOTE = {"E4": "только если есть длинные волосы, хвост или коса сзади",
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
           "Q1": ("nolegs", pose, "Без ног (четвероногий)"), "Q2": ("tail", pose, "Хвост отдельно")}
    groups = [[c for c in seq if src[c][1] == base] for base in (pose, f"{folder}/{prefix}_noarms.png", head)]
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

for st in steps:
    st.setdefault("check", []); st.setdefault("note", ""); st.setdefault("optional", False); st.setdefault("outputs", []); st.setdefault("refs", []); st.setdefault("prompt", "")
    if st["type"] == "edit":
        st["check"] = st["check"] or ["наложи на оригинал: неизменное совпадает, размер холста тот же"]
START = re.findall(r"```\n(.*?)\n```", open(f"{P}/00_chat_start.md", encoding="utf-8").read(), re.S)[0]
data = {"version": 2, "stage": "Лидер и герои", "chatStart": START, "redoPrompt": REDO, "movedPrompt": MOVED,
        "batchHead": BATCH_HEAD, "steps": steps}
json.dump(data, open(os.path.join(HERE, "steps.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(steps), "steps;", sum(len(s["outputs"]) for s in steps), "outputs")
