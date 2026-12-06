# 01 — Лидер: Aren и Mira

Бриф (CONTENT Р2, Р4; TASK_leader_art): странник-картограф, идёт за ветром и собирает карты (Compass, Starmap).
Лучше всех по детализации и характеру. Носит 4 слота: **оружие** (длинное в кулаке), **шарф** (отдельная часть,
узел + концы по ветру), **плащ** (слой за спиной от плеч до колен), **фамилиар** (у плеча). Поэтому базовая модель:
грудь и шея свободны под шарф, спина свободна под плащ (без рюкзака и тубуса на спине), кулаки пустые, без головного
убора, базовая одежда проще будущих костюмов. Цвет: кремовый, тёплая кожа, шалфей + акцент mint (ветер).

Правила — `ART_BIBLE.md` (живой риг: голова, локоть, кисть, колено отдельно). Утверждённый `aren4_pose` становится
**ANCHOR_HERO** — эталоном стиля для всего остального арта, поэтому лидер — самое тщательное место всей очереди.
Старый Naia здесь — только **направление стиля** (то, что нравится автору), не потолок качества.

Один чат ChatGPT на весь раздел. Шаги строго по порядку: L1 → (ты выбираешь) → L2 → L3 → L4 → L5 (цепочка рига) → L6.

---

## L1. Концепт Aren — 4 варианта (сразу в рабочей позе)
Прикрепить: 1) STYLE_DIRECTION (`art_in/naia_pose.png`) 2) `assets/haldor.png` (только конструкция)
Файлы: `art_in/leader/aren4_concept_a.png` … `_d.png`

```
Generate 4 separate images, one character design per image. Do not combine them into a collage, contact sheet or sprite sheet.

PURPOSE: concept variants of the main hero (the player's leader) of a cozy fantasy mobile game. The chosen variant will become the rig-ready working pose, so every variant must follow the technical rules below exactly.

REFERENCES:
- Reference 1: the style direction — soft painted rendering, soft warm-brown outline, colour mood, chibi proportions, face style and the calm, slightly melancholic vibe. Keep this direction, but render it cleaner and more polished, with crisper shapes and more refined faces: this hero must be the best-looking character of the game.
- Reference 2: construction only — see how rounded shoulder armour and bracers hide the joints. Do not copy his outfit, face or colours.

CHARACTER (same for all 4): a young male wanderer-cartographer, about 20 years old, who follows the wind and collects old maps. Calm quiet confidence, a soft thoughtful half-smile, gentle and slightly melancholic high-fantasy mood. Travel-worn but neat clothes. He must look like the main hero: the most detailed and characterful figure in the game, with a silhouette that is instantly recognizable, but the base outfit stays fairly simple (future cloaks and costumes must stand out on top of it). Base colours: cream, warm leather brown, sage green; mint-green accents as the wind theme. He wears a long, slightly faded mint-sage knitted scarf: wrapped around the neck, knot at the front, both long ends blown back behind him toward the viewer's left by a light wind. No hat or headwear.

VARIANTS (change only these elements):
A) Hooded traveller: short shoulder capelet with a soft hood lying folded on the shoulders; mid-thigh belted tunic-coat; leather map case and a small brass compass on the belt at the hip. Messy chestnut-brown hair.
B) Wind apprentice: layered sage shoulder mantle with mint trim and tiny wind-swirl embroidery; wide cloth sash belt with a brass compass buckle; mid-thigh tunic, fitted trousers, tall soft boots. Light ash-brown windswept hair.
C) Field cartographer: rounded leather shoulder guards; cream shirt with a leather waistcoat; wide travel belt with pouches, a rolled map and a short map tube worn horizontally at the hip; mid-thigh coat skirt. Dark chocolate hair with lighter windswept strands.
D) Sky courier: high-collared light coat; short double-layered shoulder capelet with feather-shaped edges; mint ribbon ties at the cuffs; mid-thigh coat skirt; small satchel at the hip. Sandy-blond hair tied in a tiny low tail.

ART STYLE: cozy stylized 2D fantasy, soft painted look, flat shapes with gentle gradients, rounded organic forms, soft warm-brown outline (no hard black outlines), soft light from the top-left, warm muted palette, chibi proportions about 2.5 heads tall, big expressive eyes as in Reference 1. Strong readable silhouette at mobile size, no tiny fussy details.

TECHNICAL (rig-ready, identical for all 4):
- Full body, 3/4 side view facing the viewer's right.
- Neutral A-pose: both arms straight and slightly away from the body, not overlapping the torso, the clothing or each other.
- Both hands are closed fists, empty, fingers fully curled, with NO hole or gap through the fist. Nothing in the hands.
- Joints hidden by design (the game animates head, elbows, wrists and knees separately): a neat high collar hides the neck; the shoulder piece of the variant covers each shoulder and the arm starts underneath it; the sleeve ends at the elbow in a turned-back cuff and a leather bracer or long glove covers the forearm and wrist; fingerless or full gloves on the hands.
- Hips covered by the tunic/coat skirt down to mid-thigh; the legs start underneath it; soft boots reach just below the knee, their top edge hides the knee.
- Feet shoulder-width apart, both soles on one horizontal line.
- Hair and scarf ends stay behind the back or above the shoulders and never cross the arms.
- The back is clear (no backpack, no tube or weapon on the back) — a cloak will be layered there later.
- Canvas 1024×1536 (2:3), character centred horizontally, top of the head at about 7% from the top edge, soles at about 95% of the height.
- Plain flat pure white background (#FFFFFF). No ground, no cast shadow, no glow, no particles, no motion lines, no text, no watermark.
```

**Ты выбираешь один** (можно «A, но волосы из C» — тогда отдельная правка, промпт ниже).

Правка выбранного варианта (если нужно смешать):
```
Edit the attached image (Reference 1). Reference 2 is used only for the hair.
PRESERVE: pose, position on the canvas, scale, proportions, face, outfit, colours, outline, white background.
CHANGE: [replace the hair with the hairstyle and hair colour from Reference 2 / change ...].
DO NOT: move, crop or rescale the character; do not change the outfit, pose, hands or scarf; do not add objects, shadows or effects.
```

---

## L2. Концепт Mira — 2 варианта
Прикрепить: 1) выбранный `aren4_concept_*.png` 2) STYLE_DIRECTION
Файлы: `art_in/leader/mira4_concept_a.png`, `_b.png`

```
Generate 2 separate images, one character per image. No collage.

PURPOSE: the female version of the leader from Reference 1. Same outfit concept, same quality and level of detail — she must look like the same hero in another appearance, not a different character.

REFERENCES:
- Reference 1: exact outfit design, colours, materials, scarf and accessories to transfer; also the exact pose, framing and size on the canvas.
- Reference 2: style direction and vibe (render at the quality of Reference 1).

CHARACTER: young female wanderer-cartographer, about 20 years old, calm quiet confidence, soft thoughtful look, gentle slightly melancholic high-fantasy mood. The outfit is the same as in Reference 1, adapted to her figure (same shoulder piece, belt, map items, boots and long mint-sage scarf with ends blown back toward the viewer's left). No hat.
- Variant A: warm auburn hair tied in a short high ponytail that ends above the shoulder blades, behind the head.
- Variant B: dark chocolate chin-length bob with a few wind-blown strands, small braid behind one ear.
Hair never falls onto the shoulders in front and never crosses the arms.

ART STYLE: identical to Reference 1 (cozy stylized 2D fantasy, soft painted, soft warm-brown outline, soft top-left light, chibi about 2.5 heads tall).

TECHNICAL: identical to Reference 1 — 3/4 view facing the viewer's right; neutral A-pose with straight arms slightly away from the body, not overlapping the torso; both hands closed empty fists with no hole; the same joint coverage as Reference 1 (high collar, shoulder piece, elbow cuffs with bracers, gloves, mid-thigh skirt, boots up to the knee); feet shoulder-width apart on one line; back clear. Canvas 1024×1536, top of the head about 7% from the top, soles at about 95%, same height as Reference 1. Plain flat pure white background, no ground, no shadow, no effects, no text.
```

---

## L3. Портреты (после выбора Aren и Mira) — 2 картинки
Прикрепить: 1) выбранный Aren 2) выбранная Mira
Файлы: `art_in/leader/aren4_portrait.png`, `art_in/leader/mira4_portrait.png`

```
Generate 2 separate images: image 1 is the character from Reference 1, image 2 is the character from Reference 2. No collage.

PURPOSE: bust portraits for the leader-select screen, hero cards and the ultimate-ability cut-in.

Each portrait: the same character, same face, hair, outfit, scarf and colours as its reference. Head and shoulders down to mid-chest, slight 3/4 view facing the viewer's right, eyes looking slightly ahead to the right, calm confident expression with a soft hint of a smile; the scarf ends drift behind the shoulder in a light wind. Soft warm light from the top-left with a gentle mint rim light on the hair edge.

ART STYLE: same as the references (soft painted cozy fantasy, soft warm-brown outline, gentle gradients). Slightly more facial detail than the full-body art, but the same character design.

TECHNICAL: square 1024×1024; the head centred horizontally, top of the hair at about 8% from the top; the bust is cut by the bottom edge. Plain flat pure white background, no frame, no vignette, no text, no particles.
```

---

## L4. Рабочая поза без шарфа — 2 правки (по одной в сообщении)
Прикрепить: выбранный концепт. Файлы: `art_in/leader/aren4_pose.png`, затем `art_in/leader/mira4_pose.png`

```
Edit the attached image.
PRESERVE: the exact same character, pose, position on the canvas, scale, proportions, face, hair, outfit, colours, outline thickness, lighting and the white background.
CHANGE: remove the scarf completely — both the wrap around the neck and the long ends. Paint what was underneath: a neat high shirt collar around the neck and the clothing of the chest and shoulders, continuing the existing seams and folds. Where the scarf ends were behind the character, paint plain white background.
DO NOT: move, crop, rescale or recolour anything; do not change the arms, fists, legs or hair; do not add a necklace, new objects, shadows or effects.
```

Проверка глазами: плечи и бёдра закрыты, кулаки без дырки, ничего не пересекает руки, спина свободна.

---

## L5. Цепочка рига — для Aren, потом для Mira
По `00_rig_edits.md`, к утверждённой картинке, пачками по оригиналу (от pose: E1, E3, E4, E8 → E2 к noarms → от head: E5, E6, E7):
| Правка | К чему | Файл |
|---|---|---|
| E1 noarms | `aren4_pose` | `art_in/leader/aren4_noarms.png` |
| E2 torso | `aren4_noarms` | `aren4_torso.png` |
| E3 head | `aren4_pose` | `aren4_head.png` |
| E4 hair_back | `aren4_pose` (только если волосы ниже ушей сзади — хвостик, коса) | `aren4_hair_back.png` |
| E5 blink | `aren4_head` | `aren4_head_blink.png` |
| E6 hurt | `aren4_head` | `aren4_head_hurt.png` |
| E7 joy | `aren4_head` | `aren4_head_joy.png` |
| E8 open_hands | `aren4_pose` | `aren4_open_hands.png` |
То же для `mira4_*`. После этой цепочки **встройка Л1** (Claude Code) — проверка рига v2 на лидере, пока
остальной арт не нарисован.

## L6. Базовый шарф (пустой слот) — 1 картинка
Прикрепить: 1) `aren4_pose.png` 2) выбранный `aren4_concept_*.png`
Файл: `art_in/gear/scarf_base.png`

```
Generate 1 image.

PURPOSE: the default worn scarf of the leader, drawn as a separate equipment layer that the game places on the character.

REFERENCES:
- Reference 1: canvas, scale and exact position of the character — the scarf must sit exactly where it would be worn on this character.
- Reference 2: the scarf design to reproduce (shape, knitted texture, colours).

SUBJECT: draw ONLY the scarf, as if it were worn by the character in Reference 1 but the character were invisible: the wrap around the neck with a loose knot at the front of the neck, and two long ends flowing back behind the shoulders toward the viewer's left in a light wind, slightly lifted, gently waving. Simple, slightly faded mint-sage knit with a cream stripe near the ends, small frayed tassels. It is the plainest scarf in the game (the empty-slot version).

ART STYLE: same as the references.

TECHNICAL: canvas 1024×1536, the scarf placed exactly at the neck position of Reference 1. The inner part of the wrap that would be hidden behind the neck is painted (no hole). The ends do not hang down over the arms' area — they flow back and to the left at shoulder height. Plain flat pure white background. No body, no neck, no hair, no shadow, no glow, no text.
```

Проверка: наложить на `aren4_pose` (50% прозрачности) — узел на шее, концы за спиной.

---

## L7. (по желанию, важно для будущей монетизации) Проверка костюма правкой
Прикрепить: `aren4_pose.png`. Файл: `art_in/leader/aren4_costume_test.png`

```
Edit the attached image.
PRESERVE: the exact pose, position, scale, proportions, outline, face, hair, hands and the white background.
CHANGE: change only the outfit into a festive winter-festival outfit: deep red coat with white fur trim on the shoulder piece and cuffs, gold buttons, same silhouette and same coverage of shoulders and hips.
DO NOT: move, crop or rescale; do not change the arms' position or the fists; do not add objects or effects.
```
Если контур совпадает с pose почти пиксель в пиксель — костюмы потом делаем правкой без нового рига.

---

## Перегенерация одной картинки (любой шаг)
```
Regenerate only image [N] from my previous request with the same requirements. Fix: [what is wrong — e.g. "the left fist has a hole", "the scarf end crosses the arm", "the character is smaller than the others"]. Keep everything else as specified.
```

## Чек-лист раздела
- [ ] aren4_concept_a–d  - [ ] mira4_concept_a–b  - [ ] aren4_portrait  - [ ] mira4_portrait
- [ ] aren4_pose  - [ ] mira4_pose  - [ ] цепочка Aren: noarms, torso, head, (hair_back), blink, hurt, joy, open_hands
- [ ] цепочка Mira: то же  - [ ] scarf_base  - [ ] (aren4_costume_test)
