# 00 — Цепочки правок для рига (общие для всех персонажей)

Правила — `ART_BIBLE.md` §2. Правки делаются к **утверждённой** картинке, в том же чате, где персонаж рисовался.
**Пачками (07.12):** правки от одного оригинала — одним сообщением (шаблон B ниже): от pose — E1, E3, E4, E8
(Q1, Q2); потом E2 (к noarms) или Q3 (к nolegs) отдельно; потом от head — E5, E6, E7 (Q4). Это 3 сообщения вместо 7–9. Если ChatGPT
смешал правки или вернул не все картинки — переделать одну («Перегенерация одной картинки») или сделать её
отдельным сообщением обычным промптом E*. Промпты ниже универсальные: для любого героя, моба или босса.
Имена: `<имя>_<часть>.png` в папке персонажа (напр. `art_in/heroes/wren_head_blink.png`).

После каждой правки — наложить результат на оригинал (50% прозрачности): всё «PRESERVE» должно совпасть. Сдвиг
или смена масштаба — перегенерировать эту правку («The result moved/rescaled. Redo the same edit without moving
anything.»).

После всей цепочки — подогнать цвета всех частей к pose (ChatGPT при каждой правке чуть сдвигает цвета, к концу
цепочки заметно): `python tools/color_match.py art_in/<папка>/<имя>` → `<папка>/matched/`. Нарезку делать уже из
`matched/`. В таблице скрипта ΔE «после» должно быть < 2; предупреждение «сильно съехала» — переделать эту правку.

## Какие правки кому
| Архетип | Цепочка (по порядку) | Картинок с pose |
|---|---|---|
| Герой | pose → E1 noarms → E2 torso → E3 head → E4 hair_back* → E5 blink → E6 hurt → E7 joy → E8 open_hands* | 7–9 |
| Лидер (Aren, Mira) | как герой, E7 и E8 обязательно | 9 |
| Моб-гуманоид (боец, маг, тяжёлый) | pose → E1 → E2 → E3 → E5 → E6* | 5–6 |
| Босс-гуманоид / голем | pose → E1 → E2 → E3 → E4* → E5 → E6 | 6–7 |
| Четвероногий | pose → Q1 nolegs → Q3 nohead (к nolegs) → E3 head → E5 blink → Q4 roar* (к head); Q2 tail* | 5–7 |
| Летун | body + wing (генерация) → E5 blink по телу | 3 |
| Капля | body → E5 blink | 2 |
| Объект (сундук) | closed → O1 lid → O2 base_open | 3 |
`*` — если есть: длинные волосы/коса (E4), открытые ладони у магов и лидера (E8), рука натяжения у лучника (E9), боль у уникальных мобов (E6),
длинный хвост, висящий за телом (Q2; короткий режется из pose), пасть у зверей с рёвом/укусом (Q4). Если у моба нет шеи (голова слита с телом: гриб, фонарь, капля) — E2 и E3 (у четвероногого Q3 и E3) пропускаем,
моргание E5 делаем по всей pose.

---

## B. Пачка правок — шапка сообщения (Art Runner собирает сам)
Ниже шапки идут блоки `IMAGE 1 — …`, `IMAGE 2 — …` с текстом правок E* без первой строки «Edit the attached image.».
```
Edit the attached image [N] separate times and return [N] separate images, in the order listed below.
Every edit starts from the ORIGINAL attached image, never from the result of another edit in this list.
Each result keeps exactly the same canvas size, position and scale as the original. Do not combine the results into a collage, contact sheet or sprite sheet.
```

## E1. noarms — без рук (к pose)
```
Edit the attached image.
PRESERVE: the exact same character, position on the canvas, scale, proportions, head, face, hair, colours, outline thickness, lighting, legs, feet and the background. Shoulder coverings keep exactly the same outline and size; belt, pouches, scrolls and everything hanging on the body stay exactly as they are, pixel-aligned with the original.
CHANGE: remove both arms completely, from the lower edge of the shoulder covering down to and including the hands. Repaint the parts of the torso, clothing, fur, armour, belt and hips that were hidden behind the arms, continuing the existing folds, seams and patterns naturally. The shoulder coverings stay and simply end with the body underneath.
DO NOT: move, crop, rescale or recolour anything; do not add new arms, hands, objects, shadows, effects or background details; do not change the head, hair, wings, tail or legs.
```

## E2. torso — без головы (к noarms)
Прикреплять именно **noarms**, не pose (иначе ChatGPT возвращает торс с руками).
```
Edit the attached image.
PRESERVE: the exact same body, clothing, position on the canvas, scale, colours, outline thickness, lighting, legs and the background.
CHANGE: remove the head completely — face, ears, all hair (including long hair hanging behind the back), hats, horns and anything worn on the head. Paint what was hidden: the top of the collar or neckline with the opening of the neck slightly visible inside it, and the clothing, mantle, fur or armour of the shoulders and back that the head and hair covered, continuing the existing shapes and patterns. The arms stay removed exactly as in the attached image: do not add arms, sleeves, bracers or hands back.
DO NOT: move, crop, rescale or recolour anything; do not draw a new head or neck sticking out; do not add objects, shadows or effects.
```

## E3. head — голова отдельно (к pose)
```
Edit the attached image.
PRESERVE: the head exactly — face, eyes, expression, ears, the hair around the face and on top of the head, anything worn on the head — with the same size and position on the canvas, colours, outline and lighting.
CHANGE: remove everything else: the body, clothing, arms, legs, held items and any long hair that hangs below the jawline behind the back (that is a separate part). Complete the head as a separate piece: paint the parts that were hidden by the collar or shoulders, and add a short, fairly wide neck below the chin (as wide as the inside of the collar), about one third of the head's height long, ending in a soft rounded edge (it will slide under the collar). Fill everything else with the plain background colour of the original.
DO NOT: move, rescale or turn the head; do not change the face, eyes or hairstyle; do not add a body, shadow or effects.
```

## E4. hair_back — длинные волосы сзади (к pose)
```
Edit the attached image.
PRESERVE: the long hair (or braid, ponytail) that hangs behind the head and back — its exact shape, colour, outline, size and position on the canvas. Keep every lock exactly as long and in the same place as in the original, including the ends that were partly hidden behind the arm.
CHANGE: keep ONLY this back hair as a separate piece and remove everything else (head, face, body, clothing, arms, legs). Complete the parts of the hair that were hidden behind the head, the shoulders or the body, so the hair piece is whole; its top starts at the back of the crown as a smooth rounded edge (it will sit under the head). Fill everything else with the plain background colour of the original.
DO NOT: move or rescale the hair; do not add a head, face or body; no shadow, no effects.
```

## E5. blink — закрытые глаза (к head; у летуна и капли — к телу/целой картинке)
```
Edit the attached image.
PRESERVE: everything exactly — shape, size, position, colours, outline, hair, expression of the mouth and eyebrows, and the background.
CHANGE: only the eyes — gently closed, drawn as soft curved lash lines in the same style, as in a calm blink.
DO NOT: change anything else at all; do not move, rescale or recolour; no effects.
```

## E6. hurt — эмоция боли (к head)
```
Edit the attached image.
PRESERVE: the head's shape, size, position, colours, outline, hair and anything worn on the head, and the background.
CHANGE: only the facial expression — eyes squeezed shut in a cartoon way, eyebrows lifted in pain, a small open wincing mouth. Cute, not distressing.
DO NOT: move, rescale or turn the head; do not change the hair or colours; no tears, no effects.
```

## E7. joy — эмоция радости (к head)
```
Edit the attached image.
PRESERVE: the head's shape, size, position, colours, outline, hair and anything worn on the head, and the background.
CHANGE: only the facial expression — a happy, proud smile with the eyes closed in joy (curved upward lines), slightly raised eyebrows. Matching the character's personality.
DO NOT: move, rescale or turn the head; do not change the hair or colours; no effects.
```

## E8. open_hands — открытые ладони (к pose; для магов и лидера)
```
Edit the attached image.
PRESERVE: the exact same character, pose, arm positions and angles, position on the canvas, scale, colours, outline, sleeves, cuffs, bracers and the background.
CHANGE: only both hands — from closed fists into relaxed open hands with the palms facing forward and the fingers slightly spread, as if gently casting a spell. Each hand stays at the same place at the end of the arm and the same size.
DO NOT: move or bend the arms; do not change anything else; no magic effects, no glow.
```

## E9. draw_arm — рука натяжения лука (к pose; только лучники)
Решение автора 07.12 (Л1c-2, `docs/rig2_test_report.md`, Thorne): на частях ближняя рука до щеки не поднимается —
выше локтя её закрывает накладка плеча. Из E9 режется «рука натяжения» целиком, поверх накладки, и подменяется на
время натяжения. Лук и тетиву не рисовать — они отдельно (лук — своей картинкой, тетива — кодом).
```
Edit the attached image.
PRESERVE: the exact same character, position on the canvas, scale, proportions, head, face, hair, clothing, colours, outline thickness, lighting, the far arm, the legs and the background — everything except the near arm stays pixel-identical.
CHANGE: only the near arm (on the viewer's left): raise it into an archer's draw — the elbow pulled back at shoulder height, the forearm level, the fist pinching an invisible bowstring at the cheek, in front of the shoulder covering. Keep the same sleeve, cuff, bracer and hand design and size.
DO NOT: draw a bow, a string or an arrow; do not move, crop or rescale anything; do not change the far arm or the shoulder covering; no effects.
```

---

## Q1. nolegs — четвероногий без ног (к pose)
```
Edit the attached image.
PRESERVE: the exact same creature — head, body, fur, colours, outline, lighting, tail, position on the canvas, scale, canvas size and the background.
CHANGE: remove all four legs completely, from where they join the body (under the shoulder fur and the hip fur) down to the paws. Repaint only the underside of the body that was hidden behind the legs, continuing the existing fur. Keep the underside at the same height where the legs joined the body: the belly must not hang lower or bulge rounder than the original body line.
DO NOT: move, crop, rescale or recolour anything; do not add new legs, objects, ground, shadows or effects.
```

## Q3. nohead — тело без головы (к nolegs; четвероногий)
Без неё голова не может кивать и реветь. У моба без шеи (голова слита с телом) Q3 и E3 пропускаем.
```
Edit the attached image.
PRESERVE: the body exactly — fur, the mane or ruff around the neck, anything growing on the back, the tail, colours, outline, lighting, position on the canvas, scale, canvas size and the background.
CHANGE: remove the head completely — face, ears, muzzle, horns or tusks, anything worn or growing on the head. Where the head joined the body, paint the inside of the neck fur or ruff as a soft, slightly hollow opening, as if the head had been lifted out of it (the head will sit on top of it).
DO NOT: move, rescale or recolour anything; do not add a neck, objects, shadows or effects.
```

## Q2. tail — хвост отдельно (к pose; только длинный хвост, висящий за телом)
Короткий хвост, торчащий из-за крупа, код режет из pose по линии основания — Q2 не нужен.
```
Edit the attached image.
PRESERVE: the tail exactly — shape, colour, outline, size and position on the canvas.
CHANGE: keep ONLY the tail as a separate piece and remove everything else. Complete the base of the tail that was hidden by the body as a smooth rounded edge (it will sit under the body). The base of the tail continues with the same fur and lighting as the rest of the tail — no outline, rim or dark edge at the base. Fill everything else with the plain background colour of the original.
DO NOT: move or rescale the tail; no body, no shadow, no effects.
```

## Q4. roar — пасть открыта (к head; звери с рёвом или укусом, как E6)
```
Edit the attached image.
PRESERVE: the head exactly — ears, fur, eyes, anything on the head — same size and position on the canvas, colours, outline and lighting; the neck stays where it is.
CHANGE: open the mouth wide in a roar: show the teeth and the tongue, wrinkle the muzzle slightly, eyebrows down. The jaw opens downward only.
DO NOT: move, rescale or turn the head; no body, no shadow, no effects.
```

## O1. lid — крышка отдельно (к закрытому сундуку/объекту)
```
Edit the attached image.
PRESERVE: the lid exactly — shape, metal fittings, decorations, colours, outline, size and position on the canvas.
CHANGE: keep ONLY the lid as a separate piece and remove the rest of the object. Complete the lower edge and the hinge side of the lid that were hidden, as a clean edge. Fill everything else with the plain background colour of the original.
DO NOT: move, rescale or open the lid; no shadow, no glow, no effects.
```

## O2. base_open — основа без крышки (к закрытому сундуку/объекту)
```
Edit the attached image.
PRESERVE: the body of the object below the lid — shape, fittings, decorations, colours, outline, size, position on the canvas and the background.
CHANGE: remove the lid completely and show the open interior from the same angle: the inner walls and a soft lining matching the object's style, empty inside.
DO NOT: move, rescale or recolour; do not add treasure, light rays, glow or effects.
```

---

## Если правка «поехала»
```
The result moved, rescaled or changed parts that had to stay the same. Redo the same edit on the original attached image: keep every unchanged area pixel-aligned with the original, same canvas size, same position and scale.
```
