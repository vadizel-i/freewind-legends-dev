# 03 — Мобы обычных локаций (включая перерисовку Hearthwood)

Правила — `ART_BIBLE.md`, цепочки — `00_rig_edits.md`. **Начинать после лидера и Haldor/Naia** (нужен ANCHOR_HERO).
Тон: **милые и смешные**. Роли: мелочь · танк · стрелок. Цвет моба контрастен фону своей локации (в каждом промпте).
Архетипы: капля — 1 картинка + моргание; гуманоид (боец / маг / тяжёлый) — pose + цепочка, оружие отдельно;
летун — тело + крыло/ленты отдельно; четвероногий — pose + цепочка Q.
Мобы **смотрят влево** (на героев). Холст 1:1. Размер: мелочь ~55% высоты холста, средний ~70%, крупный ~88%.

Один чат на локацию: пачка → выбор/перегенерация → цепочка правок по одной.
**M0 (Hearthwood) первым:** после него `slime4`, `boar4_pose`, `spirit4_body` становятся эталонами мобов
(ANCHOR_BLOB, ANCHOR_MOB, ANCHOR_FLY) для всех остальных локаций.

---

## M0. Hearthwood — перерисовка (слайм, кабан, дух). Фон солнечный зелёно-золотой лес → мобы бирюзовые и бурые
Прикрепить: 1) ANCHOR_HERO 2) `assets/slime.png` 3) `assets/brute.png` 4) `assets/spirit.png` (2–4 — identity)
Файлы: `art_in/mobs/hearthwood/slime4.png`, `boar4_pose.png`, `spirit4_body.png`, `spirit4_wing.png`

**Кабан — [ПРЕДЛОЖЕНИЕ ART_BIBLE §2.4] четвероногий таран.** Если автор против — пункт 2 из «запаски» ниже
(+ отдельная картинка дубины `boar4_club.png` по правилам оружия).

```
Generate 4 separate images, one asset per image. Do not combine them into a collage, contact sheet or sprite sheet.

PURPOSE: a redraw of the three enemies of the first location "Hearthwood" (a sunny cozy forest) in a cozy fantasy mobile game, now in the game's final master style and built for code animation. These will become the style reference for every other enemy, so they must be the most polished, charming enemies of the game. Tone: cute and funny. The background is a warm green-gold forest, so enemies use teal, warm browns and cream.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: identity of the slime — keep its teal jelly body, curled top and grumpy-cute eyes.
- Reference 3: identity of the boar — keep its warm brown fur, tusks, the leafy mantle with small mushrooms and its grumpy face (not its pose or its club).
- Reference 4: identity of the forest spirit — keep its round golden body, the flower-bud cap with a curled stem, its leaves and its translucent wings.

ASSETS:
1) Slime (small blob enemy): a glossy teal jelly blob with a curled tip on top, darker teal inside with soft highlights, grumpy-cute eyes, a small pout. One solid piece. Size: about 55% of the canvas height.
2) Boar (large four-legged enemy, a charging tank): a stocky forest boar standing on all four legs, 3/4 side view facing the viewer's LEFT, warm brown fur, a cream belly, big curved tusks growing from the snout (part of the head), a mantle of green leaves with two small mushrooms over the shoulders and back, a fluffy fur ruff around the neck, a straight band of bristly fur cuffs just above each hoof, a short tail with a leafy tip sticking out from behind the rump (not lying on the back), a grumpy determined face with the mouth closed. Rig-ready standing pose: all four legs straight and clearly visible (far legs between the near legs), clear background gaps between the legs and under the belly, hooves flat on one horizontal line, head at the level of the back. Size: about 85% of the canvas width.
3) Forest spirit body (small floating enemy), WITHOUT wings: a round golden glowing-painted body with soft swirl patterns, a flower-bud cap with a curled stem and leaves on its head, two tiny leaf arms, big dark eyes, a mischievous smile. 3/4 view facing the viewer's LEFT. Size: about 50%.
4) Forest spirit wing, one wing only: a translucent pale-gold leaf-shaped wing with soft swirl veins. Narrow root at the lower-right, spreading up and to the left. About 70% of the canvas.

ART STYLE: identical to Reference 1 — cozy stylized 2D fantasy, soft painted, flat shapes with gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, strong readable silhouettes. Cute, funny, never scary.

TECHNICAL: square canvas 1024×1024 for every image, centred, the bottom of the creature at about 95% of the height (the floating body and the wing centred vertically). Plain flat pure white background. No ground, no cast shadow, no glow halo, no particles, no motion lines, no text, no watermark.
```
Запаска для пункта 2 (кабан на двух ногах): «2) Boar (large heavy enemy): a stocky boar-man standing upright, 3/4 view facing the viewer's LEFT, warm brown fur, tusks, a leafy mantle with two small mushrooms covering both shoulders, a leafy belt-skirt covering the hips, fur tufts over the elbows and knees, a fur ruff around the neck; neutral A-pose: arms straight and slightly away from the body, both hands closed empty fists with NO hole; feet apart on one horizontal line. Size: about 88%.»
Цепочки: слайм — E5; кабан — Q1 nolegs → Q3 nohead → E3 head → E5 blink → Q4 roar (хвост короткий — Q2 не нужен; запаска — E1 → E2 → E3 → E5); дух — E5 по телу.

---

## M1. Mushroom Hollow — фон холодный бирюзово-фиолетовый с бирюзовым свечением → мобы тёплые
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_BLOB
Файлы: `art_in/mobs/mushroom/mosshog.png`, `myconid_pose.png`, `mycoshaman_pose.png`, `myconid_lantern.png`, `mycoshaman_staff.png`

```
Generate 5 separate images, one asset per image. Do not combine them into a collage, contact sheet or sprite sheet.

PURPOSE: enemies of the "Mushroom Hollow" location in a cozy fantasy mobile game (cute and funny tone), plus their separate weapons. Enemies will stand on a cool teal-violet glowing mushroom-forest background, so they use warm colours to stay readable.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a simple one-piece "blob" enemy.

ASSETS:
1) Mosshog (small blob enemy): a hedgehog curled almost into a ball, its back covered with soft green moss and tiny clover leaves instead of spines, a little pink snout and two shiny eyes peeking out of the moss, tiny feet tucked under. Warm brown face, moss green back. One solid piece. Size: about 55% of the canvas height.
2) Myconid Elder (large heavy enemy): a stout mushroom giant with a huge rust-red cap with cream spots, a thick pale stem-like body with bark-textured skin, small kind-grumpy eyes under the cap brim, a long beard of hanging moss. Shelf-fungus pauldrons cover both shoulders; a skirt of moss and roots covers the hips. Rig-ready A-pose, empty fists. Size: about 88%.
3) Myco Shaman (medium mage enemy): a small mushroom-folk shaman with a tall ochre-orange cap with white dots, a carved wooden mask with painted spirals, a poncho of big leaves covering the shoulders, a robe of woven grass to the knees, little bare feet. Rig-ready A-pose, empty fists. Size: about 65%.
4) Spore lantern (weapon of asset 2): a crooked wooden pole with a hanging lantern made of a hollow mushroom cap, filled with painted turquoise spores. Weapon rules below.
5) Shaman staff (weapon of asset 3): a gnarled twig staff topped with a cluster of small turquoise-capped mushrooms and a few hanging bead charms. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted look, flat shapes with gentle gradients, rounded organic forms, soft warm-brown outline (no hard black lines), soft light from the top-left, chibi proportions, strong readable silhouettes at mobile size, no tiny fussy details. Cute, funny, not scary.

TECHNICAL — characters (assets 1–3):
- 3/4 view facing the viewer's LEFT (toward the heroes; the opposite direction to Reference 1).
- Rig-ready enemies (2, 3): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso or each other; both hands closed empty fists with NO hole through them; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); nothing in the hands; feet apart with soles on one horizontal line; shoulders and hips covered as described; nothing (beard, hair, cap) crosses the arms.
- Blob (1): one solid shape, no limbs that need animation.
- Square canvas 1024×1024, centred horizontally, soles/bottom at about 95% of the height, sizes as given.
TECHNICAL — weapons (assets 4–5):
- Single object, standing perfectly vertical, handle at the bottom; the grip zone is a plain straight section in the middle of the handle (a fist will be placed over it). Canvas 1024×1536, the object about 80% of the canvas height, centred. No hand.
ALL: plain flat pure white background (#FFFFFF). No ground, no cast shadow, no glow halo, no particles, no spores in the air, no motion lines, no text, no watermark.
```

---

## M2. Mistfen — фон сизо-зелёный туман, обесцвеченный → мобы насыщенные
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_BLOB
Файлы: `art_in/mobs/mistfen/bog_lantern.png`, `kappa_pose.png`, `kikimora_pose.png`

```
Generate 3 separate images, one asset per image. No collage, no contact sheet.

PURPOSE: enemies of the "Mistfen" location (a foggy swamp) in a cozy fantasy mobile game, cute and funny tone, inspired by Japanese and Slavic folklore. The background is desaturated blue-grey-green fog, so enemies use saturated colours.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a simple one-piece "blob" enemy.

ASSETS:
1) Bog Lantern (small blob enemy): a living round paper lantern, warm orange-honey paper with a thin painted pattern, a bamboo ring on top, one big cheeky eye, a crack-like grin and a long pink tongue sticking out to the side. A warm glow painted inside the paper (no outer glow). One solid piece. Size: about 55%.
2) Kappa (medium fighter enemy): a mischievous river imp, bright jade-teal skin, a yellow-orange beak, a brown turtle shell on its back whose rim covers both shoulders, a ring of shaggy hair around a little dish of water on top of its head, a skirt of dried reeds covering the hips, webbed feet. Rig-ready A-pose, empty fists. Size: about 65%.
3) Kikimora (medium mage enemy): a cute-creepy swamp witch, pale lilac skin, a long crooked nose, big mischievous eyes, very long hair made of dark green pond weed falling behind her back, a shawl of moss and reeds covering the shoulders, a ragged dress to the knees with lily-pad patches, bare feet with long toes. Rig-ready A-pose, empty fists. Size: about 70%.

ART STYLE: cozy stylized 2D fantasy, soft painted look, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes, cute and funny rather than scary.

TECHNICAL:
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (2, 3): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); nothing in the hands; feet apart on one horizontal line; shoulders and hips covered as described; hair never crosses the arms.
- Blob (1): one solid shape, no limbs to animate.
- Square canvas 1024×1024, centred, bottom at about 95% of the height, sizes as given.
- Plain flat pure white background. No ground, no shadow, no glow halo, no particles, no water splashes, no text.
```

---

## M3. Saltwind Bay — фон бирюзовое море, светлый песок → мобы тёплые/тёмные
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_BLOB
Файлы: `art_in/mobs/saltwind/barnacle_mimic.png`, `bosun_pose.png`, `selkie_pose.png`, `bosun_anchor.png`

```
Generate 4 separate images, one asset per image. No collage, no contact sheet.

PURPOSE: enemies of the "Saltwind Bay" location (a sunny sea bay) in a cozy fantasy mobile game, cute and funny tone, plus one separate weapon. The background is bright turquoise sea and pale sand, so enemies use warm, deeper colours.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a simple one-piece "blob" enemy.

ASSETS:
1) Barnacle Mimic (small blob enemy): a small dark wet-wood treasure chest crusted with barnacles and a coral-orange starfish, the lid slightly open showing a row of blunt teeth and a tongue, two eyes on the lid. One solid piece. Size: about 55%.
2) Drowned Bosun (large heavy enemy): a drowned ship's boatswain, bluish-grey skin, a faded rust-red sailor's coat, a beard of dark kelp, pale glowing-painted eyes, encrusted with shells. Big clam-shell pauldrons cover both shoulders; the long coat skirt covers the hips. Rig-ready A-pose, empty fists. Size: about 88%.
3) Selkie (medium mage enemy): a sea maiden wearing a grey-silver seal skin as a hooded cloak — the hood with a gentle seal face sits on her head and the skin covers both shoulders — a dress of layered sea-foam cream with coral accents to the knees, simple sandals, long dark wet hair behind her back. Rig-ready A-pose, empty fists. Size: about 70%.
4) Anchor (weapon of asset 2): a heavy rusty iron anchor turned upside down, so the ring and shank form the handle at the bottom and the flukes are at the top, a few barnacles and a bit of seaweed. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes, funny not scary.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (2, 3): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); nothing in the hands; feet apart on one horizontal line; shoulders and hips covered as described; hair and beard never cross the arms.
- Blob (1): one solid shape.
- Square canvas 1024×1024, centred, bottom at about 95%, sizes as given.
TECHNICAL — weapon (4): perfectly vertical, handle at the bottom, the grip zone a plain straight section in the middle of the shank; canvas 1024×1536, about 75% of the canvas height, centred; no hand.
ALL: plain flat pure white background. No ground, no shadow, no glow halo, no water, no particles, no text.
```

---

## M4. Bloomvale — фон пастельные цветы, розово-жёлто-зелёный → мобы глубоких цветов
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_BLOB 3) ANCHOR_FLY
Файлы: `art_in/mobs/bloomvale/snapjaw.png`, `topiary_pose.png`, `pixie_body.png`, `pixie_wing.png`, `topiary_shears.png`

```
Generate 5 separate images, one asset per image. No collage, no contact sheet.

PURPOSE: enemies of the "Bloomvale" location (a blooming flower valley) in a cozy fantasy mobile game, cute and funny tone, plus separate parts. The background is pastel pink, yellow and light green, so enemies use deep, saturated colours.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a one-piece "blob" enemy.
- Reference 3: style of a small floating enemy and its separate wings.

ASSETS:
1) Snapjaw (small blob enemy): a carnivorous flower bud standing on a short root foot, the closed deep magenta-crimson bud forms a mouth with leafy teeth, two small eyes on the bud, dark green sepals. One solid piece. Size: about 55%.
2) Topiary Knight (large heavy enemy): a living clipped hedge shaped like an armoured knight, dark boxwood green, a helmet-shaped head with a narrow visor slit showing two small warm eyes, rounded hedge pauldrons covering the shoulders, a hedge "skirt" covering the hips, a terracotta-pot belt. Rig-ready A-pose, empty fists. Size: about 88%.
3) Pixie Archer body (small floating enemy), WITHOUT wings: a tiny pixie with an acorn-cap hat, an autumn-orange leaf tunic, pointy ears, a cheeky grin, holding a tiny twig bow in front of it (the bow is part of this image), legs hanging relaxed. Size: about 45%.
4) Pixie wing, one wing only: a dragonfly wing for asset 3, translucent pale amber with darker veins. The wing spreads up and to the left; its root (where it attaches) is the narrow point at the lower-right of the wing. About 70% of the canvas, centred.
5) Hedge shears (weapon of asset 2): one blade of giant garden shears used as a sword — a long steel blade with a leaf engraving and a wooden handle. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes, funny not scary.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemy (2): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described.
- Blob (1) and floating body (3): one solid piece each; nothing to animate inside.
- Square canvas 1024×1024, centred, bottom at about 95% (floating body centred vertically), sizes as given.
TECHNICAL — wing (4): square 1024×1024. Weapon (5): perfectly vertical, blade up, handle at the bottom with a plain straight grip section in its middle; canvas 1024×1536, about 80% of the height; no hand.
ALL: plain flat pure white background. No ground, no shadow, no glow halo, no petals in the air, no particles, no text.
```

---

## M5. Frostpine Taiga — фон белый снег, синие тени, тёплый закатный свет → мобы тёмно-синие/индиго
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_FLY
Файлы: `art_in/mobs/frostpine/frostling_pose.png`, `yeti_pose.png`, `snowmaiden_body.png`, `snowmaiden_ribbons.png`, `frostling_spear.png`

```
Generate 5 separate images, one asset per image. No collage, no contact sheet.

PURPOSE: enemies of the "Frostpine Taiga" location (a snowy pine forest) in a cozy fantasy mobile game, cute and funny tone, plus separate parts. The background is white snow with blue shadows, so enemies use dark indigo, deep blue-grey and strong accent colours to read on snow.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a floating enemy with separate parts.

ASSETS:
1) Frostling (small fighter enemy): a mischievous snow goblin, chubby, dusky indigo-blue skin, a big toothy grin, a white fur hood with a red pompom whose fur ruff covers the shoulders, a fur skirt covering the hips, fur boots. Rig-ready A-pose, empty fists. Size: about 55%.
2) Icehorn Yeti (large heavy enemy): a shaggy yeti with dark blue-grey fur (dark enough to read on snow), a pale grey face with a grumpy-sweet expression, branching frosted horns like bare tree branches, a huge fur ruff covering the shoulders, long fur covering the hips, big fists. Rig-ready A-pose, empty fists. Size: about 88%.
3) Snow Maiden body (medium floating enemy), WITHOUT ribbons: an ice spirit girl inspired by Slavic folklore, pale skin, silver-white braided hair, a tall ice-crystal headdress, a long robe in deep blue-violet with silver frost embroidery fading to white at the hem, floating with the hem hanging down (no visible legs), hands folded close to the body. Size: about 70%.
4) Snow Maiden ribbons: a pair of long flowing silk ribbons, deep blue-violet and silver, as they would trail from her back; the two ribbons start together at a knot at the upper-right and stream down and to the right in soft waves. About 75% of the canvas.
5) Icicle spear (weapon of asset 1): a short dark-pine shaft wrapped in leather, tipped with a long clear-blue icicle. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes, funny not scary.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (1, 2): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described; nothing crosses the arms.
- Floating body (3): one solid piece.
- Square canvas 1024×1024, centred, bottom at about 95% (floating body centred vertically), sizes as given.
TECHNICAL — ribbons (4): square 1024×1024. Weapon (5): perfectly vertical, tip up, handle at the bottom with a plain straight grip section in its middle; canvas 1024×1536, about 75% of the height; no hand.
ALL: plain flat pure white background. No ground, no snow, no shadow, no glow halo, no frost particles, no text.
```

---

## M6. Silverfall Springs — фон голубая вода, зелень, дымка → мобы бурые, оливковые, ржавые
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_FLY
Файлы: `art_in/mobs/silverfall/otter_pose.png`, `vodyanoy_pose.png`, `rusalka_body.png`, `rusalka_hair.png`, `otter_slingshot.png`, `vodyanoy_netpole.png`

```
Generate 6 separate images, one asset per image. No collage, no contact sheet.

PURPOSE: enemies of the "Silverfall Springs" location (waterfalls and pools) in a cozy fantasy mobile game, cute and funny tone, plus separate parts. The background is blue water and fresh green, so enemies use warm browns, olive and rust colours.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a floating enemy with separate parts.

ASSETS:
1) Otter Scout (small fighter enemy): an otter standing upright, warm brown fur, a small leather scout cap, a bandolier with pebble pouches, leaf-shaped leather shoulder pads covering the shoulders, a short belted kilt covering the hips, a cheeky look. Rig-ready A-pose, empty fists. Size: about 55%.
2) Vodyanoy (large heavy enemy): an old water grandfather from Slavic folklore, a frog-like face with a wide grin, an enormous beard of olive duckweed, a round belly, a battered reed hat, a fishing-net shawl with shells covering the shoulders, a skirt of water weeds covering the hips, webbed feet; rust and olive colours. Rig-ready A-pose, empty fists. Size: about 88%.
3) Rusalka body (medium floating enemy), WITHOUT her long hair: a river maiden from Slavic folklore with a gentle sad smile, pale skin, a wreath of water lilies and reeds on her head, a white-and-pale-green flowing gown fading to translucent at the hem, floating with no visible legs, hands folded near the chest. Her head has only short hair at the crown (the long hair is a separate image). Size: about 70%.
4) Rusalka hair: her very long flowing hair as a separate piece, pale sea-green with darker strands, streaming like ribbons; it starts at the top-right (where it attaches to the back of her head) and flows down and to the right in waves. About 80% of the canvas.
5) Slingshot (weapon of asset 1): a forked wooden slingshot with a leather strap hanging between the prongs, handle at the bottom. Weapon rules below.
6) Net pole (weapon of asset 2): a long fishing pole with a bundled wet net, cork floats and a shell tied to the top. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes, funny not scary.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (1, 2): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described; beard never crosses the arms.
- Floating body (3): one solid piece.
- Square canvas 1024×1024, centred, bottom at about 95% (floating body centred vertically), sizes as given.
TECHNICAL — hair (4): square 1024×1024. Weapons (5, 6): perfectly vertical, handle at the bottom with a plain straight grip section in its middle; canvas 1024×1536, about 75% of the height; no hand.
ALL: plain flat pure white background. No ground, no water, no shadow, no glow halo, no droplets, no particles, no text.
```

---

## M7. Mirage Oasis — фон тёплый оранжевый песок, красные скалы, пальмы → мобы индиго, бирюза, тёмно-зелёный
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_FLY
Файлы: `art_in/mobs/mirage/jackal_pose.png`, `scarab_pose.png`, `djinn_body.png`, `djinn_tail.png`, `jackal_khopesh.png`

```
Generate 5 separate images, one asset per image. No collage, no contact sheet.

PURPOSE: enemies of the "Mirage Oasis" location (a desert canyon with an oasis) in a cozy fantasy mobile game, cute and funny tone, plus separate parts. The background is warm orange sand and red rock, so enemies use cool indigo, turquoise and deep green.

REFERENCES:
- Reference 1: the game's master style — rendering, soft warm-brown outline, chibi proportions, polish and the rig-ready A-pose construction with empty fists. This hero faces right; the enemies face the viewer's LEFT.
- Reference 2: style of a floating enemy with separate parts.

ASSETS:
1) Jackal Raider (medium fighter enemy): a jackal-headed desert raider, sandy fur, a sly grin, deep indigo cloth wraps and a sash, bronze shoulder plates covering both shoulders, a kilt with bronze tassets covering the hips, sandals. Rig-ready A-pose, empty fists. Size: about 70%.
2) Scarab Warden (large heavy enemy): a scarab beetle standing on two legs, a deep teal-green iridescent carapace with gold edges, the domed wing cases forming shoulder covers, segmented belly plates covering the hips, small antennae, big pincer-like fists, serious little eyes. Rig-ready A-pose, empty fists. Size: about 88%.
3) Mirage Djinn body (medium floating enemy), WITHOUT the tail: a turquoise sand-and-wind spirit, a playful smug face, a top-knot of swirling turquoise smoke-hair, bronze armbands and a crescent ornament on the chest, a sash at the waist; the body ends at the waist in a soft swirl where the tail will attach. Hands folded or on hips close to the body. Size: about 65%.
4) Djinn tail: a whirlwind tail of turquoise wind and a little golden sand that spirals downward to a thin tip; its top (where it attaches to the waist) is at the upper-centre of the image. About 70% of the canvas.
5) Khopesh (weapon of asset 1): a curved bronze sickle-sword with a dune-wave engraving and a wrapped indigo grip. Weapon rules below.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chibi proportions, readable silhouettes, funny not scary. Fantasy creatures, no real-world religious symbols.

TECHNICAL — characters (1–3):
- 3/4 view facing the viewer's LEFT (the opposite direction to Reference 1).
- Rig-ready enemies (1, 2): neutral A-pose, arms straight and slightly away from the body, not overlapping the torso; both hands closed empty fists with NO hole; joints hidden by design — the neck by a collar, mane, fur ruff, beard or hood; elbows by cuffs, fur tufts or armour rings; wrists by bracers, gloves or fur; knees by boot tops, greaves or fur (the game animates head, elbows, wrists and knees separately); feet apart on one horizontal line; shoulders and hips covered as described.
- Floating body (3): one solid piece.
- Square canvas 1024×1024, centred, bottom at about 95% (floating body centred vertically), sizes as given.
TECHNICAL — tail (4): square 1024×1024. Weapon (5): perfectly vertical, blade up, handle at the bottom with a plain straight grip section in its middle; canvas 1024×1536, about 70% of the height; no hand.
ALL: plain flat pure white background. No ground, no sand, no shadow, no glow halo, no particles, no text.
```

---

## Цепочка рига (по `00_rig_edits.md`)
Моб-гуманоид: E1 noarms → E2 torso → E3 head → E5 blink (уникальные мобы и боссы + E6 hurt, длинные волосы/хвосты + E4).
Без шеи (голова слита с телом) — только E1 и E5 по всей pose. Летун: E5 blink по телу. Капля: E5 blink.
Четвероногий: Q1 nolegs → Q3 nohead (к nolegs) → E3 head → E5 blink → Q4 roar* (к head); Q2 tail — только длинный хвост за телом. Имена: `<моб>_<часть>.png` в папке локации.

## Перегенерация одной картинки
```
Regenerate only image [N] from my previous request with the same requirements and references. Fix: [что не так]. Keep everything else as specified.
```

## Чек-лист
- [ ] M0 slime4 (+blink), boar4 (+цепочка), spirit4_body (+blink), spirit4_wing
- [ ] M1 mosshog, myconid (+цепочка), mycoshaman (+цепочка), lantern, staff
- [ ] M2 bog_lantern, kappa (+цепочка), kikimora (+цепочка)
- [ ] M3 barnacle_mimic, bosun (+цепочка), selkie (+цепочка), anchor
- [ ] M4 snapjaw, topiary (+цепочка), pixie_body, pixie_wing, shears
- [ ] M5 frostling (+цепочка), yeti (+цепочка), snowmaiden_body, snowmaiden_ribbons, spear
- [ ] M6 otter (+цепочка), vodyanoy (+цепочка), rusalka_body, rusalka_hair, slingshot, netpole
- [ ] M7 jackal (+цепочка), scarab (+цепочка), djinn_body, djinn_tail, khopesh
