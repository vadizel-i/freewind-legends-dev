# 07 — Фоны: лагерь, 15 локаций × 3 шага + 7 арен боссов, слоями параллакса

Правила — `ART_BIBLE.md` §4. Фоны ни от чего не зависят, кроме эталона стиля: **B0 (Hearthwood) первым** —
после утверждения `bg_hearthwood_1.png` становится **ANCHOR_BG** для всех остальных локаций.

## Как устроен шаг (слои)
1. **Мастер** — полная картина шага 1536×1024. Шаги локации (1, 2, 3, + арена босса) — **один чат, одно сообщение**.
2. **Правка S (небо)** — один раз на локацию, к мастеру шага 1 → `bg_<лок>_sky.png` (слой L0, едет медленно).
3. **Правка N (ближний слой)** — к каждому мастеру → `bg_<лок>_<шаг>_near.png` (небо заменено серым; код режет
   средний план, тропу и передний план на слои L1–L3).
Итого на обычную локацию 3 мастера + 1 S + 3 N = 7 картинок; на редкую и легендарную + арена (мастер + N) = 9.

Тропа — **67–82% высоты**, пустая. Проверка глазами: тропа на месте, на ней ничего не стоит, в любой половине
ширины картинка выглядит законченной, края без обрезанных крупных объектов.

### Правка S — небо и даль (к мастеру шага 1)
```
Edit the attached image.
PRESERVE: the sky, clouds, light, colours and the most distant scenery (far mountains, far forest or city silhouettes, horizon haze) exactly as they are, same canvas size.
CHANGE: remove everything in the middle ground and the foreground — trees, buildings, rocks, plants, bridges, the path and the ground — and continue the sky and the far distance down to the bottom edge of the image as a calm, soft, low-detail distant landscape (far hills, haze or clouds fading lower), with no objects.
DO NOT: add new landmarks, characters, text or effects; do not change the sky or its colours.
```

### Правка N — ближний слой (к каждому мастеру)
```
Edit the attached image.
PRESERVE: everything in the middle ground, the path, the ground and the foreground exactly — positions, shapes, colours, outline and lighting — same canvas size.
CHANGE: replace the sky and all distant scenery behind the middle-ground objects with plain flat solid grey (#808080), cleanly following the outer edges of trees, buildings, rocks and plants. Where gaps between objects showed the sky or the distance, make them the same flat grey.
DO NOT: move, rescale or repaint anything that stays; do not add objects, haze, glow or effects.
```

---

## B0. Hearthwood (обычная, перерисовка — эталон фонов) — 3 фона
Прикрепить: 1) ANCHOR_HERO (стиль) 2) `assets/bg_forest_1.jpg` (identity места и раскладка полос)
Файлы: `art_in/bg/hearthwood/bg_hearthwood_1.png`, `_2.png`, `_3.png` (+ S и N)

```
Generate 3 separate images, one background per image. Do not combine them into a collage.

PURPOSE: three side-view battle backgrounds for the first location "Hearthwood" (a sunny cozy forest) in a cozy fantasy mobile game — steps 1, 2 and 3 of one journey through the same place: identical style, palette and lighting, clearly different landmarks. These become the style reference for every other location, so they must be the most polished backgrounds of the game.

REFERENCES:
- Reference 1: the game's master character style — match its rendering, softness, outline feel and warm palette in the environment.
- Reference 2: identity of the place and the LAYOUT BANDS to keep (sky, middle ground, path, foreground). Keep its mood — big rounded trees, a warm sunset-gold light, a cottage in the distance, a wooden signpost, a mossy log, mushrooms and wildflowers — but repaint it at a higher level of polish.

LOCATION MOOD: a sunny, cozy deciduous forest in the late afternoon. Palette: warm green and olive foliage, golden light shafts, pink-lilac sky with soft clouds, warm orange-brown dirt path, cream and lilac wildflowers.
- Step 1: the forest edge — a wooden signpost with leaf carvings, big rounded trees, a distant cottage with smoke from the chimney and a fence, butterflies painted as tiny shapes.
- Step 2: deeper in the wood — a mossy fallen log with mushrooms, a small stream with a wooden plank bridge in the middle ground, ferns and foxgloves.
- Step 3: an old oak clearing — a huge ancient oak with a swing hanging from a branch, a ring of stones, beehives on stumps, warm light through the leaves.

ART STYLE: cozy stylized 2D fantasy, soft painted look, gentle gradients, rounded organic shapes, soft atmosphere.

LAYOUT (all 3, from the top):
- 0–35%: sky and distant scenery; the top 12% calm and low-detail (UI overlays it).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (grass and low flowers).
- 67–82%: flat, wide walkable dirt path left to right across the full width — calm, low-contrast, nothing on it (heroes stand on its left half, enemies on its right half).
- 82–90%: simple foreground strip of grass.
- 90–100%: darker, softly blurred foreground leaves along the bottom edge.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge (the image may be mirrored and repeated). The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed painting. No characters, no creatures, no text, no UI, no frame, no watermark.
```

---

## B15. Лагерь (хаб) — мастер + 3 слоя
Прикрепить: 1) ANCHOR_BG 2) ANCHOR_HERO 3) `assets/bg_camp.jpg` (identity и раскладка)
Файлы: `art_in/bg/camp/camp_master.png`, затем правки → `camp_sky.png`, `camp_main.png`, `camp_front.png`

```
Generate 1 image.

PURPOSE: the camp — the cozy hub screen of a portrait mobile game where the party rests between adventures. Heroes stand around the campfire (drawn separately by the game), so the open ground must stay clear.

REFERENCES:
- Reference 1: the environment style to match exactly.
- Reference 2: the character style; the environment must feel like the same world.
- Reference 3: identity and layout of the camp — keep its idea (a forest clearing at dusk, a tent, lanterns on a rope between two trees, crates and a barrel, a backpack with a bedroll, a fire pit with log benches), but repaint it at the master quality.

SCENE: a forest clearing at dusk, warm and safe. A canvas tent with a leaf emblem on the left, string lanterns between two big trees, supply crates, a barrel, a backpack with a rolled bedroll and a map case, a wooden map board with pinned maps (abstract, no text), a fire pit of stones with two log benches in the centre — the fire pit is EMPTY (no flame, only charred logs; the game adds the fire). A purple-pink dusk sky with the first stars.

LAYOUT (portrait, from the top): 0–12% calm sky (UI); 12–45% trees, tent, lanterns and props; 45–80% an open, flat, calm ground of packed earth around the fire pit — the heroes stand here, nothing else on it; 80–90% grass edge; 90–100% darker blurred foreground bushes. Two empty spots on the ground at the left and right edges (future camp decorations).

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, warm lantern light against cool dusk shadows.
TECHNICAL: 1024×1536 (2:3), full-bleed. No characters, no animals, no fire, no text, no UI, no frame.
```
Правки к `camp_master`: **S** (небо) → `camp_sky.png`; **N** (ближний слой) → `camp_main.png`; и:
```
Edit the attached image.
PRESERVE: only the dark blurred foreground bushes along the bottom edge — exact shapes, colours and position.
CHANGE: replace everything else with plain flat solid grey (#808080).
DO NOT: move or rescale the bushes; no new objects, no effects.
```
→ `camp_front.png` (слой поверх героев для глубины).

---

## B1. Mushroom Hollow (обычная) — 3 фона
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/mushroom/bg_mushroom_1.png`, `_2.png`, `_3.png`

```
Generate 3 separate images, one background per image. Do not combine them into a collage.

PURPOSE: three side-view battle backgrounds for the normal location "Mushroom Hollow" in a cozy fantasy mobile game. They are steps 1, 2 and 3 of one journey through the same place: identical style, palette and lighting, but each step shows clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep (sky, middle ground, path, foreground). Do not copy its content.

LOCATION MOOD: a giant mushroom forest at dusk, cozy and whimsical. Palette: cool teal, deep blue-violet and soft lilac in the shadows, turquoise glowing mushroom caps and gills (painted, soft), warm small accents from tiny windows; soft drifting light shafts. The path is soft mossy earth.
- Step 1: the edge of the hollow — normal trees giving way to mushrooms as tall as trees, ferns, a wooden signpost with a mushroom carving, distant giant caps in the haze.
- Step 2: the heart of the hollow — enormous mushroom stems like columns with little round doors and windows of the mushroom-folk, hanging moss, rope bridges between caps high up, a ring of small glowing mushrooms beside the path.
- Step 3: a fallen giant mushroom lying across the middle ground like a natural arch, roots and shelf fungi, a still glowing pond behind it, the biggest mushroom of all in the distance.

ART STYLE: cozy stylized 2D fantasy, soft painted look, gentle gradients, rounded organic shapes, soft atmosphere, same rendering as Reference 1.

LAYOUT (all 3, measured from the top of the image):
- 0–35%: sky and distant scenery; the top 12% stays calm and low-detail (UI overlays it).
- 35–63%: middle ground with the location's landmarks.
- 63–67%: a soft transition edge (grass, moss, low plants).
- 67–82%: a flat, wide walkable path running left to right across the full width — calm, low-contrast texture, nothing standing on it (heroes stand on its left half, enemies on its right half).
- 82–90%: a simple foreground strip of ground.
- 90–100%: darker, softly blurred foreground vegetation or rocks along the bottom edge.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level, horizon behind the middle ground. No large objects cut by the left or right edge (the image may be mirrored and repeated). The centre of the path area is the calmest part of the image.

TECHNICAL: 1536×1024 (3:2), full-bleed painting. No characters, no creatures, no text, no UI, no frame, no watermark.
```

---

## B2. Mistfen (обычная) — 3 фона
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/mistfen/bg_mistfen_1.png`, `_2.png`, `_3.png`

```
Generate 3 separate images, one background per image. No collage.

PURPOSE: three side-view battle backgrounds for the normal location "Mistfen" in a cozy fantasy mobile game — steps 1, 2 and 3 of one journey through the same place: identical style, palette and lighting, clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: a foggy swamp, quiet and a little mysterious but cozy. Palette: desaturated blue-grey and sage green, pale fog layers, dark teal water, soft warm points of light from hanging paper lanterns. The path is an old wooden boardwalk over the bog (flat planks, still a calm band).
- Step 1: the edge of the fen — tall reeds and cattails, crooked willows with hanging moss, the boardwalk begins, a heron-shaped weather vane on a pole, fog in the distance.
- Step 2: stilt huts with round paper lanterns, a small half-sunken stone shrine covered in moss, lily pads and still water reflecting the lanterns.
- Step 3: the deep fen — a giant twisted ancient tree with roots in the water, thick fog with silhouettes of dead trees, a dim blue darkness with a few fireflies painted as tiny dots.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft atmosphere, same rendering as Reference 1.

LAYOUT (all 3, from the top):
- 0–35%: sky and distant scenery; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge.
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground reeds or roots.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text, no UI, no frame.
```

---

## B3. Saltwind Bay (обычная) — 3 фона
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/saltwind/bg_saltwind_1.png`, `_2.png`, `_3.png`

```
Generate 3 separate images, one background per image. No collage.

PURPOSE: three side-view battle backgrounds for the normal location "Saltwind Bay" in a cozy fantasy mobile game — steps 1, 2 and 3 of one journey: identical style, palette and lighting, clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: a sunny sea bay on a breezy day. Palette: bright turquoise and deep blue sea, pale sand, white foam, sea-grass green, warm cream cliffs, small coral-red accents. The path is firm pale sand.
- Step 1: dunes with sea grass and a wooden fence, the open sea and a small lighthouse on a distant cape, a calm sky with soft clouds.
- Step 2: a little fishing pier with rope, nets drying on poles, colourful boats pulled onto the shore, rock pools with starfish beside the path.
- Step 3: a cove at low tide with an old shipwreck lying on its side in the middle ground, barnacled rocks, a sea arch in the distance.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1.

LAYOUT (all 3, from the top):
- 0–35%: sky and distant sea; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (sea grass, pebbles).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground grass or rocks.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no animals, no text, no UI, no frame.
```

---

## B4. Bloomvale (обычная) — 3 фона
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/bloomvale/bg_bloomvale_1.png`, `_2.png`, `_3.png`

```
Generate 3 separate images, one background per image. No collage.

PURPOSE: three side-view battle backgrounds for the normal location "Bloomvale" in a cozy fantasy mobile game — steps 1, 2 and 3 of one journey: identical style, palette and lighting, clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: a blooming valley in late spring, bright and happy. Palette: pastel pink, butter yellow, light lilac and fresh light green, soft warm sunlight. The path is a light-brown dirt garden path.
- Step 1: rolling meadows of flowers, a windmill on a distant hill, a few blossoming trees, butterflies painted as tiny shapes far away.
- Step 2: an overgrown old garden with clipped topiary arches, a stone fountain, rose trellises and a low stone wall.
- Step 3: an orchard of huge blossoming trees with petals drifting, a small gazebo covered in wisteria, the valley opening into far blue mountains.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1.

LAYOUT (all 3, from the top):
- 0–35%: sky and distant scenery; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (grass and low flowers).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground leaves and flowers.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text, no UI, no frame.
```

---

## B5. Frostpine Taiga (обычная) — 3 фона
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/frostpine/bg_frostpine_1.png`, `_2.png`, `_3.png`

```
Generate 3 separate images, one background per image. No collage.

PURPOSE: three side-view battle backgrounds for the normal location "Frostpine Taiga" in a cozy fantasy mobile game — steps 1, 2 and 3 of one journey: identical style, palette and lighting, clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: a snowy pine forest in the golden hour, crisp and cozy. Palette: white snow with soft blue shadows, dark green pines, warm peach-gold sunset light on the snow, a pale pink-and-gold sky. The path is packed snow with sled tracks.
- Step 1: the edge of the taiga — tall snow-laden pines, a wooden sign with a carved bear, a frozen bush with red berries.
- Step 2: a frozen stream with clear blue ice and snow-covered stones, a small wooden footbridge in the middle ground, icicles on the banks.
- Step 3: a clearing with an old hunters' lodge with warm-lit windows and smoke from the chimney, carved wooden totem posts, a faint aurora beginning in the sky.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1.

LAYOUT (all 3, from the top):
- 0–35%: sky and distant forest; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (snow drifts).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: simple foreground strip of snow.
- 90–100%: darker, softly blurred foreground pine branches and snow.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no animals, no text, no UI, no frame.
```

---

## B6. Silverfall Springs (обычная) — 3 фона
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/silverfall/bg_silverfall_1.png`, `_2.png`, `_3.png`

```
Generate 3 separate images, one background per image. No collage.

PURPOSE: three side-view battle backgrounds for the normal location "Silverfall Springs" in a cozy fantasy mobile game — steps 1, 2 and 3 of one journey: identical style, palette and lighting, clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: green cliffs with waterfalls, fresh and sparkling. Palette: clear sky blue, silvery white water, fresh greens, mossy stones, soft rainbow mist. The path is flat river-side stone and grass.
- Step 1: a riverbank with willows, small otter-built stick dams, smooth stones and a distant waterfall.
- Step 2: a huge waterfall as the backdrop falling into a pool, mossy cliffs with ferns, a rainbow in the spray.
- Step 3: terraced warm spring pools with gentle steam and a small stone pavilion, water cascading from pool to pool.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1.

LAYOUT (all 3, from the top):
- 0–35%: sky and distant cliffs; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (grass, wet stones).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it, no water on the path.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground ferns and stones.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no animals, no text, no UI, no frame.
```

---

## B7. Mirage Oasis (обычная) — 3 фона
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/mirage/bg_mirage_1.png`, `_2.png`, `_3.png`

```
Generate 3 separate images, one background per image. No collage.

PURPOSE: three side-view battle backgrounds for the normal location "Mirage Oasis" in a cozy fantasy mobile game — steps 1, 2 and 3 of one journey: identical style, palette and lighting, clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: a desert canyon with an oasis, warm and dreamy, a soft heat shimmer in the distance. Palette: warm orange sand, terracotta and rose-red canyon walls, a pale warm sky, turquoise water and green palms as cool accents. The path is firm sand.
- Step 1: the canyon entrance — tall layered red rock walls, a rope-and-plank bridge high above, cacti and dry shrubs.
- Step 2: rolling dunes with half-buried ancient ruins — fallen columns and a large stone head (fantasy, no real-world symbols), a caravan's abandoned cart.
- Step 3: the oasis — a turquoise pool surrounded by palms and reeds, colourful cloth tents in the middle ground, a faint mirage of a city in the distant haze.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1.

LAYOUT (all 3, from the top):
- 0–35%: sky and distant canyon; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (sand ripples, small shrubs).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground rocks and dry grass.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no animals, no text, no UI, no frame.
```

---

## B8. Enchanted Grove (редкая) — 3 фона + арена босса
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/grove/bg_grove_1.png`, `_2.png`, `_3.png`, `bg_grove_boss.png`

```
Generate 4 separate images, one background per image. No collage.

PURPOSE: side-view battle backgrounds for the rare location "Enchanted Grove" in a cozy fantasy mobile game — steps 1, 2, 3 of one journey plus the boss arena: identical style, palette and lighting, clearly different landmarks. Rare locations feel more magical and a little more mysterious than normal ones.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content (this is a magical version of a forest, at twilight).

LOCATION MOOD: an enchanted forest at twilight. Palette: deep violet and blue twilight, silver-barked ancient trees, bioluminescent turquoise flowers and mushrooms, soft floating motes painted as tiny dots, pale moonlight from above. The path is soft moss with faint glowing flowers at its edges.
- Step 1: silver trees with turquoise glowing flowers, a ring of standing stones covered in moss in the middle ground, mist between trunks.
- Step 2: a fairy glade — huge hanging willow-like branches with glowing tips, giant flowers, a crystal-clear stream with a stone bridge.
- Step 3: ancient trees with faces faintly visible in their bark, carved Baltic-style wooden poles with sun and snake motifs, roots arching over the middle ground.
- Boss arena: a vast clearing in front of the biggest ancient tree, its roots rising like walls on both sides, a stone circle on the right half, the sky open with a large pale moon. Keep the right half of the middle ground slightly calmer and darker (a large boss stands there).

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, magical atmosphere, same rendering as Reference 1.

LAYOUT (all 4, from the top):
- 0–35%: sky and distant scenery; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge.
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground ferns and roots.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text, no UI, no frame.
```

---

## B9. Emberpeak (редкая) — 3 фона + арена босса
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/emberpeak/bg_emberpeak_1.png`, `_2.png`, `_3.png`, `bg_emberpeak_boss.png`

```
Generate 4 separate images, one background per image. No collage.

PURPOSE: side-view battle backgrounds for the rare location "Emberpeak" (volcanic slopes) in a cozy fantasy mobile game — steps 1, 2, 3 plus the boss arena: identical style, palette and lighting, clearly different landmarks. Dramatic but still in the cozy painted style.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: the slopes of a living volcano under a smoky sunset sky. Palette: dark basalt and charcoal rock, glowing red-orange lava, warm ash-grey smoke, a dusky orange-violet sky, small black dead trees. The path is dark flat basalt with fine ash (calm, not glowing).
- Step 1: the lower slopes — black rock formations, steaming vents, sparse dry shrubs, the volcano's peak far away with a glowing crater.
- Step 2: a natural stone bridge over a river of lava — the walkable path is the bridge's flat top, with the lava river visible below it in the 82–100% band and in the middle-ground gap; lava falls in the distance.
- Step 3: an old abandoned forge-temple carved into the rock with glowing doorways, obsidian pillars, lava channels in the middle ground.
- Boss arena: the crater rim near the summit, a huge nest of charred branches and glowing embers on a ledge in the right half of the middle ground, an orange sky full of drifting smoke. Keep the right half of the middle ground slightly calmer (a large flying boss is there).

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft smoke shapes (not realistic fire), same rendering as Reference 1.

LAYOUT (all 4, from the top):
- 0–35%: sky and distant scenery; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (rocks, ash).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: simple foreground strip (in step 2: the lava below the bridge).
- 90–100%: darker, softly blurred foreground rocks.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text, no UI, no frame.
```

---

## B10. Tower of Winds (редкая) — 3 фона + арена босса
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/tower/bg_tower_1.png`, `_2.png`, `_3.png`, `bg_tower_boss.png`

```
Generate 4 separate images, one background per image. No collage.

PURPOSE: side-view battle backgrounds for the rare location "Tower of Winds" (the ancient tower of a great wind mage) in a cozy fantasy mobile game — steps 1, 2, 3 plus the boss arena: identical style, palette and lighting, clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: a tall ancient tower on a cliff, high above the clouds, windy and airy. Palette: pale sky blue, white clouds, light weathered stone, mint-green banners and copper details (wind vanes, bells, chimes). The path is flat old stone paving.
- Step 1: a cliff path leading up to the tower — the tower rising far in the background, wind-bent grass, tattered mint prayer-flag-like cloth strips on ropes (abstract patterns, no text), clouds below the cliff.
- Step 2: an outer stone gallery spiralling around the tower — arches open to the sky, copper wind chimes, banners blowing sideways, clouds and distant floating islands.
- Step 3: inside the great hall — tall windows full of sky, giant slow-turning wooden wind wheels and copper gears on the walls, floating pages and books on shelves (painted, not text), a mosaic floor band as the path.
- Boss arena: the open top platform of the tower above the clouds, a broken ring of stone pillars, a huge copper wind-rose set into the far wall, a swirling sky. Keep the right half of the middle ground slightly calmer (a large boss stands there).

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1.

LAYOUT (all 4, from the top):
- 0–35%: sky and distant scenery; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (low stone border, grass tufts).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground stone balustrade or grass.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text or letters, no UI, no frame.
```

---

## B11. Crystal Depths (редкая) — 3 фона + арена босса
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/crystal/bg_crystal_1.png`, `_2.png`, `_3.png`, `bg_crystal_boss.png`

```
Generate 4 separate images, one background per image. No collage.

PURPOSE: side-view battle backgrounds for the rare location "Crystal Depths" (dark caves with glowing crystals) in a cozy fantasy mobile game — steps 1, 2, 3 plus the boss arena: identical style, palette and lighting, clearly different landmarks.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep (the "sky" band becomes the cave ceiling and far cave). Do not copy its content.

LOCATION MOOD: deep caves lit by crystals, mysterious but beautiful. Palette: deep indigo and blue-black rock, glowing violet, turquoise and pale pink crystals (painted, soft), small warm lantern lights from old mining equipment. The path is a flat stone cave floor.
- Step 1: the mine entrance — wooden support beams, old mine-cart rails along the middle ground, hanging lanterns, the first crystals growing from the walls.
- Step 2: a great crystal cavern with an underground river reflecting the crystals, giant crystal columns, glowing moss.
- Step 3: the inside of a gigantic geode — walls covered in purple crystals, a soft prism light shining down from a crack in the ceiling.
- Boss arena: a hall of mirrors — tall crystal mirrors standing in the middle ground (reflecting only soft colours, no figures), a crystal throne on the right side, a vaulted ceiling of crystals. Keep the right half of the middle ground slightly calmer (a large boss stands there).

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1.

LAYOUT (all 4, from the top):
- 0–35%: cave ceiling and the far cave; the top 12% calm and dark (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (small crystals, pebbles).
- 67–82%: flat, wide walkable floor left to right across the full width — calm, nothing on it, slightly lighter than the surroundings so characters read on it.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground rocks and crystals.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text, no UI, no frame.
```

---

## B12. The Rift (редкая, делается последней из редких) — 3 фона + арена босса
Прикрепить: ANCHOR_BG + (если готовы) `bg_frostpine_2.png`, `bg_mirage_2.png` как образцы «кусков миров»
Файлы: `art_in/bg/rift/bg_rift_1.png`, `_2.png`, `_3.png`, `bg_rift_boss.png`

```
Generate 4 separate images, one background per image. No collage.

PURPOSE: side-view battle backgrounds for the rare location "The Rift" — fragments of different worlds floating in a cosmic void — in a cozy fantasy mobile game. Steps 1, 2, 3 plus the boss arena. Each step stands on a fragment of a different world; the void around them is shared.

REFERENCES:
- Reference 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep.
- References 2–3 (if attached): the style of other locations in the game, used as examples of the world fragments.

LOCATION MOOD: strange, cosmic and beautiful, not scary. A shared purple-violet void with soft nebulae, distant stars and floating rock islands. The walkable path is the flat top of a floating fragment of land that spans the full width.
- Step 1: the fragment is a piece of a sunny green forest (grass, a few trees, a fence) floating in the violet void; torn earth edges visible below the path band.
- Step 2: the fragment is a piece of a snowy pine forest, with snow and pines, floating in the same void; other fragments (a desert rock, a piece of sea) drift in the distance.
- Step 3: the fragment is a piece of a desert with sand and a broken column, floating in the void; a huge cosmic crack of turquoise and pink light in the sky.
- Boss arena: a patchwork island stitched together from pieces of all the worlds (grass, snow, sand, crystal) with glowing turquoise-pink seams between them, a swirling galaxy behind. Keep the right half of the middle ground slightly calmer (a large boss stands there).

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1. No digital glitch effects (the game adds them).

LAYOUT (all 4, from the top):
- 0–35%: the void sky; the top 12% calm and low-detail (UI).
- 35–63%: middle ground — the fragment's own landmarks and distant floating islands.
- 63–67%: soft transition edge.
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it.
- 82–90%: the torn edge of the floating fragment.
- 90–100%: the void below with soft dark nebula and small floating rocks, blurred.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text, no UI, no frame.
```

---

## B13. Heaven's Reach (легендарная) — 3 фона + арена босса
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/heaven/bg_heaven_1.png`, `_2.png`, `_3.png`, `bg_heaven_boss.png`

```
Generate 4 separate images, one background per image. No collage.

PURPOSE: side-view battle backgrounds for the legendary location "Heaven's Reach" (heavenly sky islands) in a cozy fantasy mobile game — steps 1, 2, 3 plus the boss arena. Legendary locations are the most epic and beautiful places in the game, still in the soft painted style.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: paradise above the clouds, radiant and serene. Palette: bright sky blue, white and cream clouds, pale gold light, white marble, soft rose-pink dawn tones; small sapphire accents. The path is flat white marble paving with gold inlay lines, or a dense flat cloud bank (still a calm band).
- Step 1: a cloud path between floating islands with waterfalls pouring into the clouds, small white temples on the islands, golden light rays.
- Step 2: a long marble bridge lined with tall statues of winged guardians (faceless, abstract), floating gold rings in the sky, gardens of white flowers.
- Step 3: the celestial gate — an enormous arch of marble and gold with stairs of light leading upward in the middle ground, choir balconies in the distance.
- Boss arena: a vast round platform of light-filled marble above a sea of clouds, a ring of tall pillars, a huge circular stained-glass-like window of light in the sky (abstract patterns), a column of light falling from above on the right half. Keep the right half of the middle ground slightly calmer (a large boss descends there).

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, same rendering as Reference 1. Fantasy architecture, no real-world religious symbols.

LAYOUT (all 4, from the top):
- 0–35%: sky; the top 12% calm and low-detail (UI).
- 35–63%: middle ground with landmarks.
- 63–67%: soft transition edge (cloud wisps, low marble border).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it, slightly warmer than the bright surroundings so white characters still read.
- 82–90%: simple foreground strip.
- 90–100%: softly blurred foreground clouds and white flowers, a little darker than the rest.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text, no UI, no frame.
```

---

## B14. The Burning Abyss (легендарная) — 3 фона + арена босса
Прикрепить: ANCHOR_BG. Файлы: `art_in/bg/abyss/bg_abyss_1.png`, `_2.png`, `_3.png`, `bg_abyss_boss.png`

```
Generate 4 separate images, one background per image. No collage.

PURPOSE: side-view battle backgrounds for the legendary location "The Burning Abyss" (a fiery underworld full of ruins) in a cozy fantasy mobile game — steps 1, 2, 3 plus the boss arena. The darkest, most intense place in the game, the dark twin of the heavenly islands — but still in the soft painted style, no gore, no skulls.

REFERENCE 1: exact art style, rendering, perspective and the LAYOUT BANDS to keep. Do not copy its content.

LOCATION MOOD: fire everywhere and ancient ruins. Palette: deep crimson and black, burning orange and gold fire painted as soft shapes, dark violet shadows, a blood-red sky with glowing ash. The path is flat dark cracked stone with faint ember-orange cracks (calm, not bright).
- Step 1: the edge of a ruined city — broken black towers and walls, fires burning in the windows, a river of lava in the distance, chains hanging between ruins.
- Step 2: a great road of ruins over a chasm of lava — huge broken statues of horned figures (abstract, not religious), fire geysers, glowing chains crossing the sky.
- Step 3: a gate of obsidian architecture with burning braziers and spiky towers, rivers of lava falling into the abyss behind it.
- Boss arena: the shore of an enormous lava lake that fills the whole middle ground and the background, broken pillars on the left, the lava surface calm and wide on the right half — empty space where a giant dragon will rise from the lava behind the path. The sky is blood-red with black clouds.

ART STYLE: cozy stylized 2D fantasy, soft painted, gentle gradients, soft painted flames (not realistic fire), same rendering as Reference 1.

LAYOUT (all 4, from the top):
- 0–35%: sky; the top 12% calm and darker (UI).
- 35–63%: middle ground with landmarks (in the boss arena: the lava lake).
- 63–67%: soft transition edge (rubble, embers).
- 67–82%: flat, wide walkable path left to right across the full width — calm, nothing on it, dark but not black so characters read on it.
- 82–90%: simple foreground strip.
- 90–100%: darker, softly blurred foreground rubble and flames.
- The game is played in portrait: only a vertical slice of about 45% of the width is visible at a time and the picture scrolls sideways. Spread the landmarks evenly across the whole width so that every half-width slice looks complete; no single central focal object.
- Side view, eye level. No large objects cut by the left or right edge. The centre of the path is the calmest area.

TECHNICAL: 1536×1024 (3:2), full-bleed. No characters, no creatures, no text, no UI, no frame.
```

---

## Перегенерация одного фона
```
Regenerate only image [N] (step [N]) from my previous request with the same style, palette, layout bands and references. Fix: [что не так — напр. «the path band is too high», «a tree stands on the path», «too busy in the centre», «a big rock is cut by the right edge»]. Keep everything else as specified.
```

## Чек-лист (у каждой локации: мастера + S + N на каждый мастер)
- [ ] B0 hearthwood 1–3 (+S, N×3)  - [ ] B15 camp (master, sky, main, front)
- [ ] B1 mushroom 1–3  - [ ] B2 mistfen 1–3  - [ ] B3 saltwind 1–3  - [ ] B4 bloomvale 1–3  - [ ] B5 frostpine 1–3
- [ ] B6 silverfall 1–3  - [ ] B7 mirage 1–3  - [ ] B8 grove 1–3 + boss  - [ ] B9 emberpeak 1–3 + boss
- [ ] B10 tower 1–3 + boss  - [ ] B11 crystal 1–3 + boss  - [ ] B12 rift 1–3 + boss  - [ ] B13 heaven 1–3 + boss
- [ ] B14 abyss 1–3 + boss
