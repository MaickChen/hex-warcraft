(function (global) {
  'use strict';

  const { RACES, RACE_ORDER, SKELETON_UNIT, pickEnemyRace } = global.HEX_RACES;
  const { ISO_Y, renderFrame } = global.HEX_RENDERER;

  const STORAGE_KEY = 'hex_warcraft_v1';
  const COLS = 6;
  const ROWS = 11;

  // Web Audio lightweight synthesizer
  const SFX = {
    ctx: null,
    muted: false,
    unlock() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },
    tone(freq, dur, type, vol, slideTo) {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type || 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
        gain.gain.setValueAtTime(vol || 0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur);
      } catch (e) {}
    },
    summon() { this.tone(420, 0.13, 'triangle', 0.11, 760); },
    upgrade() {
      this.tone(520, 0.12, 'triangle', 0.11, 780);
      setTimeout(() => this.tone(780, 0.16, 'sine', 0.11, 1040), 70);
    },
    shoot() { this.tone(300 + Math.random() * 120, 0.05, 'square', 0.025, 160); },
    hit() { this.tone(140, 0.06, 'sawtooth', 0.03, 70); },
    flip() { this.tone(480, 0.12, 'sine', 0.07, 680); },
    victory() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.22, 'triangle', 0.12), i * 110));
    }
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        return {
          winStreak: Number(data.winStreak) || 0,
          matchesPlayed: Number(data.matchesPlayed) || 0,
          raceId: RACES[data.raceId] ? data.raceId : 'human',
          muted: !!data.muted
        };
      }
    } catch (e) {}
    return { winStreak: 0, matchesPlayed: 0, raceId: 'human', muted: false };
  }

  function writeSave(save) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {}
  }

  function offsetToAxial(col, row) {
    const q = col - Math.floor(row / 2);
    const r = row;
    return { q, r };
  }

  function hexDist(a, b) {
    return (Math.abs(a.q - b.q) + Math.abs(a.q + a.r - b.q - b.r) + Math.abs(a.r - b.r)) / 2;
  }

  const state = {
    save: loadSave(),
    playerRaceId: 'human',
    enemyRaceId: 'orc',
    phase: 'title', // title | playing | paused | victory | defeat
    autoBuy: false,
    autoTimer: 0,
    elapsed: 0,
    gold: 160,
    totalSummons: 0,
    totalDamage: 0,
    kills: 0,
    tiles: [],
    sortedTiles: [],
    tileMap: new Map(),
    hexR: 30,
    canvasW: 390,
    canvasH: 640,
    projectiles: [],
    particles: [],
    floatingTexts: [],
    shake: 0,
    enemySpawnTimer: 3.6,
    fireworkTimer: 0,
    lastSynergyLv: 0,
    nextUid: 1,

    getBlindBoxCost() {
      let alive = 0;
      for (const t of this.tiles) {
        if (t.unit && t.unit.team === 'player' && !t.unit.isCitadel) alive++;
      }
      if (alive < 2) return 25;
      if (alive < 5) return 50;
      if (alive < 10) return 75;
      if (alive < 16) return 100;
      return 125;
    },

    countEmptyPlayerHexes() {
      let c = 0;
      for (const t of this.tiles) {
        if (t.owner === 'player' && !t.unit) c++;
      }
      return c;
    }
  };

  state.playerRaceId = state.save.raceId;
  SFX.muted = state.save.muted;

  // DOM references
  const dom = {
    canvas: document.getElementById('game-canvas'),
    stageWrap: document.getElementById('stage-wrap'),
    toastLayer: document.getElementById('toast-layer'),
    btnPause: document.getElementById('btn-pause'),
    btnInfo: document.getElementById('btn-info'),
    btnSound: document.getElementById('btn-sound'),
    playerEmblem: document.getElementById('player-emblem'),
    playerRaceLabel: document.getElementById('player-race-label'),
    playerHexCount: document.getElementById('player-hex-count'),
    playerHpBar: document.getElementById('player-hp-bar'),
    enemyEmblem: document.getElementById('enemy-emblem'),
    enemyRaceLabel: document.getElementById('enemy-race-label'),
    enemyHexCount: document.getElementById('enemy-hex-count'),
    enemyHpBar: document.getElementById('enemy-hp-bar'),
    synergyText: document.getElementById('synergy-text'),
    streakPill: document.getElementById('streak-pill'),
    streakNum: document.getElementById('streak-num'),
    goldValue: document.getElementById('gold-value'),
    goldRate: document.getElementById('gold-rate'),
    btnSwitchRace: document.getElementById('btn-switch-race'),
    bottomRaceIcon: document.getElementById('bottom-race-icon'),
    bottomRaceName: document.getElementById('bottom-race-name'),
    btnAuto: document.getElementById('btn-auto'),
    raceModal: document.getElementById('race-modal'),
    raceGrid: document.getElementById('race-grid'),
    startStreakVal: document.getElementById('start-streak-val'),
    btnStartGame: document.getElementById('btn-start-game'),
    infoModal: document.getElementById('info-modal'),
    infoTitle: document.getElementById('info-title'),
    infoSynergyBox: document.getElementById('info-synergy-box'),
    infoUnitList: document.getElementById('info-unit-list'),
    btnCloseInfo: document.getElementById('btn-close-info'),
    pauseModal: document.getElementById('pause-modal'),
    btnResume: document.getElementById('btn-resume'),
    btnRestart: document.getElementById('btn-restart'),
    btnPauseRace: document.getElementById('btn-pause-race'),
    resultModal: document.getElementById('result-modal'),
    resultCrest: document.getElementById('result-crest'),
    resultTitle: document.getElementById('result-title'),
    resultStreak: document.getElementById('result-streak'),
    resultStats: document.getElementById('result-stats'),
    btnNextMatch: document.getElementById('btn-next-match'),
    btnResultRace: document.getElementById('btn-result-race')
  };

  const ctx = dom.canvas.getContext('2d');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const fireworks = [];

  function showToast(msg) {
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    dom.toastLayer.appendChild(el);
    setTimeout(() => el.remove(), 1950);
  }

  function addFloatingText(x, y, text, color, size) {
    state.floatingTexts.push({
      x: x + (Math.random() - 0.5) * 14,
      y,
      vy: -28 - Math.random() * 12,
      text,
      color: color || '#ffffff',
      size: size || 14,
      life: 0.85,
      maxLife: 0.85
    });
  }

  function spawnBurst(x, y, color, count, speed, ring) {
    if (ring) {
      state.particles.push({
        x, y, vx: 0, vy: 0,
        size: speed || 22,
        color,
        ring: true,
        life: 0.35,
        maxLife: 0.35
      });
    }
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (speed || 55) * (0.4 + Math.random() * 0.8);
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 14,
        size: 2.5 + Math.random() * 3.5,
        color,
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.75
      });
    }
  }

  function createUnitFromDef(def, team, raceId, isCitadel) {
    return {
      uid: state.nextUid++,
      id: def.id || (raceId + '_citadel'),
      name: def.name,
      kind: isCitadel ? 'citadel' : def.kind,
      isCitadel: !!isCitadel,
      team,
      raceId,
      star: 1,
      hp: def.hp,
      maxHp: def.hp,
      dmg: def.dmg || 0,
      range: def.range || 0,
      cd: def.cd || 1.2,
      cdTimer: Math.random() * 0.35,
      income: def.income || 0,
      incomeTimer: 0.8 + Math.random() * 0.6,
      aoe: def.aoe || 0,
      bounce: def.bounce || 0,
      slow: def.slow || 0,
      vsBuilding: def.vsBuilding || 1,
      proj: def.proj || 'arrow',
      sprite: def.sprite || '',
      spawnAnim: 1,
      atkAnim: 0,
      hitFlash: 0,
      slowTimer: 0,
      facingAngle: team === 'player' ? -Math.PI / 4 : (3 * Math.PI) / 4,
      animOffset: Math.random() * 6.28
    };
  }

  function buildBoard() {
    state.tiles = [];
    state.tileMap.clear();
    const skip = new Set(['0,0', '5,0', '0,10', '5,10']);

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (skip.has(col + ',' + row)) continue;
        const { q, r } = offsetToAxial(col, row);
        const tile = {
          col,
          row,
          q,
          r,
          key: q + ',' + r,
          owner: 'neutral',
          unit: null,
          x: 0,
          y: 0,
          flipAnim: 0,
          deco: ((col * 17 + row * 31) % 100) / 100
        };
        state.tiles.push(tile);
        state.tileMap.set(tile.key, tile);
      }
    }

    layoutBoard();
  }

  function layoutBoard() {
    const w = state.canvasW;
    const h = state.canvasH;
    const maxRByW = (w - 22) / ((COLS + 0.5) * Math.sqrt(3));
    const maxRByH = (h - 56) / ((ROWS - 1) * 1.5 * ISO_Y + 2.5 * ISO_Y);
    state.hexR = Math.max(20, Math.min(34, maxRByW, maxRByH));

    const r = state.hexR;
    const dx = Math.sqrt(3) * r;
    const dy = 1.5 * r * ISO_Y;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const t of state.tiles) {
      t.x = t.col * dx + (t.row % 2 === 1 ? dx / 2 : 0);
      t.y = t.row * dy;
      if (t.x < minX) minX = t.x;
      if (t.x > maxX) maxX = t.x;
      if (t.y < minY) minY = t.y;
      if (t.y > maxY) maxY = t.y;
    }

    const ox = (w - (minX + maxX)) / 2;
    const oy = (h - (minY + maxY)) / 2 - 4;
    for (const t of state.tiles) {
      t.x += ox;
      t.y += oy;
    }

    state.sortedTiles = [...state.tiles].sort((a, b) => a.y - b.y || a.x - b.x);
  }

  function getNeighbors(tile) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
    const res = [];
    for (const d of dirs) {
      const nb = state.tileMap.get((tile.q + d[0]) + ',' + (tile.r + d[1]));
      if (nb) res.push(nb);
    }
    return res;
  }

  function tileAtColRow(col, row) {
    const { q, r } = offsetToAxial(col, row);
    return state.tileMap.get(q + ',' + r) || null;
  }

  function initMatch() {
    state.enemyRaceId = pickEnemyRace(state.playerRaceId, state.save.matchesPlayed);
    state.elapsed = 0;
    state.gold = 160;
    state.totalSummons = 0;
    state.totalDamage = 0;
    state.kills = 0;
    state.projectiles = [];
    state.particles = [];
    state.floatingTexts = [];
    state.shake = 0;
    state.autoTimer = 0;
    state.enemySpawnTimer = 3.8;
    state.lastSynergyLv = 0;

    buildBoard();

    const pRace = RACES[state.playerRaceId];
    const eRace = RACES[state.enemyRaceId];

    // Player starting territory (bottom-left)
    const pCoords = [
      [1, 9], [0, 9], [2, 9], [1, 10], [2, 10], [0, 8], [1, 8]
    ];
    for (const c of pCoords) {
      const t = tileAtColRow(c[0], c[1]);
      if (t) t.owner = 'player';
    }
    const pCitTile = tileAtColRow(1, 9);
    pCitTile.unit = createUnitFromDef(pRace.citadel, 'player', pRace.id, true);

    // Enemy starting territory (top-right + forward outposts near mid so fights start fast!)
    const eCoords = [
      [4, 1], [3, 1], [5, 1], [3, 0], [4, 0], [4, 2], [5, 2], [3, 2],
      [3, 4], [2, 5], [4, 5]
    ];
    for (const c of eCoords) {
      const t = tileAtColRow(c[0], c[1]);
      if (t) t.owner = 'enemy';
    }

    const eCitTile = tileAtColRow(4, 1);
    const streakScale = 1 + Math.min(state.save.winStreak, 8) * 0.08;
    const eCitDef = Object.assign({}, eRace.citadel, { hp: Math.round(eRace.citadel.hp * 1.3 * streakScale) });
    eCitTile.unit = createUnitFromDef(eCitDef, 'enemy', eRace.id, true);

    // Place 4 initial enemy defenders/outposts
    const ePool = eRace.units.filter((u) => u.kind !== 'mine');
    const starters = [
      { pos: [3, 2], idx: 2 }, // inner tower/ranged
      { pos: [4, 2], idx: 3 }, // inner siege/tower
      { pos: [3, 4], idx: 0 }, // melee outpost
      { pos: [2, 5], idx: 1 }, // forward ranged
      { pos: [4, 5], idx: 0 }  // flank melee
    ];
    for (const st of starters) {
      const t = tileAtColRow(st.pos[0], st.pos[1]);
      const def = ePool[st.idx % ePool.length];
      if (t && def) {
        const u = createUnitFromDef(def, 'enemy', eRace.id, false);
        u.hp = Math.round(u.hp * 0.92 * streakScale);
        u.maxHp = u.hp;
        u.dmg = Math.round(u.dmg * 0.78);
        t.unit = u;
      }
    }

    updateHud();
  }

  function getSynergyState(team) {
    const raceId = team === 'player' ? state.playerRaceId : state.enemyRaceId;
    const race = RACES[raceId];
    let combatCount = 0;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team === team && !t.unit.isCitadel && t.unit.kind !== 'mine') {
        combatCount++;
      }
    }
    let lv = 0;
    let tier = null;
    for (let i = 0; i < race.tiers.length; i++) {
      if (combatCount >= race.tiers[i].count) {
        lv = i + 1;
        tier = race.tiers[i];
      }
    }
    return { race, combatCount, lv, tier };
  }

  function rollBlindBoxUnit(race) {
    // Smart early guarantee so first 3 taps feel great: 1 mine + 2 combat units
    if (state.totalSummons === 0) {
      return race.units.find((u) => u.kind === 'mine');
    }
    if (state.totalSummons === 1) {
      return race.units.find((u) => u.kind === 'ranged') || race.units[2];
    }
    if (state.totalSummons === 2) {
      return race.units.find((u) => u.kind === 'tower') || race.units[3];
    }
    if (state.totalSummons === 4) {
      return race.units.find((u) => u.kind === 'mine');
    }

    // Count existing mines to avoid flooding too many mines
    let mines = 0;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team === 'player' && t.unit.kind === 'mine') mines++;
    }

    let totalW = 0;
    const weighted = race.units.map((u) => {
      let w = u.weight;
      if (u.kind === 'mine') {
        if (mines >= 5) w = 4;
        else if (mines >= 3) w = 12;
      }
      totalW += w;
      return { u, w };
    });

    let roll = Math.random() * totalW;
    for (const item of weighted) {
      roll -= item.w;
      if (roll <= 0) return item.u;
    }
    return race.units[0];
  }

  function flipTileTo(tile, newOwner) {
    if (tile.owner === newOwner) return;
    tile.owner = newOwner;
    tile.flipAnim = 1;
    const col = newOwner === 'player' ? '#7dd3fc' : '#f87171';
    spawnBurst(tile.x, tile.y, col, 7, 45, true);
    if (newOwner === 'player') SFX.flip();
  }

  function trySummonOnTile(tile) {
    if (state.phase !== 'playing') return false;
    if (!tile || tile.owner !== 'player' || tile.unit) return false;
    const cost = state.getBlindBoxCost();
    if (state.gold < cost) return false;

    state.gold -= cost;
    const race = RACES[state.playerRaceId];
    const def = rollBlindBoxUnit(race);
    const unit = createUnitFromDef(def, 'player', race.id, false);
    tile.unit = unit;
    state.totalSummons++;

    SFX.summon();
    spawnBurst(tile.x, tile.y - 6, '#ffe066', 10, 58, true);
    addFloatingText(tile.x, tile.y - 22, unit.name, '#ffe885', 12);

    // Frontier expansion when deploying a combat unit: claim 1 neutral hex bordering player territory toward Enemy Citadel
    if (unit.kind !== 'mine') {
      const target = tileAtColRow(4, 1);
      let cands = getNeighbors(tile).filter((nb) => nb.owner === 'neutral' && !nb.unit);
      if (cands.length === 0) {
        const seen = new Set();
        for (const pt of state.tiles) {
          if (pt.owner !== 'player') continue;
          for (const nb of getNeighbors(pt)) {
            if (nb.owner === 'neutral' && !nb.unit && !seen.has(nb.key)) {
              seen.add(nb.key);
              cands.push(nb);
            }
          }
        }
      }
      if (cands.length > 0) {
        cands.sort((a, b) => hexDist(a, target) - hexDist(b, target));
        flipTileTo(cands[0], 'player');
      }
    }

    checkSynergyToast();
    updateHud();
    return true;
  }

  function tryUpgradeTile(tile) {
    if (state.phase !== 'playing') return false;
    if (!tile || !tile.unit || tile.unit.team !== 'player' || tile.unit.isCitadel) return false;
    const u = tile.unit;
    if (u.star >= 3) return false;
    const cost = u.star === 1 ? 120 : 260;
    if (state.gold < cost) return false;

    state.gold -= cost;
    u.star++;
    const hpMult = u.star === 2 ? 1.65 : 1.55;
    const dmgMult = u.star === 2 ? 1.55 : 1.48;
    u.maxHp = Math.round(u.maxHp * hpMult);
    u.hp = u.maxHp;
    u.dmg = Math.round(u.dmg * dmgMult);
    if (u.kind === 'mine') u.income = Math.round(u.income * 1.7);
    u.spawnAnim = 1;

    SFX.upgrade();
    spawnBurst(tile.x, tile.y - 8, '#fde047', 14, 70, true);
    addFloatingText(tile.x, tile.y - 26, '★' + u.star + ' 升星!', '#ffe066', 14);
    const eCit = tileAtColRow(4, 1);
    const frontier = [];
    const seen = new Set();
    for (const pt of state.tiles) {
      if (pt.owner !== 'player') continue;
      for (const nb of getNeighbors(pt)) {
        if ((nb.owner === 'neutral' || (nb.owner === 'enemy' && !nb.unit)) && !nb.unit && !seen.has(nb.key)) {
          seen.add(nb.key);
          frontier.push(nb);
        }
      }
    }
    if (frontier.length > 0) {
      frontier.sort((a, b) => hexDist(a, eCit) - hexDist(b, eCit));
      flipTileTo(frontier[0], 'player');
    }
    updateHud();
    return true;
  }

  function checkSynergyToast() {
    const syn = getSynergyState('player');
    if (syn.lv > state.lastSynergyLv) {
      state.lastSynergyLv = syn.lv;
      showToast(syn.race.icon + ' ' + syn.race.synergyName + ' Lv.' + syn.lv + ' 激活！');
    }
  }

  function findNearestEnemyTile(fromTile, team, maxRange) {
    let best = null;
    let bestDist = Infinity;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team !== team) {
        const d = hexDist(fromTile, t);
        if (d <= maxRange && d < bestDist) {
          bestDist = d;
          best = t;
        }
      }
    }
    return best;
  }

  function fireProjectile(fromTile, toTile, unit, dmg, isBounce) {
    const distPx = Math.hypot(toTile.x - fromTile.x, toTile.y - fromTile.y);
    const isLob = ['shell', 'fireboulder', 'arcaneboulder', 'plague'].includes(unit.proj);
    const speed = unit.proj === 'lightning' ? 950 : isLob ? 240 : 420;
    const duration = Math.max(0.14, distPx / speed);

    state.projectiles.push({
      sx: fromTile.x,
      sy: fromTile.y - 12,
      tx: toTile.x,
      ty: toTile.y - 10,
      targetTile: toTile,
      team: unit.team,
      raceId: unit.raceId,
      kind: unit.proj,
      dmg,
      aoe: isBounce ? 0 : unit.aoe,
      slow: unit.slow,
      vsBuilding: unit.vsBuilding,
      bounceLeft: isBounce ? 0 : unit.bounce,
      spin: ['glaive', 'big_glaive', 'hammer'].includes(unit.proj),
      arcHeight: unit.proj === 'lightning' ? 0 : isLob ? Math.min(72, distPx * 0.42) : Math.min(28, distPx * 0.18),
      progress: 0,
      duration
    });
  }

  function applyDamage(targetTile, rawDmg, attackerTeam, attackerRaceId, projMeta) {
    const target = targetTile.unit;
    if (!target || target.team === attackerTeam) return;

    // Night Elf dodge synergy
    const defSyn = getSynergyState(target.team);
    if (defSyn.race.id === 'nightelf' && defSyn.tier && defSyn.tier.dodge && !target.isCitadel) {
      if (Math.random() < defSyn.tier.dodge) {
        addFloatingText(targetTile.x, targetTile.y - 20, '闪避', '#d8b4fe', 11);
        return;
      }
    }

    let dmg = rawDmg;
    const isBldg = target.isCitadel || target.kind === 'tower' || target.kind === 'mine';
    if (isBldg && projMeta && projMeta.vsBuilding > 1) {
      dmg *= projMeta.vsBuilding;
    }
    const atkSyn = getSynergyState(attackerTeam);
    if (atkSyn.race.id === 'orc' && atkSyn.tier && isBldg) {
      dmg *= atkSyn.tier.siegeBonus;
    }

    const finalDmg = Math.max(1, Math.round(dmg));
    target.hp -= finalDmg;
    target.hitFlash = 1;
    if (projMeta && projMeta.slow) target.slowTimer = 2.0;

    if (attackerTeam === 'player') {
      state.totalDamage += finalDmg;
    }

    const isCrit = finalDmg >= 90;
    const txtColor = attackerTeam === 'player'
      ? (isCrit ? '#ffe066' : '#ffffff')
      : '#ff8a8a';
    addFloatingText(targetTile.x, targetTile.y - 18, '-' + finalDmg, txtColor, isCrit ? 15 : 12);

    if (target.isCitadel && finalDmg >= 60) {
      state.shake = Math.min(1, state.shake + 0.35);
    }

    if (target.hp <= 0) {
      handleUnitDeath(targetTile, attackerTeam);
    }
  }

  function tryUndeadSummon(nearTile, team) {
    const syn = getSynergyState(team);
    if (syn.race.id !== 'undead' || !syn.tier) return;
    if (Math.random() > syn.tier.summonChance) return;

    const owner = team;
    const cands = getNeighbors(nearTile).filter((nb) => nb.owner === owner && !nb.unit);
    if (cands.length > 0) {
      const spot = cands[Math.floor(Math.random() * cands.length)];
      spot.unit = createUnitFromDef(SKELETON_UNIT, team, 'undead', false);
      spawnBurst(spot.x, spot.y - 6, '#4ade80', 8, 45, false);
      addFloatingText(spot.x, spot.y - 20, '召唤骷髅!', '#86efac', 11);
    }
  }

  function handleUnitDeath(tile, killerTeam) {
    const dead = tile.unit;
    if (!dead) return;
    tile.unit = null;

    spawnBurst(tile.x, tile.y - 6, dead.team === 'enemy' ? '#ff9f43' : '#60a5fa', 14, 72, true);
    SFX.hit();

    if (dead.isCitadel) {
      state.shake = 1.4;
      endMatch(dead.team === 'enemy');
      return;
    }

    if (dead.team === 'enemy') {
      state.kills++;
      const bounty = dead.kind === 'tower' ? 65 : dead.kind === 'siege' ? 60 : 40;
      state.gold += bounty;
      addFloatingText(tile.x, tile.y - 28, '+' + bounty + '🪙', '#ffe066', 13);

      // Flip this hex, adjacent neutral hexes, and adjacent empty enemy hexes to Player Blue!
      flipTileTo(tile, 'player');
      for (const nb of getNeighbors(tile)) {
        if ((nb.owner === 'neutral' || nb.owner === 'enemy') && !nb.unit) {
          flipTileTo(nb, 'player');
        }
      }
      tryUndeadSummon(tile, 'player');
    } else {
      // Player unit died
      tryUndeadSummon(tile, 'player');
    }

    // Check if all enemy tiles are gone
    let enemyLeft = 0;
    for (const t of state.tiles) {
      if (t.owner === 'enemy' || (t.unit && t.unit.team === 'enemy')) enemyLeft++;
    }
    if (enemyLeft === 0) {
      endMatch(true);
    }
  }

  function updateEnemyAI(dt) {
    state.enemySpawnTimer -= dt;
    if (state.enemySpawnTimer > 0) return;

    const eRace = RACES[state.enemyRaceId];
    const emptyRed = state.tiles.filter((t) => t.owner === 'enemy' && !t.unit);
    let enemyUnits = 0;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team === 'enemy' && !t.unit.isCitadel) enemyUnits++;
    }

    // Balanced pacing: enemy pushes early, player outscales via mines & synergy
    const maxEnemyUnits = Math.min(13, 8 + Math.floor(state.save.winStreak / 2));
    if (emptyRed.length > 0 && enemyUnits < maxEnemyUnits) {
      const pCit = tileAtColRow(1, 9);
      emptyRed.sort((a, b) => hexDist(a, pCit) - hexDist(b, pCit));
      const spot = emptyRed[Math.floor(Math.random() * Math.min(3, emptyRed.length))];
      const pool = eRace.units.filter((u) => u.kind !== 'mine');
      const def = pool[Math.floor(Math.random() * pool.length)];
      const streakScale = 1 + Math.min(state.save.winStreak, 8) * 0.06;
      const u = createUnitFromDef(def, 'enemy', eRace.id, false);
      u.hp = Math.round(u.hp * 0.90 * streakScale);
      u.maxHp = u.hp;
      u.dmg = Math.round(u.dmg * 0.72 * streakScale);
      spot.unit = u;
      spawnBurst(spot.x, spot.y - 6, '#f87171', 7, 45, false);

      // Occasionally claim 1 adjacent neutral hex
      const nNbs = getNeighbors(spot).filter((nb) => nb.owner === 'neutral' && !nb.unit);
      if (nNbs.length > 0 && Math.random() < 0.45) {
        flipTileTo(nNbs[0], 'enemy');
      }
    }

    state.enemySpawnTimer = Math.max(4.4, 6.2 - state.save.winStreak * 0.15);
  }

  function updateAutoBuy(dt) {
    if (!state.autoBuy || state.phase !== 'playing') return;
    state.autoTimer -= dt;
    if (state.autoTimer > 0) return;

    const cost = state.getBlindBoxCost();
    const emptyBlue = state.tiles.filter((t) => t.owner === 'player' && !t.unit);
    if (emptyBlue.length > 0 && state.gold >= cost) {
      const eCit = tileAtColRow(4, 1);
      const pCit = tileAtColRow(1, 9);
      const combatNow = getSynergyState('player').combatCount;
      // Early: build cohesive cluster near base/mid (ideal dist 3-4 from enemy); once army >= 6, push right into enemy!
      emptyBlue.sort((a, b) => {
        if (state.totalSummons < 2 || state.totalSummons === 4) {
          return hexDist(a, pCit) - hexDist(b, pCit);
        }
        const da = hexDist(a, eCit);
        const db = hexDist(b, eCit);
        if (combatNow < 6) {
          return Math.abs(da - 3.5) - Math.abs(db - 3.5);
        }
        return da - db;
      });
      trySummonOnTile(emptyBlue[0]);
      state.autoTimer = 0.35;
      return;
    }

    // If no empty blue hexes remain, auto star-up frontline units!
    if (emptyBlue.length === 0) {
      const upgradable = state.tiles.filter(
        (t) => t.unit && t.unit.team === 'player' && !t.unit.isCitadel && t.unit.star < 3
      );
      if (upgradable.length > 0) {
        const eCit = tileAtColRow(4, 1);
        upgradable.sort((a, b) => a.unit.star - b.unit.star || hexDist(a, eCit) - hexDist(b, eCit));
        if (tryUpgradeTile(upgradable[0])) {
          state.autoTimer = 0.55;
        }
      }
    }
  }

  function stepGame(dt) {
    state.elapsed += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3.5);

    // Update particles & floating texts even during victory fireworks
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (!pt.ring) pt.vy += 90 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    if (state.phase === 'victory') {
      state.fireworkTimer -= dt;
      if (state.fireworkTimer <= 0) {
        const fw = fxCanvas ? fxCanvas.width / (Math.min(window.devicePixelRatio || 1, 2)) : 390;
        const fh = fxCanvas ? fxCanvas.height / (Math.min(window.devicePixelRatio || 1, 2)) : 844;
        const spots = [
          [fw * (0.15 + Math.random() * 0.7), fh * (0.08 + Math.random() * 0.22)],
          [fw * (0.12 + Math.random() * 0.76), fh * (0.76 + Math.random() * 0.16)]
        ];
        const pick = spots[Math.floor(Math.random() * spots.length)];
        const cols = ['#ffe066', '#ff6b6b', '#56ccf2', '#e879f9', '#4ade80', '#ffffff'];
        const col = cols[Math.floor(Math.random() * cols.length)];
        for (let k = 0; k < 22; k++) {
          const a = (Math.PI * 2 * k) / 22 + (Math.random() - 0.5) * 0.2;
          const sp = 55 + Math.random() * 95;
          fireworks.push({
            x: pick[0], y: pick[1],
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            color: k % 3 === 0 ? '#fff7cc' : col,
            size: 2.6 + Math.random() * 2.8,
            life: 0.75 + Math.random() * 0.45,
            maxLife: 1.2
          });
        }
        state.fireworkTimer = 0.36;
      }
      for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i];
        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;
        fw.vx *= 0.96;
        fw.vy = fw.vy * 0.96 + 65 * dt;
        fw.life -= dt;
        if (fw.life <= 0) fireworks.splice(i, 1);
      }
      return;
    }

    if (state.phase !== 'playing') return;

    // Base passive income
    state.gold += 18 * dt;

    // Update tile flip anims & units
    const pSyn = getSynergyState('player');
    const eSyn = getSynergyState('enemy');

    for (const tile of state.tiles) {
      if (tile.flipAnim > 0) tile.flipAnim = Math.max(0, tile.flipAnim - dt * 2.8);
      const u = tile.unit;
      if (!u) continue;
      if (u.spawnAnim > 0) u.spawnAnim = Math.max(0, u.spawnAnim - dt * 3.5);
      if (u.atkAnim > 0) u.atkAnim = Math.max(0, u.atkAnim - dt * 4.2);
      if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt * 5.0);
      if (u.slowTimer > 0) u.slowTimer = Math.max(0, u.slowTimer - dt);

      // Gold Mines
      if (u.kind === 'mine') {
        if (u.team === 'player') {
          state.gold += u.income * 1.45 * dt;
          u.incomeTimer -= dt;
          if (u.incomeTimer <= 0) {
            u.incomeTimer = 2.2;
            addFloatingText(tile.x, tile.y - 18, '+' + Math.round(u.income * 2.2), '#8bf7a7', 11);
          }
        }
        continue;
      }

      // Combat unit attack cooldown
      const syn = u.team === 'player' ? pSyn : eSyn;
      let spdMult = u.slowTimer > 0 ? 0.68 : 1.0;
      if (syn.race.id === 'orc' && syn.tier) spdMult *= syn.tier.atkSpeed;

      u.cdTimer -= dt * spdMult;
      if (u.cdTimer <= 0) {
        let effRange = u.range;
        if (syn.race.id === 'human' && syn.tier && (u.kind === 'ranged' || u.kind === 'tower' || u.kind === 'siege')) {
          effRange += syn.tier.rangeBonus;
        }
        const targetTile = findNearestEnemyTile(tile, u.team, effRange);
        if (targetTile) {
          u.cdTimer = u.cd;
          u.atkAnim = 1;
          u.facingAngle = Math.atan2(targetTile.y - tile.y, targetTile.x - tile.x);

          let effDmg = u.dmg;
          if (syn.race.id === 'human' && syn.tier && (u.kind === 'ranged' || u.kind === 'tower' || u.kind === 'siege')) {
            effDmg *= syn.tier.rangedDmg;
          }

          fireProjectile(tile, targetTile, u, effDmg, false);
          if (u.team === 'player' && Math.random() < 0.35) SFX.shoot();
        } else {
          u.cdTimer = 0.25;
        }
      }
    }

    // Update projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.progress += dt / p.duration;
      if (p.progress >= 1) {
        state.projectiles.splice(i, 1);
        const tt = p.targetTile;
        if (tt.unit && tt.unit.team !== p.team) {
          applyDamage(tt, p.dmg, p.team, p.raceId, p);
        }
        // AoE splash
        if (p.aoe > 0) {
          spawnBurst(tt.x, tt.y - 8, p.kind === 'plague' ? '#4ade80' : '#fb923c', 9, 52, true);
          for (const nb of getNeighbors(tt)) {
            if (nb.unit && nb.unit.team !== p.team) {
              applyDamage(nb, p.dmg * 0.6, p.team, p.raceId, p);
            }
          }
        }
        // Bounce (Night Elf synergy + unit bounce)
        const syn = getSynergyState(p.team);
        const extraB = (syn.race.id === 'nightelf' && syn.tier) ? syn.tier.extraBounce : 0;
        const bounceRatio = (syn.race.id === 'nightelf' && syn.tier) ? syn.tier.bounceRatio : 0.55;
        const totalBounce = (p.bounceLeft || 0) + (p.isBounced ? 0 : extraB);
        if (totalBounce > 0) {
          const bounceTargets = getNeighbors(tt).filter((nb) => nb.unit && nb.unit.team !== p.team);
          for (let b = 0; b < Math.min(totalBounce, bounceTargets.length); b++) {
            const bt = bounceTargets[b];
            state.projectiles.push({
              sx: tt.x, sy: tt.y - 10,
              tx: bt.x, ty: bt.y - 10,
              targetTile: bt,
              team: p.team,
              raceId: p.raceId,
              kind: p.kind,
              dmg: p.dmg * bounceRatio,
              aoe: 0,
              slow: p.slow,
              vsBuilding: p.vsBuilding,
              bounceLeft: 0,
              isBounced: true,
              spin: p.spin,
              arcHeight: 16,
              progress: 0,
              duration: 0.16
            });
          }
        }
      }
    }

    updateEnemyAI(dt);
    updateAutoBuy(dt);
    updateHud();
  }

  function endMatch(playerWon) {
    if (state.phase === 'victory' || state.phase === 'defeat') return;
    state.phase = playerWon ? 'victory' : 'defeat';
    state.save.matchesPlayed++;
    if (playerWon) {
      state.save.winStreak++;
      SFX.victory();
      state.fireworkTimer = 0.05;
    } else {
      state.save.winStreak = 0;
    }
    writeSave(state.save);

    dom.resultTitle.textContent = playerWon ? '大获全胜！' : '防线失守';
    dom.resultStreak.textContent = playerWon ? ('连胜 x' + state.save.winStreak) : '连胜归零 · 重整旗鼓';
    dom.resultCrest.style.display = playerWon ? 'flex' : 'none';
    dom.btnNextMatch.textContent = playerWon
      ? ('下一局（冲击连胜 x' + (state.save.winStreak + 1) + '）')
      : '再来一局';

    dom.resultStats.innerHTML =
      '<div class="stat-cell"><div class="stat-num">' + Math.round(state.elapsed) + 's</div><div class="stat-lbl">耗时</div></div>' +
      '<div class="stat-cell"><div class="stat-num">' + state.totalSummons + '</div><div class="stat-lbl">召唤次数</div></div>' +
      '<div class="stat-cell"><div class="stat-num">' + state.totalDamage.toLocaleString() + '</div><div class="stat-lbl">总输出</div></div>';

    dom.resultModal.classList.remove('hidden');
    updateHud();
  }

  function updateHud() {
    const pRace = RACES[state.playerRaceId];
    const eRace = RACES[state.enemyRaceId];

    dom.playerEmblem.textContent = pRace.icon;
    dom.playerRaceLabel.textContent = pRace.name;
    dom.enemyEmblem.textContent = eRace.icon;
    dom.enemyRaceLabel.textContent = eRace.name;
    dom.bottomRaceIcon.textContent = pRace.icon;

    let pHex = 0, eHex = 0, income = 18;
    let pCit = null, eCit = null;
    for (const t of state.tiles) {
      if (t.owner === 'player') pHex++;
      else if (t.owner === 'enemy') eHex++;
      if (t.unit) {
        if (t.unit.isCitadel && t.unit.team === 'player') pCit = t.unit;
        if (t.unit.isCitadel && t.unit.team === 'enemy') eCit = t.unit;
        if (t.unit.team === 'player' && t.unit.kind === 'mine') income += Math.round(t.unit.income * 1.45);
      }
    }

    dom.playerHexCount.textContent = pHex + '格';
    dom.enemyHexCount.textContent = eHex + '格';
    dom.playerHpBar.style.width = (pCit ? Math.max(0, (pCit.hp / pCit.maxHp) * 100) : 0) + '%';
    dom.enemyHpBar.style.width = (eCit ? Math.max(0, (eCit.hp / eCit.maxHp) * 100) : 0) + '%';

    dom.goldValue.textContent = Math.floor(state.gold).toLocaleString();
    dom.goldRate.textContent = '+' + Math.round(income) + '/s';

    const syn = getSynergyState('player');
    if (syn.lv > 0) {
      dom.synergyText.textContent = pRace.name + '·' + pRace.synergyName + ' Lv.' + syn.lv + ' · ' + syn.tier.label;
    } else {
      dom.synergyText.textContent = pRace.name + '·' + pRace.synergyName + ' (' + syn.combatCount + '/2 激活)';
    }

    if (state.save.winStreak > 0) {
      dom.streakPill.classList.remove('hidden');
      dom.streakNum.textContent = String(state.save.winStreak);
    } else {
      dom.streakPill.classList.add('hidden');
    }
    dom.startStreakVal.textContent = String(state.save.winStreak);
    dom.btnSound.textContent = SFX.muted ? '🔇' : '🔊';
  }

  function renderRaceModal() {
    dom.raceGrid.innerHTML = '';
    for (const id of RACE_ORDER) {
      const r = RACES[id];
      const btn = document.createElement('button');
      btn.className = 'race-option' + (id === state.playerRaceId ? ' selected' : '');
      btn.dataset.race = id;
      btn.innerHTML =
        '<div class="race-opt-head">' +
          '<span class="race-opt-icon">' + r.icon + '</span>' +
          '<span class="race-opt-name">' + r.name + '</span>' +
        '</div>' +
        '<div class="race-opt-tag">' + r.faction + '</div>' +
        '<div class="race-opt-desc">' + r.synergyName + '：' + r.synergyShort + '</div>';
      btn.addEventListener('click', () => {
        SFX.unlock();
        state.playerRaceId = id;
        state.save.raceId = id;
        writeSave(state.save);
        renderRaceModal();
      });
      dom.raceGrid.appendChild(btn);
    }
  }

  function openInfoModal() {
    const r = RACES[state.playerRaceId];
    dom.infoTitle.textContent = r.icon + ' ' + r.name + ' · 兵种与羁绊';
    dom.infoSynergyBox.innerHTML =
      '<strong>【' + r.synergyName + '】</strong><br>' + r.synergyDesc +
      '<br><span style="color:#93c5fd">需上阵 2 / 5 / 9 个战斗单位逐级强化</span>';
    dom.infoUnitList.innerHTML = r.units.map((u) =>
      '<div class="info-unit-item"><strong>' + u.name + '</strong><span class="u-role">' + u.role + '</span></div>'
    ).join('');
    dom.infoModal.classList.remove('hidden');
  }

  function resizeCanvas() {
    const rect = dom.stageWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.canvasW = Math.max(300, Math.round(rect.width));
    state.canvasH = Math.max(360, Math.round(rect.height));
    dom.canvas.width = Math.round(state.canvasW * dpr);
    dom.canvas.height = Math.round(state.canvasH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (state.tiles.length > 0) layoutBoard();
    if (fxCanvas && fxCtx) {
      const appRect = document.getElementById('app').getBoundingClientRect();
      fxCanvas.width = Math.round(appRect.width * dpr);
      fxCanvas.height = Math.round(appRect.height * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function findTileAtPoint(px, py) {
    let best = null;
    let bestDist = Infinity;
    const hitR = state.hexR * 0.96;
    for (const t of state.tiles) {
      const dx = px - t.x;
      const dy = (py - t.y) / ISO_Y;
      const d = Math.hypot(dx, dy);
      if (d <= hitR && d < bestDist) {
        bestDist = d;
        best = t;
      }
    }
    return best;
  }

  dom.canvas.addEventListener('pointerdown', (e) => {
    if (state.phase !== 'playing') return;
    SFX.unlock();
    const rect = dom.canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const tile = findTileAtPoint(px, py);
    if (!tile) return;

    if (tile.owner === 'player' && !tile.unit) {
      if (!trySummonOnTile(tile)) {
        addFloatingText(tile.x, tile.y - 14, '金币不足', '#fca5a5', 12);
      }
    } else if (tile.unit && tile.unit.team === 'player' && !tile.unit.isCitadel) {
      tryUpgradeTile(tile);
    }
  });

  // UI Button Bindings
  dom.btnStartGame.addEventListener('click', () => {
    SFX.unlock();
    dom.raceModal.classList.add('hidden');
    initMatch();
    state.phase = 'playing';
  });

  dom.btnAuto.addEventListener('click', () => {
    SFX.unlock();
    state.autoBuy = !state.autoBuy;
    dom.btnAuto.classList.toggle('active', state.autoBuy);
    dom.btnAuto.setAttribute('aria-pressed', String(state.autoBuy));
    showToast(state.autoBuy ? '👆 自动抽兵已开启' : '自动抽兵已关闭');
  });

  dom.btnSound.addEventListener('click', () => {
    SFX.unlock();
    SFX.muted = !SFX.muted;
    state.save.muted = SFX.muted;
    writeSave(state.save);
    updateHud();
  });

  dom.btnInfo.addEventListener('click', () => {
    SFX.unlock();
    openInfoModal();
  });
  dom.btnCloseInfo.addEventListener('click', () => dom.infoModal.classList.add('hidden'));

  dom.btnPause.addEventListener('click', () => {
    if (state.phase === 'playing') {
      state.phase = 'paused';
      dom.pauseModal.classList.remove('hidden');
    } else if (state.phase === 'paused') {
      state.phase = 'playing';
      dom.pauseModal.classList.add('hidden');
    }
  });

  dom.btnResume.addEventListener('click', () => {
    dom.pauseModal.classList.add('hidden');
    state.phase = 'playing';
  });

  dom.btnRestart.addEventListener('click', () => {
    dom.pauseModal.classList.add('hidden');
    initMatch();
    state.phase = 'playing';
  });

  function openRacePicker() {
    dom.pauseModal.classList.add('hidden');
    dom.resultModal.classList.add('hidden');
    state.phase = 'title';
    renderRaceModal();
    dom.raceModal.classList.remove('hidden');
  }

  dom.btnSwitchRace.addEventListener('click', openRacePicker);
  dom.btnPauseRace.addEventListener('click', openRacePicker);
  dom.btnResultRace.addEventListener('click', openRacePicker);

  dom.btnNextMatch.addEventListener('click', () => {
    SFX.unlock();
    dom.resultModal.classList.add('hidden');
    initMatch();
    state.phase = 'playing';
  });

  window.addEventListener('resize', resizeCanvas);

  // Main loop
  let lastTs = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    stepGame(dt);
    renderFrame(ctx, state, state.canvasW, state.canvasH);
    if (fxCtx && state.phase === 'victory') {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      for (const fw of fireworks) {
        const al = Math.max(0, fw.life / fw.maxLife);
        fxCtx.save();
        fxCtx.globalAlpha = al;
        fxCtx.fillStyle = fw.color;
        fxCtx.beginPath();
        fxCtx.arc(fw.x, fw.y, fw.size * (0.4 + 0.6 * al), 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }
    }
    requestAnimationFrame(loop);
  }

  // Expose read-only inspection helper for automated testing
  global.__HEX_GAME__ = {
    getState: () => state,
    step: (sec) => {
      const steps = Math.ceil(sec / 0.04);
      for (let i = 0; i < steps; i++) stepGame(0.04);
      renderFrame(ctx, state, state.canvasW, state.canvasH);
      if (fxCtx && state.phase === 'victory') {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        for (const fw of fireworks) {
          const al = Math.max(0, fw.life / fw.maxLife);
          fxCtx.save();
          fxCtx.globalAlpha = al;
          fxCtx.fillStyle = fw.color;
          fxCtx.beginPath();
          fxCtx.arc(fw.x, fw.y, fw.size * (0.4 + 0.6 * al), 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.restore();
        }
      }
    }
  };

  // Boot
  resizeCanvas();
  renderRaceModal();
  initMatch();
  state.phase = 'title';
  requestAnimationFrame(loop);
})(window);
