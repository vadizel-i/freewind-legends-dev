# 08 — Эффекты: текстуры (на чёрном) и снаряды (с контуром)

Правила — `ART_BIBLE.md` §6 и `VFX_RULES.md` §1–§7. Эффект собирается кодом из слоёв; GPT рисует только **формы**.
Снаряды (P) — после лидера и Wren (нужны их картинки как эталон контура).
- **T — текстуры свечения:** чёрный фон, один объект по центру, мягкий край, без контура. Прозрачность и тон —
  кодом (`tools/vfx_alpha.py`: яркость → альфа). Общие формы (лист, перо, звезда…) — **светлые кремовые,
  почти монохром**, чтобы код красил их в семью цвета; особые (лава, яд, руна) — сразу в цвете.
- **P — снаряды и предметы-снаряды:** белый фон, **с контуром** как у героев (VFX_RULES §2), плоская заливка.
  Летящие снаряды смотрят **вправо** (код поворачивает).
Базу (искры, дым, звёздочки общего вида) берём из CC0 Kenney/Brackeys — сюда только наши тематические формы.
Один чат на весь раздел; T и P — разные пачки.

---

## T1. Общие формы (кремовые, под тонировку) — 6
Файлы: `art_in/vfx/t_leaf.png`, `t_petal.png`, `t_feather.png`, `t_star_freewind.png`, `t_wind_ribbon.png`, `t_droplet.png`

```
Generate 6 separate images, one shape per image. Do not combine them into a collage, contact sheet or sprite sheet.

PURPOSE: particle and effect textures for a cozy fantasy mobile game. The game tints them with colour and makes black transparent, so each shape must be pale cream, almost monochrome, with soft shading.

SHAPES:
1) A single leaf: simple rounded leaf with a soft central vein, seen flat.
2) A single flower petal: soft rounded petal with a gentle crease.
3) A single soft feather: small rounded feather with a slight curve.
4) The "Freewind star": a soft four-pointed star with slightly rounded, gently curved rays and a brighter core.
5) A wind ribbon: a long soft ribbon of air flowing horizontally in a gentle S-curve, thin at both ends, wider in the middle; it fills the width of the image.
6) A water droplet: a single rounded drop with a small bright highlight.

ART STYLE: soft painted, hand-drawn feel, gentle gradients, organic shapes; no hard geometry, no neon lines, no photo realism.
TECHNICAL: one object centred, occupying about 70% of the canvas (the ribbon about 95% of the width); pale cream and warm white tones only, glowing gently from the centre, soft edges, NO outline; plain pure black background (#000000); no text, no frame, no other objects. Square 512×512.
```

## T2. Природа (в цвете) — 6
Файлы: `t_fern_leaf.png`, `t_bloom.png`, `t_spore.png`, `t_firefly.png`, `t_bubble.png`, `t_snowflake.png`

```
Generate 6 separate images, one shape per image. No collage.

PURPOSE: effect textures for a cozy fantasy mobile game; black will be made transparent.

SHAPES:
1) A fern frond (for a leafy shield): one soft green fern leaf curving gently, fresh green with a light core.
2) A blooming flower seen from above: a soft round flower opening, cream-pink petals with a glowing pale-yellow heart.
3) A floating spore: a small glowing turquoise mote with a soft halo and a tiny brighter core.
4) A firefly light: a warm yellow-green glowing dot with a soft round halo.
5) A foam bubble: a translucent pale cyan-white soap-like bubble with a soft rim and a small highlight.
6) A snowflake: a soft rounded six-armed snowflake in pale ice blue, gentle, not geometric-sharp.

ART STYLE: soft painted, hand-drawn feel, gentle gradients, organic shapes; no neon, no photo realism.
TECHNICAL: one object centred, about 70% of the canvas; glowing gently, soft edges, NO outline; plain pure black background; no text, no frame. Square 512×512.
```

## T3. Магия героев (Wren, Vaelion, феи) — 6
Файлы: `t_hex_circle.png`, `t_hex_eye.png`, `t_fairy_pollen.png`, `t_crescent.png`, `t_star_shard.png`, `t_moonbeam.png`

```
Generate 6 separate images, one shape per image. No collage.

PURPOSE: effect textures for a cozy fantasy mobile game; black will be made transparent.

SHAPES:
1) Hex circle: a magic circle seen straight from above, a ring of soft plum and violet light with simple abstract rune shapes around it (not real letters) and a thin inner ring; the game will squash it into an ellipse on the ground. Fills about 90% of the canvas.
2) Hex eye mark: a small sigil shaped like a stylized eye with soft plum-violet light and a pale lilac core, calm, not creepy.
3) Fairy pollen: a small cluster of tiny glowing specks, turquoise and pale gold, softly scattered.
4) A crescent moon: a soft pale-gold crescent with a cream core and a gentle glow.
5) A star shard: a small sharp crystal fragment of silver-blue light with a bright core (soft-edged).
6) A moonbeam segment: a horizontal beam of soft silver-white light, bright core line fading to the edges, the ends soft so it can be repeated horizontally; fills the full width, about 30% of the height.

ART STYLE: soft painted, gentle gradients, organic; no neon lines, no hard geometry.
TECHNICAL: centred, about 70% of the canvas unless stated; glowing gently, soft edges, NO outline; plain pure black background; no text, no frame. Square 512×512.
```

## T4. Ульты света (Collapse, Sunburst, Seraph's Verdict) — 6
Файлы: `t_vortex_ring.png`, `t_light_shard.png`, `t_sun_core.png`, `t_angel_giant.png`, `t_angel_wing.png`, `t_light_sword_giant.png`

```
Generate 6 separate images, one shape per image. No collage.

PURPOSE: large textures for ultimate abilities in a cozy fantasy mobile game; black will be made transparent and the game animates and layers them.

SHAPES:
1) Vortex ring: a swirling spiral ring seen from above, dusk violet and lavender with a soft cream inner edge, the arms curling inward toward an empty dark centre. About 90% of the canvas.
2) Light shard: a slim sliver of pale gold-cream light like a broken piece of a sunbeam, soft-edged.
3) Sun core: a glowing sun sphere — cream-white core, honey-gold and copper outer layers, a soft corona of rounded flame petals around it (soft shapes, not realistic fire). About 75% of the canvas.
4) Giant angel silhouette: a towering faceless angel made of soft cream-gold light, seen from the front, arms slightly open, six large wings spread wide behind it, the lower body fading into light; calm and majestic. Fills about 95% of the canvas.
5) Angel wing of light: one large open wing made of soft cream and pale-gold light feathers, the narrow root at the lower-left, spreading up and to the right. About 90% of the canvas.
6) Giant sword of light: a huge straight sword made of white-gold light lying horizontally, point to the right, a bright core line along the blade, soft edges. Fills the full width.

ART STYLE: soft painted, gentle gradients, organic and luminous; no neon, no hard geometry, no real-world religious symbols.
TECHNICAL: centred, sizes as given; glowing, soft edges, NO outline; plain pure black background; no text, no frame. Square 1024×1024.
```

## T5. Огонь и тьма (Cataclysm, Abyss, Emberpeak) — 6
Файлы: `t_dragon_giant.png`, `t_lava_crack.png`, `t_ember.png`, `t_flame.png`, `t_ash_flake.png`, `t_ash_feather.png`

```
Generate 6 separate images, one shape per image. No collage.

PURPOSE: fire and dark effect textures for a cozy fantasy mobile game; black will be made transparent.

SHAPES:
1) Giant dragon silhouette: a colossal dark dragon of cooling lava rising from below, seen from the front-left, wings spread across the whole canvas, the body dark charcoal with glowing orange cracks, two burning eyes; the lower body fades into glowing lava at the bottom edge. Fills about 95% of the canvas. Square 1024×1024.
2) Lava crack: a network of glowing orange-gold cracks spreading horizontally across the ground as seen from a low side angle (wide and flat, about 25% of the height), bright core lines fading to dark red edges. Fills the full width. Square 1024×1024.
3) Ember: a small glowing orange spark with a hot yellow core and a soft halo. Square 512×512, about 50% of the canvas.
4) A single flame tongue: a soft painted flame shape, gold core to orange to deep red tip, rounded and stylized (not realistic fire). Square 512×512, about 75%.
5) Ash flake: a small grey ash flake with a faint glowing orange edge. Square 512×512, about 50%.
6) Burning ash feather: a small grey feather with a smouldering orange edge and tip. Square 512×512, about 70%.

ART STYLE: soft painted, gentle gradients, stylized; no photo-realistic fire or smoke, no gore.
TECHNICAL: centred, sizes as given; glowing where described, soft edges, NO outline; plain pure black background; no text, no frame.
```

## T6. Разное: портал, призмы, ноты, оглушение, песок — 6
Файлы: `t_portal_ring.png`, `t_prism_glint.png`, `t_glass_shard.png`, `t_note.png`, `t_stun_star.png`, `t_sand_cloud.png`

```
Generate 6 separate images, one shape per image. No collage.

PURPOSE: effect textures for a cozy fantasy mobile game; black will be made transparent.

SHAPES:
1) Void portal ring: a perfect circle ring seen from the front, dark violet with seams of turquoise and pink light, the light bending inward at the inner edge, an empty dark centre. About 90% of the canvas.
2) Prism glint: a small soft four-ray light flare with rainbow-tinted edges and a white-cream core.
3) Glass shard: a sharp mirror-glass shard, pale silver with soft rainbow reflections and a bright edge, soft glow.
4) Music note: a soft rounded single musical note made of cream-gold light.
5) Stun star: a small cute five-pointed cartoon star with rounded points, cream-yellow with a soft glow.
6) Sand cloud: a soft billowing puff of fine sand, warm ochre and cream, rounded cloud shape with a lighter top.

ART STYLE: soft painted, gentle gradients, organic; no neon, no hard geometry.
TECHNICAL: centred, about 70% of the canvas unless stated; glowing gently, soft edges, NO outline; plain pure black background; no text, no frame. Square 512×512.
```

## T7. Удары и вода (Haldor, Naia, Wren, элитки) — 6
Файлы: `t_ground_crack.png`, `t_dust_puff.png`, `t_splash_crown.png`, `t_wave_crest.png`, `t_poison_splash.png`, `t_glass_bubble.png`

```
Generate 6 separate images, one shape per image. No collage.

PURPOSE: impact and water textures for a cozy fantasy mobile game; black will be made transparent.

SHAPES:
1) Ground shockwave crack: a burst of cracks spreading left and right across the ground from a centre point, seen from a low side angle (wide and flat), warm copper-gold light in the cracks. Fills the full width, about 30% of the height.
2) Dust puff: a soft rounded cloud of light warm-grey dust, puffy and stylized.
3) Splash crown: a water splash seen from the side — a crown of water rising upward with droplets at the tips, clear pale blue with white highlights.
4) Wave crest: a single curling wave seen from the side, deep teal at the base to pale foam at the curling top, moving to the right; fills the width.
5) Poison splash: a splash of bubbly liquid, green and violet, with a few round droplets, seen from the side.
6) Water-glass bubble: a protective sphere like thick clear glass made of water, pale blue rim, soft highlights, transparent centre. About 85% of the canvas.

ART STYLE: soft painted, gentle gradients, stylized, organic; no photo realism.
TECHNICAL: centred, about 70% of the canvas unless stated; soft edges, NO outline; plain pure black background; no text, no frame. Square 512×512.
```

## T8. Мобы и боссы (Herald, Сшитый, замедление, дым) — 4
Файлы: `t_herald_rune.png`, `t_stitch_seam.png`, `t_sticky_thread.png`, `t_smoke_puff.png`

```
Generate 4 separate images, one shape per image. No collage.

PURPOSE: effect textures for enemy abilities in a cozy fantasy mobile game; black will be made transparent.

SHAPES:
1) Infernal rune mark: a small burning sigil (abstract, not a real symbol or letter), orange-gold with a hot core, glowing.
2) Glowing seam: a horizontal line of stitches made of turquoise-pink light, like a healed tear sewn with light; fills the width, about 20% of the height.
3) Sticky thread: a stretched strand of grey-violet slime with a couple of drips hanging from it, horizontal, fills the width.
4) Smoke puff: a soft stylized round smoke cloud, warm grey with a lighter top, rounded lobes.

ART STYLE: soft painted, gentle gradients, stylized; not gory, not scary.
TECHNICAL: centred; soft edges, NO outline; plain pure black background; no text, no frame. Square 512×512.
```

## T9. (Эксперимент) Покадровые петли огня — 2 спрайтшита
Проверить на стенде VFX; если выбиваются из стиля — не используем (VFX_RULES §8).
Файлы: `art_in/vfx/fb_flame_loop.png`, `fb_lava_bubble.png`
```
Generate 2 separate images, each a sprite sheet. Do not combine the two sheets.

1) Flame loop sprite sheet: 8 frames in a 4×2 grid of equal square cells, no borders, no gaps, no labels. A small stylized campfire-size flame burning in place, soft painted shapes (gold core, orange, deep red tips). Fixed camera, the same size and the same base position in every cell (base centred at the bottom of each cell). The flame sways and flickers gently; frame 8 leads smoothly back into frame 1 (seamless loop). Pure black background.
2) Lava bubble sprite sheet: 8 frames in a 4×2 grid of equal square cells, no borders, no labels. A bubble of glowing lava rising from a flat lava surface, swelling, popping into a few drops, and the surface settling; the surface line at the same height in every cell. Soft painted style. Pure black background.

ART STYLE: cozy stylized soft painted; no photo realism. TECHNICAL: each sheet 1024×512, cells 256×256, no outline, no text.
```

---

## P1. Снаряды героев и оружия (с контуром) — 6
Прикрепить: 1) `aren4_pose.png` (стиль и контур) 2) `wren_pose.png`
Файлы: `art_in/vfx/p_poison_flask.png`, `p_seed_arrow.png`, `p_meteor.png`, `p_paper_lantern.png`, `p_icicle.png`, `p_grove_leaf.png`

```
Generate 6 separate images, one object per image. No collage, no contact sheet.

PURPOSE: projectile objects for a cozy fantasy mobile game. They are drawn like the characters — with the same soft outline and flat painted fills — so they look like part of the same world. The game adds glow and trails separately.

REFERENCES: Reference 1 and Reference 2 — match their outline thickness, painted style and palette.

OBJECTS:
1) Poison flask: a small round glass potion bottle with a cork, filled with bubbling green-and-violet liquid, a plum ribbon tied at the neck. Upright.
2) Seed arrow: a slim wooden arrow with leaf fletching and a seed-pod tip (a pointed green seed), flying horizontally, pointing to the right.
3) Lava meteor: a round chunk of dark rock with glowing orange cracks and a short soft flame trail behind it, flying toward the lower-right.
4) Small paper lantern: a round orange-honey paper lantern with a thin pattern, a tiny warm light painted inside.
5) Icicle: a long clear blue icicle with frost at its base, flying horizontally, point to the right.
6) Glowing leaf: a turquoise-green magical leaf with a bright vein, gently curved, pointing to the right.

ART STYLE: cozy stylized 2D fantasy, soft painted, flat fills with gentle gradients, soft warm-brown outline, soft top-left light.
TECHNICAL: one object centred, about 60% of the canvas; plain flat pure white background; no hand, no glow halo, no motion lines, no particles, no text. Square 1024×1024.
```

## P2. Снаряды Astral, Разлома, кристаллов — 6
Прикрепить: 1) `aren4_pose.png` 2) `p_seed_arrow.png` (стиль готового снаряда)
Файлы: `p_shard_ice.png`, `p_shard_fire.png`, `p_shard_water.png`, `p_light_spear.png`, `p_crystal_shard.png`, `p_fireball.png`

```
Generate 6 separate images, one object per image. No collage.

PURPOSE: projectile objects for a cozy fantasy mobile game, drawn with the same soft outline and flat painted fills as the characters.

REFERENCES: Reference 1 — the hero's style and outline; Reference 2 — an approved projectile, match its size on the canvas and rendering.

OBJECTS:
1) World shard, ice: a jagged floating shard of another world — a chunk of icy blue crystal with a tiny snowy pine painted inside.
2) World shard, fire: a jagged shard of dark rock with glowing orange lava veins and a tiny flame painted inside.
3) World shard, water: a jagged shard of clear teal glass with a tiny wave painted inside.
4) Light spear: a slim spear made of warm cream-gold light with a small golden wing on each side of the head, pointing to the right (painted as a solid object with outline).
5) Crystal shard: a faceted violet-turquoise crystal splinter, pointing to the right.
6) Small fireball: a round ball of stylized fire, gold core to orange to red rim, with a short rounded flame tail to the left.

ART STYLE: cozy stylized 2D fantasy, soft painted, flat fills with gentle gradients, soft warm-brown outline, soft top-left light.
TECHNICAL: one object centred, about 55% of the canvas; plain flat pure white background; no glow halo, no motion lines, no particles, no text. Square 1024×1024.
```

## P3. Снаряды мобов — 6
Прикрепить: 1) ANCHOR_MOB (`boar4_pose.png`) 2) `p_seed_arrow.png`
Файлы: `p_leech.png`, `p_pixie_arrow.png`, `p_frost_needle.png`, `p_sling_stone.png`, `p_root_tendril.png`, `p_chain_hook.png`

```
Generate 6 separate images, one object per image. No collage.

PURPOSE: enemy projectiles and attack objects for a cozy fantasy mobile game, drawn with the same soft outline and flat painted fills as the characters. Enemies attack toward the left.

REFERENCES: Reference 1 — enemy art style and outline; Reference 2 — an approved projectile, match its rendering.

OBJECTS:
1) Swamp leech: a funny plump dark-green leech with a little open mouth, flying to the LEFT. Cute, not gross.
2) Tiny arrow: a very small twig arrow with a thorn tip and leaf fletching, pointing to the LEFT.
3) Frost needle: a slim needle of blue-white ice, pointing to the LEFT.
4) Sling stone: a smooth round river pebble, grey-brown with a light highlight.
5) Root tendril: a thick twisting tree root rising vertically from the ground, curling at the top like grasping fingers, warm brown bark with moss; the bottom edge is flat (where it comes out of the ground).
6) Chain hook: a dark iron hook on a straight length of glowing-hot chain, lying horizontally, the hook at the LEFT end.

ART STYLE: cozy stylized 2D fantasy, soft painted, flat fills with gentle gradients, soft warm-brown outline, soft top-left light.
TECHNICAL: one object centred, about 60% of the canvas (root tendril about 85% of the height); plain flat pure white background; no glow halo, no motion lines, no particles, no text. Square 1024×1024.
```

## P4. Уникальные мобы (Kaukas, Shikigami) — 2
Прикрепить: 1) `kaukas_pose.png` 2) `shikigami.png`
Файлы: `p_mushroom_ring.png`, `p_paper_charm.png`
```
Generate 2 separate images. No collage.

REFERENCES: Reference 1 and Reference 2 — the enemies these objects belong to; match their style and outline.

1) Mushroom ring: a small fairy ring of red-and-white toadstools seen from a low side angle as a flat oval on the ground, with a little grass inside. About 70% of the canvas width.
2) Paper charm: a folded paper talisman with a red stamp seal and abstract ink marks (no real letters), flying flat, pointing to the right. About 50% of the canvas.

ART STYLE: cozy stylized 2D fantasy, soft painted, soft warm-brown outline. TECHNICAL: plain flat pure white background; no glow, no particles, no text. Square 1024×1024.
```

---

## Перегенерация
```
Regenerate only image [N] from my previous request with the same requirements. Fix: [что не так — напр. «it has an outline, it must have none», «the background is not pure black», «too detailed»]. Keep everything else as specified.
```

## Чек-лист
- [ ] T1 leaf, petal, feather, star_freewind, wind_ribbon, droplet  - [ ] T2 fern, bloom, spore, firefly, bubble, snowflake
- [ ] T3 hex_circle, hex_eye, fairy_pollen, crescent, star_shard, moonbeam  - [ ] T4 vortex, light_shard, sun_core, angel_giant, angel_wing, light_sword_giant
- [ ] T5 dragon_giant, lava_crack, ember, flame, ash_flake, ash_feather  - [ ] T6 portal, prism, glass_shard, note, stun_star, sand_cloud
- [ ] T7 ground_crack, dust, splash, wave, poison, glass_bubble  - [ ] T8 herald_rune, seam, thread, smoke  - [ ] (T9 flipbooks)
- [ ] P1 flask, seed_arrow, meteor, paper_lantern, icicle, grove_leaf  - [ ] P2 shards ×3, light_spear, crystal_shard, fireball
- [ ] P3 leech, pixie_arrow, frost_needle, sling_stone, root_tendril, chain_hook  - [ ] P4 mushroom_ring, paper_charm
