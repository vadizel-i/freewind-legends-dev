// Пресеты архетипов (ART_RULES §6): роли частей, слои, idle и пружины. Замеры конкретного персонажа
// (pivot/attach/foot/hip) пишет tools/cut_hero.py в src/data/rig/<имя>.js, а buildRig собирает полную запись config.rig.
// m.parts: armf (кулак/оружие, экран слева), armb, legl, legr; m.torso.size — размер текстуры торса.
// anims — действия ?lab (id из LabScene.actions), которые кнопка «все анимации архетипа» играет по очереди;
// выбывание/смерть — последним (враг после смерти пересоздаётся). Архетип без parts — только список для ?lab
// (ручной риг в rig.js), buildRig его не собирает.
export const archetypes = {
  // Гуманоид-боец (Haldor): щит, ближний бой
  fighter: { anims: ['step', 'idle', 'own', 'attack', 'hit', 'victory', 'knockout'] },
  // Гуманоид-маг (Aren, Mira, Naia): посох, каст снарядом
  mage: { anims: ['step', 'idle', 'own', 'cast', 'hit', 'victory', 'knockout'] },
  // Босс-голем (страж): дыхание, stomp, атака ядром
  golem: { anims: ['idle', 'gait', 'own', 'hit', 'enemyDeath'] },
  // Тяжёлый (кабан): две руки, две ноги, stomp и качание рук в покое.
  heavy: {
    torsoDepth: 10,
    parts: [
      { role: 'armBack',  part: 'armb', depth: 9 },
      { role: 'legA',     part: 'legr', depth: 2, shade: 0.12 },
      { role: 'legB',     part: 'legl', depth: 3 },
      { role: 'armFront', part: 'armf', depth: 8 },
    ],
    idle: { swayArmDeg: 2.5, swayArmLag: 0.7 },
    stomp: { legDeg: 13, legLift: 9, plantBack: 0.35, armDeg: 9 },
    anims: ['sway', 'gait', 'own', 'hit', 'enemyDeath'],
  },
};

export function buildRig(name, m) {
  const a = archetypes[name];
  if (!a?.parts) throw new Error(`нет пресета частей архетипа «${name}» в archetypes.js`);
  const [tw, th] = m.torso.size, xy = ([x, y]) => ({ x, y });
  return {
    archetype: name,
    torso: { texture: m.torso.texture, foot: xy(m.torso.foot), hip: xy(m.torso.hip), depth: a.torsoDepth, shadowWidth: m.width, spacingWidth: m.width },
    ref: { texture: m.ref.texture, foot: xy(m.ref.foot) },
    sprite: { footX: m.torso.foot[0] / tw, footY: m.torso.foot[1] / th, bodyTexture: m.torso.texture },
    parts: a.parts.map(p => {
      const q = m.parts[p.part];
      return { role: p.role, texture: q.texture, pivot: xy(q.pivot), attach: xy(q.attach), depth: p.depth, angle: 0, scale: 1, ...(p.shade ? { shade: p.shade } : {}) };
    }),
    idle: { ...a.idle },
    stomp: { ...a.stomp },
  };
}
