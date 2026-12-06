# 02 — Герои: Haldor, Naia (перерисовка), Wren, Thorne, Vaelion

Правила — `ART_BIBLE.md`. **Начинать после лидера** (нужен ANCHOR_HERO = `art_in/leader/aren4_pose.png`).
Все герои одного роста с лидером, смотрят вправо. Свечение, руны, пыльца, лучи — кодом.
Цепочка рига каждого героя — `00_rig_edits.md` (указана под каждым героем). Один чат на героя.
Цвет-семьи: Haldor — copper, Naia — dusk, Wren — plum, Thorne — fern, Vaelion — moonsilver.

Порядок: **Haldor и Naia первыми** — после них они вместе с лидером становятся ANCHOR_HEROES (боец, маг, лидер)
для новых героев и мобов-гуманоидов.

---

## H1. Haldor — перерисовка с сохранением образа
Прикрепить: 1) ANCHOR_HERO 2) `assets/haldor.png` (identity)
Файлы: `art_in/heroes/haldor5_pose.png`, `haldor5_cape.png`, `haldor5_shield.png`

```
Generate 3 separate images, one asset per image. Do not combine them into a collage or contact sheet.

PURPOSE: a redraw of an existing hero, Haldor, for a cozy fantasy mobile game: the same character, now drawn at the quality and in the exact style of the new main hero, and built for code animation (separate head, elbows, wrists and knees).

REFERENCES:
- Reference 1: the master style — rendering, soft warm-brown outline, face style, proportions, level of polish, the canvas framing and the rig-ready A-pose construction. Match it exactly.
- Reference 2: identity only — who Haldor is: keep his face, curly chestnut hair, full beard, warm red scarf, copper-and-steel armour, round wooden shield with a copper rim, short sword on the hip, red cape. Do not copy its rendering quality or its pose.

ASSETS:
1) Haldor, working pose WITHOUT the cape and WITHOUT the shield: a sturdy, warm-hearted shield-bearer, broad and stocky, steady protective expression with a kind smile in the eyes. His red scarf wraps the neck (hides the neck joint). Rounded copper-trimmed steel pauldrons cover both shoulders; the sleeves end at the elbows under thick leather cuffs; steel bracers cover the forearms and wrists; leather gloves. A leather jerkin with crossed straps over a padded tunic, a belt with a large buckle, the short sword in its scabbard on the hip (part of the body), a tunic skirt with leather tassets to mid-thigh; boots up to just below the knee with turned-down tops.
2) Haldor's cape alone: draw ONLY the red cape as it would hang behind the character of image 1, on the same canvas at the same position, as if the character were invisible: hanging from the shoulders to the back of the knees, warm red with a darker red lining and a frayed hem, fastened under the pauldrons. Paint the full cape including the part hidden behind the body.
3) Haldor's shield alone: the round wooden shield with a copper rim, copper rivets and a raised copper boss, front view, standing upright; the grip is behind it (not visible).

ART STYLE: identical to Reference 1 — cozy stylized 2D fantasy, soft painted, flat shapes with gentle gradients, soft warm-brown outline, soft top-left light, chibi about 2.5 heads tall.

TECHNICAL:
- Image 1: full body, 3/4 side view facing the viewer's right; neutral A-pose, arms straight and slightly away from the body, not overlapping the torso or each other; both hands closed empty fists with NO hole; feet shoulder-width apart, soles on one horizontal line; nothing crosses the arms. Canvas 1024×1536, the same framing as Reference 1: top of the head at about 7%, soles at about 95%.
- Image 2: canvas 1024×1536, the same position as image 1.
- Image 3: square 1024×1024, the shield about 75% of the canvas.
- Plain flat pure white background. No ground, no shadow, no glow, no effects, no text.
```

Цепочка (00): E1 noarms → E2 torso → E3 head → E5 blink → E6 hurt → E7 joy. Файлы `haldor5_<часть>.png`.

### H1p. Портрет Haldor
Прикрепить: `haldor5_pose.png` + `haldor5_shield.png`. Файл: `art_in/heroes/haldor5_portrait.png`
```
Generate 1 image: a bust portrait of the character in Reference 1 — same face, hair, beard, scarf, armour and colours; the top edge of his shield from Reference 2 is visible at the lower right. Head and shoulders to mid-chest, slight 3/4 view facing the viewer's right, steady, warm, protective expression. Soft warm light from the top-left with a faint copper rim light. Same style and outline as the reference, slightly more facial detail. Square 1024×1024, head centred, top of the hair at about 8% from the top, bust cut by the bottom edge. Plain flat pure white background, no frame, no text, no particles.
```

---

## H2. Naia — перерисовка с сохранением образа
Прикрепить: 1) ANCHOR_HERO 2) `art_in/naia_pose.png` (identity)
Файлы: `art_in/heroes/naia5_pose.png`, `naia5_staff.png`

```
Generate 2 separate images, one asset per image. No collage.

PURPOSE: a redraw of an existing hero, Naia, for a cozy fantasy mobile game: the same character, now drawn at the quality and in the exact style of the new main hero, and built for code animation (separate head, back hair, elbows, wrists and robe hem).

REFERENCES:
- Reference 1: the master style — rendering, soft warm-brown outline, face style, proportions, level of polish, canvas framing and the rig-ready A-pose construction. Match it exactly.
- Reference 2: identity only — who Naia is: keep her gentle, calm, slightly melancholic face, long wavy cream-blonde hair with a braided crown and a teal leaf ornament, the blue hooded capelet with a round gold-and-turquoise brooch, the long blue, teal and cream robe with water-drop motifs, the brown belt with a leather pouch, brown boots, and her wooden staff with a blue water orb. Do not copy its rendering or the hole in her fist.

ASSETS:
1) Naia, working pose WITHOUT the staff: a quiet water mage. The hood of her capelet lies on her shoulders and hides the neck; the capelet covers both shoulders; wide sleeves end at the elbows with a teal cuff, fitted cream under-sleeves cover the forearms to the wrists, soft cuffed wrists; the long robe reaches just above the ankles, only the brown boots show below it. Her long hair falls behind her back, not over the arms.
2) Naia's staff alone: a slender wooden staff, the top curled around a floating blue water orb with a soft ripple inside, a small teal leaf charm tied below it. Perfectly vertical, orb at the top, handle at the bottom with a plain straight grip section in the middle of the handle.

ART STYLE: identical to Reference 1 — cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi about 2.5 heads tall.

TECHNICAL:
- Image 1: full body, 3/4 side view facing the viewer's right; neutral A-pose, arms straight and slightly away from the body, not overlapping the torso or each other; both hands closed empty fists with NO hole; feet shoulder-width apart on one line. Canvas 1024×1536, the same framing as Reference 1 (top of the head about 7%, soles about 95%).
- Image 2: canvas 1024×1536, the staff about 92% of the height, no hand.
- Plain flat pure white background. No ground, no shadow, no glow, no water effects, no text.
```

Цепочка (00): E1 → E2 → E3 → **E4 hair_back** → E5 → E6 → E7 → E8 open_hands. Файлы `naia5_<часть>.png`.
Подол мантии код отделяет по линии бёдер (мягкая деформация) — отдельная правка не нужна.

### H2p. Портрет Naia
Прикрепить: `naia5_pose.png`. Файл: `art_in/heroes/naia5_portrait.png`
```
Generate 1 image: a bust portrait of the character in the reference — same face, hair, hood, brooch and colours. Head and shoulders to mid-chest, slight 3/4 view facing the viewer's right, calm, gentle, slightly melancholic look. Soft warm light from the top-left with a faint blue rim light. Same style and outline, slightly more facial detail. Square 1024×1024, head centred, top of the hair about 8% from the top. Plain flat pure white background, no frame, no text, no particles.
```

---

## H3. Wren — ведьма (редкая), семья plum
Прикрепить: 1) ANCHOR_HERO 2) `naia5_pose.png` (маг, рост)
Файлы: `art_in/heroes/wren_var_a.png` … `_c.png` → выбранный = `wren_pose.png`

```
Generate 3 separate images, one design variant per image. No collage.

PURPOSE: a rare playable hero for a cozy fantasy mobile game. The chosen variant becomes the rig-ready working pose (the game animates head, elbows, wrists and knees separately).

REFERENCES:
- Reference 1: the master style — rendering, soft warm-brown outline, face style, proportions, polish, canvas framing and the A-pose construction.
- Reference 2: another hero of the same roster — match the height and the way joints are hidden by clothing.

CHARACTER: Wren, a powerful, commanding dark sorceress, about 25. Elegant and proud, a confident, slightly greedy and smug half-smile, half-lidded eyes — she knows she is the strongest in the room. She floats slightly above the ground. Palette: deep plum, aubergine, dusty violet, near-black purple, small antique-brass accents, a touch of pale lilac. A fitted bodice with a tall standing collar that hides the neck; structured rounded shoulder caps; sleeves that end at the elbows in layered ruffled cuffs, with dark leather gauntlet-gloves covering the forearms and wrists; a layered skirt ending at mid-thigh with a pointed feather-like hem; knee-high heeled dark boots whose tops cover the knees. Long dark plum-black hair. No horns, no horned headdress, no hat. Nothing in her hands (her grimoire floats separately).
Variants differ only in: A) collar shaped like folded moth wings, hair in a high bun (no back hair); B) high lace collar with an eye-shaped brass brooch, hair in a long sleek tail falling straight behind the back; C) collar of dark feathers, hair in a braided crown (no back hair).

ART STYLE: identical to Reference 1 — cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi about 2.5 heads tall. Dark but cozy, not horror.

TECHNICAL (rig-ready):
- Full body, 3/4 side view facing the viewer's right.
- Neutral A-pose: arms straight, slightly away from the body, not overlapping the torso or each other.
- Both hands closed empty fists, fingers fully curled, NO hole through the fist.
- Joints hidden as described: collar over the neck, shoulder caps over the shoulders, cuffs at the elbows, gauntlets over the wrists, skirt over the hips, boot tops over the knees.
- Feet shoulder-width apart, soles on one horizontal line, toes pointing slightly downward (she floats).
- Hair and any ribbons stay behind the back and never cross the arms.
- Canvas 1024×1536, centred, top of the head about 7% from the top, soles at about 95%.
- Plain flat pure white background. No ground, no shadow, no glow, no magic effects, no particles, no text.
```
Цепочка (00): E1 → E2 → E3 → (E4, если вариант B) → E5 → E6 → E7 → E8. Файлы `wren_<часть>.png`.

### H3p. Портрет Wren
Прикрепить: `wren_pose.png`. Файл: `art_in/heroes/wren_portrait.png`
```
Generate 1 image: a bust portrait of the character in the reference — same face, hair, collar, outfit and colours. Head and shoulders to mid-chest, slight 3/4 view facing the viewer's right, a confident, slightly smug half-smile, one eyebrow slightly raised. Soft warm light from the top-left with a faint plum rim light. Same style and outline, slightly more facial detail. Square 1024×1024, head centred, top of the hair about 8% from the top. Plain flat pure white background, no frame, no text, no particles.
```

### H3i. Предметы Wren — 4
Прикрепить: 1) `wren_pose.png`
Файлы: `wren_grimoire_closed.png`, `wren_grimoire_open.png`, `nyx_body.png`, `nyx_wing.png`
```
Generate 4 separate images, one object per image. No collage.

REFERENCE 1: style, outline, palette and scale — these belong to this sorceress.

1) Grimoire, closed: a thick floating spellbook in 3/4 view, deep plum leather cover with antique-brass corners and a brass eye-shaped emblem in the centre, a brass clasp, slightly worn page edges. Square 1024×1024, the book about 55% of the canvas width.
2) Grimoire, open: the same book wide open facing the viewer, pages with faint violet hand-drawn abstract runes and small illustrations (no real letters), a ribbon bookmark hanging down. Same scale as image 1. Square 1024×1024.
3) Nyx body, without wings: a tiny dark moth-fairy familiar — round fluffy moth-like body, soft plum-grey fur, small cute face with big dark shiny eyes and a mischievous smile, two feathery antennae, tiny arms and legs tucked to the body. 3/4 view facing the viewer's RIGHT. Square 1024×1024, about 40% of the canvas height, centred.
4) Nyx wing, one wing only: a moth wing, plum and dusty violet with a soft eye-pattern spot, fuzzy edge. The wing spreads up and to the right; its narrow root is at the lower-left. Square 1024×1024, about 70% of the canvas.

ART STYLE: same as the reference. TECHNICAL: plain flat pure white background, no hands, no character, no shadow, no glow halo, no particles, no text.
```
Nyx — E5 blink по `nyx_body`. Склянка яда — `08_vfx.md` P1.

---

## H4. Thorne — друид (редкий), семья fern
Прикрепить: 1) ANCHOR_HERO 2) `haldor5_pose.png` (широкий боец, рост)
Файлы: `art_in/heroes/thorne_var_a.png` … `_c.png` → выбранный = `thorne_pose.png`

```
Generate 3 separate images, one design variant per image. No collage.

PURPOSE: a rare playable hero (healer and summoner) for a cozy fantasy mobile game. The chosen variant becomes the rig-ready working pose (head, elbows, wrists and knees animated separately).

REFERENCES:
- Reference 1: the master style — rendering, outline, face style, proportions, polish, canvas framing and the A-pose construction.
- Reference 2: another hero of the roster — the same height; a good example of a broad, sturdy build and of joints hidden by clothing.

CHARACTER: Thorne, a big, kind-hearted forest druid, about 35. Broad shoulders, a sturdy, slightly round build, gentle eyes, a warm calm smile, a thick brown beard with tiny white flowers woven in (the beard hides the neck). Palette: fern green, moss green, bark brown, warm cream, small touches of soft yellow. A thick mantle of moss and fern fronds covering both shoulders; a cream linen shirt whose sleeves end at the elbows, rolled up under leather straps; carved bark bracers covering the forearms and wrists; a leather jerkin with carved wooden toggles; a knee-length leaf-and-leather kilt-tunic over brown trousers; sturdy boots up to the knee with fur tops; a wooden-bead necklace with a carved acorn. Brown hair tied back short, a few leaves in it. No antlers, no horns, no hat. Nothing in his hands (his bow is separate).
Variants differ only in: A) mantle of moss with fern fronds and small mushrooms; B) mantle of woven leaves with a fur lining and a bear-claw clasp; C) mantle of thick moss with tiny white flowers and a carved wooden shoulder plate on each side.

ART STYLE: identical to Reference 1 — cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi about 2.5 heads tall.

TECHNICAL (rig-ready):
- Full body, 3/4 side view facing the viewer's right.
- Neutral A-pose: arms straight, slightly away from the body, not overlapping the torso or each other.
- Both hands closed empty fists, NO hole through the fist.
- Joints hidden as described: beard over the neck, mantle over the shoulders, rolled sleeves at the elbows, bracers over the wrists, kilt over the hips, fur boot tops over the knees.
- Feet shoulder-width apart, soles on one horizontal line; beard and hair do not cross the arms.
- Canvas 1024×1536, centred, top of the head about 7% from the top, soles at about 95%.
- Plain flat pure white background. No ground, no shadow, no glow, no effects, no text.
```
Цепочка (00): E1 → E2 → E3 → E5 → E6 → E7 → E8. Файлы `thorne_<часть>.png`.

### H4p. Портрет Thorne
Прикрепить: `thorne_pose.png`. Файл: `art_in/heroes/thorne_portrait.png`
```
Generate 1 image: a bust portrait of the character in the reference — same face, beard, hair, mantle and colours. Head and shoulders to mid-chest, slight 3/4 view facing the viewer's right, a warm, reassuring smile, kind eyes. Soft warm light from the top-left with a faint fern-green rim light. Same style and outline, slightly more facial detail. Square 1024×1024, head centred, top of the hair about 8% from the top. Plain flat pure white background, no frame, no text, no particles.
```

### H4i. Лук Thorne и медведь Bramble — 3
**Bramble — [ПРЕДЛОЖЕНИЕ ART_BIBLE §2.4] на четырёх лапах.** Если автор против — в пункте 3 используй текст «запаска».
Прикрепить: 1) `thorne_pose.png`
Файлы: `thorne_bow.png`, `thorne_bow_alt.png`, `bramble_pose.png`

```
Generate 3 separate images. No collage.

REFERENCE 1: style, outline, palette — these belong to this druid.

1) Living bow (vertical): a long bow made from one curved living branch, light bark with green moss, small leaves and swelling buds at both tips, a wrapped leather grip in the exact middle. Drawn WITHOUT a string (the game adds it). Perfectly vertical, the grip is a plain straight section exactly at the vertical centre of the canvas, the curve bulges to the viewer's right. Canvas 1024×1536, about 85% of the height.
2) The same bow concept, variant: darker wood with ivy and three small white flowers near the upper tip. Same layout rules.
3) Bramble, the druid's summoned bear (ally): a big cozy moss bear standing on all four legs, 3/4 side view facing the viewer's RIGHT. Warm brown fur, thick moss and fern fronds growing along the back and over the shoulders like a mantle, small wildflowers behind the ears, a fluffy ruff of fur around the neck and thick fur tufts over the elbows and knees, a short mossy tail, a kind but brave face. Rig-ready standing pose: all four legs straight and clearly separated (the far legs partly visible between the near legs), paws flat on one horizontal line, head level, mouth closed. Square 1024×1024, the bear about 85% of the canvas width, paws at about 95% of the height.

ART STYLE: same soft painted cozy fantasy, soft warm-brown outline, gentle gradients.
TECHNICAL: plain flat pure white background, no hands, no ground, no shadow, no glow, no particles, no text.
```
Запаска для пункта 3 (на двух ногах): «3) Bramble, the druid's summoned bear (ally), standing upright on two legs, 3/4 view facing the viewer's RIGHT, warm brown fur, a moss-and-fern mantle covering the shoulders, a mossy fur skirt covering the hips, fur tufts over the elbows and knees, flowers behind the ears, kind but brave face. Neutral A-pose: front legs straight and slightly away from the body, paws closed like fists with no hole; feet apart on one horizontal line. Square 1024×1024, about 88% of the canvas height, soles at about 95%.»
Цепочка Bramble (00): четвероногий — Q1 nolegs → E3 head → Q2 tail → E5 blink (запаска — E1 → E2 → E3 → E5). Файлы `bramble_<часть>.png`.

---

## H5. Vaelion — эльф (легендарный), семья moonsilver. Фон — СЕРЫЙ #A0A0A0
Прикрепить: 1) ANCHOR_HERO 2) `naia5_pose.png` (длинное одеяние, рост)
Файлы: `art_in/heroes/vaelion_var_a.png` … `_c.png` → выбранный = `vaelion_pose.png`

```
Generate 3 separate images, one design variant per image. No collage.

PURPOSE: the legendary playable hero of a cozy fantasy mobile game — the most regal and spectacular character of the roster. The chosen variant becomes the rig-ready working pose (head, back hair, elbows, wrists and robe hem animated separately).

REFERENCES:
- Reference 1: the master style — rendering, outline, face style, proportions, polish, canvas framing and the A-pose construction.
- Reference 2: another hero of the roster — the same height; how a long robe with only the boots showing is built.

CHARACTER: Vaelion, an elf of an ancient royal bloodline, looks about 25, timeless. Long pointed ears, long straight white hair tied low and falling straight down behind his back, calm, proud, serene expression with a faint confident smile, pale silver-grey eyes. Palette "moonsilver": silver-white, pale gold, soft moonlight blue, deep midnight-blue accents for contrast. A high collar hides the neck; silver filigree pauldrons shaped like crescent moons cover both shoulders; wide sleeves end at the elbows with pale-gold cuffs; slim silver bracers cover the forearms and wrists; a long tabard with a pale-gold moon-and-star embroidery; a robe reaching just above the ankles, slim silver boots showing below. NOT wearing a crown (it floats separately), no weapons (separate), no cloak (separate).
Variants differ only in: A) crescent pauldrons with layered feather-like silver plates; B) pauldrons shaped like folded silver leaves, a tabard with a star-map pattern; C) a high mantle-collar of pale gold with a moonstone clasp, simpler pauldrons.

ART STYLE: identical to Reference 1 — cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi about 2.5 heads tall. Elegant, not cold; the most detailed hero, still readable at mobile size.

TECHNICAL (rig-ready):
- Full body, 3/4 side view facing the viewer's right.
- Neutral A-pose: arms straight, slightly away from the body, not overlapping the torso or each other.
- Both hands closed empty fists, NO hole through the fist.
- Joints hidden as described; the robe hem ends just above the ankles.
- Feet shoulder-width apart, soles on one horizontal line; the hair falls behind the back and never crosses the arms.
- Canvas 1024×1536, centred, top of the head about 7% from the top, soles at about 95%.
- Plain flat solid medium-grey background (#A0A0A0). No ground, no shadow, no glow, no effects, no text.
```
Цепочка (00): E1 → E2 → E3 → E4 → E5 → E6 → E7 → E8. Файлы `vaelion_<часть>.png`.

### H5i. Предметы Vaelion — 3
Прикрепить: 1) `vaelion_pose.png`
Файлы: `vaelion_crown.png`, `vaelion_sword.png`, `vaelion_cloak.png`
```
Generate 3 separate images, one object per image. No collage.

REFERENCE 1: style, outline, palette and canvas position of the elf hero these objects belong to.

1) Floating crown: a slender, elegant crown that looks made of solidified moonlight — pale gold and silver, thin rising points shaped like crescent moons and tiny stars, a small moonstone in front. Slight 3/4 front angle. Square 1024×1024, about 60% of the canvas width.
2) Sword of light: a slim straight sword of pale silver-white light with a faint moonlight-blue edge, a delicate pale-gold crescent crossguard, a short grip. Perfectly vertical, point up, hilt at the bottom. Painted as a solid object with the same soft outline (not a glow effect). Canvas 1024×1536, about 85% of the height.
3) Royal cloak: draw ONLY the cloak as it would hang behind the character of Reference 1, on the same 1024×1536 canvas and at the same position, as if the character were invisible: from the shoulders to just above the ankles, midnight-blue outside with a silver star pattern, pale-gold border, silver-white lining at the edges, a crescent-moon clasp at the front of the neck. Paint the full cloak including the part hidden behind the body. It hangs calmly, slightly flowing back toward the viewer's left.

ART STYLE: same as the reference. TECHNICAL: plain flat solid medium-grey background (#A0A0A0), no hands, no body, no shadow, no glow halo, no particles, no text.
```

### H5p. Портрет Vaelion (витрина: с короной и веером мечей)
Прикрепить: `vaelion_pose.png`, `vaelion_crown.png`, `vaelion_sword.png`. Файл: `art_in/heroes/vaelion_portrait.png`
```
Generate 1 image: a bust portrait of the character in Reference 1 — same face, hair, outfit and colours. Head and shoulders to mid-chest, slight 3/4 view facing the viewer's right, serene proud expression. The crown from Reference 2 floats just above his head, and five swords like the one in Reference 3 fan out behind his shoulders like wings. Soft moonlight from the top-left. Same style and outline, slightly more facial detail. Square 1024×1024, head centred, crown top about 6% from the top. Plain flat solid medium-grey background (#A0A0A0), no frame, no text, no particles.
```

---

## Перегенерация одной картинки
```
Regenerate only image [N] from my previous request with the same requirements and references. Fix: [что не так]. Keep everything else as specified.
```

## Чек-лист
- [ ] Haldor: pose, cape, shield, цепочка (noarms, torso, head, blink, hurt, joy), portrait
- [ ] Naia: pose, staff, цепочка (+ hair_back, open_hands), portrait
- [ ] Wren: pose, цепочка, portrait, grimoire ×2, nyx_body (+blink), nyx_wing
- [ ] Thorne: pose, цепочка, portrait, bow (+alt), Bramble pose + цепочка
- [ ] Vaelion: pose, цепочка, crown, sword, cloak, portrait
