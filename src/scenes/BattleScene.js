import { CONFIG } from '../config.js';
import * as sfx from '../audio/sfx.js';
import { track, debugFrame } from '../analytics.js';
import { Unit } from '../battle/Unit.js';
import { SparkSystem } from '../battle/Sparks.js';
import { AUTO } from '../playtest.js';
import { HeroCard, UltCard } from '../ui/HeroCard.js';
import { Hud } from '../ui/Hud.js';
import { computeLayout } from '../battle/layout.js';
import { Stage } from '../battle/Stage.js';
import * as anim from '../battle/anim.js';
import * as fx from '../battle/fx.js';
import * as formation from '../battle/formation.js';
import { playMusic } from '../audio/music.js';
import { STATE, loadout, levelMul, unlockUlt } from '../state.js';
import { Hints } from '../ui/Hint.js';
import { scriptFor, routeFor } from '../script.js';
import { computeLuck } from '../rewards.js';
import { BattleView } from '../view.js';
import * as combat from '../battle/combat.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

export class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  // data.type — тип похода из лагеря (config.expedition.types): задаёт бонус удачи и минимум редкости сундука и
  // маршрут (config.routes). data.jump — отладка (?debug): 'result' — сразу к итогам (jumpChest — редкость сундука),
  // 'boss' — сразу к боссу.
  init(data) {
    this.runType = data?.type ?? 'normal';
    this.jump = data?.jump ?? null;
    this.jumpChest = data?.jumpChest ?? null;
  }

  create() {
    this.view = new BattleView(this);   // k боя (защита FPS, src/view.js) — до раскладки
    // Поход из сценария (config.script[N]): волны, маршрут по типу похода (config.routes), музыка маршрута
    this.script = scriptFor(STATE.run);
    this.route = routeFor(this.runType);
    this.waves = CONFIG.waveSets[this.script.waves] ?? CONFIG.waves;
    playMusic(this, this.route.music);
    this.state = 'fight';
    this.score = 0;
    this.streak = 0;
    this.stats = { perfect: 0, good: 0, miss: 0 };
    this.waveIndex = -1;
    this.clutch = null;
    this.spawning = false;
    this.enemies = [];
    this.ladder = [];
    this.startedAt = this.time.now;

    // Карточки — по фактическому набору (SPEC §14), поверх сцены (без панели)
    this.noPanel = this.plannedCards() === 0;   // полоса сцены без карточек (поход 1) — до низа; с карточками формация прежняя, карточки лежат поверх низа фона
    this.layout = computeLayout(this);
    this.stage = new Stage(this, this.layout, this.bgForWave(0));
    this.marching = false;
    this.bossActive = false;

    // Отряд, уровни и экипировка — из state (src/state.js)
    this.party = combat.partyIds(STATE.party);
    this.loadout = loadout();
    this.runNo = STATE.run;
    this.noLose = this.runNo <= CONFIG.meta.noLoseRuns;
    this.heroes = this.party.map((id) => new Unit(this, id, this.heroDef(id), 'hero', this.heroPlace(id)));
    // Карточки — по фактическому составу (SPEC §14): герой со скиллом (у лидера — скилл надетого посоха; без оружия
    // карточки нет) + ульта, только если открыта (STATE.ultUnlocked)
    this.cards = this.heroes.filter((h) => h.ability).map((h) => new HeroCard(this, h, (u) => this.press('card', this.castAbility(u))));
    this.leader = this.heroes.find((h) => h.def.leader) ?? null;
    this.ultCard = CONFIG.hud.showUlt && STATE.ultUnlocked && this.leader ? new UltCard(this, this.leader, () => this.press('ult', this.castUlt())) : null;
    this.hints = new Hints(this, this.hintTargets());
    this.sparks = new SparkSystem(this, (...a) => this.onSparkResult(...a));
    this.sparks.enabled = !AUTO;   // ?mode=auto: искр нет, их роль играет виртуальный слот (updateAuto)
    this.autoAcc = { slot: 0, perfect: 0, pts: 0, ultAt: 0 };

    this.createHud();
    this.prewarmText();
    this.applyLayout();
    this.input.on('pointerdown', (p) => this.onPointerDown(p));
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));

    track('run_start', { run: this.runNo, type: this.runType, waves: this.waves.length, party: this.party.join(',') });
    if (this.jump === 'result') {
      this.score = Math.round(CONFIG.hud.luckMax * 0.6);
      this.time.delayedCall(500, () => this.endRun('win'));
    } else if (this.jump === 'boss') {
      this.time.delayedCall(500, () => this.startBoss());
    } else this.time.delayedCall(700, () => this.startWave(0));
  }

  // Расчёты отряда и шмоток — src/battle/combat.js; здесь только привязка к STATE и сцене
  plannedCards() { return combat.plannedCards(STATE); }
  heroDef(id) { return combat.heroDef(id, { party: this.party, loadout: this.loadout, k: levelMul(id) }); }
  gearItems() { return combat.gearItems(this.party, this.loadout); }
  // Пассивки шмоток в бою: реген отряда (items.*.regen), тихо, раз в tickMs
  updateGear(delta) { combat.gearRegen(this, this.gearItems(), this.heroes, delta); }
  gearPerfectHeal() { combat.gearPerfectHeal(this.gearItems(), this.heroes); }

  // ---------- Ход похода (config.run) ----------
  bgForWave(i) { return combat.bgForWave(this.route, i); }
  get bossSegment() { return combat.bossSegment(this.route); }

  // Ряды следуют за землёй (при смене фона плавно сдвигаются вместе с ней)
  placeUnits() {
    const sq = formation.squadPlaces(this, this.layout, this.stage.ground);
    // Милишник может выйти из строя вперёд на advance (держит контакт с врагом)
    this.heroes.forEach((h) => h.setPlace({ ...sq[h.id], x: sq[h.id].x + (h.advance ?? 0) }));
    this.enemies.forEach((e) => e.setPlace(this.enemyPlace(e.slot, e.x, e.ladderPos, e.id)));
  }

  // ---------- Раскладка ----------
  heroPlace(id) {
    return formation.squadPlaces(this, this.layout, this.stage.ground)[id];
  }

  // entry — слот сетки, закреплённый за врагом; ждущий за краем стоит на средней дорожке
  // type — свой масштаб тела (в волне бывают разные враги; сетка считается по самому широкому)
  enemyPlace(slotIndex, x, entry = this.ladder[slotIndex], type = null) {
    const p = entry ?? this.ladder[0];
    const d = formation.depthOf(this.stage.ground, p.t);
    const bodyScale = type ? formation.bodyScaleFor(this, this.layout, CONFIG.enemies[type]) : p.bodyScale;
    return { x, y: d.y, row: d, bodyScale };
  }

  // Слоты карточек: ряд по центру у низа экрана (над safe-area), по фактическому составу; не влезает — карточки уже.
  cardRects() {
    const C = CONFIG.ui.card, W = this.layout.W;
    const n = this.cards.length + (this.ultCard ? 1 : 0);
    const k = Math.min(1, (W - C.margin * 2 - C.gap * (n - 1)) / Math.max(1, n * C.w));
    const w = C.w * k, h = C.h * k;
    const y = this.layout.H - this.layout.safeBottom - C.bottom - h / 2;
    const x0 = (W - (n * w + (n - 1) * C.gap)) / 2;
    return Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + C.gap) + w / 2, y, w, h }));
  }

  onResize() {
    this.layout = computeLayout(this);
    this.stage.relayout(this.layout);
    this.applyLayout();
  }

  applyLayout() {
    if (this.ladderSpec) {
      this.setLadder(this.ladderSpec.type, this.ladderSpec.n);
      this.aliveEnemies().forEach((e) => { if (e.slot != null && this.ladder[e.slot]) e.ladderPos = this.ladder[e.slot]; });
    }
    this.placeUnits();
    const rects = this.cardRects();
    this.cards.forEach((c, i) => c.place(rects[i]));
    this.ultCard?.place(rects[rects.length - 1]);
    this.layoutHud();
  }

  // ---------- Подсказки первого раза (src/ui/Hint.js) ----------
  // Цель каждой подсказки задана здесь, в одном месте: { x, y, r } или null, если цели сейчас нет.
  hintTargets() {
    const H = CONFIG.hints;
    const spark = (heal) => () => {
      const s = this.sparks?.list.find((o) => (o.kind === 'heal') === heal);
      return s ? { x: s.x, y: s.y, r: H.spark.r } : null;
    };
    // Цель — центр проёма ниши (card.focus)
    const card = (get, id) => () => {
      const c = get(), f = c?.focus;
      return f ? { x: f.x, y: f.y, r: H[id].r } : null;
    };
    return {
      spark: spark(false),
      heal: spark(true),
      luck: () => ({ ...this.hud.luckTarget(), r: H.luck.r }),
      card: card(() => this.cards.find((c) => c.ready), 'card'),
      ult: card(() => this.ultCard, 'ult'),
    };
  }

  // Новая искра: первая в игре и лечащая получают подсказку
  onSparkSpawn(spark) {
    if (spark.kind === 'heal') this.hints.offer('heal', () => this.state === 'fight' && this.sparks.list.some((o) => o.kind === 'heal'));
    else this.hints.offer('spark', () => this.state === 'fight');
  }

  // Тап по карточке: если способность сработала — подсказка этой карточки выполнена
  press(id, ok) {
    if (ok) this.hints.done(id);
    return ok;
  }

  // ---------- HUD (src/ui/Hud.js): тропа похода слева, удача справа ----------
  createHud() {
    this.hud = new Hud(this, { waves: this.waves.length, boss: !!this.bossSegment });
  }

  layoutHud() { this.hud.layout(this.layout); }

  updateHud() {
    this.hud.update({
      waveIndex: this.waveIndex, waveCleared: !!this.waveCleared, bossActive: this.bossActive,
      score: this.score, streak: this.streak, mult: this.comboMult(),
    });
  }

  // ---------- Волны ----------
  startWave(i) {
    if (this.state !== 'fight') return;
    this.waveIndex = i;
    this.waveCleared = false;
    this.spawning = true;
    this.waveStartedAt = this.time.now;
    const w = this.waves[i];
    const queue = combat.waveQueue(w);
    // Сетка — по самому широкому врагу волны, чтобы крупные не наезжали на соседей
    this.setLadder(combat.widestType(queue, (d) => formation.halfWidth(this, this.layout, d, 1)), queue.length);
    this.banner(`${CONFIG.text.wave} ${i + 1}/${this.waves.length}`);
    sfx.play('wave_start');
    this.hud.waveStart(i);
    queue.forEach((type, k) => {
      this.time.delayedCall(k * w.spawnGapMs, () => {
        if (this.state !== 'fight') return;
        this.spawnEnemy(type);
        if (k === queue.length - 1) this.spawning = false;
      });
    });
  }

  // Сетка врагов под размер волны (пересчитывается при смене раскладки)
  setLadder(type, n) {
    this.ladderSpec = { type, n };
    this.ladder = formation.enemyGrid(this, this.layout, this.stage.ground, type, n);
  }

  // Первый свободный слот сетки (порядок: середина → ближняя → дальняя); нет — null
  freeSlot() { return combat.freeSlot(this.ladder, this.enemies); }

  claimSlot(e) {
    e.slot = this.freeSlot();
    e.ladderPos = e.slot == null ? null : this.ladder[e.slot];
  }

  spawnEnemy(type) {
    const d = CONFIG.enemies[type];
    // Свободный слот; если поле заполнено (formation.maxOnField) — ждёт за краем, пока слот не освободится
    const slot = this.freeSlot();
    const e = new Unit(this, type, d, 'enemy', this.enemyPlace(slot, CONFIG.formation.spawnX * this.layout.W, undefined, type));
    e.slot = slot;
    e.ladderPos = slot == null ? null : this.ladder[slot];
    this.enemies.push(e);
    return e;
  }

  onWaveCleared() {
    this.waveCleared = true;
    track('wave_complete', { wave: this.waveIndex + 1, ms: Math.round(this.time.now - this.waveStartedAt) });
    const next = combat.afterWave({ waveIndex: this.waveIndex, waveCount: this.waves.length, bossActive: this.bossActive, hasBoss: !!this.bossSegment });
    if (next === 'win') this.endRun('win');
    else if (next === 'boss') this.startBoss();
    else this.startMarch(this.waveIndex + 1);
  }

  // Марш между волнами: фон разгоняется и тормозит, герои шагают на месте,
  // смена фона по config.run, следующая группа выходит, пока фон тормозит.
  startMarch(next) {
    const R = CONFIG.run;
    this.marching = true;
    if (!R.sparksDuringMarch) this.sparks.paused = true;
    this.aliveHeroes().forEach((h) => anim.step(h));
    const bg = this.bgForWave(next);
    if (bg !== this.stage.bgId) this.time.delayedCall(R.marchMs * R.bgChangeAt, () => this.stage.changeBackground(bg));
    this.hud.advanceTo(next, R.marchMs);
    this.time.delayedCall(CONFIG.wavePauseMs, () => this.startWave(next));
    this.stage.march().then(() => {
      this.marching = false;
      this.sparks.paused = false;
      this.aliveHeroes().forEach((h) => anim.idle(h));
    });
  }

  // Вход босса: фон босса, пауза, тяжёлое приземление.
  async startBoss() {
    const seg = this.bossSegment;
    this.waveIndex = this.waves.length;
    this.waveCleared = false;
    this.bossActive = true;
    this.spawning = true;
    this.sparks.paused = true;
    track('boss_reached', { run: this.runNo });
    playMusic(this, 'boss');
    this.hud.bossStart(CONFIG.stage.changeMs + CONFIG.run.bossPauseMs);
    await this.stage.changeBackground(seg.bg);
    await new Promise((r) => this.time.delayedCall(CONFIG.run.bossPauseMs, r));
    if (this.state !== 'fight') return;
    this.setLadder(seg.enemy, 1);
    const e = this.spawnEnemy(seg.enemy);
    e.x = e.ladderPos.x;
    e.busyUntil = this.time.now + 1500;
    this.banner(CONFIG.text.boss);
    await anim.bossEntry(e);
    this.spawning = false;
    this.sparks.paused = false;
  }

  // Смерть врага: искры удачи летят по дуге в шкалу, шкала коротко пульсирует.
  onEnemyDeath(e) {
    anim.luckSparks(this, anim.chestPoint(e), this.hud.luckTarget(), () => this.hud.luckHit());
  }

  // ---------- Цели (выбор — src/battle/combat.js) ----------
  aliveHeroes() { return combat.alive(this.heroes); }
  aliveEnemies() { return combat.alive(this.enemies); }
  frontHero() { return combat.frontHero(this.heroes); }
  frontEnemy() { return combat.frontEnemy(this.enemies, this.layout.W); }
  laneFronts() { return combat.laneFronts(this.enemies, this.layout.W); }
  mostWounded() { return combat.mostWounded(this.heroes); }
  densestEnemy(radius) { return combat.densestEnemy(this.enemies, this.layout.W, radius); }

  // ---------- Основной цикл ----------
  update(time, delta) {
    debugFrame(delta);
    this.stage.update(delta);
    this.placeUnits();
    if (this.state === 'fight') {
      this.view.tick();
      this.updateEnemies(time, delta);
      this.updateHeroes(time, delta);
      this.updateGear(delta);
      this.sparks.update(time);
      if (AUTO) this.updateAuto(time, delta);
      this.enemies = this.enemies.filter((e) => e.alive || e.sprite.active);
      if (combat.waveDone(this)) this.onWaveCleared();
      if (this.aliveHeroes().length === 0) this.endRun('lose');
    }
    for (const c of this.cards) c.update();
    if (this.state !== 'end') this.ultCard?.update();   // после run_end карточка гаснет (endRun), update вернул бы ей альфу
    if (this.state !== 'end') {   // после run_end подсказки не предлагаем: под итогами они висели над карточкой
      if (this.cards.some((c) => c.ready)) this.hints.offer('card', () => this.state !== 'end' && this.cards.some((c) => c.ready));
      if (this.ultCard?.ready) this.hints.offer('ult', () => this.state !== 'end' && !!this.ultCard?.ready);
    }
    for (const u of this.heroes) u.sync(delta);
    for (const e of this.enemies) e.sync(delta);
    this.updateHud();
  }

  // ---------- Ближний бой (config.melee) ----------
  onScreen(u) { return combat.onScreen(u, this.layout.W); }

  // Удар по цели, если готов (combat.takeSwing); урон в кадр контакта анимации
  strike(u, t, time, onHit) {
    if (!combat.takeSwing(u, time)) return;
    anim[u.def.attackAnim](u, { target: t, kind: u.def.projectile, onImpact: () => u.alive && t.alive && onHit() });
  }

  hitHero(e, t) {
    const C = this.script.clutch;
    if (C && !this.clutch && e.id === C.enemy) { this.startClutch(e, t, C); return; }
    t.damage(e.def.atk, { from: e });
    if (!t.alive) track('hero_death', { hero: t.id, wave: this.waveIndex + 1 });
  }

  // ---------- Сценарный Clutch (SPEC §3, config.script[N].clutch) ----------
  // Первый удар мини-босса оставляет герою leaveHp × maxHp (ниже 25%; noLoseRuns не даёт упасть ниже 1 HP),
  // сразу появляется лечащая искра; тап в окно Perfect/Good лечит героя и даёт Clutch (очки в шкалу удачи).
  startClutch(e, t, C) {
    this.clutch = { hero: t, left: C.retries };
    t.damage(combat.clutchHit(t, C, e.def.atk), { from: e, crit: true });
    this.softShake();
    track('clutch_setup', { hero: t.id, hp: Math.round(t.hpRatio * 100) + '%' });
    this.time.delayedCall(450, () => this.spawnClutchSpark());
  }

  spawnClutchSpark() {
    const c = this.clutch;
    if (this.state !== 'fight' || !c?.hero.alive) return;
    if (AUTO) { this.onClutchSpark('perfect', c.hero.x, c.hero.y - c.hero.height * 0.5); return; }   // авто: лечение срабатывает само
    this.sparks.spawn(this.time.now, { kind: 'heal', target: c.hero });
  }

  onClutchSpark(result, x, y) {
    const C = this.script.clutch, c = this.clutch, h = c.hero;
    sfx.play(result === 'miss' ? 'spark_miss' : `spark_${result}`);
    if (result === 'miss') {
      // Не попали — искра появляется снова (retries раз): сцена Clutch не должна пропасть
      if (c.left > 0 && h.alive) { c.left--; this.time.delayedCall(700, () => this.spawnClutchSpark()); }
      return;
    }
    if (!AUTO) this.stats[result]++;
    this.hints.done('heal');
    this.streak++;
    const before = Math.round(h.hpRatio * 100);
    h.heal(h.maxHp * C.heal);
    this.score += C.score;
    sfx.play('heal');
    const fam = CONFIG.colors.fam.pistachio;
    fx.ring(this, h.x, h.y - h.height * 0.5, { size: 260, tint: fam.l, ms: 520, depth: 5001 });
    this.floatText(x, y - 56, `${CONFIG.text.clutch} +${C.score}`, '#c6f28a', 44);
    track('clutch', { hero: h.id, result, hpBefore: before + '%', score: this.score });
  }

  updateEnemies(time, delta) {
    if (!combat.frontHero(this.heroes)) return;
    const W = this.layout.W;
    for (const e of this.aliveEnemies()) {
      if (!e.ladderPos) { this.claimSlot(e); if (!e.ladderPos) continue; }
      if (time < e.stunUntil) continue;
      // Мокрый враг (скилл Naia) ходит и бьёт медленнее: e.speedMul
      e.attackTimer += delta * e.speedMul;
      const t = combat.enemyTarget(e, this.heroes);
      if (!t) continue;
      const act = combat.enemyMove(e, t, { time, W, enemies: this.enemies, maxStep: anim.moveDist(e) });
      if (act?.hop) {
        // Перемещение своей походкой (def.move: stomp | glide | прыжок слайма), заход не длиннее anim.moveDist
        const ms = combat.hopMs(e, act.hop);
        e.busyUntil = time + ms;
        anim.move(e, { dx: -act.hop, durationMs: ms });
      } else if (act?.strike) this.strike(e, t, time, () => this.hitHero(e, t));
    }
  }

  updateHeroes(time, delta) {
    for (const h of this.aliveHeroes()) {
      h.attackTimer += delta;
      if (h.def.melee) { this.updateMeleeHero(h, time, delta); continue; }
      const t = combat.rangedHeroTarget(h, this.enemies, this.layout.W, time);
      if (t) this.strike(h, t, time, () => t.damage(h.def.atk, { from: h }));
    }
  }

  // Герой-милишник: шаги и удар решает combat.meleeHeroMove; здесь — анимация шага и сам удар
  updateMeleeHero(h, time, delta) {
    const t = combat.heroMeleeTarget(h, this.enemies, this.layout.W);
    const { moving, strike } = combat.meleeHeroMove(h, t, time, delta);
    if (strike) this.strike(h, t, time, () => t.damage(h.def.atk, { from: h }));
    // Шаг во время движения (в марше шаг включает сам марш)
    if (moving !== !!h.walking && !this.marching) moving ? anim.step(h) : anim.idle(h);
    h.walking = moving;
  }

  softShake() {
    this.cameras.main.shake(CONFIG.fx.shakeMs, CONFIG.fx.shakeIntensity);
  }

  // ---------- Способности ----------
  // Бонус за тайминг (config.abilities.sparkBonus): на экране есть искра → сильнее и с золотой окантовкой.
  sparkBonus() { return combat.sparkBonus(this.sparks.list.length); }

  // Анимация способности перебивает автоатаку (урон автоатаки при этом не теряется).
  // Цели и урон — combat.*; здесь анимация, урон в её кадр контакта и эффекты.
  castAbility(hero) {
    if (this.state !== 'fight' || !hero.alive) return false;
    const ab = hero.ability;
    const bonus = this.sparkBonus();
    const dmg = (v) => combat.abilityDamage(v, bonus);
    let targets = 0;
    hero.busyUntil = this.time.now + 700;

    if (ab.type === 'heal') {
      const t = this.mostWounded();
      if (!t) return false;
      targets = 1;
      anim.heal(hero, {
        target: t,
        onImpact: () => {
          const before = t.hp;
          const got = t.heal(ab.amount);
          track('heal_cast', { by: hero.id, target: t.id, amount: Math.round(got), hpBefore: Math.round((before / t.maxHp) * 100) + '%' });
        },
      });
    } else if (ab.type === 'bash') {
      // Передняя колонка: передний враг каждой дорожки; волна — по всем трём дорожкам (anim.shieldWave)
      const hit = this.laneFronts();
      if (!hit.length) return false;
      const front = hit.reduce((a, b) => (b.x < a.x ? b : a), hit[0]);
      if (front.x - hero.x > ab.reach) return false;
      anim.shieldBash(hero, {
        target: front, power: CONFIG.anim.melee.bashPower,
        onImpact: () => {
          const tip = hero.tipWorld ?? anim.chestPoint(front);
          if (bonus) fx.ring(this, tip.x, tip.y, { size: 190, tint: CONFIG.colors.fam.honey.m, alpha: 0.8, ms: 420 });
          const colW = front.frameRect().width * CONFIG.formation.enemyGrid.colGap;
          const lanesY = CONFIG.formation.enemyGrid.lanes.map((t) => formation.depthOf(this.stage.ground, t).y);
          const size = anim.shieldWaveSize({ x: tip.x, y: hero.y, frontX: front.x, colW, waveCols: ab.waveCols, lanesY });
          const heavy = { knockMul: CONFIG.anim.shieldBash.knockMul, squashMul: CONFIG.anim.shieldBash.squashMul };
          anim.shieldWave(this, {
            x: tip.x, y: hero.y, ...size, dir: hero.facingDir, gold: bonus, targets: hit,
            onReach: (e) => {
              if (!e.alive || this.state !== 'fight') return;
              hero.heavyHit = heavy;
              e.damage(dmg(ab.damage), { from: hero });
              hero.heavyHit = null;
              if (!e.alive) return;
              e.stunUntil = this.time.now + ab.stunMs;
              e.busyUntil = 0;
              anim.resetAct(e);
              this.tweens.getTweensOf(e).forEach((t) => t.stop());
              this.tweens.add({ targets: e, x: e.x + ab.knockback, duration: 260, ease: 'Quad.Out' });
            },
          });
        },
      });
      targets = hit.length;
    } else if (ab.type === 'splash') {
      // Водяной сгусток по самой плотной группе: урон по площади, лужа под группой, задетые мокрые (ab.wet)
      const c = this.densestEnemy(ab.radius);
      if (!c) return false;
      const cx = c.x, cy = c.y - c.height * 0.3;
      const hit = combat.enemiesNear(this.enemies, cx, cy, ab.radius, (e) => ({ x: e.x, y: e.y - e.height * 0.3 }));
      const floorY = hit.reduce((a, e) => a + e.y, 0) / Math.max(1, hit.length);
      anim.staffCast(hero, {
        point: { x: cx, y: cy }, kind: 'water', scale: 1.5, gold: bonus, orb: { floorY, radius: ab.radius },
        onImpact: () => {
          for (const e of hit) {
            if (!e.alive) continue;
            e.damage(dmg(ab.damage), { from: hero });
            if (ab.wet) e.setWet(ab.wet.ms, ab.wet.slow);
          }
        },
      });
      targets = hit.length;
    } else if (ab.type === 'volley') {
      const c = this.densestEnemy(ab.radius);
      if (!c) return false;
      const pts = this.volleyPoints(c, ab);
      hero.busyUntil = this.time.now + 1100;
      anim.leafVolley(hero, {
        points: pts, radius: ab.radius, staggerMs: ab.staggerMs, gold: bonus,
        onLeaf: (i) => {
          const p = pts[i];
          for (const e of combat.enemiesNear(this.enemies, p.x, p.y, ab.radius, anim.chestPoint)) e.damage(dmg(ab.damage), { from: hero });
        },
      });
      targets = new Set(pts.map((p) => p.unit)).size;
    } else if (ab.type === 'tornado') {
      const onField = this.aliveEnemies().filter((e) => this.onScreen(e));
      const front = this.frontHero();
      if (!onField.length || !front) return false;
      // Смерч едет по средней дорожке (enemyGrid.lanes[0]) от переднего героя до правого края
      const row = formation.depthOf(this.stage.ground, CONFIG.formation.enemyGrid.lanes[0]);
      const x0 = front.frameRect().right + CONFIG.anim.tornado.startGap;
      hero.busyUntil = this.time.now + 900;
      anim.windCast(hero, {
        x0, x1: this.layout.W - 30, y: row.y, rowScale: row.scale,
        durationMs: ab.durationMs, tickMs: ab.tickMs, hitHalfW: ab.hitHalfW, gold: bonus,
        onTick: (x, half) => {
          if (this.state !== 'fight') return;
          for (const e of this.aliveEnemies()) if (e.alive && Math.abs(e.x - x) <= half) e.damage(dmg(ab.damage), { from: hero });
        },
      });
      targets = onField.length;
    }
    track('ability_cast', { hero: hero.id, ability: ab.type, targets, sparkBonus: bonus });
    return true;
  }

  // Точки залпа: листья по очереди в ближайших к центру группы врагов (грудь), лишние — со сдвигом рядом.
  volleyPoints(center, ab) {
    const near = combat.volleyTargets(this.enemies, this.layout.W, center, ab.radius);
    const spread = CONFIG.anim.volley.spread * ab.radius;
    return Array.from({ length: ab.leaves }, (_, i) => {
      const e = near[i % near.length];
      const p = anim.chestPoint(e);
      const side = i < near.length ? 0 : ((i - near.length) % 2 ? 1 : -1);
      return { x: p.x + side * spread * 0.5, y: p.y + Phaser.Math.Between(-8, 8), floorY: e.y, unit: e };
    });
  }

  // Ульта «Звездопад» (config.ult): звёзды по всем врагам на экране; с мантией (leader.costume) — «Ветер звёзд».
  castUlt() {
    const u = this.leader;
    if (this.state !== 'fight' || !u?.alive) return false;
    const targets = this.aliveEnemies().filter((e) => this.onScreen(e));
    if (!targets.length) return false;
    const bonus = this.sparkBonus();
    const mantle = this.loadout.costume === 'mantle';
    const dmg = combat.ultDamage(mantle, bonus);
    // Лидер занят до конца ульты (её длина зависит от паузы на кат-ин и hit-stop) — освобождается по окончании
    u.busyUntil = Infinity;
    anim.starfall(u, {
      targets, mantle, gold: bonus,
      onStar: (t) => { if (t.alive) t.damage(dmg, { crit: true, from: u, big: true }); },
    }).finally(() => { u.busyUntil = this.time.now + 150; });
    track('ability_cast', { hero: u.id, ability: mantle ? 'starfall_mantle' : 'starfall', targets: targets.length, sparkBonus: bonus });
    return true;
  }

  // ---------- Авто-режим (?mode=auto, config.playtest.auto) ----------
  // Раз в sparks.spawnEveryMs (пока искры были бы возможны) — виртуальный слот: очки в шкалу удачи как у среднего
  // ручного игрока, perfectRate слотов — «Perfect»: заряд ульты и лечение шмоток. Готовая ульта бьёт сама.
  updateAuto(time, delta) {
    const A = CONFIG.playtest.auto, a = this.autoAcc;
    if (!this.sparks.paused) {
      const got = combat.autoSlots(a, delta, this.sparks.cfg.spawnEveryMs);
      this.score += got.score;
      for (let i = 0; i < got.perfects; i++) { this.ultCard?.addCharge(); this.gearPerfectHeal(); }
    }
    if (this.ultCard?.ready && time >= a.ultAt) {
      a.ultAt = time + A.ultRetryMs;
      this.ultCard.press();   // castUlt сам откажет, если врагов на экране нет
    }
  }

  // ---------- Искры ----------
  onPointerDown(p) {
    if (this.state === 'end') return;   // итоги и сундук — ResultScene поверх боя
    if (p.worldY >= this.layout.scene.bottom) return; // панель карточек обрабатывает сама
    this.sparks.tryHit(p.worldX, p.worldY, this.time.now);
  }

  comboMult() { return combat.comboMult(this.streak); }

  onSparkResult(result, x, y, dtMs, timeout, spark, side) {
    if (spark?.kind === 'heal') { this.onClutchSpark(result, x, y); return; }
    this.stats[result]++;
    if (!(result === 'miss' && timeout)) sfx.play(`spark_${result}`);
    if (result === 'miss') {
      this.streak = 0;
      if (!timeout) this.floatText(x, y - 56, side === 'early' ? CONFIG.text.early : CONFIG.text.late, '#fff6dc', 32);   // подсказка, в какую сторону промах
    } else {
      const { r, streak, comboUp, gained } = combat.sparkHit(result, this.streak);
      this.streak = streak;
      if (comboUp) sfx.play('combo_up', { delay: 90 });
      this.hints.done('spark');
      this.score += gained;
      const isP = result === 'perfect';
      if (isP) { this.ultCard?.addCharge(); this.gearPerfectHeal(); this.hints.offer('luck'); }
      this.floatText(x, y - 56, isP ? CONFIG.text.perfect : CONFIG.text.good, isP ? '#ffe9a6' : '#fff6dc', isP ? 40 : 32);
      const t = this.frontEnemy();
      if (t) {
        anim.projectile(this, { x, y }, anim.chestPoint(t), 'spark', {
          scale: isP ? 1.2 : 0.9,
          onImpact: () => { if (t.alive) { t.damage(r.damage, { crit: isP }); if (isP) this.softShake(); } },
        });
      }
      if (r.heal > 0) {
        const w = this.mostWounded();
        if (w) w.heal(r.heal);
      }
    }
    track('spark_result', { result, dtMs, side, combo: this.streak, score: this.score, timeout });
  }

  // ---------- Тексты и конец ----------
  // Всплывающая надпись: текст запекается в текстуру один раз (fx.bakeText), дальше — картинка из пула
  floatText(x, y, str, color, size = 26) {
    const key = fx.bakeText(this, str, { fontFamily: FONT, fontSize: `${size}px`, color, stroke: CONFIG.colors.textStroke, strokeThickness: 5 });
    const t = fx.takeImage(this, key, x, y).setDepth(7000).setScale(0.5);
    this.tweens.add({ targets: t, y: y - 46, alpha: 0, duration: 760, ease: 'Sine.Out', onComplete: () => fx.giveBack(this, t) });
  }

  // Заранее: надписи искр и шрифты цифр — первый тап не платит за создание текстур
  prewarmText() {
    const T = CONFIG.text;
    this.floatText(0, -999, T.early, '#fff6dc', 32);
    this.floatText(0, -999, T.late, '#fff6dc', 32);
    this.floatText(0, -999, T.perfect, '#ffe9a6', 40);
    this.floatText(0, -999, T.good, '#fff6dc', 32);
    fx.prewarm(this);
  }

  banner(str) {
    const s = this.layout.scene;
    const y0 = s.top + s.h * CONFIG.hud.bannerAt;
    const t = this.add.text(this.layout.W / 2, y0 + 20, str, {
      fontFamily: FONT, fontSize: '44px', color: CONFIG.colors.text, stroke: CONFIG.colors.textStroke, strokeThickness: 6, resolution: 2,
    }).setOrigin(0.5).setDepth(9600).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, y: y0, duration: 260, yoyo: true, hold: 700, ease: 'Sine.Out', onComplete: () => t.destroy() });
  }

  endRun(result) {
    if (this.state === 'end') return;
    this.state = 'end';
    this.endedAt = this.time.now;
    this.sparks.clear();
    this.tweens.add({ targets: [...this.cards, this.ultCard].filter(Boolean).map((c) => c.root), alpha: 0, duration: 350 });   // карточки не висят под итогами
    if (result === 'win') this.aliveHeroes().forEach((h) => anim.victory(h));
    sfx.play(result === 'win' ? 'victory' : 'defeat');
    playMusic(this, 'camp');
    track('run_end', {
      result, score: this.score, perfect: this.stats.perfect, good: this.stats.good, miss: this.stats.miss,
      seconds: ((this.time.now - this.startedAt) / 1000).toFixed(1), run: this.runNo,
      luck: result === 'win' ? Math.round(computeLuck(this.score, this.runType ?? 'normal').total) : 0,
    });
    // Итоги поверх боя (src/scenes/ResultScene.js): герои празднуют на фоне
    const chest = this.jump === 'result' ? { rarity: this.jumpChest } : this.script.chest ?? null;   // гарантированная награда по сценарию
    const ultUnlock = result === 'win' && !!this.script.unlockUlt && this.jump !== 'result' && unlockUlt();   // страж побеждён → ульта открыта
    const data = { ultUnlock, result, score: this.score, type: this.runType ?? 'normal', from: this.hud.luckTarget(), chest, debug: this.jump === 'result' };
    this.time.delayedCall(CONFIG.result.delayMs, () => this.scene.launch('Result', data));
  }
}
