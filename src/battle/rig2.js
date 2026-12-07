// Риг v2 (ART_BIBLE §2.1–2.2): дерево Container'ов из src/data/rig2/<id>.js (tools/cut_hero2.py).
// Пока только стенд ?lab&rig2=<id> (docs/TASK_rig2_test.md, Л1a; TASK_rig2_heroes.md, Л1c); в бой не встроен.
// Каждая часть — Container в своём пивоте (at — сдвиг от пивота родителя, px текстуры), внутри — картинка части и
// дети в порядке data.draw ('self' — сама картинка). Root — точка опоры между стоп, масштаб scale.
// Поза — объект P (градусы, «+» = по часовой; у героя лицом вправо «вперёд» для руки и бедра — минус):
//   x, y, r      — сдвиг и наклон всей фигуры (вокруг опоры; падение);
//   hipY, tr, sy — опускание бёдер (px, «+» вниз), наклон торса вокруг бедра, дыхание (scaleY торса);
//   head, headY  — наклон головы вокруг шеи и её сдвиг;
//   armL / armR  — [плечо, локоть, запястье];  legL / legR — [бедро, колено] (или ik: стопы, см. legIK);
//   skirt, hair  — добавка к цели пружины подола и волос сзади (архетип «подол», Naia), градусы.
// Подол (skirt) и волосы сзади (hair_back) — на пружинах: догоняют цель (наклон торса / головы + шаг) с перелётом.
const DEG = Math.PI / 180;
// пружины: k — жёсткость, c — затухание (меньше 2√k — с перелётом)
const SPRING = { skirt: { k: 90, c: 9 }, hair: { k: 55, c: 6.5 } };

export const rig2Zero = () => ({
  x: 0, y: 0, r: 0, hipY: 0, tr: 0, sy: 1, head: 0, headY: 0,
  armL: [0, 0, 0], armR: [0, 0, 0], legL: [0, 0], legR: [0, 0], skirt: 0, hair: 0,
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
    this.spr = { skirt: { a: 0, v: 0 }, hair: { a: 0, v: 0 } };
    this.snap = true;
    const L = data.parts;
    // длины звеньев ног (px текстуры): бедро — до пивота колена, голень — от колена до подошвы
    this.leg = {};
    for (const s of ['L', 'R']) {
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
    // плащ (если есть) — за ногами, на пивоте торса: повторяет его позу
    if (n.cape) n.cape.c.setPosition(n.cape.at[0], n.cape.at[1] + P.hipY).setRotation(P.tr * DEG).setScale(1, P.sy);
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
    this.snap = false;
  }
}
