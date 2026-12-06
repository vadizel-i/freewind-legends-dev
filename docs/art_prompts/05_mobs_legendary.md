# 05 — Легендарные локации: мобы, уникальные, боссы

Бриф — CONTENT Р3 (таблица «Легендарные локации») и «Мобы и боссы — эффекты». Тон: **эпичные** (по-прежнему наш
мягкий стиль). Мобы смотрят **влево**. Heaven's Reach — фон **серый #A0A0A0** (белые крылья); Abyss — белый.
Размеры: мелкий ~55%, средний ~72%, крупный ~88%, босс ~92–95% высоты холста.

---

## E1a. Heaven's Reach — мобы. Фон локации бело-золотые облака, голубое небо → мобы сапфир, роза, сталь
Прикрепить: 1) ANCHOR_HERO 2) `naia5_pose.png` (длинное одеяние мага)
Файлы: `art_in/mobs/heaven/sentinel_pose.png`, `choir_pose.png`, `valkyrie_pose.png`, `sentinel_shield.png`, `valkyrie_spear.png`

```
Generate 5 separate images, one asset per image. Do not combine them into a collage, contact sheet or sprite sheet.

PURPOSE: enemies of the legendary location "Heaven's Reach" (heavenly sky islands) in a cozy fantasy mobile game, plus their separate weapons. Tone: epic, radiant, a little stern — still in a soft cozy style. The background is white-gold clouds and bright blue sky, so enemies use deep sapphire, dusty rose, lavender and steel tones with gold trim to stay readable. Their wings are separate images (not drawn here).

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: art style and the long-robe construction (robe hem with only the feet showing below).

ASSETS:
1) Celestial Sentinel (medium fighter enemy): a winged knight (wings not drawn), deep sapphire-blue plate armour with gold trim, a white tabard with a gold sun emblem, a helmet with a closed visor and a small white plume, rounded sapphire pauldrons covering both shoulders, a plated skirt covering the hips. Rig-ready A-pose, empty fists. Size: about 72%.
2) Seraph Choir (medium mage enemy): a serene angelic chorister, short golden curls, closed eyes and a softly open singing mouth, a simple gold halo floating just above the head (part of this image), small folded white wings on the back (part of this image, behind the shoulders), a dusty-rose and lavender choir robe with a wide cream collar covering the shoulders, the robe reaching the ankles with only bare feet showing. Rig-ready A-pose, empty fists. Size: about 68%.
3) Cloud Valkyrie (medium fighter enemy): a fierce sky maiden (wings not drawn), steel-blue and silver armour, a winged silver helmet, a long silver-blonde braid hanging straight down behind her back, a short cape of cloud-white fabric attached to steel pauldrons covering both shoulders, an armoured skirt covering the hips, tall greaves. Rig-ready A-pose, empty fists. Size: about 72%.
4) Sentinel shield (item of asset 1): a tall kite shield, white enamel with a gold sun emblem and a sapphire rim. Front view, standing vertically, the grip is behind it (not visible). Canvas 1024×1536, about 70% of the height.
5) Valkyrie spear (weapon of asset 3): a long silver spear with a winged blade. Perfectly vertical, blade up, handle at the bottom with a plain straight grip section in its middle. Canvas 1024×1536, about 90% of the height. No hand.

ART STYLE: cozy stylized 2D fantasy, soft painted look, gentle gradients, soft warm-brown outline (no hard black lines), soft top-left light, chibi proportions, strong readable silhouettes. Epic and radiant, never cold or scary.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready A-pose: arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); nothing in the hands; feet apart on one horizontal line; shoulders and hips covered as described; braid and hair never cross the arms.
- Square canvas 1024×1024, centred, soles at about 95%, sizes as given.
ALL: plain flat solid medium-grey background (#A0A0A0). No ground, no clouds, no shadow, no glow halo, no light rays, no feathers in the air, no particles, no text.
```

## E1b. Heaven's Reach — крылья и Ophanim
Прикрепить: 1) `sentinel_pose.png` 2) `valkyrie_pose.png` 3) ANCHOR_FLY
Файлы: `art_in/mobs/heaven/sentinel_wing.png`, `valkyrie_wing.png`, `ophanim_core.png`, `ophanim_ring.png`

```
Generate 4 separate images, one asset per image. No collage.

REFERENCES:
- Reference 1 and Reference 2: the two winged warriors these wings belong to — match their palette, scale and style.
- Reference 3: style of floating creatures built from parts.

ASSETS:
1) Sentinel wing, one wing only: a large feathered angel wing, white with pale-gold edges on the coverts and a soft sapphire shade in the feather shadows. Its root (where it attaches to the back) is the narrow point at the lower-right; the wing spreads up and to the left, half open. Square 1024×1024, about 85% of the canvas.
2) Valkyrie wing, one wing only: a sharper, swept-back wing with steel-grey and white feathers, silver tips. Same root rule: narrow root at the lower-right, spreading up and to the left. Square 1024×1024, about 85% of the canvas.
3) Ophanim core (unique enemy): a floating sphere of soft pearl-white and pale gold light-matter with one large calm eye in the middle (iris pale gold, pupil deep blue), small feathers fringing the sphere. Front view. Square 1024×1024, about 40% of the canvas, centred.
4) Ophanim ring: a single wide ring (wheel) of pale gold metal and white feathers with several closed-and-open eyes set evenly around it (calm, not gory), seen straight from the front as a perfect circle (the game will rotate and squash it). Square 1024×1024, the ring about 90% of the canvas, its centre empty.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Sacred and strange, never horror (no veins, no blood).
TECHNICAL: plain flat solid medium-grey background (#A0A0A0). No body parts other than described, no shadow, no glow halo, no light rays, no particles, no text.
```

## E1c. Босс Heaven's Reach — Архангел
Прикрепить: 1) ANCHOR_HERO (стиль и A-поза) 2) `sentinel_pose.png` (палитра локации)
Файлы: `art_in/mobs/heaven/archangel_pose.png`, `archangel_wing.png`, `archangel_sword.png` → noarms → `archangel_noarms.png`

```
Generate 3 separate images. No collage.

PURPOSE: the boss of the legendary location "Heaven's Reach" — the great Archangel, built for code animation: body in a rig-ready pose, wings and sword as separate images.

REFERENCES:
- Reference 1: the game's master style and rig-ready A-pose construction with empty fists. This hero faces right; the boss faces the viewer's LEFT.
- Reference 2: the location's palette and armour style (sapphire, white, gold).

ASSETS:
1) Archangel (boss, wings not drawn): a tall, majestic, stern angel warrior, a serene beautiful face with closed calm eyes that open slightly, long pale-gold hair falling behind the back, a radiant gold halo floating behind the head (part of this image), white-and-gold armour with deep sapphire cloth, large ornate pauldrons with feather motifs covering both shoulders, a long armoured skirt with a sapphire tabard covering the hips, armoured boots. Rig-ready A-pose: arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line. Square 1024×1024, the figure about 92% of the canvas height, soles at about 95%.
2) Archangel wing, one wing only: a huge majestic wing, white feathers with gold edges and long flight feathers, soft sapphire shade in the shadows. Narrow root at the lower-right, spreading up and to the left, fully open. Square 1024×1024, about 95% of the canvas.
3) Great sword of light: a long two-handed sword with a white-gold blade that looks like solid light (painted as a solid object with outline), gold crossguard shaped like small wings, sapphire pommel. Perfectly vertical, point up, handle at the bottom with a plain straight grip section in its middle. Canvas 1024×1536, about 90% of the height. No hand.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Epic, holy, imposing — not scary.
TECHNICAL: plain flat solid medium-grey background (#A0A0A0). No ground, no clouds, no shadow, no glow halo, no light rays, no feathers in the air, no particles, no text.
```

---

## E2a. The Burning Abyss — мобы. Фон красно-чёрный, огонь, руины → мобы пепельные, фиолетово-чёрные, бледные с огненными акцентами
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_BLOB
Файлы: `art_in/mobs/abyss/cinder_imp.png`, `penitent_pose.png`, `herald_pose.png`, `penitent_hook.png`, `herald_bellstaff.png`

```
Generate 5 separate images, one asset per image. No collage, no contact sheet.

PURPOSE: enemies of the legendary location "The Burning Abyss" (a fiery underworld of ruins) in a cozy fantasy mobile game, plus their separate weapons. Tone: epic and menacing, but in a soft cozy style — no gore, no blood, no skulls. The background is red, black and orange fire, so enemies use ash grey, violet-black and pale tones with small hot-orange accents.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a simple one-piece "blob" enemy.

ASSETS:
1) Cinder Imp (small blob enemy): a round little imp made of a glowing coal — a dark charcoal body with bright orange cracks, two tiny horns, a huge mischievous grin, tiny stubby wings, tiny feet as part of the body. One solid piece. Size: about 50%.
2) Chained Penitent (large heavy enemy): a hunched giant in a deep ragged hood (the face is in shadow except two ember eyes), ash-grey skin, heavy dark iron chains with glowing-hot links wrapped over both shoulders like pauldrons, a tattered sackcloth skirt with a chain belt covering the hips, bare feet with iron shackles. Rig-ready A-pose, empty fists. Size: about 88%.
3) Infernal Herald (medium fighter enemy, a unique enemy): a demon herald, deep violet-black skin, curved bone-white horns, a proud sneering face with ember eyes, an ornate crimson-and-black tabard with gold trim and rune patterns, spiked dark-iron pauldrons covering both shoulders, an armoured skirt covering the hips, a thin tail hanging down behind it. Rig-ready A-pose, empty fists. Size: about 72%.
4) Chain hook (weapon of asset 2): a heavy iron hook on a short length of chain, the last chain link at the bottom serves as the grip; the links glow hot orange in the middle. Perfectly vertical, hook at the top. Canvas 1024×1536, about 70% of the height.
5) Bell staff (weapon of asset 3): a dark iron staff with a crooked top from which hangs a large bronze bell with rune engravings. Perfectly vertical, bell at the top, handle at the bottom with a plain straight grip section in its middle. Canvas 1024×1536, about 85% of the height.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes. Menacing but never gory.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (2, 3): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described; tail stays behind the legs.
- Blob (1): one solid piece.
- Square canvas 1024×1024, centred, bottom at about 95%, sizes as given.
TECHNICAL — weapons (4, 5): no hand.
ALL: plain flat pure white background. No ground, no fire, no shadow, no glow halo, no sparks, no smoke, no particles, no text.
```

## E2b. The Burning Abyss — Ash Wraith (парящий)
Прикрепить: 1) ANCHOR_FLY 2) `penitent_pose.png` (палитра локации)
Файлы: `art_in/mobs/abyss/wraith_body.png`, `wraith_tatters.png`

```
Generate 2 separate images. No collage.

REFERENCES:
- Reference 1: style of a floating enemy built from parts.
- Reference 2: palette and tone of this location's enemies.

ASSETS:
1) Ash Wraith body (medium floating enemy), WITHOUT the trailing tatters: a hooded wraith made of pale grey ash, a dark hollow hood with two ember-orange eyes, a cloak of layered ash-grey cloth that ends at the waist in a soft straight edge where the tatters attach, two long thin hands folded close to the body. 3/4 view facing the viewer's LEFT. Square 1024×1024, about 65% of the canvas, centred.
2) Wraith tatters: long ragged ribbons of ash-grey cloth with charred, faintly glowing orange edges, streaming down and to the right; their top edge (where they attach to the body's waist) is a straight edge at the upper-left of the image. Square 1024×1024, about 75% of the canvas.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Eerie but not horror.
TECHNICAL: plain flat pure white background. No ground, no shadow, no glow halo, no ash particles, no smoke, no text.
```

## E2c. Босс The Burning Abyss — Древний огненный дракон (наполовину из лавы, архетип голем)
Прикрепить: 1) `assets/guardian.png` (только конструкция: как голем держит руки) 2) ANCHOR_HERO (стиль и A-поза)
Файлы: `art_in/mobs/abyss/dragon_pose.png`, `dragon_wing.png` → noarms (общий промпт) → `dragon_noarms.png`

```
Generate 2 separate images. No collage.

PURPOSE: the final boss of the legendary location "The Burning Abyss" — an ancient fire dragon rising half out of a lava lake, built for code animation as a golem-type rig: head and chest are the torso, the two front legs are the arms, the wings are separate images. The game shows it rising from lava, so the body ends at the lava surface.

REFERENCES:
- Reference 1: construction only — a huge creature holding two massive arms away from the body. Do not copy its design or rendering.
- Reference 2: the game's master style (rendering, outline, polish). This hero faces right; the dragon faces the viewer's LEFT.

ASSETS:
1) Ancient Fire Dragon (boss, wings not drawn): an enormous ancient dragon, the head, long neck and chest rising from the lava; black and deep charcoal scales with glowing-painted molten-orange cracks between them, a crown of long swept-back horns, burning amber eyes, a heavy jaw with a glowing throat line, rough armoured plates on the chest. Its two front legs act as arms: thick armoured forelegs held straight down and slightly away from the body, not overlapping the chest, claws curled into closed fists with NO hole; thick scale rings hide the elbow and wrist joints; a ruff of horn-like spines hides where the neck meets the chest. The lower body ends at the bottom of the image in a straight horizontal line where it enters the lava, with a few drips of molten rock along that line. Big shoulder plates of scales cover where the forelegs join the body. 3/4 view facing the viewer's LEFT. Square 1024×1024, the dragon fills about 95% of the canvas, the lava line at about 97% of the height.
2) Dragon wing, one wing only: a huge leathery wing, black membrane with glowing crimson veins, a heavy charcoal bone frame with small horn-like spikes, ragged smouldering edges. Narrow root at the lower-right, spreading up and to the left, fully open. Square 1024×1024, about 95% of the canvas.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Epic, ancient and terrifying in scale, but in the game's soft style — no gore.
TECHNICAL: plain flat pure white background. No lava pool, no fire, no smoke, no sparks, no shadow, no glow halo, no text.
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
- [ ] E1a sentinel (+цепочка), choir (+цепочка), valkyrie (+цепочка), shield, spear
- [ ] E1b sentinel_wing, valkyrie_wing, ophanim_core, ophanim_ring
- [ ] E1c archangel (+цепочка), archangel_wing, archangel_sword
- [ ] E2a cinder_imp, penitent (+цепочка), herald (+цепочка), hook, bellstaff
- [ ] E2b wraith_body, wraith_tatters  - [ ] E2c dragon (+цепочка), dragon_wing
