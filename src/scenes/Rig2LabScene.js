import { RIG2 } from '../data/rig2/index.js';
import { Rig2, rig2Zero } from '../battle/rig2.js';
import { viewH } from '../view.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';
const PARAMS = new URLSearchParams(location.search);
const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * Phaser.Math.Clamp(t, 0, 1));

// Ключи позы-дельты (см. src/battle/rig2.js) + стопы footL/footR (сдвиг от покоя, ноги считаются IK).
const zero = () => ({ ...rig2Zero(), sy: 0, footL: [0, 0], footR: [0, 0] });
const addInto = (out, p, k = 1) => {
  for (const key of Object.keys(p)) {
    if (Array.isArray(p[key])) out[key] = out[key].map((v, i) => v + (p[key][i] ?? 0) * k);
    else out[key] += p[key] * k;
  }
  return out;
};

// Ключевые позы действий (дельты к покою). «+» по часовой: у героя лицом вправо рука/бедро вперёд — минус.
const POSES = {
  punchWind: { armR: [28, -95, -10], armL: [-10, -20, 0], tr: -4, head: -3 },
  punchHit: { armR: [-88, -6, 0], armL: [14, -25, 0], tr: 7, head: 2, footR: [10, 0] },
  castUp: { armL: [-55, -40, -15], armR: [-55, -40, -15], tr: -3, head: -4 },
  castPush: { armL: [-70, -15, -25], armR: [-70, -15, -25], tr: 3, head: 9 },
  crouch: { hipY: 46, tr: 9, head: -6, armL: [-25, -40, 0], armR: [-25, -40, 0] },
  // «все на колено»: дальняя нога (R) стопой вперёд, ближняя (L) коленом вниз, стопа назад
  // в мантии (архетип «подол», у рига есть skirt) вместо колена — присед с опущенным подолом: сапоги на месте,
  // из-под мантии не выходят бедро и сапог вбок (docs/rig2_test_report.md, Naia)
  kneelRobe: { hipY: 62, tr: 7, head: 7, armL: [-12, -30, 0], armR: [-35, -60, 0] },
  kneel: { hipY: 128, tr: 6, head: 7, footR: [70, 0], footL: [-115, -14], armL: [-12, -30, 0], armR: [-35, -60, 0] },
  fallBuckle: { hipY: 40, tr: -10, head: -10, armL: [20, -20, 0], armR: [20, -20, 0] },
  fallDown: { r: -86, y: -58, x: 330, hipY: 30, tr: -6, head: -12, armL: [60, -10, 0], armR: [40, -30, 0], footL: [20, -20], footR: [40, -10] },
  hurt: { tr: -5, head: -8, armL: [12, -25, 0], armR: [12, -25, 0], hipY: 6 },
  joy: { tr: -2, head: -6, y: -14, armL: [-30, -50, 0], armR: [-30, -50, 0] },
};

// Ходьба на месте, фаза ph (рад): стопы по дуге (в воздухе — вперёд), колени сгибает IK, руки — навстречу ногам
function walkPose(ph) {
  const A = 34, lift = 22;
  const f = (p) => [A * Math.sin(p), -Math.max(0, Math.cos(p)) * lift];
  return {
    hipY: 7 + 4 * Math.abs(Math.sin(ph)), tr: 3, footL: f(ph), footR: f(ph + Math.PI),
    armL: [16 * Math.sin(ph), -12 - 8 * Math.max(0, -Math.sin(ph)), 0], armR: [-16 * Math.sin(ph), -12 - 8 * Math.max(0, Math.sin(ph)), 0],
    head: -1.5 * Math.cos(2 * ph),
  };
}

// Крайние углы суставов (Л1a, шаг 3): что проверяем на щели и «ступеньки»; zoom — [масштаб, точка фигуры от опоры]
export const JOINTS = [
  { id: 'neck_down', label: 'шея вниз +15°', pose: { head: 15 }, zoom: [2.4, 0, -470] },
  { id: 'neck_up', label: 'шея вверх −15°', pose: { head: -15 }, zoom: [2.4, 0, -470] },
  { id: 'shoulder_fwd', label: 'плечо вперёд −100°', pose: { armL: [-100, 0, 0], armR: [-100, 0, 0] }, zoom: [1.8, 0, -380] },
  { id: 'shoulder_back', label: 'плечо назад +35°', pose: { armL: [35, 0, 0], armR: [35, 0, 0] }, zoom: [1.8, 0, -360] },
  { id: 'elbow', label: 'локоть −120°', pose: { armL: [-20, -120, 0], armR: [-20, -120, 0] }, zoom: [1.8, 0, -360] },
  { id: 'elbow_out', label: 'локоть +30° (назад)', pose: { armL: [0, 30, 0], armR: [0, 30, 0] }, zoom: [1.8, 0, -320] },
  { id: 'wrist', label: 'запястье ±35°', pose: { armL: [0, 0, -35], armR: [0, 0, 35] }, zoom: [2.2, 0, -290] },
  { id: 'hip_fwd', label: 'бедро вперёд −60°', pose: { legL: [-60, 0], legR: [-60, 0] }, zoom: [1.8, 0, -170] },
  { id: 'hip_back', label: 'бедро назад +30°', pose: { legL: [30, 0], legR: [30, 0] }, zoom: [1.8, 0, -150] },
  { id: 'knee', label: 'колено +110°', pose: { legL: [-50, 110], legR: [-50, 110] }, zoom: [1.8, 0, -170] },
];

// ?lab&rig2=<id> — стенд рига v2 (docs/TASK_rig2_test.md): покой, моргание, эмоции, взгляд, ходьба, кулак, каст,
// присед, колено, падение, крайние углы суставов, референс поверх. &still — без дыхания и моргания (кадры).
export class Rig2LabScene extends Phaser.Scene {
  constructor() { super('Rig2Lab'); }

  init() {
    this.id = PARAMS.get('rig2') || 'aren4';
    this.rd = RIG2[this.id];        // не this.rd: это DataManager сцены
  }

  preload() {
    const d = this.rd;
    if (!d) return;
    for (const p of [...Object.values(d.parts).map((x) => x.texture), d.ref.texture]) {
      if (!this.textures.exists(p)) this.load.image(p, `${d.dir}${p}.png`);
    }
  }

  create() {
    const W = 720, H = viewH();
    if (!this.rd) {
      this.add.text(W / 2, H / 2, `нет рига v2 «${this.id}» (src/data/rig2/index.js)`, { fontFamily: FONT, fontSize: '28px', color: '#f3e6c4' }).setOrigin(0.5);
      return;
    }
    this.W = W; this.H = H;
    this.still = PARAMS.has('still');
    this.footY = H - 300;
    this.footX = W / 2 - 20;
    // фон: трава, затемнение низа (кодом)
    const g = this.add.graphics();
    g.fillGradientStyle(0xb1a944, 0xb1a944, 0x8b773a, 0x8b773a, 1).fillRect(0, 0, W, H);
    this.shadow = this.add.graphics().fillStyle(0x5e563c, 0.35).fillEllipse(this.footX, this.footY + 4, 260, 46);

    this.rig = new Rig2(this, this.rd, this.footX, this.footY, 1);
    this.ref = this.add.image(this.footX, this.footY, this.rd.ref.texture).setAlpha(0.5).setVisible(false);
    const rs = this.textures.get(this.rd.ref.texture).getSourceImage();
    this.ref.setOrigin(this.rd.ref.foot[0] / rs.width, this.rd.ref.foot[1] / rs.height);

    this.target = this.add.circle(W - 70, this.footY - 470, 16, 0xe4c16b).setStrokeStyle(4, 0x7a5b45);
    this.look = false;
    this.lookAng = 0;
    this.face = null;            // эмоция поверх моргания: 'hurt' | 'joy'
    this.blinkAt = 0;
    this.blinkUntil = 0;
    this.mode = 'idle';
    this.track = null;           // текущее действие: { keys, t0, dur, label, after }
    this.fixed = null;           // статичная поза (суставы / кадры)
    this.jointIdx = -1;
    this.t0 = this.time.now;

    this.label = this.add.text(16, 14, '', { fontFamily: FONT, fontSize: '24px', color: '#3b3428', backgroundColor: '#f3e6c4cc', padding: { x: 8, y: 4 } });
    this.makeButtons();
    this.input.on('pointerdown', (p, over) => {
      if (!over.length && p.y < this.footY + 40) this.target.setPosition(p.worldX, p.worldY);
    });
    this.setLabel('покой');
    window.rig2Lab = this;     // для tools/rig2_shots.mjs
  }

  makeButtons() {
    const rows = [
      [['покой', () => this.setMode('idle')], ['ходьба', () => this.setMode('walk')], ['кулак', () => this.punch()], ['каст', () => this.cast()]],
      [['присед', () => this.crouch()], ['на колено', () => this.kneel()], ['падение', () => this.fall()], ['кивок', () => this.nod()]],
      [['боль', () => this.emote('hurt')], ['радость', () => this.emote('joy')], ['взгляд', () => { this.look = !this.look; this.setLabel(this.look ? 'взгляд на цель (тап — двинуть цель)' : 'взгляд выкл'); }],
        ['суставы', () => this.nextJoint()]],
      [['реф 50%', () => this.ref.setVisible(!this.ref.visible)], ['зум ×2', () => this.toggleZoom()],
        ...(this.rig.nodes.shield ? [['щит', () => this.setShield(!this.rig.nodes.shield.c.visible)]] : []),
        ...(this.rig.nodes.staff ? [['посох', () => this.setShield(!this.rig.nodes.staff.c.visible)]] : [])],
    ];
    const bw = 166, bh = 56, gap = 10, x0 = (this.W - (bw * 4 + gap * 3)) / 2;
    const y0 = this.H - rows.length * (bh + gap) - 8;
    rows.forEach((row, r) => row.forEach(([txt, fn], c) => {
      const x = x0 + c * (bw + gap), y = y0 + r * (bh + gap);
      const bg = this.add.rectangle(x + bw / 2, y + bh / 2, bw, bh, 0x7a5b45).setStrokeStyle(3, 0xe4c16b).setDepth(10)
        .setInteractive({ useHandCursor: true });
      this.add.text(x + bw / 2, y + bh / 2, txt, { fontFamily: FONT, fontSize: '24px', color: '#f3e6c4' }).setOrigin(0.5).setDepth(11);
      bg.on('pointerdown', fn);
    }));
  }

  // Предмет в руке: щит (Халдор) или посох (Naia); с посохом дальняя рука (R) не раскрывает ладонь
  setShield(on) { this.rig.nodes.shield?.c.setVisible(on); this.rig.nodes.staff?.c.setVisible(on); }

  staffOn() { return !!this.rig.nodes.staff?.c.visible; }

  setHands(alt) {
    this.rig.setAlt('armL_hand', alt);
    this.rig.setAlt('armR_hand', this.staffOn() ? null : alt);
  }

  setLabel(s) { this.label?.setText(`риг v2 · ${this.id} · ${s}`); }

  setMode(m) {
    this.mode = m; this.fixed = null; this.track = null; this.face = null;
    this.rig.setAlt('armL_hand'); this.rig.setAlt('armR_hand');
    this.setLabel(m === 'walk' ? 'ходьба' : 'покой');
  }

  toggleZoom() {
    const z = this.rig.base.scale === 1 ? 2 : 1;
    this.view(z, z === 1 ? null : [0, -330]);
  }

  // Масштаб и точка фигуры (px текстуры от опоры) в центре экрана
  view(scale, at) {
    const b = this.rig.base;
    b.scale = scale;
    b.x = at ? this.W / 2 - at[0] * scale : this.footX;
    b.y = at ? this.H * 0.42 - at[1] * scale : this.footY;
    this.rig.root.setScale(scale);
    this.ref.setScale(scale).setPosition(b.x, b.y);
    this.shadow.setVisible(scale === 1);
  }

  // Действие: ключевые кадры [мс, поза-дельта], между ними — плавно; after — что сделать в конце
  play(label, keys, after) {
    this.fixed = null;
    this.track = { keys, t0: this.time.now, dur: keys[keys.length - 1][0], after };
    this.setLabel(label);
  }

  sampleTrack(now) {
    const tr = this.track;
    if (!tr) return null;
    const t = now - tr.t0;
    if (t >= tr.dur) {
      this.track = null;
      tr.after?.();
      return null;
    }
    const { keys } = tr;
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    const [ta, pa] = keys[i], [tb, pb] = keys[Math.min(i + 1, keys.length - 1)];
    const k = tb > ta ? ease((t - ta) / (tb - ta)) : 1;
    return addInto(addInto(zero(), pa, 1 - k), pb, k);
  }

  punch() {
    // дальняя рука (R, ближе к цели): замах со сгибом локтя → удар с разгибом → возврат
    this.play('кулак: замах — удар — возврат', [[0, {}], [200, POSES.punchWind], [300, POSES.punchHit], [460, POSES.punchHit], [760, {}]]);
  }

  cast() {
    this.setHands('open');
    this.play(this.staffOn() ? 'каст: ладонь и посох вперёд' : 'каст: открытые ладони, кивок', [[0, {}], [260, POSES.castUp], [420, POSES.castPush], [800, POSES.castPush], [1100, {}]],
      () => { this.rig.setAlt('armL_hand'); this.rig.setAlt('armR_hand'); });
  }

  crouch() {
    this.play('присед', [[0, {}], [280, POSES.crouch], [1000, POSES.crouch], [1350, {}]]);
  }

  kneel() {
    const k = this.kneelPose();
    this.play(this.rig.nodes.skirt ? 'на колено (в мантии — присед)' : 'на колено', [[0, {}], [450, k], [1500, k], [1950, {}]]);
  }

  kneelPose() { return this.rig.nodes.skirt ? POSES.kneelRobe : POSES.kneel; }

  fall() {
    this.face = 'hurt';
    const D = POSES.fallDown, bounce = { ...D, r: D.r + 4, y: D.y - 12 };
    this.play('падение', [[0, {}], [220, POSES.fallBuckle], [560, D], [660, bounce], [760, D], [1900, D], [2300, {}]],
      () => { this.face = null; });
  }

  nod() {
    this.play('кивок', [[0, {}], [160, { head: 11, headY: 2 }], [330, { head: -3 }], [480, {}]]);
  }

  emote(face) {
    this.face = face;
    const p = POSES[face];
    this.play(face === 'hurt' ? 'боль' : 'радость', [[0, {}], [140, p], [1100, p], [1400, {}]], () => { this.face = null; });
  }

  nextJoint() {
    this.jointIdx = (this.jointIdx + 1) % JOINTS.length;
    const j = JOINTS[this.jointIdx];
    this.track = null;
    this.fixed = { ...zero(), ...j.pose };
    this.setLabel(`сустав: ${j.label} (${this.jointIdx + 1}/${JOINTS.length})`);
  }

  // Кадр для tools/rig2_shots.mjs: статичная поза, лицо, ладони, зум, реф
  // shield — щит или посох; spring — добавка к цели пружин { skirt, hair } (крайние качания подола и волос)
  shot({ pose = {}, walk = null, face = null, hands = null, zoom = null, ref = false, shield = true, spring = null, label = '' } = {}) {
    this.track = null;
    this.setShield(shield);
    this.mode = 'idle';
    if (pose === 'kneel') pose = this.kneelPose();
    this.fixed = addInto(zero(), typeof pose === 'string' ? POSES[pose] : pose);
    if (walk !== null) addInto(this.fixed, walkPose(walk));
    this.face = face;
    this.blinkUntil = 0;
    if (spring) addInto(this.fixed, spring);
    this.setHands(hands);
    this.rig.settle();
    this.view(zoom ? zoom[0] : 1, zoom ? [zoom[1], zoom[2]] : null);
    this.ref.setVisible(ref);
    this.setLabel(label);
    this.update(this.time.now);
    return true;
  }

  update(now) {
    if (!this.rig) return;
    const t = (now - this.t0) / 1000;
    const P = zero();
    // покой: дыхание (scaleY торса), голова чуть отстаёт, руки едва качаются
    if (!this.still && !this.fixed) {
      const br = Math.sin(t * Math.PI * 2 / 3.2);
      addInto(P, { sy: 0.012 * br, headY: -0.6 * br, head: 0.8 * Math.sin(t * 1.3), armL: [1.5 * br, -1.5 * br, 0], armR: [-1.2 * br, -1.5 * br, 0] });
    }
    if (this.mode === 'walk' && !this.fixed) addInto(P, walkPose(t * Math.PI * 2 / 0.9));
    const a = this.sampleTrack(now);
    if (a) addInto(P, a);
    if (this.fixed) addInto(P, this.fixed);
    // взгляд: голова наклоняется к цели (плавно, ±14°)
    if (this.look && !this.fixed) {
      const n = this.rig.nodes.head.c.getWorldTransformMatrix();
      const want = Phaser.Math.Clamp(Phaser.Math.RadToDeg(Math.atan2(this.target.y - n.ty, Math.max(40, this.target.x - n.tx))) * 0.45, -14, 14);
      this.lookAng += (want - this.lookAng) * 0.12;
      P.head += this.lookAng;
    } else this.lookAng *= 0.9;
    // ноги: стопы от покоя + IK, поверх — прямые углы (суставы)
    const legs = {};
    for (const s of ['L', 'R']) {
      const leg = this.rig.leg[s];
      const fo = P[`foot${s}`];
      const ik = this.rig.legIK(s, { x: leg.hip.x + fo[0], y: fo[1] }, P.hipY);
      legs[s] = [ik[0] + P[`leg${s}`][0], ik[1] + P[`leg${s}`][1]];
    }
    // лицо: эмоция, иначе моргание раз в 2–5 с
    if (!this.still && now > this.blinkAt) { this.blinkUntil = now + 120; this.blinkAt = now + Phaser.Math.Between(2000, 5000); }
    this.rig.setAlt('head', this.face ?? (now < this.blinkUntil ? 'blink' : null));
    this.rig.apply({ ...P, sy: 1 + P.sy, legL: legs.L, legR: legs.R });
  }
}
