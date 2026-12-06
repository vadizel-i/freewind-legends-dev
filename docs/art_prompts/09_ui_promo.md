# 09 — UI-кит, валюты, сундуки, значки умений, промо

Правила — `ART_BIBLE.md` §7: арт — «материал» интерфейса; тексты, числа, заливка полосок, свечение и перелив
редкости — кодом. Направление UI (как сейчас, но чище): тёплое тёмное дерево ореха и мягкая кожа, кремовый
пергамент, мягкая старая позолота, мотивы листьев и завитков ветра, скруглённые углы.
**U1–U2 первыми:** после утверждения `panel_wood.png` и `btn_primary.png` они становятся ANCHOR_UI для остального.
Названия валют — CONTENT «Словарь». Иконки шмоток — обрезка картинок шмоток (06).

---

## U1. Панели (9-slice) — 6
Прикрепить: 1) ANCHOR_HERO 2) ANCHOR_BG 3) `docs/gear_after.png` (нынешний UI — только направление)
Файлы: `art_in/ui/panel_wood.png`, `panel_parchment.png`, `banner_title.png`, `plate_name.png`, `bar_frame.png`, `tooltip.png`

```
Generate 6 separate images, one UI element per image. Do not combine them into a collage, contact sheet or sprite sheet.

PURPOSE: the interface kit of a cozy fantasy mobile game (portrait). These elements are stretched by the game (nine-slice), and all text, numbers and fills are added by the game.

REFERENCES:
- Reference 1 and Reference 2: the game's art style — the UI must feel like the same world (soft painted, soft warm-brown outline, warm light).
- Reference 3: the current interface — keep its direction (dark warm wood, soft gold trim, cream plates), but make it cleaner and more polished.

ELEMENTS:
1) Wood panel: a rounded rectangle panel of dark warm walnut wood with a soft antique-gold trim and tiny leaf ornaments in the four corners; the inner area is a simple, even, slightly lighter wood texture with no ornaments.
2) Parchment panel: a rounded rectangle of cream parchment with a thin brown inked border and small wind-swirl corner ornaments; the inner area is plain, even parchment.
3) Title banner: a horizontal ribbon banner of deep teal-green cloth with gold edges and folded tails at both ends; the middle is plain (text goes there).
4) Name plate: a small horizontal rounded plate of dark wood with a thin gold rim; plain inside.
5) Progress bar frame: a long horizontal capsule frame of dark wood and gold trim with an empty dark inner channel (the game draws the fill).
6) Tooltip: a small rounded cream parchment bubble with a short pointer at the bottom centre; plain inside.

ART STYLE: soft painted, gentle gradients, soft warm-brown outline, soft top-left light; readable and calm, not busy.
TECHNICAL (nine-slice rules): every frame has an even border thickness on all sides (corners about 12% of the element's smaller side); the middle area is plain and evenly textured so it can stretch; ornaments only in the corners or the ends; no text, no letters, no numbers, no icons inside. Elements 1–2 and 6: square 1024×1024, element about 85% of the canvas. Elements 3–5: 1536×1024, element about 85% of the width, centred. Plain flat pure white background, no shadow beyond a soft built-in bottom edge, no glow.
```

## U2. Кнопки — 6
Прикрепить: 1) `panel_wood.png` 2) ANCHOR_HERO
Файлы: `btn_primary.png`, `btn_primary_pressed.png`, `btn_primary_disabled.png`, `btn_secondary.png`, `btn_round.png`, `tab.png`

```
Generate 6 separate images, one button per image. No collage.

PURPOSE: buttons of the same interface kit. The game writes the labels and icons on them and stretches them horizontally (nine-slice).

REFERENCES: Reference 1 — the approved panel of this kit (materials, trim, outline); Reference 2 — the game's art style.

BUTTONS:
1) Primary button, normal: a wide rounded capsule of warm soft gold with a gentle top highlight, a thin darker gold rim and a soft darker bottom edge (it looks pressable); plain face.
2) Primary button, pressed: the same button pressed down — the bottom edge thinner, the face slightly darker, the highlight smaller; identical size and outline.
3) Primary button, disabled: the same button desaturated to warm grey-beige, flat, no highlight.
4) Secondary button: the same capsule shape in dark walnut wood with a thin gold rim; plain face.
5) Round icon button: a round dark-wood button with a gold rim and a slightly domed face; plain face (the game puts an icon on it).
6) Tab: a rounded-top tab of dark wood with a gold rim, flat bottom edge; plain face.

ART STYLE: soft painted, gentle gradients, soft warm-brown outline, soft top-left light.
TECHNICAL: buttons 1–4 and 6 on a 1536×1024 canvas, the button about 70% of the width, centred, horizontally stretchable (plain middle, details only at the rounded ends); button 5 on a square 1024×1024 canvas, about 70% of the width. No text, no icons, no glow. Plain flat pure white background.
```

## U3. Слоты и рамки редкости — 6
Прикрепить: 1) `panel_wood.png` 2) `btn_primary.png`
Файлы: `slot_socket.png`, `frame_common.png`, `frame_rare.png`, `frame_legendary.png`, `frame_astral.png`, `frame_herocard.png`

```
Generate 6 separate images, one frame per image. No collage.

PURPOSE: equipment slots and item frames of the same interface kit. Item art and colours of rarity glow are added by the game; gems are painted in a neutral pale tone so the game can tint them.

REFERENCES: Reference 1 and Reference 2 — the approved kit elements (materials, trim, outline).

FRAMES:
1) Gear slot socket: a round socket ring of antique gold with small leaves and a wind swirl at the top, a dark recessed empty centre.
2) Item frame, common: a rounded-square frame of plain warm wood with a thin cream inner line, empty dark centre.
3) Item frame, rare: the same shape with a silver trim and a small round pale gem at the top centre.
4) Item frame, legendary: the same shape, ornate antique gold with leaf filigree in the corners and a pale gem at the top centre.
5) Item frame, Astral (the highest rarity): the same shape in pearl-white and deep night-blue with silver star filigree, small star-shaped gems in the corners, a soft painted iridescent sheen on the pearl parts.
6) Hero card frame: a tall rounded portrait card frame of dark wood with a gold rim, an empty window for the portrait, and a small plain plate at the bottom for the name.

ART STYLE: soft painted, gentle gradients, soft warm-brown outline, soft top-left light. The four item frames form a clear step-by-step ladder of richness.
TECHNICAL: frames 1–5 on square 1024×1024, the frame about 80% of the canvas, identical outer size for 2–5; frame 6 on 1024×1536, about 80% of the height. Empty centres are flat dark (#3b3428). No text, no icons, no glow. Plain flat pure white background outside the frames.
```

## U4. Мелкие значки интерфейса — 6
Прикрепить: 1) `btn_round.png` 2) `frame_legendary.png`
Файлы: `ico_star_full.png`, `ico_star_empty.png`, `ico_lock.png`, `ico_back.png`, `ico_close.png`, `ico_settings.png`

```
Generate 6 separate images, one icon per image. No collage.

PURPOSE: small interface symbols (shown at 24–48 px), so each is a single bold, simple shape.

REFERENCES: the approved kit elements — match materials, outline and palette.

ICONS: 1) a filled hero star — a rounded five-pointed star in warm gold; 2) an empty hero star — the same star as a dark recessed socket with a thin gold rim; 3) a padlock in antique gold and dark iron; 4) a back arrow pointing left, cream with a dark-brown outline; 5) a close cross, cream with a dark-brown outline; 6) a settings cog with a tiny leaf, antique gold.

ART STYLE: soft painted, bold simple shapes, soft warm-brown outline, gentle gradients.
TECHNICAL: one symbol centred, about 70% of the canvas, square 1024×1024; plain flat pure white background; no text, no frame.
```

---

## U5. Валюты и ключи 1/2 — 6
Прикрепить: 1) `frame_common.png` (стиль кита) 2) ANCHOR_HERO (палитра лидера)
Файлы: `icon_silvercoin.png`, `icon_stardust.png`, `icon_relics.png`, `icon_compass_piece.png`, `icon_compass.png`, `icon_starmap_piece.png`

```
Generate 6 separate images, one icon per image. No collage.

PURPOSE: currency and key icons for a cozy fantasy mobile game, shown small (40–80 px) in the HUD and rewards, so each must read instantly as a silhouette.

REFERENCES: Reference 1 — the interface kit (materials, outline); Reference 2 — the game's style and the hero's wanderer-cartographer theme.

ICONS:
1) Silvercoin: a single thick silver coin in slight 3/4 view, a wind-swirl and leaf emblem stamped on it, polished highlights, cool silver with a faint warm tint (clearly silver, not gold).
2) Stardust: a small glass vial filled with sparkling pale-iris and lavender star-shaped crystals with a pearly sheen (the premium currency — the most precious-looking icon).
3) Relics: a small bundle of found treasures — an old bronze amulet, a carved bone charm and a tiny rolled scroll tied together with twine.
4) Compass Piece: one torn quarter of an old brass compass face with a piece of the needle, warm brass and cream.
5) Compass: a complete ornate brass travel compass, opened, with a mint-green needle and a wind-rose face.
6) Starmap Piece: a torn piece of a dark-blue parchment map with silver star dots and a fragment of a constellation line.

ART STYLE: soft painted, gentle gradients, soft warm-brown outline, soft top-left light, chunky readable shapes, no tiny details.
TECHNICAL: one object centred, about 75% of the canvas, slight 3/4 view, square 1024×1024; plain flat pure white background; no glow halo, no sparkles around, no text or numbers, no frame.
```

## U6. Валюты и ключи 2/2 + книга коллекции — 6
Прикрепить: 1) `icon_compass.png` 2) `panel_parchment.png`
Файлы: `icon_starmap.png`, `icon_gear_shard.png`, `icon_hero_shard.png`, `book_icon.png`, `book_page.png`, `book_ribbon.png`

```
Generate 6 separate images. No collage.

REFERENCES: Reference 1 — an approved icon of this set (size, rendering, outline); Reference 2 — the approved parchment panel (materials).

1) Starmap: a complete rolled-open star map on dark-blue parchment with silver constellations and a pale-gold border, slightly curled edges. Square 1024×1024, about 75%.
2) Gear Shard: a small faceted crystal shard of warm cream-gold with a tiny gear-and-leaf emblem inside. Square 1024×1024, about 70%.
3) Hero Shard: a small soul crystal of pale turquoise with a soft star painted inside (the game shows a portrait next to it). Square 1024×1024, about 70%.
4) Collection book icon: a thick closed book with a dark-green leather cover, gold corners, a wind-rose emblem and a ribbon bookmark, slight 3/4 view. Square 1024×1024, about 75%.
5) Collection book page: one tall book page of cream parchment with a thin gold-and-brown border, small leaf ornaments in the corners, a soft paper texture and a faint stitched spine edge on the left; the inside is plain. Canvas 1024×1536, the page about 90% of the height.
6) Book ribbon tab: a vertical cloth ribbon tab in deep teal with a gold edge and a forked tail at the bottom; plain face. Canvas 1024×1536, about 60% of the height.

ART STYLE: soft painted, gentle gradients, soft warm-brown outline, soft top-left light.
TECHNICAL: plain flat pure white background; no text, no letters, no numbers, no glow.
```

---

## U7. Сундуки ×4 редкости (закрытые) — 4, потом цепочка O1/O2 к каждому
Прикрепить: 1) `frame_legendary.png` (стиль кита) 2) `assets/chest_common_closed.png` 3) `assets/chest_rare_closed.png` 4) `assets/chest_legendary_closed.png` (2–4 — identity)
Файлы: `art_in/ui/chest_common.png`, `chest_rare.png`, `chest_legendary.png`, `chest_astral.png`

```
Generate 4 separate images, one chest per image. No collage.

PURPOSE: reward chests of four rarities for a cozy fantasy mobile game — the most emotional moment of the game loop. The game animates the lid separately, so all four have the same construction and the same lid angle.

REFERENCES:
- Reference 1: the interface kit style and the game's rendering.
- References 2–4: identity of the existing common, rare and legendary chests — keep their materials and ideas, repaint them at the master quality with one shared construction.

CHESTS (same size, same front 3/4 view, same proportions, same lid hinge line):
1) Common chest: light birch wood with iron bands and a simple round leaf lock.
2) Rare chest: dark polished wood with silver bands, ivy with small leaves winding around it, a silver leaf lock with a pale gem.
3) Legendary chest: rich red-brown wood with ornate antique-gold bands and corner filigree, a golden leaf-and-wind-swirl lock with a large pale gem.
4) Astral chest (above legendary): pearly white wood and deep night-blue metal, silver star filigree, a crescent-and-star lock, small floating crystal ornaments on the lid corners (part of the object), a soft painted iridescent sheen.

ART STYLE: soft painted, gentle gradients, soft warm-brown outline, soft top-left light; a clear ladder of richness from 1 to 4.
TECHNICAL: square 1024×1024, the chest about 75% of the canvas, centred, the same position in all four; lids closed. Plain flat pure white background; no glow, no light rays, no sparkles, no text.
```
Цепочка к каждому (00): **O1 lid** → `chest_<редкость>_lid.png`, **O2 base_open** → `chest_<редкость>_base.png`.

---

## U8. Значки умений героев — 7 (круглые картины для карточек)
Прикрепить: 1) ANCHOR_HERO 2) `frame_rare.png`
Файлы: `skill_shield_slam.png`, `skill_shield_ring.png`, `skill_tidecall.png`, `skill_tide_surge.png`, `skill_hex_circle.png`, `skill_bloom.png`, `skill_silver_path.png`

```
Generate 7 separate images, one round ability icon per image. No collage.

PURPOSE: ability icons for hero cards of a cozy fantasy mobile game, shown in a round slot (about 48–64 px), so each is one bold image filling a circle. The game adds the frame ring.

REFERENCES: Reference 1 — the game's art style; Reference 2 — the interface kit.

ICONS (a painted scene inside a circle):
1) Shield Slam: a round wooden shield with a copper rim slamming into the ground, a copper shockwave and small stones flying.
2) Shield Ring (evolution of 1): three ghostly copper shields circling around a central shield.
3) Tidecall: a swirling ball of water over the top of a staff, deep blue and teal.
4) Tide Surge (evolution of 3): a wave crest rising from the ground and curling over.
5) Hex Circle: an open plum grimoire above a ring of violet runes with an eye-shaped mark.
6) Bloom: a glowing flower opening on the ground with fern leaves forming a shield around it.
7) Silver Path: five slim swords of silver light flying in a line toward the right, leaving a moonlight trail.

ART STYLE: soft painted, gentle gradients, bold readable shapes, soft warm-brown outline on objects; each icon dominated by its hero's colour family (copper, blue-teal, plum, fern green, moonsilver).
TECHNICAL: the painting fills a centred circle about 90% of the canvas, square 1024×1024; outside the circle plain flat pure white; no frame ring, no text.
```

## U9. Значки типов скиллов оружия — 7
Прикрепить: 1) `skill_bloom.png` (одобренный значок — стиль набора)
Файлы: `wskill_volley.png`, `wskill_whirlwind.png`, `wskill_wave.png`, `wskill_rain.png`, `wskill_chain.png`, `wskill_ward.png`, `wskill_orbit.png`

```
Generate 7 separate images, one round ability icon per image. No collage.

PURPOSE: icons for the seven types of weapon abilities of the hero (the exact projectile changes by weapon, so the icons show the TYPE in a neutral cream-and-mint palette).

REFERENCE 1: an approved icon of this set — match its framing, rendering and boldness.

ICONS: 1) Volley — three leaves flying in a fan toward the right; 2) Whirlwind — a tall tornado of ribbons lifting small debris; 3) Wave — a ground wave rolling to the right; 4) Rain — many small shards falling diagonally from above onto a spot; 5) Chain — an arc of energy jumping between three small dots; 6) Ward — a rounded shield of petals; 7) Orbit — three small objects circling a centre.

ART STYLE: soft painted, bold simple shapes, cream, mint and soft teal on a warm dark background inside the circle.
TECHNICAL: the painting fills a centred circle about 90% of the canvas, square 1024×1024; outside the circle plain flat pure white; no frame ring, no text.
```

## U10. Значки ульт — 6
Прикрепить: 1) `skill_bloom.png`
Файлы: `ult_starfall.png`, `ult_wind_of_stars.png`, `ult_collapse.png`, `ult_sunburst.png`, `ult_seraphs_verdict.png`, `ult_cataclysm.png`

```
Generate 6 separate images, one round ability icon per image. No collage.

PURPOSE: icons for the six ultimate abilities, shown in a round slot (about 64 px).

REFERENCE 1: an approved icon of this set — match its framing, rendering and boldness.

ICONS: 1) Starfall — rose-pink and cream stars falling diagonally across a dusky sky; 2) Wind of Stars — a sweeping mint ribbon of wind full of tiny stars across a night sky; 3) Collapse — a swirling dusk-violet vortex pulling small debris into its dark centre; 4) Sunburst — a blazing copper-and-honey sun core with a soft cream heart; 5) Seraph's Verdict — a giant faceless angel of cream light with spread wings and a sword of light across the circle; 6) Cataclysm — a dark dragon silhouette of lava rising under a blood-red sky with falling meteors.

ART STYLE: soft painted, gentle gradients, bold readable shapes; 5 and 6 (the highest rarity) look the most spectacular.
TECHNICAL: the painting fills a centred circle about 90% of the canvas, square 1024×1024; outside the circle plain flat pure white; no frame ring, no text.
```

## U11. Значки элиток и черт плащей — 6 + 6
Прикрепить: 1) `ico_lock.png` (стиль мелких значков)
Файлы (пачка 1): `badge_rage.png`, `badge_shield.png`, `badge_mend.png`, `badge_sloth.png`, `badge_summon.png`, `badge_volley.png`
Файлы (пачка 2): `trait_ward.png`, `trait_loot.png`, `trait_hunter.png`, `hazard_burn.png`, `hazard_wind.png`, `hazard_roots.png`

```
Generate 6 separate images, one small symbol per image. No collage.

PURPOSE: small status symbols (about 28–40 px) above elite enemies in a cozy fantasy mobile game, so each is one bold simple shape.

REFERENCE 1: an approved small icon of this interface — match its boldness, outline and rendering.

SYMBOLS: 1) Rage — a small angry flame with frowning eyes, red-orange; 2) Shield — a rounded bubble shield of pale blue water-glass; 3) Mend — a green sprouting leaf with a small drop; 4) Sloth — a grey-violet hourglass with a sticky drip; 5) Summon — a cracked ground mark with two small paw prints, earthy brown-green; 6) Volley — three small orange arrows arcing downward together.

ART STYLE: soft painted, bold simple shapes, soft warm-brown outline. TECHNICAL: one symbol centred, about 75% of the canvas, square 1024×1024; plain flat pure white background; no text, no frame.
```
Пачка 2 — тот же промпт, заменив PURPOSE и SYMBOLS:
```
Generate 6 separate images, one small symbol per image. No collage.

PURPOSE: small symbols (about 32–48 px) for cloak traits and location hazards on the gear and threat screens of a cozy fantasy mobile game.

REFERENCE 1: an approved small icon of this interface — match its boldness, outline and rendering.

SYMBOLS: 1) Ward trait — a small round shield with a leaf in the middle, soft teal; 2) Loot trait — a small leather pouch with a coin and a scroll peeking out, warm brown; 3) Hunter trait — a small crown with a crack across it and a feather arrow, antique gold and red; 4) Burning hazard — a small flame on a cracked stone, orange; 5) Wind hazard — a swirl of wind pushing small sparks sideways, mint; 6) Roots hazard — twisting roots grasping upward, brown-green.

ART STYLE: soft painted, bold simple shapes, soft warm-brown outline. TECHNICAL: one symbol centred, about 75% of the canvas, square 1024×1024; plain flat pure white background; no text, no frame.
```
Ещё 4 угрозы (пачка 3, тот же промпт): `hazard_reflect` (призма с отскакивающим лучом), `hazard_worldshift` (треснувшее стекло с другим миром за трещиной), `hazard_gaze` (кольцо с открытым глазом), `hazard_ash` (облачко пепла, проходящее сквозь щит).

---

## PR. Промо для CrazyGames (в самом конце, когда в игре есть лучшие моменты)
Размеры и требования **проверить на странице CrazyGames в момент загрузки**; ниже — заготовки в стандартных
пропорциях, подрезка скриптом. Прикрепить: 1) `aren4_portrait.png` 2) `vaelion_portrait.png` 3) `wren_pose.png`
4) `haldor5_pose.png` 5) `naia5_pose.png` 6) `bg_grove_boss.png`
Файлы: `art_in/promo/key_art_16x9.png`, `cover_portrait_2x3.png`, `app_icon.png`

```
Generate 3 separate images. No collage.

PURPOSE: promotional art for the browser release of a cozy fantasy mobile game called "Freewind Legends".

REFERENCES:
- Reference 1: the main hero (leader) — the centre of every image; exact design.
- Reference 2: the legendary elf hero; exact design.
- References 3, 4, 5: the other heroes; exact designs.
- Reference 6: background style and a magical location for the setting.

IMAGES:
1) Key art, 16:9 (1536×864): the leader in the centre foreground in a confident heroic pose, his scarf and cloak streaming in the wind, his staff raised; the other heroes beside and behind him in dynamic poses; a magical twilight forest with a giant ancient tree behind them, glowing turquoise flowers, a swirl of leaves and stars sweeping across the sky; warm, adventurous, cozy. Leave the top third calmer for a logo.
2) Portrait cover, 2:3 (1024×1536): the leader in the foreground looking toward the viewer's right with a soft smile, the elf hero behind him with a fan of light swords, a sweep of wind, leaves and stars; the same setting. Leave the top quarter calmer for a logo.
3) App icon, square (1024×1024): close-up of the leader's face and scarf in a gust of wind with a few leaves and a small star, bold and readable at very small size, rounded composition, warm background colour.

ART STYLE: the same cozy stylized 2D fantasy as the references — soft painted, gentle gradients, soft warm-brown outlines, chibi proportions — with more dramatic lighting and composition than in-game art.
TECHNICAL: full-bleed paintings at the sizes given. No text, no logo, no letters, no UI, no watermark.
```

## Перегенерация
```
Regenerate only image [N] from my previous request with the same requirements and references. Fix: [что не так]. Keep everything else as specified.
```

## Чек-лист
- [ ] U1 panel_wood, panel_parchment, banner_title, plate_name, bar_frame, tooltip
- [ ] U2 btn_primary (+pressed, disabled), btn_secondary, btn_round, tab
- [ ] U3 slot_socket, frame_common/rare/legendary/astral, frame_herocard  - [ ] U4 star ×2, lock, back, close, settings
- [ ] U5 silvercoin, stardust, relics, compass_piece, compass, starmap_piece  - [ ] U6 starmap, gear_shard, hero_shard, book_icon, book_page, book_ribbon
- [ ] U7 chest ×4 (+ lid, base у каждого)  - [ ] U8 hero skills ×7  - [ ] U9 weapon skill types ×7  - [ ] U10 ults ×6
- [ ] U11 badges ×6, traits/hazards ×6, hazards ×4  - [ ] PR key_art, cover_portrait, app_icon
