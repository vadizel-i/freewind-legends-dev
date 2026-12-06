# 06 — Шмотки лидера: оружие, шарфы, плащи, фамилиары

**Только после лидера и Naia** (нужны `aren4_pose.png`, `scarf_base.png`, `naia5_staff.png`). Правила — `ART_BIBLE.md` §5. Брифы — CONTENT «Все вещи» и «Брифы вещей».
Иерархия редкости на глаз: **common** — простая вещь, одна идея; **rare** — богаче, одна волшебная деталь;
**legendary** — нарядная, «живая»; **Astral** — самая волшебная, переливы (сам перелив и шлейфы — кодом).
Свечение, частицы, пар, искры, пыльца — **кодом**; на артах светящиеся части — просто яркой заливкой, без ореола.
Иконки для книги коллекции и снаряжения — **обрезка этих же картинок**, отдельно не генерируем.

Шарфы и плащи рисуются **на холсте позы лидера, в той же позиции**, «надетыми на невидимого героя» —
так они почти сразу садятся на риг. Сначала шаблоны (G0), потом остальные по шаблону.

---

## G0. Шаблон плаща — Travel Cloak (common) — 1 картинка
Прикрепить: 1) `aren4_pose.png` 2) `aren4_concept_*.png` (выбранный, для стиля)
Файл: `art_in/gear/cloak_travel.png`

```
Generate 1 image.

PURPOSE: a cloak for the main hero of a cozy fantasy mobile game, drawn as a separate equipment layer that the game places behind the character. This first cloak is also the shape template for all other cloaks.

REFERENCES:
- Reference 1: canvas, scale and exact position of the character — the cloak must hang exactly where it would be worn on this character.
- Reference 2: art style, outline and palette of the hero.

SUBJECT: draw ONLY the cloak, as if worn by the character in Reference 1 but the character were invisible. Travel Cloak (common rarity, simple): a short terracotta cloak hanging from the shoulders down to just above the knees, a honey-gold border, two small embroidered leaves in the lower corners, the bottom edge cut in a soft wave, a small round wooden clasp at the front of the neck. It hangs calmly, slightly flowing back toward the viewer's left. Paint the full cloak including the inner lining and the part that would be hidden behind the body (no hole where the body is).

ART STYLE: same as the references — cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light.
TECHNICAL: canvas 1024×1536 matching Reference 1, the clasp at the neck position of Reference 1, the top edge following the shoulder line. Plain flat pure white background. No body, no neck, no hair, no shadow, no glow, no particles, no text.
```

Проверка: наложить на `aren4_pose` и `mira4_pose` — плечи и длина совпадают.

---

## W1. Оружие 1/3 — 6 картинок
Прикрепить: 1) `aren4_pose.png` (стиль и масштаб) 2) `naia5_staff.png` (стиль предметов)
Файлы: `art_in/gear/weapon_hearthwood_staff.png`, `weapon_mycelium_rod.png`, `weapon_lantern_pole.png`, `weapon_shellhorn_staff.png`, `weapon_blossom_staff.png`, `weapon_rimefang_spear.png`

```
Generate 6 separate images, one weapon per image. Do not combine them into a collage, contact sheet or sprite sheet.

PURPOSE: weapons for the main hero of a cozy fantasy mobile game. The hero holds each weapon in one closed fist placed over the middle of the handle; the game draws the weapon under the fist.

REFERENCES:
- Reference 1: the hero who carries these weapons — match the art style, outline, palette and scale (each weapon is about 1.1× the hero's height in Reference 1).
- Reference 2: an approved magical object in the master style — match its rendering, outline thickness and level of detail.

WEAPONS (rarity shows in richness of detail: common = simple, one idea; rare = richer, one magical detail):
1) Hearthwood Staff (common): a crooked brown wooden staff, the top bent into a hook with a living twig and two fresh green leaves, the handle wrapped in light twine.
2) Mycelium Rod (common): a pale stem like a mushroom stalk wrapped in white mycelium threads, topped with a turquoise-blue mushroom cap with cream dots, glowing-painted gills underneath, a couple of tiny mushrooms sprouting near the top.
3) Lantern Pole (common): a dark wet ferryman's pole tangled with water weeds, a round orange-honey paper lantern with a thin pattern hanging from a hook at the top (warm light painted inside, no outer glow).
4) Shellhorn Staff (common): a staff of smooth pale driftwood, topped with a spiralling cream-pink conch shell like a horn, a little sea foam painted spilling from its mouth, tarred rope tied in a sailor's knot below it, two small shells.
5) Blossom Staff (common): a straight pale branch wrapped in a flowering vine with pink and lilac blossoms, topped with a half-open peony bud with a bright painted heart, garden twine and tiny hanging pruning shears as a charm.
6) Rimefang Spear (common): a dark spruce shaft wrapped in leather strips with orange beads and a tuft of white fur, the head is a long translucent blue icicle with frost.

ART STYLE: cozy stylized 2D fantasy, soft painted, flat shapes with gentle gradients, soft warm-brown outline (no hard black lines), soft top-left light, readable at small mobile size, no tiny fussy details.

TECHNICAL (all 6):
- Single object, standing perfectly vertical, the decorative head at the top, the handle at the bottom.
- The grip zone is a plain straight section of the shaft exactly in the middle of the handle part (a fist will cover it) — no ornaments there.
- Canvas 1024×1536 (2:3), the weapon centred, about 92% of the canvas height.
- Glowing parts are painted as bright flat colours only — no outer glow halo, no sparkles, no particles, no smoke or vapour around the object.
- Plain flat pure white background. No hand, no character, no shadow, no text.
```

## W2. Оружие 2/3 — 6 картинок
Прикрепить: 1) `aren4_pose.png` 2) `weapon_hearthwood_staff.png` (масштаб и стиль готового оружия)
Файлы: `weapon_willow_rod.png`, `weapon_dune_glaive.png`, `weapon_heart_of_grove.png`, `weapon_obsidian_glaive.png`, `weapon_skywhisper_staff.png`, `weapon_amethyst_staff.png`

```
Generate 6 separate images, one weapon per image. No collage, no contact sheet.

PURPOSE: weapons for the main hero of a cozy fantasy mobile game, held in one closed fist over the middle of the handle.

REFERENCES:
- Reference 1: the hero — art style, outline, palette, scale (each weapon about 1.1× the hero's height).
- Reference 2: an approved weapon from the same set — match its size on the canvas, outline thickness and rendering exactly.

WEAPONS (common = simple; rare = richer with one magical detail; legendary = ornate and "alive"):
1) Willow Rod (common): a flexible willow branch with strands of small leaves, splitting into a fork at the top; a fist-sized drop of clear water floats just above the fork with a ripple painted inside.
2) Dune Glaive (common): a shaft wrapped in stripes of terracotta cloth, a curved bronze-gold blade engraved with dune waves, a turquoise stone at the base of the blade.
3) Heart of the Grove (legendary): a living staff of silvery wood, roots winding up the shaft with opening turquoise flowers, the top is a crown of branches holding a floating green-gold seed-heart; three or four small leaves hover around the crown (part of the image).
4) Obsidian Glaive (rare): a black obsidian shaft with cracks showing molten orange inside, a broad curved blade from dark obsidian to an orange-gold edge, red wrapping with ends shaped like tongues of flame.
5) Skywhisper Staff (rare): a light pale staff whose top is a spiral of two copper ribbons with a mint whirlwind and a few leaves painted inside the spiral; three thin cloth ribbons tied below the head flutter to the side.
6) Amethyst Staff (rare): a staff of dark stone with veins of glowing crystal, the top is a split-open geode full of violet-turquoise crystals, a small prism crystal floats above it with rainbow highlights.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light, readable at mobile size.

TECHNICAL (all 6):
- Single object, perfectly vertical, head at the top, handle at the bottom.
- Plain straight grip section exactly in the middle of the handle part, no ornaments there.
- Canvas 1024×1536, centred, about 92% of the canvas height (same as Reference 2).
- Glowing parts painted as bright flat colours only — no outer glow halo, no sparkles, no sand, no embers, no particles around the object.
- Plain flat pure white background. No hand, no character, no shadow, no text.
```

## W3. Оружие 3/3 — 3 картинки (Rift + Astral)
Прикрепить: 1) `aren4_pose.png` 2) `weapon_hearthwood_staff.png`
Файлы: `weapon_worldshard_staff.png`, `weapon_seraphic_spear.png`, `weapon_dragonbone_glaive.png`

```
Generate 3 separate images, one weapon per image. No collage.

PURPOSE: the rarest weapons for the main hero of a cozy fantasy mobile game, held in one fist over the middle of the handle.

REFERENCES:
- Reference 1: the hero — art style, outline, palette, scale (each weapon about 1.1× the hero's height).
- Reference 2: an approved weapon from the same set — match its size on the canvas, outline thickness and rendering.

WEAPONS:
1) Worldshard Staff (rare, from the void between worlds): a dark staff with cracks through which a starry night sky shows, topped with a ring-shaped frame holding a floating shard of space that shows a piece of another world (a tiny snowy forest scene) inside; three small shards of different colours (icy blue, fire orange, water teal) float around the ring.
2) Seraphic Spear (Astral, the highest rarity, heavenly): a white-and-gold spear, the head is a translucent warm blade of light, two small golden wings spread just below the head, a thin golden halo ring circles the shaft under the wings. Background for THIS image only: flat solid medium-grey (#A0A0A0).
3) Dragonbone Glaive (Astral, the highest rarity, infernal): the shaft is an old dragon spine with cracks of glowing lava, the blade is a huge curved dragon fang from black to glowing gold at the edge, a small dragon skull at the base of the blade with ember-glowing eye sockets (cute-fierce, not gory).

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Astral items are the most magical and ornate objects in the game, but still readable at mobile size.

TECHNICAL (all 3):
- Single object, perfectly vertical, head at the top, handle at the bottom; plain straight grip section in the middle of the handle part.
- Canvas 1024×1536, centred, about 92% of the canvas height.
- Glowing parts painted as bright flat colours only — no glow halo, no sparkles, no feathers or embers floating, no glitch effects.
- Background: plain flat pure white (#FFFFFF), except image 2 (grey as stated). No hand, no character, no shadow, no text.
```

---

## S1. Шарфы 1/3 — 5 картинок
Прикрепить: 1) `aren4_pose.png` 2) `scarf_base.png` (шаблон формы и места)
Файлы: `art_in/gear/scarf_restoration.png`, `scarf_lanternshroom.png`, `scarf_reedweave.png`, `scarf_sailor.png`, `scarf_springbloom.png`

```
Generate 5 separate images, one scarf per image. No collage, no contact sheet.

PURPOSE: scarves for the main hero of a cozy fantasy mobile game, each drawn as a separate equipment layer that the game places on the character (the knot over the chest, the ends behind the back moved by wind).

REFERENCES:
- Reference 1: canvas, scale and the exact neck position of the character.
- Reference 2: the template — copy its shape, size, placement on the canvas, knot position and the direction of the ends exactly; change only the design described below.

SCARVES (draw ONLY the scarf, as if worn by the invisible character; the inner part of the wrap behind the neck is painted):
1) Scarf of Restoration (rare): a soft knitted scarf in sage green with a honey border, leaves embroidered on the ends; on the knot hangs a green drop-shaped pendant in a small gold setting with tiny leaves; a few green threads painted slightly brighter.
2) Lanternshroom Scarf (common): a moss-coloured knitted scarf with a pattern of small dots, the ends finished with tassels shaped like tiny mushrooms with turquoise caps.
3) Reedweave Scarf (common): a coarse woven scarf in pond-weed green with brown streaks like dry reeds, small snail shells and dry cattail heads tied at the ends.
4) Sailor's Scarf (common): turquoise and white stripes, tied in a sailor's knot, salt-frayed edges, a small copper anchor charm on one end.
5) Springbloom Scarf (common): light chiffon fading from soft pink to cream, embroidered daisies and cornflowers, the ends cut like flower petals.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light; common scarves are simple, rare ones a little richer.

TECHNICAL (all 5):
- Canvas 1024×1536, same layout as Reference 2: wrap around the neck with the knot at the front, two long ends flowing back behind the shoulders toward the viewer's left at shoulder height in a light wind; the ends do not hang down over the arm area.
- Glowing parts painted as bright flat colours only — no glow halo, no falling petals, no particles.
- Plain flat pure white background. No body, no neck, no hair, no shadow, no text.
```

## S2. Шарфы 2/3 — 5 картинок
Прикрепить: 1) `aren4_pose.png` 2) `scarf_base.png`
Файлы: `scarf_wolfwool.png`, `scarf_springwater.png`, `scarf_desert_silk.png`, `scarf_laume_ribbon.png`, `scarf_cinder.png`

```
Generate 5 separate images, one scarf per image. No collage, no contact sheet.

PURPOSE: scarves for the main hero of a cozy fantasy mobile game, each a separate equipment layer (knot over the chest, ends behind the back moved by wind).

REFERENCES:
- Reference 1: canvas, scale and the exact neck position of the character.
- Reference 2: the template — copy its shape, size, placement, knot position and the direction of the ends exactly; change only the design.

SCARVES (draw ONLY the scarf, as if worn by the invisible character; the inner part of the wrap is painted):
1) Wolfwool Scarf (common): a thick fluffy knitted scarf in grey-blue with a northern pattern of snowflakes and little fir trees, wrapped twice around the neck (a bulkier wrap), white fur pompoms on the ends, a hint of frost on the fibres.
2) Springwater Scarf (common): a flowing silvery-blue scarf with a water-like sheen, pearly bead "drops" along the edges, the ends shaped like streams of a waterfall, a faint rainbow painted in the folds.
3) Desert Silk Scarf (common): deep turquoise silk with a gold ornament, small gold coins on threads hanging from the ends, slightly translucent fabric.
4) Laumė's Ribbon (rare): a thin translucent scarf like woven moonlight, silver-violet with turquoise shimmer, fairy pollen painted as tiny bright specks woven into the fabric, the ends finished with small dragonfly wings.
5) Cinder Scarf (rare): a thick ash-grey scarf turning crimson toward the ends, the ends smouldering like burnt paper with glowing orange edges, thin veins of cooling lava painted through the fabric.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light.

TECHNICAL (all 5):
- Canvas 1024×1536, same layout as Reference 2: knot at the front of the neck, two long ends flowing back toward the viewer's left at shoulder height; the ends do not hang down over the arm area.
- Glowing parts painted as bright flat colours only — no glow halo, no sparks, no smoke, no particles.
- Plain flat pure white background. No body, no neck, no hair, no shadow, no text.
```

## S3. Шарфы 3/3 — 5 картинок (rare, legendary, Astral)
Прикрепить: 1) `aren4_pose.png` 2) `scarf_base.png`
Файлы: `scarf_cloudstream.png`, `scarf_mirrorlight.png`, `scarf_glitchweave.png`, `scarf_halo.png`, `scarf_infernal.png`

```
Generate 5 separate images, one scarf per image. No collage, no contact sheet.

PURPOSE: the rarest scarves for the main hero of a cozy fantasy mobile game, each a separate equipment layer (knot over the chest, ends behind the back moved by wind).

REFERENCES:
- Reference 1: canvas, scale and the exact neck position of the character.
- Reference 2: the template — copy its shape, placement, knot position and direction of the ends; change only the design (and the length where stated).

SCARVES (draw ONLY the scarf, as if worn by the invisible character; the inner part of the wrap is painted):
1) Cloudstream Scarf (rare): the longest scarf in the game, mint-white, its ends fly almost horizontally back toward the viewer's left (about 1.5× longer than the template), paper talismans with copper wind symbols tied at the ends, light streaks of air painted along the fabric.
2) Mirrorlight Scarf (legendary): fabric like liquid glass, translucent silver with rainbow reflections, faceted little crystals sewn along the edges, the ends cut in sharp facets like gemstones.
3) Glitchweave Scarf (rare, from the void between worlds): black-violet fabric that shows a starry void inside, the edges break into neat small squares as if dissolving (the only "digital" looking item), a few squares floating just off the ends (part of the image).
4) Halo Scarf (Astral, the highest rarity): a long snow-white ribbon scarf with gold embroidery of musical notes and feathers, each end splits into two ribbons like angel ribbons, a golden halo-shaped brooch on the knot.
5) Infernal Scarf (Astral, the highest rarity): black scaly fabric like dragon skin, the ends are living flame painted as soft shapes — crimson to orange to gold to a white-hot core, a burning heart-shaped stone in a black setting on the knot.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Astral items are the most magical objects in the game, still readable at mobile size.

TECHNICAL (all 5):
- Canvas 1024×1536, layout of Reference 2: knot at the front of the neck, ends flowing back toward the viewer's left at shoulder height; the ends do not hang down over the arm area.
- Painted bright parts only — no glow halo, no floating prisms, no sparks, no particles (except the small squares in image 3).
- Background: plain flat pure white, except image 4 — flat solid medium-grey (#A0A0A0). No body, no neck, no hair, no shadow, no text.
```

---

## C1. Плащи 1/3 — 5 картинок
Прикрепить: 1) `aren4_pose.png` 2) `cloak_travel.png` (шаблон)
Файлы: `art_in/gear/cloak_truffle_hunter.png`, `cloak_fogwalker.png`, `cloak_stormsail.png`, `cloak_thornguard.png`, `cloak_hunters_fur.png`

```
Generate 5 separate images, one cloak per image. No collage, no contact sheet.

PURPOSE: cloaks for the main hero of a cozy fantasy mobile game, each a separate equipment layer placed behind the character.

REFERENCES:
- Reference 1: canvas, scale and the exact shoulder and neck position of the character.
- Reference 2: the template — copy its placement, the shoulder line, the clasp position and the general way it hangs; change the design, and the length only where stated.

CLOAKS (draw ONLY the cloak, as if worn by the invisible character; paint the full cloak including the lining and the part hidden behind the body; all are rare unless stated):
1) Truffle-Hunter's Cloak: brown-lilac cloak with a hood lying folded on the shoulders, a fringe of tiny glowing-painted mushrooms along the bottom, leather pockets and pouches stitched on, a scrap of map sticking out of one pouch, the edge trimmed with soft moss. Knee length.
2) Fogwalker Cloak: a long semi-translucent grey-lilac cloak to the ankles, the bottom fading softly into mist-like wisps, a pale silver moon circle on the back, two or three tiny paper lanterns hanging along the hem.
3) Stormsail Cloak: made from an old sail — sandy-cream canvas with patches, a bolt rope and copper grommets along the edge, a faded blue compass rose on the back; heavy and straight, it does not flutter. Knee length.
4) Thornguard Cloak: dark green like a living boxwood hedge, edged with a briar branch with thorns and three red roses, a shoulder piece of woven branches. Knee length.
5) Hunter's Fur Cloak: heavy brown fur with a wide white fur collar, trophies on straps (small amulets, a bone horn, a little pouch with a shiny relic), orange beads and tiny bells along the hem. Knee length.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light; rare cloaks are clearly richer than the simple template.

TECHNICAL (all 5):
- Canvas 1024×1536 matching Reference 1; clasp at the neck position, top edge following the shoulder line, hanging slightly back toward the viewer's left.
- Painted bright parts only — no glow halo, no mist particles, no falling leaves.
- Plain flat pure white background. No body, no neck, no hair, no shadow, no text.
```

## C2. Плащи 2/3 — 6 картинок
Прикрепить: 1) `aren4_pose.png` 2) `cloak_travel.png`
Файлы: `cloak_rainveil.png`, `cloak_mirage.png`, `cloak_laume_veil.png`, `cloak_phoenix_mantle.png`, `cloak_starwind_mantle.png`, `cloak_crystalguard.png`

```
Generate 6 separate images, one cloak per image. No collage, no contact sheet.

PURPOSE: cloaks and mantles for the main hero of a cozy fantasy mobile game, each a separate equipment layer placed behind the character.

REFERENCES:
- Reference 1: canvas, scale and the exact shoulder and neck position of the character.
- Reference 2: the template — copy its placement, shoulder line, clasp position and how it hangs; change the design, and the length where stated.

CLOAKS (draw ONLY the cloak, as if worn by the invisible character; paint the full cloak including the lining and the hidden part):
1) Rainveil Cloak (rare): turquoise-blue at the top fading to silver at the bottom, the hem splitting into streams like falling water with drops at the tips, mother-of-pearl water-lily clasps. Knee length.
2) Mirage Cloak (rare): a light sandy-cream cloak with an iridescent heat-shimmer painted across it, the edge doubled as if shimmering, a small bronze mirror as the clasp. Knee length.
3) Laumė's Veil (rare): a long emerald-and-violet cloak to the ankles, the hem bordered by glowing-painted flowers and ferns, a hood lying on the shoulders with a silver eye-shaped flower, turquoise pollen specks painted along the edges.
4) Phoenix Mantle (legendary): a mantle of feathers, gold at the shoulders turning fiery orange and crimson toward the bottom, long tail feathers with eye spots at the hem; at rest it is folded like closed wings. Knee to calf length.
5) Starwind Mantle (legendary): a flowing sky-blue mantle whose inside shows a starry night sky, the edge dissolving into mint ribbons of wind, a copper compass-rose clasp; it always flutters back toward the viewer's left. Calf length.
6) Crystalguard Cloak (rare): a heavy indigo cloak with plates of pale quartz like scales on the shoulders and back, small crystals growing along the hem, a faceted amethyst clasp. Knee length.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light; legendary mantles are ornate and feel alive.

TECHNICAL (all 6):
- Canvas 1024×1536 matching Reference 1; clasp at the neck position, top edge following the shoulder line.
- Painted bright parts only — no glow halo, no sparks, no falling feathers, no pollen particles, no stars floating outside the fabric.
- Plain flat pure white background. No body, no neck, no hair, no shadow, no text.
```

## C3. Плащи 3/3 — 3 картинки (legendary + Astral)
Прикрепить: 1) `aren4_pose.png` 2) `cloak_travel.png`
Файлы: `cloak_mantle_of_rift.png`, `cloak_seraph_mantle.png`, `cloak_wings_of_abyss.png`

```
Generate 3 separate images, one mantle per image. No collage.

PURPOSE: the rarest mantles for the main hero of a cozy fantasy mobile game, each a separate equipment layer placed behind the character.

REFERENCES:
- Reference 1: canvas, scale and the exact shoulder and neck position of the character.
- Reference 2: the template — copy its placement, shoulder line and clasp position; change the design and length.

MANTLES (draw ONLY the mantle, as if worn by the invisible character; paint the full mantle including the lining and the hidden part):
1) Mantle of the Rift (legendary): outside dark violet with turquoise and pink seams like healed tears in space; the lining is black space with a swirling galaxy; the hem looks like an event horizon where the light bends inward; a few small shards of other worlds float near the hem (part of the image). Calf length.
2) Seraph Mantle (Astral, the highest rarity): pearl-white flowing mantle with a gold border, two pairs of folded wings made of light rest on the shoulders, the fabric turns soft dawn-pink toward the bottom and the hem dissolves into a cloudy haze. Ankle length. Background for THIS image only: flat solid medium-grey (#A0A0A0).
3) Wings of the Abyss (Astral, the highest rarity): a heavy mantle of black dragon scales with glowing-hot edges, two folded leathery wings with crimson veins on the shoulders, a ragged smouldering hem, a collar of spikes like a dragon's crest. Calf length.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. The most magical objects in the game, still readable at mobile size.

TECHNICAL (all 3):
- Canvas 1024×1536 matching Reference 1; clasp at the neck position, top edge following the shoulder line.
- Painted bright parts only — no glow halo, no feathers or ash floating, no particles.
- Background: plain flat pure white, except image 2 (grey as stated). No body, no neck, no hair, no shadow, no text.
```

## C4. Раскрытые крылья мантий (для ульт и черт плащей) — 3 картинки
Прикрепить: 1) `cloak_phoenix_mantle.png` 2) `cloak_seraph_mantle.png` 3) `cloak_wings_of_abyss.png`
Файлы: `cloak_phoenix_fan.png`, `cloak_seraph_wing_open.png`, `cloak_abyss_wing_open.png`

```
Generate 3 separate images, one part per image. No collage.

PURPOSE: opened-wing parts for three legendary mantles; the game swaps the folded mantle for these during the ultimate ability and special effects.

REFERENCES: Reference 1, 2, 3 — the mantles these parts belong to; match their colours, materials and style exactly.

ASSETS:
1) Phoenix fan (from Reference 1): one half of the mantle opened as a wing-like fan of feathers — gold at the root, fiery orange and crimson toward the tips, long eye-spotted tail feathers. The narrow root at the lower-right, the fan spreads up and to the left. Square 1024×1024, about 90% of the canvas.
2) Seraph wing of light, open (from Reference 2): one large open wing made of light-feathers, pearl-white with gold edges and a soft dawn-pink shade. Narrow root at the lower-right, spreading up and to the left. Square 1024×1024, about 90%. Background for THIS image: flat solid medium-grey (#A0A0A0).
3) Abyss wing, open (from Reference 3): one leathery dragon wing spread open, black membrane with glowing crimson veins, glowing-hot ragged edges. Narrow root at the lower-right, spreading up and to the left. Square 1024×1024, about 90%.

ART STYLE: same as the references. TECHNICAL: plain flat pure white background except image 2 (grey). No body, no shadow, no glow halo, no particles, no text.
```

---

## F1. Фамилиары (Astral) — 4 картинки
Прикрепить: 1) `aren4_pose.png` (масштаб: фамилиар размером с голову лидера)
Файлы: `art_in/gear/familiar_lumen_body.png`, `familiar_lumen_wing.png`, `familiar_drakeling_body.png`, `familiar_drakeling_wing.png`

```
Generate 4 separate images, one part per image. No collage.

PURPOSE: two flying familiars (companions that float at the hero's shoulder) for a cozy fantasy mobile game, built from parts for code animation: a body image and one wing image each (the game duplicates and animates the wings).

REFERENCE 1: the hero they accompany — match the art style, outline and palette; each familiar body is about the size of the hero's head.

ASSETS:
1) Lumen body, WITHOUT wings: a round, very fluffy baby seraph-bird, pearly cream down with a soft iridescent sheen and a gentle dawn-pink blush, a tiny beak, big sleepy-sweet dark eyes, a little fluffy tuft on top shaped like a tiny halo. No gold. 3/4 view facing the viewer's RIGHT. Square 1024×1024, about 55% of the canvas. Background for THIS image: flat solid medium-grey (#A0A0A0).
2) Lumen wing, one tiny wing only: a small rounded fluffy wing, pearly cream with a pink tint at the tips (the game uses three pairs of these in different sizes). Narrow root at the lower-left, spreading up and to the right. Square 1024×1024, about 60% of the canvas. Background for THIS image: flat solid medium-grey (#A0A0A0).
3) Lava Drakeling body, WITHOUT wings: a chubby tiny dragon, its body of black cooled stone with cracks of glowing orange lava, a round belly, stubby legs, a short tail, small horns, a "fierce" but adorable face with puffed cheeks and small round nostrils. 3/4 view facing the viewer's RIGHT. Square 1024×1024, about 55% of the canvas.
4) Drakeling wing, one wing only: a small leathery wing, dark stone-grey membrane with a glowing ember-orange edge. Narrow root at the lower-left, spreading up and to the right. Square 1024×1024, about 60% of the canvas.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft warm-brown outline, soft top-left light. Very cute.
TECHNICAL: background plain flat pure white except images 1–2 (grey as stated). No hero, no shadow, no glow halo, no smoke, no sparks, no feathers floating, no text.
```

---

## Перегенерация одной картинки
```
Regenerate only image [N] from my previous request with the same requirements and references. Fix: [что не так — напр. «the scarf ends hang over the arm area», «the grip has ornaments», «the cloak is shorter than the template»]. Keep everything else as specified.
```

## Чек-лист (47 вещей + части)
- [ ] G0 cloak_travel
- [ ] W1 hearthwood_staff, mycelium_rod, lantern_pole, shellhorn_staff, blossom_staff, rimefang_spear
- [ ] W2 willow_rod, dune_glaive, heart_of_grove, obsidian_glaive, skywhisper_staff, amethyst_staff
- [ ] W3 worldshard_staff, seraphic_spear, dragonbone_glaive
- [ ] S1 restoration, lanternshroom, reedweave, sailor, springbloom
- [ ] S2 wolfwool, springwater, desert_silk, laume_ribbon, cinder
- [ ] S3 cloudstream, mirrorlight, glitchweave, halo, infernal
- [ ] C1 truffle_hunter, fogwalker, stormsail, thornguard, hunters_fur
- [ ] C2 rainveil, mirage, laume_veil, phoenix_mantle, starwind_mantle, crystalguard
- [ ] C3 mantle_of_rift, seraph_mantle, wings_of_abyss  - [ ] C4 phoenix_fan, seraph_wing_open, abyss_wing_open
- [ ] F1 lumen_body, lumen_wing, drakeling_body, drakeling_wing
