# 04 — Редкие локации: мобы, уникальные мобы, боссы

Бриф — CONTENT Р3 (таблица «Редкие локации») и «Мобы и боссы — эффекты». Тон: **волшебные, чуть угрожающие**
(но в нашем мягком стиле, без хоррора). Мобы смотрят **влево**, страж — **на зрителя**. Холст 1:1.
Размеры: мелкий ~55%, средний ~70%, крупный ~88%, босс ~92% высоты холста.
The Rift: обычные мобы — глитч-силуэты кодом, «Сшитый» — из частей других мобов кодом → арт только у The Watcher.

---

## R1. Enchanted Grove — фон сумеречный фиолетово-синий, бирюзовые светящиеся цветы → мобы тёплые, кремово-красные
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_FLY
Файлы: `art_in/mobs/grove/briar_pose.png`, `laume_body.png`, `laume_wing.png`, `kaukas_pose.png`, `briar_sword.png`, `kaukas_lantern.png`

```
Generate 6 separate images, one asset per image. Do not combine them into a collage, contact sheet or sprite sheet.

PURPOSE: enemies of the rare location "Enchanted Grove" (a magical forest at twilight) in a cozy fantasy mobile game. Tone: magical and slightly threatening, but still charming — not horror. The background is violet-blue twilight with glowing turquoise flowers, so enemies use warm bark, cream and red tones.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a floating enemy with separate wings.

ASSETS:
1) Briar Knight (medium fighter enemy): a knight made of dark twisted thorny branches, a helm of woven briar with two glowing-painted amber eyes in the visor gap, small rose-red buds growing on the armour, thick twisted-branch pauldrons covering both shoulders, overlapping bark plates covering the hips. Rig-ready A-pose, empty fists. Size: about 72%.
2) Laumė body (medium floating enemy), WITHOUT wings: a tall elegant forest fairy from Baltic folklore, long flowing golden-moss hair falling behind her back, a calm mysterious half-smile, a linen-white dress with a red-and-ochre woven Baltic-pattern sash and hem band, bare feet hanging relaxed, a small wreath of oak leaves and rue. Hands close to the body. Size: about 72%.
3) Laumė wing, one wing only: a large translucent wing like a birch leaf crossed with a dragonfly wing, pale gold with cream veins. The wing spreads up and to the right; its root (where it attaches) is the narrow point at the lower-left. About 75% of the canvas.
4) Kaukas (small fighter enemy, a unique enemy): a tiny Baltic house-spirit gnome, round red nose, a big grey beard, a tall pointed felt hat in faded red, a cheeky giggling face, a short brown coat whose wide collar covers the shoulders, a belt with a coin pouch, the coat skirt covering the hips. Rig-ready A-pose, empty fists. Size: about 50%.
5) Briar sword (weapon of asset 1): a long sword whose blade is one huge curved thorn, the guard of twisted vines with a single red bud. Weapon rules below.
6) Gnome lantern (item of asset 4): a small brass lantern hanging from a short crooked stick; a warm light painted inside the glass (no outer glow). Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted look, flat shapes with gentle gradients, soft warm-brown outline (no hard black lines), soft top-left light, chibi proportions, strong readable silhouettes at mobile size. Mysterious and magical rather than cute, but never gory or scary.

TECHNICAL — characters (1, 2, 4):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (1, 4): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described; beard and hair never cross the arms.
- Floating body (2): one solid piece.
- Square canvas 1024×1024, centred, bottom at about 95% (floating body centred vertically), sizes as given.
TECHNICAL — wing (3): square 1024×1024. Weapons (5, 6): perfectly vertical, handle at the bottom with a plain straight grip section in its middle; canvas 1024×1536, sword about 75% and lantern stick about 50% of the height; no hand.
ALL: plain flat pure white background (#FFFFFF). No ground, no cast shadow, no glow halo, no particles, no pollen, no motion lines, no text.
```

## R1b. Босс Enchanted Grove — Древний страж (перерисовка), смотрит на зрителя
Прикрепить: 1) REF_GUARDIAN = `assets/guardian.png` (identity) 2) ANCHOR_HERO
Файл: `art_in/mobs/grove/guardian4_pose.png` → затем noarms (общий промпт) → `guardian4_noarms.png`

```
Generate 1 image.

PURPOSE: the boss of the rare location "Enchanted Grove" — a redesign of the existing forest guardian into an ancient magical golem. It must stay recognizable as the same creature, but feel older, more magical and more imposing.

REFERENCES:
- Reference 1: identity only — keep its overall body construction, the wooden body, the leafy crown, the mushrooms, the glowing seed-core in the chest, the front-facing view and the massive fists; do not copy its rendering quality.
- Reference 2: the game's master style and the rig-ready A-pose construction (arms away from the body, joints hidden) — render the guardian at this quality.

SUBJECT: Ancient Guardian, a towering golem of old warm-brown wood and mossy stone, ancient carved runes along the arms and chest painted in pale turquoise, bioluminescent turquoise flowers and small glowing mushrooms in the moss (painted, no outer glow), a crown of branches with oak leaves, a large amber seed-core in the chest framed by roots. Mossy stone pauldrons cover both shoulders; a skirt of hanging roots and leaves covers the hips. Calm, ancient, slightly threatening eyes glowing amber.

ART STYLE: the master style of Reference 2 — cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Magical and imposing, not horror.

TECHNICAL:
- Front view facing the viewer (like Reference 1), symmetrical.
- Rig-ready A-pose: both arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); legs apart, soles on one horizontal line.
- Shoulders covered by the stone pauldrons, hips by the root skirt, elbows and knees by thick moss rings and bark bands, wrists by root bracelets; the head sits in a collar of mossy stone; nothing crosses the arms.
- Square canvas 1024×1024, centred, soles at about 95%, the creature about 92% of the canvas height.
- Plain flat pure white background. No ground, no shadow, no glow halo, no particles, no text.
```

---

## R2. Emberpeak — фон тёмные скалы, лава, дымное небо → мобы светлые (пепельные, охра) с горячими акцентами
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_FLY
Файлы: `art_in/mobs/emberpeak/salamander_pose.png`, `ogre_pose.png`, `aitvaras_body.png`, `aitvaras_tail.png`, `salamander_lance.png`, `ogre_club.png`

```
Generate 6 separate images, one asset per image. No collage, no contact sheet.

PURPOSE: enemies of the rare location "Emberpeak" (volcanic slopes) in a cozy fantasy mobile game. Tone: magical and slightly threatening, still charming. The background is dark rock, red-orange lava and smoky sky, so enemies use light ash, ochre and pale tones with hot orange accents to stay readable.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a floating enemy with separate parts.

ASSETS:
1) Salamander Lancer (medium fighter enemy): a bipedal salamander warrior, pale ash-grey scales with bright yellow spots, orange frills around the head, a proud fierce look, obsidian pauldrons covering both shoulders, a leather kilt with obsidian scales covering the hips, a long tail that hangs down behind it (not crossing the arms). Rig-ready A-pose, empty fists. Size: about 72%.
2) Obsidian Ogre (large heavy enemy): a hulking ogre with light grey basalt-stone skin, thin glowing-painted orange cracks, a big underbite with two small tusks, small fierce eyes, chunky basalt-rock pauldrons covering both shoulders, a hide kilt covering the hips. Rig-ready A-pose, empty fists. Size: about 88%.
3) Aitvaras body (small floating enemy, a unique enemy), WITHOUT its tail: a fiery rooster-like spirit from Lithuanian folklore, a plump body of ember-orange and gold feathers, a flame-shaped crest, small wings tucked to the body, sly greedy eyes, tiny legs tucked. Size: about 50%.
4) Aitvaras tail: a long comet-like tail of flame-shaped feathers, gold at the base fading to deep orange and red, streaming in an arc; its root (where it attaches) is at the upper-left of the image, it trails to the lower-right. About 75% of the canvas.
5) Obsidian lance (weapon of asset 1): a long dark wooden shaft wrapped in red leather, a leaf-shaped glossy black obsidian tip. Weapon rules below.
6) Obsidian club (weapon of asset 2): a massive club of dark basalt with obsidian shards and a leather-wrapped handle. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes. Threatening but charming, never gory.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (1, 2): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described.
- Floating body (3): one solid piece.
- Square canvas 1024×1024, centred, bottom at about 95% (floating body centred vertically), sizes as given.
TECHNICAL — tail (4): square 1024×1024. Weapons (5, 6): perfectly vertical, tip/head up, handle at the bottom with a plain straight grip section in its middle; canvas 1024×1536, lance about 85%, club about 65% of the height; no hand.
ALL: plain flat pure white background. No ground, no lava, no shadow, no glow halo, no sparks, no smoke, no particles, no text.
```

## R2b. Босс Emberpeak — Феникс (жар-птица)
Прикрепить: 1) ANCHOR_FLY (стиль парящего, части отдельно)
Файлы: `art_in/mobs/emberpeak/phoenix_body.png`, `phoenix_wing.png`, `phoenix_nest.png`

```
Generate 3 separate images, one asset per image. No collage.

PURPOSE: the boss of the rare location "Emberpeak" — a great fire phoenix (a firebird), built from separate parts for code animation.

REFERENCE 1: art style, soft outline and how a floating creature is drawn as separate parts.

ASSETS:
1) Phoenix body, WITHOUT wings: a majestic firebird in 3/4 view facing the viewer's LEFT, a proud fierce head with a crest of flame-shaped feathers, golden face feathers, a strong curved beak, bright amber eyes; the body feathers are gold at the chest fading to fiery orange and deep crimson; a long sweeping tail of flame-shaped plumes with peacock-like "eye" spots trails down and to the right; talons tucked. Square 1024×1024, the body with tail about 90% of the canvas.
2) Phoenix wing, one wing only: a large spread wing, gold coverts near the root fading to orange and crimson flight feathers with flame-shaped tips. Its root (where it attaches to the body) is the narrow point at the lower-right; the wing spreads up and to the left. Square 1024×1024, about 90% of the canvas.
3) Ash nest: a round nest of grey ash and charred twigs with smouldering ember-orange feathers woven in, as if the phoenix has curled up inside to be reborn (no bird visible), seen from a slight side angle. Square 1024×1024, about 70% of the canvas width.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline (feathers are painted shapes, not realistic fire), soft top-left light. Majestic and dangerous, but in the same soft style as the game.
TECHNICAL: plain flat pure white background. No ground, no shadow, no glow halo, no flames or sparks around the shapes, no smoke, no text.
```

---

## R3. Tower of Winds — фон небо, облака, бледный камень → мобы тёмные (чёрные перья, бронза, тёмный камень)
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_FLY
Файлы: `art_in/mobs/tower/tengu_pose.png`, `gargoyle_pose.png`, `shikigami.png`, `tengu_fan.png`

```
Generate 4 separate images, one asset per image. No collage.

PURPOSE: enemies of the rare location "Tower of Winds" (an ancient wind mage's tower above the clouds) in a cozy fantasy mobile game. Tone: magical and slightly threatening, still charming. The background is pale sky, clouds and light stone, so enemies use darker colours.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a small floating enemy.

ASSETS:
1) Tengu (medium fighter enemy): a crow warrior from Japanese folklore, glossy black feathers with a mint-blue sheen, a sharp crow beak, fierce yellow eyes, folded black wings on its back (part of the body, behind the shoulders, not crossing the arms), dark-red lacquered shoulder plates covering both shoulders, wide grey pleated trousers-skirt covering the hips, wooden sandals. Rig-ready A-pose, empty fists. Size: about 72%.
2) Clockwork Gargoyle (large heavy enemy): a stone gargoyle with bronze gears and pipes set into its chest and joints, folded stone wings on the back (part of the body), glowing-painted mint gem eyes, a grumpy face with small horns, heavy stone pauldrons covering the shoulders, bronze plates covering the hips. Rig-ready A-pose, empty fists. Size: about 88%.
3) Paper Shikigami (small floating enemy, a unique enemy): a humanoid paper cut-out figure, cream paper with slightly folded edges, a simple round head with a painted ink face, red stamp seals and ink calligraphy-like marks (abstract, not real letters), floating slightly bent as if caught by the wind. One solid piece. Size: about 55%.
4) Feather fan (weapon of asset 1): a round war fan of black and mint-tipped feathers on a short red-lacquered handle. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (1, 2): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described; folded wings stay behind the back.
- Floating figure (3): one solid piece.
- Square canvas 1024×1024, centred, bottom at about 95% (floating figure centred vertically), sizes as given.
TECHNICAL — weapon (4): perfectly vertical, fan up, handle at the bottom with a plain straight grip section in its middle; canvas 1024×1536, about 55% of the height; no hand.
ALL: plain flat pure white background. No ground, no shadow, no glow halo, no wind lines, no particles, no text.
```

## R3b. Босс Tower of Winds — Старый архимаг ветра
Прикрепить: 1) `naia5_pose.png` (стиль мага, мантия до подола) 2) ANCHOR_HERO (стиль и A-поза)
Файлы: `art_in/mobs/tower/archmage_pose.png`, `archmage_staff.png` → затем noarms (общий промпт) → `archmage_noarms.png`

```
Generate 2 separate images. No collage.

PURPOSE: the boss of the rare location "Tower of Winds" — the old great wind archmage, plus his separate staff.

REFERENCES:
- Reference 1: art style, rendering, the long-robe mage construction (robe hem with only boots showing below).
- Reference 2: the game's master style and rig-ready A-pose construction. This hero faces right; the boss faces the viewer's LEFT.

ASSETS:
1) Old Wind Archmage (boss, mage): a tall, very old, wise and stern wizard, an extremely long white beard tucked into his belt, bushy eyebrows, piercing pale-mint eyes, a deep hood lying on a wide mantle that covers both shoulders, layered robes in sky blue, slate grey and mint with copper wind-spiral embroidery, a wide sash belt with hanging paper charms, the robe reaching just above the ankles with only worn boots showing. Rig-ready A-pose, empty fists, 3/4 view facing the viewer's LEFT. Square canvas 1024×1024, the figure about 92% of the canvas height, soles at about 95%.
2) Archmage staff (weapon of asset 1): a tall ancient staff of pale bleached wood, topped by a floating ring of carved stone with a copper wind rune inside, three faded cloth ribbons tied below the ring. Perfectly vertical, ring at the top, handle at the bottom with a plain straight grip section in its middle. Canvas 1024×1536, about 90% of the height. No hand.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Imposing, wise, slightly threatening.

TECHNICAL (asset 1, rig-ready): arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; the beard stays in front of the chest and does not cross the arms.
ALL: plain flat pure white background. No ground, no shadow, no glow halo, no wind or leaves in the air, no particles, no text.
```

---

## R4. Crystal Depths — фон тёмная пещера, фиолетово-синие кристаллы → мобы тёплые, жёлто-оранжевые, землистые
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_FLY
Файлы: `art_in/mobs/crystal/kobold_pose.png`, `geodetroll_pose.png`, `prism_wisp.png`, `kobold_pickaxe.png`

```
Generate 4 separate images, one asset per image. No collage.

PURPOSE: enemies of the rare location "Crystal Depths" (a dark cave with glowing crystals) in a cozy fantasy mobile game. Tone: magical, slightly threatening, still charming. The background is dark with violet-blue crystals, so enemies use warm yellow-orange and earthy tones.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a small floating enemy.

ASSETS:
1) Kobold Miner (small fighter enemy): a small mine spirit with big floppy ears, a long nose, clever little eyes, a dented brass miner's helmet with a candle lantern on top, a mustard-yellow work jacket with leather shoulder pads covering the shoulders, a leather apron covering the hips, heavy boots. Rig-ready A-pose, empty fists. Size: about 55%.
2) Geode Troll (large heavy enemy): a hulking cave troll with warm grey-brown mossy skin, a heavy brow, small grumpy eyes, broken-open geodes growing out of his back and shoulders showing purple crystals inside, boulder-like pauldrons covering both shoulders, a hide loincloth with a rope belt covering the hips. Rig-ready A-pose, empty fists. Size: about 88%.
3) Prism Wisp (small floating enemy, a unique enemy): a floating faceted crystal prism, clear with soft rainbow facets painted on it, a simple calm face of two small dark eyes inside, a few tiny crystal shards orbiting close (part of the image). One solid piece. Size: about 50%.
4) Pickaxe (weapon of asset 1): a worn miner's pickaxe with a wooden handle and an iron head. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (1, 2): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described.
- Floating crystal (3): one solid piece.
- Square canvas 1024×1024, centred, bottom at about 95% (floating crystal centred vertically), sizes as given.
TECHNICAL — weapon (4): perfectly vertical, head up, handle at the bottom with a plain straight grip section in its middle; canvas 1024×1536, about 60% of the height; no hand.
ALL: plain flat pure white background. No ground, no shadow, no glow halo, no light rays, no particles, no text.
```

## R4b. Босс Crystal Depths — Mirror Queen. Фон СЕРЫЙ #A0A0A0 (стекло и серебро)
Прикрепить: 1) `naia5_pose.png` (длинное платье, стиль) 2) ANCHOR_HERO (стиль и A-поза)
Файлы: `art_in/mobs/crystal/mirrorqueen_pose.png`, `mirrorqueen_scepter.png`, `mirrorqueen_mirror.png` → noarms (общий промпт) → `mirrorqueen_noarms.png`

```
Generate 3 separate images. No collage.

PURPOSE: the boss of the rare location "Crystal Depths" — the Mirror Queen, plus her separate scepter and a standing mirror used in her entrance and skill.

REFERENCES:
- Reference 1: art style, rendering, the long-gown mage construction.
- Reference 2: the game's master style and rig-ready A-pose construction. This hero faces right; the boss faces the viewer's LEFT.

ASSETS:
1) Mirror Queen (boss, mage): a cold, beautiful crystal queen, pale lilac-silver skin, long silver hair falling behind her back, a tall crown of clear crystal spikes, a high collar of faceted crystal, pauldrons of cut amethyst covering both shoulders, a gown of faceted glass and silver fabric in deep indigo and violet with mirror-like panels, reaching just above the ankles with only crystal-heeled shoes showing. Proud, cold, slightly cruel expression. Rig-ready A-pose, empty fists, 3/4 view facing the viewer's LEFT. Square canvas 1024×1024, about 92% of the canvas height, soles at about 95%.
2) Crystal scepter (weapon of asset 1): a silver scepter topped with a large faceted amethyst prism. Perfectly vertical, prism up, handle at the bottom with a plain straight grip section in its middle. Canvas 1024×1536, about 60% of the height. No hand.
3) Standing crystal mirror: a tall oval mirror in a frame of growing crystals and silver, front view, the glass showing only soft pale-violet reflections (no figures). Canvas 1024×1536, about 85% of the height.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Elegant and threatening, never horror.

TECHNICAL (asset 1, rig-ready): arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; hair stays behind the back.
ALL: plain flat solid medium-grey background (#A0A0A0). No ground, no shadow, no glow halo, no sparkles, no particles, no text.
```

---

## R5. The Rift — уникальный моб The Watcher
Прикрепить: 1) ANCHOR_FLY
Файлы: `art_in/mobs/rift/watcher_eye.png`, `watcher_lid.png`

```
Generate 2 separate images. No collage.

PURPOSE: the unique enemy of the rare location "The Rift" (fragments of different worlds floating in a purple void): The Watcher, a huge floating eye that slowly blinks. The two parts are animated by code.

REFERENCE 1: art style and soft outline of a floating creature.

ASSETS:
1) Watcher eye (open): a huge round floating eye set in a frame of dark violet stone fragments that hover around it like a broken ring, the iris turquoise and pink with a starry void inside the pupil, calm and ancient, slightly unsettling but not gory (no veins, no blood). 3/4 view looking toward the viewer's LEFT. Square 1024×1024, about 80% of the canvas.
2) Watcher eyelid: only the closed eyelid that will cover the eye — a smooth dark violet stone-like lid with a few tiny star specks, shaped to cover the eye opening of asset 1 exactly, same size and position on the canvas as the eye opening in asset 1. Square 1024×1024.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Mysterious, cosmic, never horror.
TECHNICAL: plain flat pure white background. No ground, no shadow, no glow halo, no particles, no glitch effects, no text.
```

---

## Цепочка рига (по `00_rig_edits.md`)
Моб-гуманоид: E1 noarms → E2 torso → E3 head → E5 blink (уникальные мобы и боссы + E6 hurt, длинные волосы/хвосты + E4).
Без шеи (голова слита с телом) — только E1 и E5 по всей pose. Летун: E5 blink по телу. Капля: E5 blink.
Четвероногий: Q1 nolegs → E3 head → Q2 tail → E5 blink. Имена: `<моб>_<часть>.png` в папке локации.

## Перегенерация одной картинки
```
Regenerate only image [N] from my previous request with the same requirements and references. Fix: [что не так]. Keep everything else as specified.
```

## Чек-лист
- [ ] R1 briar (+цепочка), laume_body, laume_wing, kaukas (+цепочка), briar_sword, kaukas_lantern  - [ ] R1b guardian4 (+цепочка)
- [ ] R2 salamander (+цепочка), ogre (+цепочка), aitvaras_body, aitvaras_tail, lance, club  - [ ] R2b phoenix_body, phoenix_wing, phoenix_nest
- [ ] R3 tengu (+цепочка), gargoyle (+цепочка), shikigami, fan  - [ ] R3b archmage (+цепочка), archmage_staff
- [ ] R4 kobold (+цепочка), geodetroll (+цепочка), prism_wisp, pickaxe  - [ ] R4b mirrorqueen (+цепочка), scepter, mirror
- [ ] R5 watcher_eye, watcher_lid
