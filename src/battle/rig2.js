// Риг v2 (ART_BIBLE §2.1–2.2): дерево Container'ов из src/data/rig2/<id>.js (tools/cut_hero2.py).
// Пока только стенд ?lab&rig2=<id> (docs/TASK_rig2_test.md, Л1a; TASK_rig2_heroes.md, Л1c); в бой не встроен.
// Каждая часть — Container в своём пивоте (at — сдвиг от пивота родителя, px текстуры), внутри — картинка части и
// дети в порядке data.draw ('self' — сама картинка). Root — точка опоры между стоп, масштаб scale.
// Поза — объект P (градусы, «+» = по часовой; у героя лицом вправо «вперёд» для руки и бедра — минус):
//   x, y, r      — сдвиг и наклон всей фигуры (вокруг опоры; падение);
//   hipY, tr, sy — опускание бёдер (px, «+» вниз), наклон торса вокруг бедра, дыхание (scaleY торса);
//   head, headY  — наклон головы вокруг шеи и её сдвиг;
//   armL / armR  — [плечо, локоть, запястье];  legL / legR — [бедро, колено] (или ik: стопы, см. legIK);
//   skirt, hair  — добавка к цели пружины подола и волос сзади (архетип «подол», Naia), градусы;
//   bx, by, br, bs — гримуар (Wren): сдвиг (px текстуры), наклон (°), добавка к масштабу («хлопок» при открытии);
//   nock, bend, twang, bowR — лук (Thorne): тетива к кисти ближней руки (0…1), изгиб лука (0…1), дрожь тетивы (px),
//                  наклон лука от вертикали (°). Тетива — Graphics от концов лука (data.parts.bow.tips).
//   cy, cr       — корона (Vaelion): подъём над головой (px текстуры, «−» вверх) и наклон (°); голову она повторяет
//                  наполовину (парит, а не надета);
//   fanIn, fanS, fanPh — веер мечей (Vaelion): сложен (0 — раскрыт, 1 — спрятан за спиной), добавка к развороту (°,
//                  от центра наружу), фаза покачивания (рад). Веер — 5 копий одной картинки data.parts.sword (data.fan).
// Подол (skirt) и волосы сзади (hair_back) — на пружинах: догоняют цель (наклон торса / головы + шаг) с перелётом.
const DEG = Math.PI / 180;
// пружины: k — жёсткость, c — затухание (меньше 2√k — с перелётом)
const SPRING = { skirt: { k: 90, c: 9 }, hair: { k: 55, c: 6.5 }, tail: { k: 60, c: 5 } };

export const rig2Zero = () => ({
  x: 0, y: 0, r: 0, hipY: 0, tr: 0, sy: 1, head: 0, headY: 0,
  armL: [0, 0, 0], armR: [0, 0, 0], legL: [0, 0], legR: [0, 0], skirt: 0, hair: 0,
  bx: 0, by: 0, br: 0, bs: 0, nock: 0, bend: 0, twang: 0, bowR: 0,
  cy: 0, cr: 0, fanIn: 0, fanS: 0, fanPh: 0,
});

export function rig2Mix(a, b, t) {
  const out = {};
  for (const k of Object.keys(a)) {
    out[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * t) : a[k] + (b[k] - a[k]) * t;
  }
  return out;
}

export class Rig2 {
  constructor(scene, data, x, y, scale = 1) {
    this.scene = scene;
    this.data = data;
    this.root = scene.add.container(x, y).setScale(scale);
    this.base = { x, y, scale };
    this.nodes = {};
    const P = data.parts;
    const build = (key) => {
      const p = P[key];
      const c = scene.add.container(p.at[0], p.at[1]);
      const img = scene.add.image(0, 0, p.texture).setOrigin(p.pivot[0] / p.size[0], p.pivot[1] / p.size[1]);
      this.nodes[key] = { c, img, at: p.at, cur: key };
      for (const k of data.draw[key] ?? ['self']) c.add(k === 'self' ? img : build(k));
      return c;
    };
    for (const k of data.draw.root) this.root.add(build(k));
    // веер мечей (Vaelion): за всем телом, на пивоте торса; 5 картинок меча вокруг гарды (пивот части sword)
    if (data.fan && P.sword) {
      const sw = P.sword;
      this.fan = scene.add.container(0, 0);
      this.fan.swords = data.fan.angles.map(() => scene.add.image(0, 0, sw.texture).setOrigin(sw.pivot[0] / sw.size[0], sw.pivot[1] / sw.size[1]));
      this.fan.add(this.fan.swords);
      this.root.addAt(this.fan, 0);
    }
    this.spr = { skirt: { a: 0, v: 0 }, hair: { a: 0, v: 0 } };
    this.snap = true;
    const L = data.parts;
    // тетива лука (Thorne): поверх всего, рисуется в координатах root
    if (L.bow) { this.string = scene.add.graphics(); this.root.add(this.string); }
    // длины звеньев ног (px текстуры): бедро — до пивота колена, голень — от колена до подошвы
    this.leg = {};
    for (const s of L.legL_thigh ? ['L', 'R'] : []) {
      const th = L[`leg${s}_thigh`], sh = L[`leg${s}_shin`];
      this.leg[s] = { hip: { x: th.at[0], y: th.at[1] }, lt: Math.hypot(sh.at[0], sh.at[1]), ls: -(th.at[1] + sh.at[1]) };
    }
  }

  // Пружины сразу в цель (кадры стенда, смена позы без «докачивания»)
  settle() { this.snap = true; }

  spring(key, target) {
    const s = this.spr[key], { k, c } = SPRING[key];
    if (this.snap) { s.a = target; s.v = 0; return s.a; }
    const dt = Math.min(this.scene.game.loop.delta, 50) / 1000;
    s.v += (k * (target - s.a) - c * s.v) * dt;
    s.a += s.v * dt;
    return s.a;
  }

  // Подменить картинку части на альтернативу (head → head_blink, armL_hand → armL_hand_open); null — вернуть свою
  setAlt(key, alt = null) {
    const n = this.nodes[key];
    if (!n) return;                 // нет такой части (у четвероногого нет кистей)
    const name = alt ? `${key}_${alt}` : key;
    if (n.cur === name) return;
    const p = this.data.parts[name];
    if (!p) return;                 // альтернативы нет (напр. open_hands у Халдора) — остаётся своя картинка
    n.img.setTexture(p.texture).setOrigin(p.pivot[0] / p.size[0], p.pivot[1] / p.size[1]);
    n.cur = name;
  }

  // Две кости ноги: стопа в точку F (координаты root, px текстуры) → [бедро, колено] в градусах, колено вперёд (+x)
  legIK(side, F, hipY = 0) {
    const { hip, lt, ls } = this.leg[side];
    const H = { x: hip.x, y: hip.y + hipY };
    let dx = F.x - H.x, dy = F.y - H.y;
    let d = Math.hypot(dx, dy);
    const dmax = lt + ls - 0.01, dmin = Math.abs(ls - lt) + 0.01;
    if (d > dmax || d < dmin) { const k = Phaser.Math.Clamp(d, dmin, dmax) / d; dx *= k; dy *= k; d = Math.hypot(dx, dy); }
    const phi = Math.atan2(dx, dy);                                   // от «вниз» к +x
    const alpha = Math.acos(Phaser.Math.Clamp((lt * lt + d * d - ls * ls) / (2 * lt * d), -1, 1));
    const a = phi + alpha;                                            // бедро: колено вперёд
    const K = { x: H.x + lt * Math.sin(a), y: H.y + lt * Math.cos(a) };
    const b = Math.atan2(H.x + dx - K.x, H.y + dy - K.y);
    return [-a / DEG, (a - b) / DEG];
  }

  apply(P) {
    const n = this.nodes;
    this.root.setPosition(this.base.x + P.x * this.base.scale, this.base.y + P.y * this.base.scale).setRotation(P.r * DEG);
    const t = n.torso;
    t.c.setPosition(t.at[0], t.at[1] + P.hipY).setRotation(P.tr * DEG).setScale(1, P.sy);
    // плащ (Халдор) и изнанка юбки (Wren) — за ногами, на пивоте торса: повторяют его позу
    for (const k of ['cape', 'skirt_back']) if (n[k]) n[k].c.setPosition(n[k].at[0], n[k].at[1] + P.hipY).setRotation(P.tr * DEG).setScale(1, P.sy);
    for (const s of ['L', 'R']) {
      const th = n[`leg${s}_thigh`];
      th.c.setPosition(th.at[0], th.at[1] + P.hipY).setRotation(P[`leg${s}`][0] * DEG);
      n[`leg${s}_shin`].c.setRotation(P[`leg${s}`][1] * DEG);
      const a = P[`arm${s}`];
      n[`arm${s}_upper`].c.setRotation(a[0] * DEG);
      n[`arm${s}_fore`].c.setRotation(a[1] * DEG);
      n[`arm${s}_hand`].c.setRotation(a[2] * DEG);
    }
    n.head.c.setPosition(n.head.at[0], n.head.at[1] + P.headY).setRotation(P.head * DEG);
    // подол: пивот — пояс (= пивот торса); висит, наклон торса берёт наполовину, шаг качает его (разность бёдер)
    const step = (P.legL[0] - P.legR[0]) * 0.06;
    if (n.skirt) {
      n.skirt.c.setPosition(n.skirt.at[0], n.skirt.at[1] + P.hipY)
        .setRotation(this.spring('skirt', P.tr * 0.5 + step + (P.skirt ?? 0)) * DEG);
    }
    // волосы сзади: за всем телом (ребёнок root), ставим в точку шеи по позе торса и головы, поворот — пружина
    if (n.hair_back) {
      const t = n.torso, h = n.head, a = P.tr * DEG;
      const lx = h.at[0], ly = (h.at[1] + P.headY) * P.sy;
      n.hair_back.c.setPosition(t.at[0] + lx * Math.cos(a) - ly * Math.sin(a), t.at[1] + P.hipY + lx * Math.sin(a) + ly * Math.cos(a))
        .setRotation(this.spring('hair', P.tr + P.head + step * 0.7 + (P.hair ?? 0)) * DEG);
    }
    // посох (ребёнок кисти): гасит поворот руки и торса, остаётся почти вертикальным и наклоняется вперёд на 20% подъёма
    if (n.staff) {
      const side = this.data.parts.staff.parent.slice(3, 4);
      const acc = P.tr + P[`arm${side}`][0] + P[`arm${side}`][1] + P[`arm${side}`][2];
      n.staff.c.setRotation(-1.2 * acc * DEG);
    }
    // гримуар (Wren): парит у дальнего плеча, за телом; бёдра опускаются — он чуть следом
    if (n.grimoire) {
      n.grimoire.c.setPosition(n.grimoire.at[0] + (P.bx ?? 0), n.grimoire.at[1] + (P.by ?? 0) + P.hipY * 0.4)
        .setRotation((P.br ?? 0) * DEG).setScale(1 + (P.bs ?? 0));
    }
    if (n.bow) this.applyBow(P);
    // корона: ребёнок головы, но наклон головы берёт наполовину — парит над ней
    if (n.crown) n.crown.c.setPosition(n.crown.at[0], n.crown.at[1] + (P.cy ?? 0)).setRotation(((P.cr ?? 0) - P.head * 0.5) * DEG);
    if (this.fan) this.applyFan(P);
    this.snap = false;
  }

  // Веер: повторяет позу торса (как плащ); мечи раскрываются от центра наружу (центральный первым), на раскрытии
  // выходят из-за спины (вынос dist), проявляются и подрастают; покачивание — у каждого своя фаза
  applyFan(P) {
    const t = this.nodes.torso, sw = this.data.parts.sword, { angles, dist } = this.data.fan;
    this.fan.setPosition(t.at[0], t.at[1] + P.hipY).setRotation(P.tr * DEG);
    const open = 1 - Phaser.Math.Clamp(P.fanIn ?? 0, 0, 1);
    const amax = Math.max(...angles.map(Math.abs)) || 1;
    this.fan.swords.forEach((img, i) => {
      const rank = Math.abs(angles[i]) / amax;                   // 0 — центральный, 1 — крайние
      const k = Phaser.Math.Clamp(open * 1.5 - rank * 0.5, 0, 1);
      const e = 1 - (1 - k) ** 3;
      const a = (angles[i] + Math.sign(angles[i]) * (P.fanS ?? 0)) * e * DEG;
      const d = dist[i] * e + 2.5 * Math.sin((P.fanPh ?? 0) + i * 1.3);
      img.setPosition(sw.at[0] + d * Math.sin(a), sw.at[1] - d * Math.cos(a)).setRotation(a)
        .setAlpha(Phaser.Math.Clamp(k * 2.5, 0, 1)).setScale(0.7 + 0.3 * e);
    });
  }

  // Лук (ребёнок кисти дальней руки): держится вертикально (гасит поворот руки и торса), изгиб — растяжение по x;
  // тетива — от концов лука к кисти ближней руки (nock), с дрожью поперёк (twang)
  applyBow(P) {
    const n = this.nodes, side = this.data.parts.bow.parent.slice(3, 4);
    const acc = P.tr + P[`arm${side}`][0] + P[`arm${side}`][1] + P[`arm${side}`][2];
    const bend = P.bend ?? 0;
    n.bow.c.setRotation((-acc + (P.bowR ?? 0)) * DEG).setScale(1 + 0.22 * bend, 1 - 0.035 * bend);
    const g = this.string;
    g.clear();
    if (!n.bow.c.visible) return;
    const inv = this.root.getWorldTransformMatrix();
    const toRoot = (node, x, y) => {
      const w = node.c.getWorldTransformMatrix().transformPoint(x, y);
      return inv.applyInverse(w.x, w.y);
    };
    const p = this.data.parts[n.bow.cur];
    const [t1, t2] = p.tips.map(([x, y]) => toRoot(n.bow, x - p.pivot[0], y - p.pivot[1]));
    const h = n.armL_hand.img;
    const H = toRoot(n.armL_hand, (0.5 - h.originX) * h.width, (0.5 - h.originY) * h.height);
    const mx = (t1.x + t2.x) / 2, my = (t1.y + t2.y) / 2;
    const k = Phaser.Math.Clamp(P.nock ?? 0, 0, 1);
    const len = Math.hypot(t2.x - t1.x, t2.y - t1.y) || 1;
    const nx = -(t2.y - t1.y) / len, ny = (t2.x - t1.x) / len;
    const qx = mx + (H.x - mx) * k + nx * (P.twang ?? 0), qy = my + (H.y - my) * k + ny * (P.twang ?? 0);
    g.lineStyle(2.4, 0x4a3a2a, 0.95).beginPath().moveTo(t1.x, t1.y).lineTo(qx, qy).lineTo(t2.x, t2.y).strokePath();
    g.lineStyle(1, 0xe8dcc0, 0.6).beginPath().moveTo(t1.x, t1.y).lineTo(qx, qy).lineTo(t2.x, t2.y).strokePath();
  }
}

// Архетип «летун» (Nyx, Л1c-2): тело (+ моргание) и два крыла за телом (дальнее — зеркало, темнее).
// Поза: x, y, r — сдвиг и наклон (root — центр тела); wing — взмах (°, «+» — крылья вниз), fold — сложение крыла
// (0…1, scaleX — «ребро» в перспективе), sy — сжатие тела (scaleY, «+» — сплющить на взмахе вниз).
export const flyZero = () => ({ x: 0, y: 0, r: 0, wing: 0, fold: 0, sy: 0 });

export class Rig2Flyer extends Rig2 {
  apply(P) {
    const n = this.nodes, b = this.base;
    this.root.setPosition(b.x + P.x * b.scale, b.y + P.y * b.scale).setRotation(P.r * DEG);
    n.body.c.setScale(1 + P.sy * 0.5, 1 - P.sy);
    const sx = 1 - 0.45 * Phaser.Math.Clamp(P.fold, 0, 1);
    n.wingR.c.setRotation(P.wing * DEG).setScale(sx, 1);
    n.wingL.c.setRotation(-P.wing * DEG).setScale(sx, 1);
  }
}

// Архетип «четвероногий» (Bramble, Л1c-3): тело (пивот — бедро задних ног), голова, хвост и 4 ноги — дети тела.
// Ноги K = HN, HF, FN, FF (Hind/Front × Near/Far), каждая — [upper, lower] в градусах («+» по часовой; у зверя
// лицом вправо «вперёд» — минус). Поза: x, y, r — вся фигура вокруг опоры; by — тело вниз (px текстуры), bt — наклон
// тела вокруг бедра задних (дыбы — минус), задние ноги его гасят (стоят); sy — дыхание (scaleY картинки тела);
// head, headY — голова вокруг шеи; tail — добавка к цели пружины хвоста.
export const quadZero = () => ({ x: 0, y: 0, r: 0, by: 0, bt: 0, sy: 0, head: 0, headY: 0, tail: 0,
  HN: [0, 0], HF: [0, 0], FN: [0, 0], FF: [0, 0] });

export class Rig2Quad extends Rig2 {
  constructor(...args) {
    super(...args);
    this.spr.tail = { a: 0, v: 0 };
  }

  apply(P) {
    const n = this.nodes, b = this.base;
    this.root.setPosition(b.x + P.x * b.scale, b.y + P.y * b.scale).setRotation(P.r * DEG);
    n.body.c.setPosition(n.body.at[0], n.body.at[1] + P.by).setRotation(P.bt * DEG);
    n.body.img.setScale(1, 1 + P.sy);
    for (const [k, L] of Object.entries(this.data.legs)) {
      n[`leg${k}_upper`].c.setRotation((P[k][0] - (L.hind ? P.bt : 0)) * DEG);
      n[`leg${k}_lower`].c.setRotation(P[k][1] * DEG);
    }
    n.head.c.setPosition(n.head.at[0], n.head.at[1] + P.headY).setRotation(P.head * DEG);
    // хвост: пружина; наклон тела и шаг задних ног его раскачивают
    n.tail.c.setRotation(this.spring('tail', P.tail + P.bt * 0.6 + (P.HN[0] - P.HF[0]) * 0.25) * DEG);
    this.snap = false;
  }
}
