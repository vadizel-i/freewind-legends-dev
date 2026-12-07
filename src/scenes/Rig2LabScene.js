import { RIG2 } from '../data/rig2/index.js';
import { Rig2, Rig2Flyer, Rig2Quad, rig2Zero, flyZero, quadZero } from '../battle/rig2.js';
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
  // лук (Thorne, Л1c-2): дальняя рука (R) с луком вперёд, ближняя (L) берёт тетиву у лука → тянет к груди → отпускает
  bowNock: { armR: [-84, -4, 0], armL: [-78, -28, 0], tr: -2, head: 2, nock: 0.15 },
  bowDraw: { armR: [-86, -2, 0], armL: [50, -124, 0], tr: -5, head: 3, nock: 1, bend: 1, hipY: 4 },
  bowRelease: { armR: [-74, -6, 0], armL: [28, -92, 0], tr: -8, head: -2, nock: 0, bend: 0 },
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

// Четвероногий (Bramble, Л1c-3): позы-дельты к покою (ключи — quadZero в src/battle/rig2.js; ноги [upper, lower])
const QPOSES = {
  lungeWind: { x: -22, by: 12, bt: 5, head: 6, HN: [12, 14], HF: [12, 14], FN: [-4, 12], FF: [-4, 12], tail: -8 },
  lungeHit: { x: 95, by: -4, bt: -5, head: -6, HN: [32, -12], HF: [28, -10], FN: [-38, 18], FF: [-32, 14], tail: 18 },
  // удар лапой: ближняя передняя вверх-вперёд (лапа подогнута), потом сверху вниз вперёд; тело — следом
  swipeUp: { bt: -7, by: 4, head: -4, x: -8, FN: [-78, 52], FF: [6, 0], HN: [4, 0], HF: [4, 0] },
  swipeHit: { bt: 5, by: 6, head: 8, x: 22, FN: [-28, -12], FF: [-6, 4], HN: [10, 0], HF: [10, 0], tail: 10 },
  // на дыбы: тело вокруг бедра задних (они стоят), передние подогнуты у груди, голова вверх — рёв
  rear: { bt: -32, head: -14, headY: -2, FN: [-26, 62], FF: [-14, 56], tail: 14 },
  roar: { bt: -36, head: -22, headY: -4, FN: [-40, 48], FF: [-28, 44], tail: 20 },
  hurt: { x: -16, bt: 7, by: 8, head: 14, headY: 3, FN: [10, 0], FF: [10, 0], HN: [-4, 0], HF: [-4, 0], tail: -12 },
  // падение: ноги подламываются, тело на брюхо, лапы врастяжку (передние вперёд, задние назад), голова на землю
  fallBuckle: { by: 30, bt: 5, head: 10, FN: [-16, 24], FF: [-16, 24], HN: [16, -18], HF: [16, -18] },
  fallDown: { by: 80, bt: 2, head: 20, headY: 16, FN: [-74, 18], FF: [-70, 18], HN: [76, -16], HF: [72, -16], tail: -16 },
};

// Ходьба на месте, диагональная походка: HN с FF в фазе, HF с FN — в противофазе; лапа в воздухе — lower подогнут
function quadWalk(ph) {
  const A = 16, B = 28;
  const leg = (p) => [-A * Math.sin(p), B * Math.max(0, Math.cos(p))];
  return { by: 3 * Math.abs(Math.sin(ph)), bt: 1.2 * Math.sin(ph), head: 2.5 * Math.sin(2 * ph), headY: Math.cos(2 * ph),
    HN: leg(ph), FF: leg(ph), HF: leg(ph + Math.PI), FN: leg(ph + Math.PI), tail: 6 * Math.sin(ph) };
}

// Крайние углы суставов четвероногого: стыки шеи, хвоста, плеча/бедра ног, манжеты
export const QJOINTS = [
  { id: 'q_neck_down', label: 'шея вниз +15°', pose: { head: 15 }, zoom: [1.8, 170, -250] },
  { id: 'q_neck_up', label: 'шея вверх −18°', pose: { head: -18 }, zoom: [1.8, 170, -250] },
  { id: 'q_tail', label: 'хвост +20°', pose: { tail: 20 }, zoom: [2.2, -140, -250] },
  { id: 'q_legs_fwd', label: 'ноги вперёд −35°', pose: { HN: [-35, 0], HF: [-35, 0], FN: [-35, 0], FF: [-35, 0] }, zoom: [1.4, 0, -110] },
  { id: 'q_legs_back', label: 'ноги назад +30°', pose: { HN: [30, 0], HF: [30, 0], FN: [30, 0], FF: [30, 0] }, zoom: [1.4, 0, -110] },
  { id: 'q_knee', label: 'манжета +60°', pose: { HN: [-20, 60], HF: [-20, 60], FN: [-20, 60], FF: [-20, 60] }, zoom: [1.4, 0, -110] },
  
];

// Спутник-летун: парит вокруг героя (Л1c-2)
const COMPANION = { wren: 'nyx' };

// Летун: парение (покачивание) и взмахи; fast — быстрые взмахи (рывок). ph — фаза взмаха (рад)
function flyPose(t, fast = false) {
  const f = fast ? 9 : 5.5, ph = t * Math.PI * 2 * f;
  return { ...flyZero(), y: -5 * Math.sin(t * 2.6) - 3 * Math.cos(ph), wing: (fast ? 30 : 22) * Math.sin(ph),
    fold: 0.3 * (0.5 + 0.5 * Math.sin(ph + Math.PI / 2)), sy: 0.035 * Math.sin(ph) };
}

// ?lab&rig2=<id> — стенд рига v2 (docs/TASK_rig2_test.md): покой, моргание, эмоции, взгляд, ходьба, кулак, каст,
// присед, колено, падение, крайние углы суставов, референс поверх. &still — без дыхания и моргания (кадры).
export class Rig2LabScene extends Phaser.Scene {
  constructor() { super('Rig2Lab'); }

  init() {
    this.id = PARAMS.get('rig2') || 'aren4';
    this.rd = RIG2[this.id];        // не this.rd: это DataManager сцены
    this.cd = RIG2[COMPANION[this.id]] ?? null;   // спутник-летун (Nyx у Wren)
  }

  preload() {
    for (const d of [this.rd, this.cd]) {
      if (!d) continue;
      for (const p of [...Object.values(d.parts).map((x) => x.texture), d.ref.texture]) {
        if (!this.textures.exists(p)) this.load.image(p, `${d.dir}${p}.png`);
      }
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
    window.rig2Lab = this;     // для tools/rig2_shots.mjs
    if (this.rd.archetype === 'flyer') { this.createFlyer(); return; }
    if (this.rd.archetype === 'quad') { this.createQuad(); return; }
    // лишние ряды кнопок (лук, спутник) — фигура выше, чтобы стопы не уходили под кнопки
    this.footY = H - 300 - 66 * ((this.rd.parts.bow ? 1 : 0) + (this.cd ? 1 : 0));
    this.footX = W / 2 - 20;
    // фон: трава, затемнение низа (кодом)
    const g = this.add.graphics();
    g.fillGradientStyle(0xb1a944, 0xb1a944, 0x8b773a, 0x8b773a, 1).fillRect(0, 0, W, H);
    this.shadow = this.add.graphics().fillStyle(0x5e563c, 0.35).fillEllipse(this.footX, this.footY + 4, 260, 46);

    this.rig = new Rig2(this, this.rd, this.footX, this.footY, 1);
    this.rig.root.setDepth(1);
    if (this.cd) {             // спутник: ниже/выше героя по глубине — за телом на дальней половине круга
      this.pet = new Rig2Flyer(this, this.cd, this.footX, this.footY, 1);
      this.petOn = true;
      this.petAng = null;      // null — летает сам; число — фаза круга (кадры)
      this.petWing = null;
    }
    this.book = null;          // гримуар: 'open' | null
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
  }

  // ?lab&rig2=nyx — летун один, крупно: парение, быстрые взмахи, моргание
  createFlyer() {
    const { W, H } = this;
    this.add.graphics().fillGradientStyle(0xb1a944, 0xb1a944, 0x8b773a, 0x8b773a, 1).fillRect(0, 0, W, H);
    this.shadow = this.add.graphics().fillStyle(0x5e563c, 0.3).fillEllipse(W / 2, H * 0.62, 150, 30);
    this.rig = new Rig2Flyer(this, this.rd, W / 2, H * 0.4, 2.4);
    this.ref = this.add.image(W / 2, H * 0.4, this.rd.ref.texture).setScale(2.4).setAlpha(0.5).setVisible(false);
    const rs = this.textures.get(this.rd.ref.texture).getSourceImage();
    this.ref.setOrigin(this.rd.ref.foot[0] / rs.width, this.rd.ref.foot[1] / rs.height);
    this.fast = false; this.fixed = null; this.face = null; this.blinkAt = 0; this.blinkUntil = 0; this.t0 = this.time.now;
    this.label = this.add.text(16, 14, '', { fontFamily: FONT, fontSize: '24px', color: '#3b3428', backgroundColor: '#f3e6c4cc', padding: { x: 8, y: 4 } });
    this.makeRows([[['парение', () => { this.fast = false; this.fixed = null; this.setLabel('парение'); }],
      ['взмахи', () => { this.fast = true; this.fixed = null; this.setLabel('быстрые взмахи'); }],
      ['моргание', () => { this.blinkUntil = this.time.now + 400; }], ['реф 50%', () => this.ref.setVisible(!this.ref.visible)]]]);
    this.setLabel('парение');
  }

  // ?lab&rig2=bramble — четвероногий: покой с дыханием, ходьба, рывок, удар лапой, рёв на дыбах, боль, падение
  createQuad() {
    const { W, H } = this;
    this.mkZero = quadZero;
    this.footY = H - 330; this.footX = W / 2;
    this.add.graphics().fillGradientStyle(0xb1a944, 0xb1a944, 0x8b773a, 0x8b773a, 1).fillRect(0, 0, W, H);
    this.shadow = this.add.graphics().fillStyle(0x5e563c, 0.35).fillEllipse(this.footX, this.footY + 4, 520, 56);
    this.rig = new Rig2Quad(this, this.rd, this.footX, this.footY, 1);
    this.ref = this.add.image(this.footX, this.footY, this.rd.ref.texture).setAlpha(0.5).setVisible(false);
    const rs = this.textures.get(this.rd.ref.texture).getSourceImage();
    this.ref.setOrigin(this.rd.ref.foot[0] / rs.width, this.rd.ref.foot[1] / rs.height);
    this.mode = 'idle'; this.track = null; this.fixed = null; this.face = null; this.jointIdx = -1;
    this.blinkAt = 0; this.blinkUntil = 0; this.t0 = this.time.now;
    this.label = this.add.text(16, 14, '', { fontFamily: FONT, fontSize: '24px', color: '#3b3428', backgroundColor: '#f3e6c4cc', padding: { x: 8, y: 4 } });
    const Q = QPOSES;
    this.makeRows([
      [['покой', () => this.setMode('idle')], ['ходьба', () => this.setMode('walk')],
        ['рывок', () => this.play('рывок вперёд', [[0, {}], [260, Q.lungeWind], [420, Q.lungeHit], [620, Q.lungeHit], [1000, {}]])],
        ['лапа', () => this.play('удар лапой', [[0, {}], [300, Q.swipeUp], [420, Q.swipeUp], [520, Q.swipeHit], [720, Q.swipeHit], [1050, {}]])]],
      [['рёв, дыбы', () => this.play('на дыбы и рёв', [[0, {}], [500, Q.rear], [700, Q.roar], [780, { ...Q.roar, head: -18 }],
        [860, Q.roar], [940, { ...Q.roar, head: -18 }], [1020, Q.roar], [1500, Q.roar], [1900, Q.rear], [2300, {}]])],
      ['боль', () => { this.face = 'blink'; this.play('боль', [[0, {}], [120, Q.hurt], [700, Q.hurt], [1050, {}]], () => { this.face = null; }); }],
      ['падение', () => { this.face = 'blink'; this.play('падение', [[0, {}], [250, Q.fallBuckle], [620, Q.fallDown], [1900, Q.fallDown], [2400, {}]], () => { this.face = null; }); }],
      ['моргание', () => { this.blinkUntil = this.time.now + 400; }]],
      [['реф 50%', () => this.ref.setVisible(!this.ref.visible)], ['зум ×2', () => { const z = this.rig.base.scale === 1 ? 2 : 1; this.view(z, z === 1 ? null : [120, -300]); }],
        ['суставы', () => { this.jointIdx = (this.jointIdx + 1) % QJOINTS.length; const j = QJOINTS[this.jointIdx]; this.track = null;
          this.fixed = { ...quadZero(), ...j.pose }; this.setLabel(`сустав: ${j.label} (${this.jointIdx + 1}/${QJOINTS.length})`); }]],
    ]);
    this.setLabel('покой');
  }

  updateQuad(now) {
    const t = (now - this.t0) / 1000;
    const P = quadZero();
    if (!this.still && !this.fixed) {
      const br = Math.sin(t * Math.PI * 2 / 3.4);
      addInto(P, { sy: 0.014 * br, headY: -0.8 * br, head: 1.2 * Math.sin(t * 1.1), tail: 5 * Math.sin(t * 1.7) });
    }
    if (this.mode === 'walk' && !this.fixed) addInto(P, quadWalk(t * Math.PI * 2 / 1.1));
    const a = this.sampleTrack(now);
    if (a) addInto(P, a);
    if (this.fixed) addInto(P, this.fixed);
    if (!this.still && now > this.blinkAt) { this.blinkUntil = now + 140; this.blinkAt = now + Phaser.Math.Between(2000, 5000); }
    this.rig.setAlt('head', this.face ?? (now < this.blinkUntil ? 'blink' : null));
    this.rig.apply(P);
  }

  updateFlyer(now) {
    const t = (now - this.t0) / 1000;
    const P = this.fixed ?? (this.still ? flyZero() : flyPose(t, this.fast));
    if (!this.still && now > this.blinkAt) { this.blinkUntil = now + 130; this.blinkAt = now + Phaser.Math.Between(2000, 5000); }
    this.rig.setAlt('body', this.face ?? (now < this.blinkUntil ? 'blink' : null));
    this.rig.apply(P);
  }

  // Спутник: круг вокруг верха героя (px текстуры героя от опоры), за телом на дальней (верхней) половине
  updatePet(t) {
    const d = this.rd, b = this.rig.base, ang = this.petAng ?? t * Math.PI * 2 / 4.6;
    const lx = 10 + 175 * Math.cos(ang), ly = -d.height * 0.66 + 55 * Math.sin(ang);
    const front = Math.sin(ang) > 0, ds = 0.9 + 0.12 * Math.sin(ang);
    const pb = this.pet.base;
    pb.x = b.x + lx * b.scale; pb.y = b.y + ly * b.scale; pb.scale = b.scale * ds;
    this.pet.root.setScale(pb.scale).setDepth(front ? 2 : 0.5).setVisible(this.petOn);
    const P = this.still || this.petAng !== null ? { ...flyZero(), wing: this.petWing ?? 0 } : flyPose(t);
    P.r = -9 * Math.sin(ang) * (this.petAng === null ? 1 : 0) + (this.petAng === null ? 0 : 0);
    this.pet.setAlt('body', !this.still && this.petAng === null && Math.sin(t * 0.9) > 0.985 ? 'blink' : null);
    this.pet.apply(P);
  }

  makeButtons() {
    const rows = [
      [['покой', () => this.setMode('idle')], ['ходьба', () => this.setMode('walk')], ['кулак', () => this.punch()], ['каст', () => this.cast()]],
      [['присед', () => this.crouch()], ['на колено', () => this.kneel()], ['падение', () => this.fall()], ['кивок', () => this.nod()]],
      [['боль', () => this.emote('hurt')], ['радость', () => this.emote('joy')], ['взгляд', () => { this.look = !this.look; this.setLabel(this.look ? 'взгляд на цель (тап — двинуть цель)' : 'взгляд выкл'); }],
        ['суставы', () => this.nextJoint()]],
      [['реф 50%', () => this.ref.setVisible(!this.ref.visible)], ['зум ×2', () => this.toggleZoom()],
        ...[['shield', 'щит'], ['staff', 'посох'], ['bow', 'лук'], ['grimoire', 'гримуар']].filter(([k]) => this.rig.nodes[k])
          .map(([k, txt]) => [txt, () => this.setShield(!this.rig.nodes[k].c.visible)]),
        ...(this.rig.nodes.crown ? [['корона', () => this.rig.nodes.crown.c.setVisible(!this.rig.nodes.crown.c.visible)]] : []),
        ...(this.rig.fan ? [['веер', () => this.toggleFan()]] : [])],
    ];
    if (this.rig.nodes.bow) {
      rows.push([['натяжение', () => this.bowDraw()], ['выстрел', () => this.bowShoot()],
        ['лук alt', () => { const n = this.rig.nodes.bow; this.rig.setAlt('bow', n.cur === 'bow' ? 'alt' : null); this.setLabel(`лук: ${n.cur}`); }]]);
    }
    if (this.pet) rows.push([['Nyx', () => { this.petOn = !this.petOn; }], ['книга', () => this.toggleBook()]]);
    this.makeRows(rows);
  }

  makeRows(rows) {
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
  // (+ лук Thorne, гримуар Wren — Л1c-2)
  setShield(on) { for (const k of ['shield', 'staff', 'bow', 'grimoire']) this.rig.nodes[k]?.c.setVisible(on); }

  staffOn() { return !!(this.rig.nodes.staff?.c.visible || this.rig.nodes.bow?.c.visible); }

  toggleBook() {
    this.setBook(this.book ? null : 'open');
    this.setLabel(`гримуар: ${this.book ?? 'закрыт'}`);
  }

  setBook(v) { this.book = v; this.rig.setAlt('grimoire', v); }

  // Веер мечей (Vaelion): сложить за спину / раскрыть (fanIn 0…1 — плавно, мечи по очереди от центра)
  toggleFan() {
    this.fanTo = this.fanTo ? 0 : 1;
    this.setLabel(this.fanTo ? 'веер: сложить за спину' : 'веер: раскрыть');
  }

  // Лук: взять тетиву у лука — натянуть — держать
  bowDraw() {
    this.play('лук: натяжение (держит)', [[0, {}], [260, POSES.bowNock], [700, POSES.bowDraw], [1700, POSES.bowDraw], [2100, {}]]);
  }

  // Выстрел: натяжение → отпустить (тетива к луку, дрожь), отдача: рука с луком назад, ближняя улетает назад
  bowShoot() {
    const R = POSES.bowRelease, D = POSES.bowDraw;
    this.play('лук: выстрел и отдача', [[0, {}], [260, POSES.bowNock], [650, D], [900, D],
      [940, { ...R, twang: 9 }], [990, { ...R, twang: -6 }], [1040, { ...R, twang: 3.5 }], [1090, { ...R, twang: -1.5 }],
      [1300, { ...R, armL: [20, -80, 0] }], [1700, {}]]);
  }

  setHands(alt) {
    this.rig.setAlt('armL_hand', alt);
    this.rig.setAlt('armR_hand', this.staffOn() ? null : alt);
  }

  setLabel(s) { this.label?.setText(`риг v2 · ${this.id} · ${s}`); }

  setMode(m) {
    this.mode = m; this.fixed = null; this.track = null; this.face = null;
    if (this.pet) { this.petAng = null; this.petWing = null; }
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
    const z = this.mkZero ?? zero;
    return addInto(addInto(z(), pa, 1 - k), pb, k);
  }

  punch() {
    // дальняя рука (R, ближе к цели): замах со сгибом локтя → удар с разгибом → возврат
    this.play('кулак: замах — удар — возврат', [[0, {}], [200, POSES.punchWind], [300, POSES.punchHit], [460, POSES.punchHit], [760, {}]]);
  }

  cast() {
    this.setHands('open');
    // гримуар (Wren): на касте сжимается и «хлопком» открывается (подмена текстуры на пике), поднимается; в конце закрывается
    const bk = this.rig.nodes.grimoire?.c.visible;
    // веер (Vaelion): на касте мечи вздрагивают внутрь, потом расходятся шире и поднимаются; корона чуть выше
    const fn = this.rig.fan && !this.fanTo;
    const B = (o) => (bk ? o : fn ? { fanS: (o.bs ?? 0) * 60, cy: (o.by ?? 0) * 0.5 } : {});
    if (bk) {
      this.time.delayedCall(170, () => this.setBook('open'));
      this.time.delayedCall(960, () => this.setBook(null));
    }
    this.play(this.staffOn() ? 'каст: ладонь и посох вперёд' : bk ? 'каст: ладони, гримуар открывается'
      : fn ? 'каст: ладони, веер мечей расходится' : 'каст: открытые ладони, кивок', [[0, {}],
      [150, B({ bs: -0.1, by: -4 })], [260, { ...POSES.castUp, ...B({ bs: 0.16, by: -18, br: -4 }) }],
      [420, { ...POSES.castPush, ...B({ bs: 0, by: -24, br: -8, bx: -6 }) }], [800, { ...POSES.castPush, ...B({ by: -24, br: -8, bx: -6 }) }],
      [950, B({ bs: -0.08, by: -10 })], [1020, B({ bs: 0.06 })], [1100, {}]],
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
  // book — гримуар 'open' | null; pet — фаза круга Nyx (рад) | false — скрыт; wing — взмах Nyx (°); bowAlt — лук alt
  shot({ pose = {}, walk = null, face = null, hands = null, zoom = null, ref = false, shield = true, spring = null, label = '',
    book = null, pet = false, wing = 0, bowAlt = false, fly = null, crown = true, fanIn = 0 } = {}) {
    if (this.rd.archetype === 'quad') {           // четвероногий: pose — имя из QPOSES или дельта; walk — фаза
      this.track = null; this.mode = 'idle';
      this.fixed = addInto(quadZero(), typeof pose === 'string' ? QPOSES[pose] : pose);
      if (walk !== null) addInto(this.fixed, quadWalk(walk));
      this.face = face; this.blinkUntil = 0;
      this.rig.settle();
      this.view(zoom ? zoom[0] : 1, zoom ? [zoom[1], zoom[2]] : null);
      this.ref.setVisible(ref); this.setLabel(label);
      this.update(this.time.now);
      return true;
    }
    if (this.rd.archetype === 'flyer') {          // стенд летуна: fly — поза { wing, fold, sy, r }, face — 'blink'
      this.fixed = { ...flyZero(), ...(fly ?? {}) };
      this.face = face; this.ref.setVisible(ref); this.setLabel(label);
      this.updateFlyer(this.time.now);
      return true;
    }
    this.track = null;
    if (this.rig.nodes.grimoire) this.setBook(book);
    if (this.rig.nodes.bow) this.rig.setAlt('bow', bowAlt ? 'alt' : null);
    if (this.pet) { this.petOn = pet !== false; this.petAng = pet === false ? 0 : pet; this.petWing = wing; }
    this.setShield(shield);
    this.rig.nodes.crown?.c.setVisible(crown);
    this.fanTo = this.fanAt = fanIn;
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
    if (this.rd.archetype === 'flyer') { this.updateFlyer(now); return; }
    if (this.rd.archetype === 'quad') { this.updateQuad(now); return; }
    const t = (now - this.t0) / 1000;
    const P = zero();
    // гримуар парит: покачивание и лёгкий наклон
    if (!this.still && !this.fixed && this.rig.nodes.grimoire) addInto(P, { by: 6 * Math.sin(t * 2.4), br: 3 * Math.sin(t * 1.7), bx: 2 * Math.sin(t * 1.2) });
    // покой: дыхание (scaleY торса), голова чуть отстаёт, руки едва качаются
    if (!this.still && !this.fixed) {
      const br = Math.sin(t * Math.PI * 2 / 3.2);
      addInto(P, { sy: 0.012 * br, headY: -0.6 * br, head: 0.8 * Math.sin(t * 1.3), armL: [1.5 * br, -1.5 * br, 0], armR: [-1.2 * br, -1.5 * br, 0] });
    }
    // корона парит (вверх-вниз, лёгкий наклон), мечи веера покачиваются; веер складывается/раскрывается к fanTo
    if (!this.still && !this.fixed && this.rig.nodes.crown) addInto(P, { cy: -5 * Math.sin(t * 1.9), cr: 2.5 * Math.sin(t * 1.2) });
    if (this.rig.fan) {
      this.fanAt = this.fanAt ?? 0; this.fanTo = this.fanTo ?? 0;
      this.fanAt += Phaser.Math.Clamp(this.fanTo - this.fanAt, -this.game.loop.delta / 700, this.game.loop.delta / 700);
      addInto(P, { fanIn: this.fanAt, fanPh: this.still || this.fixed ? 0 : t * 2.2 });
      this.rig.fan.setVisible(this.fanAt < 1);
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
    if (this.pet) this.updatePet(t);
  }
}
