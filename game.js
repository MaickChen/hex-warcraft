(function (global) {
  'use strict';

  const { RACES, RACE_ORDER, SKELETON_UNIT, pickEnemyRace } = global.HEX_RACES;
  const { ISO_Y, renderFrame } = global.HEX_RENDERER;

  const STORAGE_KEY = 'hex_warcraft_v1';
  const COLS = 13;
  const ROWS = 22;
  const P_CIT = [1, 19];
  const E_CIT = [11, 2];

  // Spacious 13x22 chamfered 180-degree symmetric 3-lane island map.
  // Wide 3-hex lanes strictly separated by two thick continuous jungle/cliff/river dividers (no cross-lane leaks).
  const NORTH = [
    '....TTTTTTEEE',
    '...TTTTTTEEEE',
    '..TTTTT##EEEE',
    '.TTT####M#EEB',
    'TTTC###MM##BB',
    'TTT###MMM##BB',
    'TTT###MMM#BBB',
    'TTT###MMM#BBB',
    'TTT##MMM##BBB',
    'TTT##MMM##BBB',
    'TTT##MMM##BBB'
  ];

  function swapSouthChar(ch) {
    if (ch === 'T') return 'B';
    if (ch === 'B') return 'T';
    if (ch === 'E') return 'P';
    if (ch === 'P') return 'E';
    return ch;
  }

  const SOUTH = NORTH.slice().reverse().map((row) =>
    row.split('').reverse().map(swapSouthChar).join('')
  );
  const MAP_ROWS = NORTH.concat(SOUTH);

  // 10-Stage Warcraft Campaign with 10 Distinct Openings & 4 Skilled Bosses
  const MAX_STAGE = 10;
  const CAMPAIGN_STAGES = [
    {
      stage: 1,
      name: '艾尔文前哨',
      tierName: '热身',
      starsLabel: '★☆☆☆☆',
      tierClass: 'stage-1',
      enemyRace: 'orc',
      brief: '常规三路对称开局，稳步抽兵采金、熟悉人口与升星节奏！',
      hpMult: 0.90, dmgMult: 0.84, citadelHpMult: 1.25, enemyCitadelStar: 1,
      startGold: 75, passiveIncome: 11, mineMult: 0.85, targetMines: 2,
      maxUnits: 11, thinkInterval: 1.95, openingDelay: 4.5, extraRedFlip: 0,
      maxStar: 2, upgradeAfter: 7, upgradeChance: 0.18,
      wave1Count: 2, wave2Count: 0, costDiscount: 1.0, killBounty: 12,
      smartPool: false, chestGold: 25,
      extraEnemyTiles: [],
      openingUnits: [
        { pos: [8, 3], id: 'orc_grunt', star: 1 },
        { pos: [8, 1], id: 'orc_headhunter', star: 1 },
        { pos: [12, 4], id: 'orc_grunt', star: 1 }
      ],
      boss: null
    },
    {
      stage: 2,
      name: '中路封锁线',
      tierName: '入门',
      starsLabel: '★★☆☆☆',
      tierClass: 'stage-2',
      enemyRace: 'human',
      brief: '敌方已占领中路桥头并架设双圣光箭塔，建议从上下两路包抄拆塔！',
      hpMult: 0.95, dmgMult: 0.89, citadelHpMult: 1.38, enemyCitadelStar: 1,
      startGold: 90, passiveIncome: 13, mineMult: 0.90, targetMines: 2,
      maxUnits: 12, thinkInterval: 1.80, openingDelay: 4.2, extraRedFlip: 1,
      maxStar: 2, upgradeAfter: 6, upgradeChance: 0.24,
      wave1Count: 2, wave2Count: 1, costDiscount: 0.97, killBounty: 14,
      smartPool: true, chestGold: 25,
      extraEnemyTiles: [
        [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [6, 6], [7, 6], [8, 6], [6, 7], [7, 7]
      ],
      openingUnits: [
        { pos: [6, 6], id: 'human_tower', star: 1 },
        { pos: [8, 6], id: 'human_tower', star: 1 },
        { pos: [6, 7], id: 'human_footman', star: 1 },
        { pos: [7, 7], id: 'human_footman', star: 1 },
        { pos: [7, 5], id: 'human_rifleman', star: 1 }
      ],
      boss: null
    },
    {
      stage: 3,
      name: '战歌先锋营',
      tierName: '小 Boss',
      starsLabel: '★★★☆☆',
      tierClass: 'stage-3',
      enemyRace: 'orc',
      brief: '敌方狼骑重兵压制上下两翼、中路放空；Boss「地狱咆哮酋长」亲自督战！',
      hpMult: 1.00, dmgMult: 0.94, citadelHpMult: 1.48, enemyCitadelStar: 1,
      startGold: 100, passiveIncome: 14, mineMult: 0.95, targetMines: 2,
      maxUnits: 13, thinkInterval: 1.65, openingDelay: 4.0, extraRedFlip: 1,
      maxStar: 2, upgradeAfter: 6, upgradeChance: 0.28,
      wave1Count: 2, wave2Count: 2, costDiscount: 0.95, killBounty: 16,
      smartPool: true, chestGold: 25,
      extraEnemyTiles: [
        [7, 1], [6, 1], [5, 1], [6, 2], [5, 2],
        [11, 5], [12, 5], [11, 6], [12, 6], [11, 7], [12, 7]
      ],
      openingUnits: [
        { pos: [12, 1], id: 'orc_mine', star: 1 },
        { pos: [6, 1], id: 'orc_raider', star: 1 },
        { pos: [7, 1], id: 'orc_headhunter', star: 1 },
        { pos: [6, 2], id: 'orc_grunt', star: 1 },
        { pos: [11, 6], id: 'orc_raider', star: 1 },
        { pos: [12, 5], id: 'orc_grunt', star: 1 },
        { pos: [12, 6], id: 'orc_headhunter', star: 1 }
      ],
      boss: {
        bossId: 'grom',
        name: '地狱咆哮酋长',
        sprite: 'orc_grunt',
        raceId: 'orc',
        pos: [8, 3],
        hp: 1680,
        dmg: 96,
        range: 1.25,
        cd: 1.15,
        moveCd: 1.32,
        scale: 1.45,
        proj: 'axe_cleave'
      }
    },
    {
      stage: 4,
      name: '黄金峡谷',
      tierName: '节奏战',
      starsLabel: '★★★☆☆',
      tierClass: 'stage-3',
      enemyRace: 'nightelf',
      brief: '上下路拐角刷新 60 金双倍巨额宝箱！敌方暗夜游侠已抢占边路，速争经济！',
      hpMult: 1.06, dmgMult: 1.00, citadelHpMult: 1.56, enemyCitadelStar: 1,
      startGold: 110, passiveIncome: 15, mineMult: 1.0, targetMines: 2,
      maxUnits: 14, thinkInterval: 1.52, openingDelay: 3.8, extraRedFlip: 1,
      maxStar: 2, upgradeAfter: 5, upgradeChance: 0.34,
      wave1Count: 3, wave2Count: 2, costDiscount: 0.92, killBounty: 18,
      smartPool: true, chestGold: 60,
      extraEnemyTiles: [
        [7, 0], [6, 0], [5, 0], [7, 1], [6, 1], [5, 1], [4, 1], [4, 2],
        [11, 5], [12, 5], [10, 6], [11, 6], [12, 6], [10, 7], [11, 7], [12, 7], [10, 8]
      ],
      openingUnits: [
        { pos: [12, 1], id: 'ne_mine', star: 1 },
        { pos: [5, 1], id: 'ne_archer', star: 1 },
        { pos: [4, 2], id: 'ne_huntress', star: 1 },
        { pos: [6, 1], id: 'ne_treant', star: 1 },
        { pos: [11, 7], id: 'ne_huntress', star: 1 },
        { pos: [12, 6], id: 'ne_archer', star: 1 },
        { pos: [11, 6], id: 'ne_treant', star: 1 }
      ],
      boss: null
    },
    {
      stage: 5,
      name: '瘟疫走廊',
      tierName: '攻坚',
      starsLabel: '★★★☆☆',
      tierClass: 'stage-4',
      enemyRace: 'undead',
      brief: '敌方中路起手双通灵塔与绞肉车毒阵，善用远程集火与大招撕开防线！',
      hpMult: 1.12, dmgMult: 1.06, citadelHpMult: 1.66, enemyCitadelStar: 1,
      startGold: 120, passiveIncome: 16, mineMult: 1.05, targetMines: 3,
      maxUnits: 15, thinkInterval: 1.42, openingDelay: 3.6, extraRedFlip: 2,
      maxStar: 3, upgradeAfter: 5, upgradeChance: 0.36,
      wave1Count: 3, wave2Count: 2, costDiscount: 0.90, killBounty: 20,
      smartPool: true, chestGold: 25,
      extraEnemyTiles: [
        [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [6, 6], [7, 6], [8, 6],
        [6, 7], [7, 7], [8, 7], [6, 8], [7, 8]
      ],
      openingUnits: [
        { pos: [12, 1], id: 'ud_mine', star: 1 },
        { pos: [6, 6], id: 'ud_ziggurat', star: 1 },
        { pos: [8, 6], id: 'ud_ziggurat', star: 1 },
        { pos: [7, 5], id: 'ud_meatwagon', star: 1 },
        { pos: [6, 8], id: 'ud_ghoul', star: 1 },
        { pos: [7, 8], id: 'ud_ghoul', star: 1 },
        { pos: [7, 7], id: 'ud_fiend', star: 1 }
      ],
      boss: null
    },
    {
      stage: 6,
      name: '灰谷古树林',
      tierName: '中期 Boss',
      starsLabel: '★★★★☆',
      tierClass: 'stage-4',
      enemyRace: 'nightelf',
      brief: '敌方主城 ★2 远古之树起步，双守护古树前压；Boss「远古树王」擅长缠绕与群疗！',
      hpMult: 1.18, dmgMult: 1.10, citadelHpMult: 1.55, enemyCitadelStar: 2,
      startGold: 135, passiveIncome: 18, mineMult: 1.10, targetMines: 3,
      maxUnits: 16, thinkInterval: 1.32, openingDelay: 3.4, extraRedFlip: 2,
      maxStar: 3, upgradeAfter: 5, upgradeChance: 0.40,
      wave1Count: 3, wave2Count: 3, costDiscount: 0.88, killBounty: 22,
      smartPool: true, chestGold: 25,
      extraEnemyTiles: [
        [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [7, 1], [6, 1], [11, 5], [12, 5]
      ],
      openingUnits: [
        { pos: [12, 1], id: 'ne_mine', star: 1 },
        { pos: [6, 5], id: 'ne_ancient', star: 1 },
        { pos: [8, 5], id: 'ne_ancient', star: 1 },
        { pos: [7, 1], id: 'ne_archer', star: 2 },
        { pos: [12, 5], id: 'ne_huntress', star: 2 },
        { pos: [7, 4], id: 'ne_treant', star: 1 }
      ],
      boss: {
        bossId: 'treant_king',
        name: '远古树王',
        sprite: 'ne_ancient',
        raceId: 'nightelf',
        pos: [7, 5],
        hp: 2380,
        dmg: 108,
        range: 2.35,
        cd: 1.34,
        moveCd: 1.65,
        scale: 1.45,
        proj: 'arcaneboulder'
      }
    },
    {
      stage: 7,
      name: '铁炉堡炮阵',
      tierName: '强敌',
      starsLabel: '★★★★☆',
      tierClass: 'stage-4',
      enemyRace: 'human',
      brief: '敌方后排起手双迫击炮 + 双圣光塔重火力网，★2 步兵护卫，需升星硬抗推进！',
      hpMult: 1.24, dmgMult: 1.15, citadelHpMult: 1.65, enemyCitadelStar: 2,
      startGold: 145, passiveIncome: 19, mineMult: 1.15, targetMines: 3,
      maxUnits: 17, thinkInterval: 1.22, openingDelay: 3.2, extraRedFlip: 2,
      maxStar: 3, upgradeAfter: 4, upgradeChance: 0.44,
      wave1Count: 3, wave2Count: 3, costDiscount: 0.86, killBounty: 24,
      smartPool: true, chestGold: 25,
      extraEnemyTiles: [
        [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [6, 6], [7, 6], [8, 6],
        [7, 1], [6, 1], [11, 5], [12, 5]
      ],
      openingUnits: [
        { pos: [12, 1], id: 'human_mine', star: 1 },
        { pos: [7, 4], id: 'human_mortar', star: 1 },
        { pos: [8, 4], id: 'human_mortar', star: 1 },
        { pos: [6, 5], id: 'human_tower', star: 1 },
        { pos: [8, 5], id: 'human_tower', star: 1 },
        { pos: [6, 6], id: 'human_footman', star: 2 },
        { pos: [8, 6], id: 'human_footman', star: 2 },
        { pos: [7, 5], id: 'human_rifleman', star: 2 }
      ],
      boss: null
    },
    {
      stage: 8,
      name: '圣光远征军',
      tierName: '精英 Boss',
      starsLabel: '★★★★☆',
      tierClass: 'stage-5',
      enemyRace: 'human',
      brief: '敌方三路 ★2 精锐先头部队全线压进，Boss「圣光大领主」携圣盾与圣锤降临！',
      hpMult: 1.30, dmgMult: 1.20, citadelHpMult: 1.75, enemyCitadelStar: 2,
      startGold: 160, passiveIncome: 21, mineMult: 1.20, targetMines: 3,
      maxUnits: 18, thinkInterval: 1.12, openingDelay: 3.0, extraRedFlip: 2,
      maxStar: 3, upgradeAfter: 4, upgradeChance: 0.48,
      wave1Count: 4, wave2Count: 3, costDiscount: 0.84, killBounty: 26,
      smartPool: true, chestGold: 25,
      extraEnemyTiles: [
        [7, 1], [6, 1], [5, 1], [6, 2],
        [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [6, 6], [7, 6],
        [11, 5], [12, 5], [11, 6], [12, 6], [11, 7]
      ],
      openingUnits: [
        { pos: [12, 1], id: 'human_mine', star: 2 },
        { pos: [6, 1], id: 'human_footman', star: 2 },
        { pos: [7, 1], id: 'human_rifleman', star: 2 },
        { pos: [6, 6], id: 'human_footman', star: 2 },
        { pos: [7, 5], id: 'human_gryphon', star: 2 },
        { pos: [11, 6], id: 'human_footman', star: 2 },
        { pos: [12, 5], id: 'human_rifleman', star: 2 }
      ],
      boss: {
        bossId: 'paladin_lord',
        name: '圣光大领主',
        sprite: 'human_footman',
        raceId: 'human',
        pos: [7, 6],
        hp: 2820,
        dmg: 124,
        range: 1.45,
        cd: 1.12,
        moveCd: 1.32,
        scale: 1.45,
        proj: 'shield_slash'
      }
    },
    {
      stage: 9,
      name: '部落总攻',
      tierName: '极难',
      starsLabel: '★★★★★',
      tierClass: 'stage-5',
      enemyRace: 'orc',
      brief: '敌方已占领全图 35% 领地，★2 主城携三路重兵压境！终战前的逆风地狱试炼！',
      hpMult: 1.38, dmgMult: 1.26, citadelHpMult: 1.90, enemyCitadelStar: 2,
      startGold: 185, passiveIncome: 24, mineMult: 1.25, targetMines: 3,
      maxUnits: 20, thinkInterval: 0.98, openingDelay: 2.6, extraRedFlip: 3,
      maxStar: 3, upgradeAfter: 4, upgradeChance: 0.54,
      wave1Count: 4, wave2Count: 4, costDiscount: 0.80, killBounty: 28,
      smartPool: true, chestGold: 25,
      extraEnemyTiles: [
        [8, 0], [7, 0], [6, 0], [5, 0], [4, 0],
        [7, 1], [6, 1], [5, 1], [4, 1], [3, 1],
        [6, 2], [5, 2], [4, 2], [3, 2], [2, 2], [2, 3], [3, 3],
        [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [6, 6], [7, 6], [8, 6],
        [6, 7], [7, 7], [8, 7], [5, 8], [6, 8], [7, 8], [5, 9], [6, 9],
        [11, 5], [12, 5], [10, 6], [11, 6], [12, 6], [10, 7], [11, 7], [12, 7],
        [10, 8], [11, 8], [12, 8], [10, 9], [11, 9], [12, 9], [11, 10], [12, 10]
      ],
      openingUnits: [
        { pos: [12, 1], id: 'orc_mine', star: 2 },
        { pos: [4, 2], id: 'orc_grunt', star: 2 },
        { pos: [3, 3], id: 'orc_raider', star: 2 },
        { pos: [5, 1], id: 'orc_headhunter', star: 2 },
        { pos: [6, 8], id: 'orc_grunt', star: 2 },
        { pos: [7, 6], id: 'orc_totem', star: 2 },
        { pos: [7, 5], id: 'orc_catapult', star: 2 },
        { pos: [11, 9], id: 'orc_grunt', star: 2 },
        { pos: [10, 8], id: 'orc_raider', star: 2 },
        { pos: [12, 7], id: 'orc_headhunter', star: 2 }
      ],
      boss: null
    },
    {
      stage: 10,
      name: '冰冠王座',
      tierName: '终极压轴',
      starsLabel: '★★★★★+',
      tierClass: 'stage-boss',
      enemyRace: 'undead',
      brief: '终极 Boss「巫妖王 · 阿尔萨斯」坐镇 ★3 黑色城堡！双阶段冰霜与天灾技能，倾尽全力决战！',
      hpMult: 1.48, dmgMult: 1.34, citadelHpMult: 1.95, enemyCitadelStar: 3,
      startGold: 220, passiveIncome: 28, mineMult: 1.32, targetMines: 3,
      maxUnits: 24, thinkInterval: 0.85, openingDelay: 2.2, extraRedFlip: 3,
      maxStar: 3, upgradeAfter: 3, upgradeChance: 0.62,
      wave1Count: 5, wave2Count: 5, costDiscount: 0.76, killBounty: 32,
      smartPool: true, chestGold: 25,
      extraEnemyTiles: [
        [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [6, 6], [7, 6], [8, 6],
        [6, 7], [7, 7], [8, 7],
        [7, 1], [6, 1], [5, 1],
        [11, 5], [12, 5], [11, 6], [12, 6]
      ],
      openingUnits: [
        { pos: [12, 1], id: 'ud_mine', star: 2 },
        { pos: [9, 2], id: 'ud_ziggurat', star: 2 },
        { pos: [10, 3], id: 'ud_ziggurat', star: 2 },
        { pos: [6, 7], id: 'ud_abom', star: 2 },
        { pos: [6, 6], id: 'ud_fiend', star: 2 },
        { pos: [8, 6], id: 'ud_fiend', star: 2 },
        { pos: [6, 1], id: 'ud_ghoul', star: 2 },
        { pos: [11, 6], id: 'ud_ghoul', star: 2 }
      ],
      boss: {
        bossId: 'lich_king',
        name: '巫妖王 · 阿尔萨斯',
        sprite: 'ud_skeleton',
        raceId: 'undead',
        pos: [7, 6],
        hp: 4250,
        dmg: 148,
        range: 2.05,
        cd: 1.08,
        moveCd: 1.42,
        scale: 1.55,
        proj: 'frost_ray'
      }
    }
  ];

  function getStageConfig(stageNum) {
    const idx = Math.max(1, Math.min(MAX_STAGE, Math.floor(stageNum || 1))) - 1;
    return CAMPAIGN_STAGES[idx];
  }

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
    redFlip() { this.tone(240, 0.14, 'sawtooth', 0.05, 140); },
    warn() {
      this.tone(220, 0.22, 'sawtooth', 0.10, 180);
      setTimeout(() => this.tone(280, 0.28, 'sawtooth', 0.11, 160), 180);
    },
    victory() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.22, 'triangle', 0.12), i * 110));
    },
    ultimate() {
      this.tone(330, 0.14, 'sawtooth', 0.08, 660);
      setTimeout(() => this.tone(523, 0.18, 'triangle', 0.09, 880), 90);
      setTimeout(() => this.tone(784, 0.26, 'sine', 0.09, 1046), 190);
    },
    defeat() {
      const notes = [330, 294, 247, 196];
      notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.25, 'sawtooth', 0.08), i * 130));
    }
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        const ws = Number(data.winStreak) || 0;
        const stage = Math.max(1, Math.min(MAX_STAGE, Number(data.stage) || (ws + 1) || 1));
        const maxUnlockedStage = Math.max(stage, Math.min(MAX_STAGE, Number(data.maxUnlockedStage) || stage));
        const clearedStages = Array.isArray(data.clearedStages)
          ? data.clearedStages.map(Number).filter((n) => n >= 1 && n <= MAX_STAGE)
          : [];
        return {
          winStreak: ws,
          matchesPlayed: Number(data.matchesPlayed) || 0,
          raceId: RACES[data.raceId] ? data.raceId : 'human',
          muted: !!data.muted,
          stage,
          maxUnlockedStage,
          clearedStages
        };
      }
    } catch (e) {}
    return { winStreak: 0, matchesPlayed: 0, raceId: 'human', muted: false, stage: 1, maxUnlockedStage: 1, clearedStages: [] };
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
    currentStage: 1,
    retryStage: null,
    stageCfg: getStageConfig(1),
    autoBuy: false,
    autoTimer: 0,
    elapsed: 0,
    gold: 160,
    enemyGold: 115,
    totalSummons: 0,
    totalDamage: 0,
    kills: 0,
    playerDeaths: 0,
    redFlips: 0,
    enemyUpgrades: 0,
    counterWavesTriggered: 0,
    counterWave65: false,
    counterWave30: false,
    tiles: [],
    sortedTiles: [],
    tileMap: new Map(),
    obstacleIslands: [],
    hexR: 34,
    isoY: 0.86,
    boardBounds: null,
    minimapRect: null,
    cam: { zoom: 1, panX: 0, panY: 0, fitZoom: 0.46 },
    canvasW: 390,
    canvasH: 640,
    projectiles: [],
    vfx: [],
    delayedShots: [],
    particles: [],
    floatingTexts: [],
    blizzardZones: [],
    starfallBeams: [],
    plaguePools: [],
    bossTelegraphs: [],
    stageBannerTimer: 0,
    bossKilled: false,
    stageModalReturnPhase: null,
    ultEnergy: 0,
    ultReadyHold: 0,
    ultCasts: 0,
    bloodlustTimer: 0,
    enemyOpeningDelay: 4.5,
    enemySkeletonRaiseCd: 0,
    shieldsGranted: 0,
    frenzyHits: 0,
    ancientMoves: 0,
    dodgesCount: 0,
    blightHeals: 0,
    plagueTicks: 0,
    shake: 0,
    enemyDecisionTimer: 1.4,
    enemyLaneCursor: 0,
    fireworkTimer: 0,
    lastSynergyLv: 0,
    nextUid: 1,

    getBlindBoxCost() {
      let alive = 0;
      for (const t of this.tiles) {
        if (t.unit && t.unit.team === 'player' && !t.unit.isCitadel) alive++;
      }
      const race = RACES[this.playerRaceId];
      const curve = (race && race.boxCurve) || [25, 45, 70, 100, 140, 180, 230];
      if (alive < 2) return curve[0];
      if (alive < 4) return curve[1];
      if (alive < 7) return curve[2];
      if (alive < 11) return curve[3];
      if (alive < 15) return curve[4];
      if (alive < 20) return curve[5];
      return curve[6];
    },

    isFrontlineHex(tile) {
      if (!tile || tile.owner !== 'player' || tile.unit) return false;
      for (const nb of getNeighbors(tile)) {
        if (nb.obstacle) continue;
        if (nb.owner !== 'player') return true;
      }
      for (const t of this.tiles) {
        if ((t.owner === 'enemy' || (t.unit && t.unit.team === 'enemy')) && hexDist(tile, t) <= 2) {
          return true;
        }
      }
      return false;
    },

    getTileSummonCost(tile) {
      const base = this.getBlindBoxCost();
      if (this.isFrontlineHex(tile)) {
        return Math.round((base * 1.15) / 5) * 5;
      }
      return base;
    },

    getUnitUpgradeCost(unit) {
      if (!unit || unit.star >= 3) return 9999;
      const arr = unit.upgradeCost || (unit.isCitadel ? [160, 320] : [110, 235]);
      return arr[unit.star - 1] || 235;
    },

    canTileRollMine(tile, team) {
      if (!tile) return false;
      const ownCit = team === 'player' ? tileAtColRow(P_CIT[0], P_CIT[1]) : tileAtColRow(E_CIT[0], E_CIT[1]);
      const oppCit = team === 'player' ? tileAtColRow(E_CIT[0], E_CIT[1]) : tileAtColRow(P_CIT[0], P_CIT[1]);
      const enemyTeam = team === 'player' ? 'enemy' : 'player';
      if (!ownCit || !oppCit) return false;
      if (hexDist(tile, ownCit) > 4) return false;
      if (hexDist(tile, oppCit) < 7) return false;
      if (tile.obstacle) return false;
      for (const nb of getNeighbors(tile)) {
        if (nb.obstacle) continue;
        if (nb.owner === enemyTeam) return false;
        if (nb.unit && nb.unit.team === enemyTeam) return false;
      }
      if (team === 'player' && this.isFrontlineHex(tile)) return false;
      return true;
    },

    getEnemyDeployCost() {
      let alive = 0;
      for (const t of this.tiles) {
        if (t.unit && t.unit.team === 'enemy' && !t.unit.isCitadel && t.unit.kind !== 'mine') alive++;
      }
      let base = 55;
      if (alive < 4) base = 45;
      else if (alive < 7) base = 65;
      else if (alive < 11) base = 90;
      else if (alive < 15) base = 120;
      else base = 155;
      return Math.round(base * (this.stageCfg ? this.stageCfg.costDiscount : 1));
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
    btnResetView: document.getElementById('btn-reset-view'),
    toastLayer: document.getElementById('toast-layer'),
    btnPause: document.getElementById('btn-pause'),
    btnInfo: document.getElementById('btn-info'),
    btnSound: document.getElementById('btn-sound'),
    stagePill: document.getElementById('stage-pill'),
    playerEmblem: document.getElementById('player-emblem'),
    playerRaceLabel: document.getElementById('player-race-label'),
    playerHexCount: document.getElementById('player-hex-count'),
    playerHpBar: document.getElementById('player-hp-bar'),
    enemyEmblem: document.getElementById('enemy-emblem'),
    enemyRaceLabel: document.getElementById('enemy-race-label'),
    enemyHexCount: document.getElementById('enemy-hex-count'),
    enemyHpBar: document.getElementById('enemy-hp-bar'),
    synergyText: document.getElementById('synergy-text'),
    enemySynergyPill: document.getElementById('enemy-synergy-pill'),
    enemySynergyText: document.getElementById('enemy-synergy-text'),
    streakPill: document.getElementById('streak-pill'),
    streakNum: document.getElementById('streak-num'),
    goldValue: document.getElementById('gold-value'),
    goldRate: document.getElementById('gold-rate'),
    btnUltimate: document.getElementById('btn-ultimate'),
    ultFill: document.getElementById('ult-fill'),
    ultIcon: document.getElementById('ult-icon'),
    ultName: document.getElementById('ult-name'),
    ultPct: document.getElementById('ult-pct'),
    btnSwitchRace: document.getElementById('btn-switch-race'),
    bottomRaceIcon: document.getElementById('bottom-race-icon'),
    bottomRaceName: document.getElementById('bottom-race-name'),
    btnAuto: document.getElementById('btn-auto'),
    raceModal: document.getElementById('race-modal'),
    raceGrid: document.getElementById('race-grid'),
    startStageVal: document.getElementById('start-stage-val'),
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
    btnResultRace: document.getElementById('btn-result-race'),
    btnResultStages: document.getElementById('btn-result-stages'),
    btnPauseStages: document.getElementById('btn-pause-stages'),
    resultCard: document.getElementById('result-card'),
    resultShield: document.getElementById('result-shield'),
    bossHudBar: document.getElementById('boss-hud-bar'),
    bossHudName: document.getElementById('boss-hud-name'),
    bossHudPhase: document.getElementById('boss-hud-phase'),
    bossHudHpText: document.getElementById('boss-hud-hp-text'),
    bossHudHpFill: document.getElementById('boss-hud-hp-fill'),
    bossHudSkill: document.getElementById('boss-hud-skill'),
    stageBanner: document.getElementById('stage-banner'),
    stageBannerTitle: document.getElementById('stage-banner-title'),
    stageBannerBoss: document.getElementById('stage-banner-boss'),
    stageBannerBrief: document.getElementById('stage-banner-brief'),
    stageModal: document.getElementById('stage-modal'),
    stageModalSub: document.getElementById('stage-modal-sub'),
    stageList: document.getElementById('stage-list'),
    btnCloseStage: document.getElementById('btn-close-stage')
  };

  const ctx = dom.canvas.getContext('2d');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const fireworks = [];

  function showToast(msg, isWarn) {
    const el = document.createElement('div');
    el.className = 'toast-msg' + (isWarn ? ' toast-warn' : '');
    el.textContent = msg;
    dom.toastLayer.appendChild(el);
    setTimeout(() => el.remove(), isWarn ? 2550 : 1950);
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

  // Population includes every combat unit, mine and tower; citadels are excluded.
  // Undead skeletons also count. Only skeleton summons may use up to 3 extra slots,
  // preserving the Undead passive and ultimate while keeping the army bounded.
  const POP_CAPS = [12, 18, 24];
  const SKELETON_POP_BUFFER = 3;

  function getPopulation(team) {
    let pop = 0, skeletons = 0, star = 1;
    for (const t of state.tiles) {
      const u = t.unit;
      if (!u || u.team !== team) continue;
      if (u.isCitadel) {
        star = u.star || 1;
        continue;
      }
      if (u.isBoss) continue;
      pop++;
      if (u.id === 'ud_skeleton') skeletons++;
    }
    const cap = POP_CAPS[Math.max(1, Math.min(3, star)) - 1];
    return { pop, cap, star, skeletons, regular: pop - skeletons, bonus: SKELETON_POP_BUFFER };
  }

  function hasPopulationRoom(team) {
    const p = getPopulation(team);
    return p.pop < p.cap;
  }

  function hasSkeletonRoom(team) {
    const p = getPopulation(team);
    return p.pop < p.cap + SKELETON_POP_BUFFER;
  }

  function tryUpgradeEnemyCitadel() {
    const t = tileAtColRow(E_CIT[0], E_CIT[1]);
    const u = t && t.unit;
    if (!u || !u.isCitadel || u.team !== 'enemy' || u.star >= 3) return false;
    const cost = state.getUnitUpgradeCost(u);
    if (state.enemyGold < cost) return false;
    state.enemyGold -= cost;
    u.star++;
    const oldMax = u.maxHp;
    u.maxHp = Math.round(u.maxHp * 1.45);
    u.hp = Math.min(u.maxHp, u.hp + Math.round((u.maxHp - oldMax) + oldMax * 0.20));
    u.dmg = Math.round(u.dmg * 1.45);
    u.range = +(u.range + 0.45).toFixed(2);
    if (u.citadelIncome && u.citadelIncome[u.star - 1]) u.income = u.citadelIncome[u.star - 1];
    if (u.tierNames && u.tierNames[u.star - 1]) u.name = u.tierNames[u.star - 1];
    u.spawnAnim = 1;
    state.enemyUpgrades++;
    spawnBurst(t.x, t.y - 10, '#ff5252', 20, 82, true);
    addFloatingText(t.x, t.y - 30, '敌军主城 ★' + u.star + '!', '#ffaaa0', 14);
    return true;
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
      tier: def.tier || 1,
      tierNames: def.tierNames ? def.tierNames.slice() : null,
      upgradeCost: def.upgradeCost ? def.upgradeCost.slice() : (isCitadel ? [160, 320] : [110, 235]),
      citadelIncome: def.citadelIncome ? def.citadelIncome.slice() : (isCitadel ? [6, 14, 24] : null),
      income: isCitadel ? ((def.citadelIncome && def.citadelIncome[0]) || 6) : (def.income || 0),
      incomeTimer: 0.8 + Math.random() * 0.6,
      aoe: def.aoe || 0,
      bounce: def.bounce || 0,
      cleave: def.cleave || 0,
      pierce: def.pierce || 0,
      shieldBash: !!def.shieldBash,
      twinBurst: !!def.twinBurst,
      chainSpark: !!def.chainSpark,
      ensnare: !!def.ensnare,
      dualHit: !!def.dualHit,
      poison: !!def.poison,
      slow: def.slow || 0,
      slowDuration: def.slowDuration || 2.0,
      plague: !!def.plague,
      vsBuilding: def.vsBuilding || 1,
      proj: def.proj || 'arrow',
      shield: 0,
      maxShield: 0,
      shieldAuraTimer: 1.2 + Math.random() * 0.8,
      isFrenzy: false,
      blightHealVisTimer: 1.2,
      sprite: def.sprite || '',
      spawnAnim: 1,
      atkAnim: 0,
      hitFlash: 0,
      slowTimer: 0,
      ensnareTimer: 0,
      stunTimer: 0,
      freezeTimer: 0,
      rootTimer: 0,
      rootTickTimer: 0,
      bossShieldTimer: 0,
      bossBloodlustTimer: 0,
      bossFrostArmor: false,
      poisonTimer: 0,
      poisonTickTimer: 0,
      poisonDmg: 0,
      poisonTeam: null,
      // Siege machines march slowly until an enemy enters their attack range.
      // Slightly brisker step cadence (+18% speed) for the spacious 13x22 map.
      canMove: !isCitadel && (def.kind === 'siege' || !!def.canMove),
      moveCd: +((!isCitadel && def.kind === 'siege' ? 1.75 : (def.moveCd || 1.2)) * 0.82).toFixed(3),
      moveTimer: 0.45 + Math.random() * 0.4,
      moveFromX: 0,
      moveFromY: 0,
      moveProgress: 1,
      lastTileKey: '',
      lastStepTick: -1,
      facingAngle: team === 'player' ? -Math.PI / 4 : (3 * Math.PI) / 4,
      animOffset: Math.random() * 6.28
    };
  }

  function createScaledEnemyUnit(def, raceId, cfg, starLevel) {
    const u = createUnitFromDef(def, 'enemy', raceId, false);
    if (u.kind !== 'mine') {
      u.hp = Math.round(u.hp * cfg.hpMult);
      u.maxHp = u.hp;
      u.dmg = Math.round(u.dmg * cfg.dmgMult);
    } else {
      u.hp = Math.round(u.hp * Math.max(1, cfg.hpMult * 0.95));
      u.maxHp = u.hp;
    }
    const targetStar = Math.min(cfg.maxStar, starLevel || 1);
    while (u.star < targetStar) {
      u.star++;
      const hpM = u.star === 2 ? 1.62 : 1.52;
      const dmgM = u.star === 2 ? 1.50 : 1.45;
      u.maxHp = Math.round(u.maxHp * hpM);
      u.hp = u.maxHp;
      u.dmg = Math.round(u.dmg * dmgM);
    }
    return u;
  }

  function createBossUnit(bossCfg) {
    const u = createUnitFromDef({
      id: 'boss_' + bossCfg.bossId,
      name: bossCfg.name,
      kind: 'melee',
      tier: 3,
      hp: bossCfg.hp,
      dmg: bossCfg.dmg,
      range: bossCfg.range,
      cd: bossCfg.cd,
      canMove: true,
      moveCd: bossCfg.moveCd,
      proj: bossCfg.proj || 'axe_cleave',
      sprite: bossCfg.sprite
    }, 'enemy', bossCfg.raceId, false);
    u.star = 3;
    u.isBoss = true;
    u.bossId = bossCfg.bossId;
    u.bossName = bossCfg.name;
    u.bossScale = bossCfg.scale || 1.45;
    u.bossPhase = 1;
    u.bossEnraged = false;
    u.bossSkillCd1 = bossCfg.bossId === 'lich_king' ? 4.0 : 4.5;
    u.bossSkillCd2 = bossCfg.bossId === 'treant_king' ? 9.5 : (bossCfg.bossId === 'paladin_lord' ? 6.0 : 7.0);
    u.bossCasting = null;
    u.bossShieldTimer = 0;
    u.bossBloodlustTimer = 0;
    u.bossFrostArmor = false;
    return u;
  }

  function findActiveBossTile() {
    for (const t of state.tiles) {
      if (t.unit && t.unit.isBoss && t.unit.hp > 0) return t;
    }
    return null;
  }

  function showStageBanner(cfg) {
    if (!dom.stageBanner || !cfg) return;
    dom.stageBannerTitle.textContent = '第 ' + cfg.stage + ' / ' + MAX_STAGE + ' 关 · ' + cfg.name;
    dom.stageBannerBrief.textContent = cfg.brief || '';
    if (dom.stageBannerBoss) {
      dom.stageBannerBoss.classList.toggle('hidden', !cfg.boss);
      if (cfg.boss) dom.stageBannerBoss.textContent = '👑 BOSS · ' + cfg.boss.name;
    }
    dom.stageBanner.classList.toggle('boss-banner', !!cfg.boss);
    dom.stageBanner.classList.remove('hidden', 'fading');
    state.stageBannerTimer = 2.6;
  }

  function spawnBossTelegraph(cfg) {
    state.bossTelegraphs.push({
      id: state.nextUid++,
      kind: cfg.kind,
      x: cfg.x,
      y: cfg.y,
      tile: cfg.tile,
      radiusHex: cfg.radiusHex || 2,
      radiusPx: (cfg.radiusHex || 2) * state.hexR * 1.48,
      color: cfg.color || '#ef4444',
      label: cfg.label || '',
      timer: cfg.duration || 1.2,
      maxTimer: cfg.duration || 1.2,
      bossUid: cfg.bossUid || 0,
      onResolve: cfg.onResolve
    });
  }

  function findDensestPlayerCluster(fallbackTile, radiusHex) {
    const pTiles = state.tiles.filter((t) => t.unit && t.unit.team === 'player' && !t.unit.isCitadel);
    if (!pTiles.length) {
      const pCit = tileAtColRow(P_CIT[0], P_CIT[1]);
      return (pCit && pCit.unit) ? pCit : fallbackTile;
    }
    let best = pTiles[0];
    let bestScore = -1;
    for (const cand of pTiles) {
      let score = 0;
      for (const other of pTiles) {
        if (hexDist(cand, other) <= radiusHex) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    return best;
  }

  function triggerLichKingPhase2(bossTile, boss) {
    if (!boss || boss.bossPhase >= 2) return;
    boss.bossPhase = 2;
    boss.bossEnraged = true;
    boss.bossFrostArmor = true;
    state.shake = Math.max(state.shake, 1.0);
    spawnBurst(bossTile.x, bossTile.y - 10, '#38bdf8', 26, 98, true);
    spawnVfx({ kind: 'boss_frost_nova', x: bossTile.x, y: bossTile.y, radius: state.hexR * 3.0, life: 0.55, maxLife: 0.55 });
    showToast('👑 巫妖王进入 P2 · 天灾降临！冰霜护甲激活！', true);
    addFloatingText(bossTile.x, bossTile.y - 36, '❄️ P2 天灾降临!', '#67e8f9', 15);

    // Spawn 6 empowered Undead raiders across Top, Mid, and Bot lanes on valid walkable empty hexes
    const laneAnchors = [
      { lane: 'top', id: 'ud_ghoul', preferred: [[5, 1], [6, 1], [4, 2], [7, 1], [3, 3], [2, 4]] },
      { lane: 'top', id: 'ud_skeleton', preferred: [[6, 2], [5, 2], [7, 0], [4, 1], [2, 5], [1, 6]] },
      { lane: 'mid', id: 'ud_ghoul', preferred: [[6, 7], [7, 7], [6, 8], [7, 8], [5, 8], [6, 9]] },
      { lane: 'mid', id: 'ud_skeleton', preferred: [[7, 6], [8, 6], [6, 6], [7, 5], [5, 9], [6, 10]] },
      { lane: 'bot', id: 'ud_ghoul', preferred: [[11, 6], [12, 6], [11, 7], [12, 7], [10, 8], [11, 8]] },
      { lane: 'bot', id: 'ud_skeleton', preferred: [[10, 7], [11, 5], [12, 5], [10, 6], [12, 8], [11, 9]] }
    ];
    const udRace = RACES.undead;
    const ghoulDef = udRace.units.find((x) => x.id === 'ud_ghoul');
    for (const sp of laneAnchors) {
      let spot = null;
      for (const c of sp.preferred) {
        const t = tileAtColRow(c[0], c[1]);
        if (t && !t.obstacle && !t.unit) {
          spot = t;
          break;
        }
      }
      if (!spot) {
        spot = state.tiles.find((t) => !t.obstacle && !t.unit && t.lane === sp.lane && t.owner !== 'player')
          || state.tiles.find((t) => !t.obstacle && !t.unit && t.owner === 'enemy');
      }
      if (spot) {
        const def = sp.id === 'ud_skeleton' ? SKELETON_UNIT : ghoulDef;
        if (def) {
          spot.unit = createScaledEnemyUnit(def, 'undead', state.stageCfg, 2);
          spawnVfx({ kind: 'boss_scourge', x: spot.x, y: spot.y, life: 0.45, maxLife: 0.45 });
          spawnBurst(spot.x, spot.y - 6, '#a855f7', 10, 54, false);
        }
      }
    }
  }

  function updateBossSkills(tile, boss, dt) {
    if (!boss || !boss.isBoss || boss.hp <= 0) return;
    if (boss.stunTimer > 0 || boss.freezeTimer > 0) return;

    if (boss.bossCasting) {
      boss.bossCasting.timer = Math.max(0, boss.bossCasting.timer - dt);
      if (boss.bossCasting.timer <= 0) boss.bossCasting = null;
    }

    const cdRate = (boss.bossId === 'lich_king' && boss.bossPhase >= 2) ? 1.333 : 1.0;
    boss.bossSkillCd1 -= dt * cdRate;
    boss.bossSkillCd2 -= dt * cdRate;

    if (boss.bossId === 'grom') {
      // Skill 1: Whirlwind (every 9s, 1.2s red ground warning ring)
      if (boss.bossSkillCd1 <= 0) {
        boss.bossSkillCd1 = 9.0;
        boss.bossCasting = { name: '⚠️ 旋风斩蓄力中！', timer: 1.2 };
        spawnBossTelegraph({
          kind: 'whirlwind',
          x: tile.x,
          y: tile.y,
          tile,
          radiusHex: 2.0,
          color: '#ef4444',
          label: '⚠️ 旋风斩',
          duration: 1.2,
          bossUid: boss.uid,
          onResolve: () => {
            const cur = findActiveBossTile();
            if (!cur || !cur.unit || cur.unit.uid !== boss.uid) return;
            spawnVfx({ kind: 'boss_whirlwind', x: cur.x, y: cur.y, radius: state.hexR * 2.5, life: 0.42, maxLife: 0.42 });
            spawnBurst(cur.x, cur.y - 8, '#ef4444', 18, 86, true);
            state.shake = Math.max(state.shake, 0.55);
            addFloatingText(cur.x, cur.y - 30, '🌀 旋风斩!', '#fca5a5', 14);
            for (const t of state.tiles) {
              if (t.unit && t.unit.team === 'player' && hexDist(cur, t) <= 2.1) {
                applyDamage(t, 140, 'enemy', 'orc', { vsBuilding: 1.1 });
              }
            }
          }
        });
      }
    } else if (boss.bossId === 'treant_king') {
      // Skill 1: Entangling Roots (every 10s, roots up to 3 frontline player units for 2.5s)
      if (boss.bossSkillCd1 <= 0) {
        boss.bossSkillCd1 = 10.0;
        const pUnits = state.tiles
          .filter((t) => t.unit && t.unit.team === 'player' && !t.unit.isCitadel)
          .sort((a, b) => hexDist(tile, a) - hexDist(tile, b))
          .slice(0, 3);
        if (pUnits.length > 0) {
          boss.bossCasting = { name: '🌿 施放：纠缠根须！', timer: 1.4 };
          addFloatingText(tile.x, tile.y - 30, '🌿 纠缠根须!', '#86efac', 14);
          for (const pt of pUnits) {
            pt.unit.rootTimer = Math.max(pt.unit.rootTimer || 0, 2.5);
            pt.unit.rootTickTimer = 0.5;
            spawnBurst(pt.x, pt.y - 4, '#22c55e', 10, 46, false);
            addFloatingText(pt.x, pt.y - 22, '纠缠!', '#86efac', 11);
          }
        }
      }
      // Skill 2: Tranquility (every 16s, heals self + nearby enemies in range 3)
      if (boss.bossSkillCd2 <= 0) {
        boss.bossSkillCd2 = 16.0;
        boss.bossCasting = { name: '✨ 施放：宁静之雨！', timer: 1.8 };
        spawnVfx({ kind: 'boss_tranquility', x: tile.x, y: tile.y, radius: state.hexR * 3.1, life: 0.65, maxLife: 0.65 });
        addFloatingText(tile.x, tile.y - 32, '✨ 宁静之雨!', '#4ade80', 14);
        for (const t of state.tiles) {
          if (t.unit && t.unit.team === 'enemy' && hexDist(tile, t) <= 3.1) {
            const heal = Math.round(t.unit.maxHp * (t.unit.isBoss ? 0.14 : 0.22));
            t.unit.hp = Math.min(t.unit.maxHp, t.unit.hp + heal);
            spawnBurst(t.x, t.y - 8, '#4ade80', 6, 36, false);
            addFloatingText(t.x, t.y - 20, '+' + heal, '#86efac', 11);
          }
        }
      }
    } else if (boss.bossId === 'paladin_lord') {
      // Skill 1: Consecration Hammer (every 11s, 1.2s golden ring on densest player cluster -> AoE + 1.5s stun)
      if (boss.bossSkillCd1 <= 0) {
        boss.bossSkillCd1 = 11.0;
        const targetCenter = findDensestPlayerCluster(tile, 2.0);
        if (targetCenter) {
          boss.bossCasting = { name: '⚡ 奉献圣锤蓄力中！', timer: 1.2 };
          spawnBossTelegraph({
            kind: 'hammer',
            x: targetCenter.x,
            y: targetCenter.y,
            tile: targetCenter,
            radiusHex: 2.0,
            color: '#facc15',
            label: '⚠️ 奉献圣锤',
            duration: 1.2,
            bossUid: boss.uid,
            onResolve: () => {
              spawnVfx({ kind: 'boss_hammer', x: targetCenter.x, y: targetCenter.y, radius: state.hexR * 2.4, life: 0.45, maxLife: 0.45 });
              spawnBurst(targetCenter.x, targetCenter.y - 8, '#facc15', 18, 78, true);
              state.shake = Math.max(state.shake, 0.5);
              addFloatingText(targetCenter.x, targetCenter.y - 30, '🔨 奉献圣锤!', '#fde047', 14);
              for (const t of state.tiles) {
                if (t.unit && t.unit.team === 'player' && hexDist(targetCenter, t) <= 2.1) {
                  applyDamage(t, 165, 'enemy', 'human', { vsBuilding: 1.0 });
                  if (t.unit && !t.unit.isCitadel) {
                    t.unit.stunTimer = Math.max(t.unit.stunTimer || 0, 1.5);
                    addFloatingText(t.x, t.y - 24, '眩晕!', '#fde047', 11);
                  }
                }
              }
            }
          });
        }
      }
      // Skill 2: Divine Shield (every 14s, 3.5s golden bubble reducing damage by 75%)
      if (boss.bossSkillCd2 <= 0) {
        boss.bossSkillCd2 = 14.0;
        boss.bossShieldTimer = 3.5;
        boss.bossCasting = { name: '🛡️ 圣盾术激活（减伤75%）', timer: 3.5 };
        spawnBurst(tile.x, tile.y - 10, '#fde047', 16, 65, true);
        addFloatingText(tile.x, tile.y - 32, '🛡️ 圣盾术!', '#fef08a', 14);
      }
    } else if (boss.bossId === 'lich_king') {
      // Skill 1: Frost Nova (every 9s / 6.75s in P2, 1.2s icy blue warning ring -> 2.2s freeze + burst)
      if (boss.bossSkillCd1 <= 0) {
        boss.bossSkillCd1 = 9.0;
        const nearP = state.tiles.some((t) => t.unit && t.unit.team === 'player' && hexDist(tile, t) <= 2.4);
        const center = nearP ? tile : findDensestPlayerCluster(tile, 2.2);
        if (center) {
          boss.bossCasting = { name: '❄️ 冰霜新星蓄力中！', timer: 1.2 };
          spawnBossTelegraph({
            kind: 'frost_nova',
            x: center.x,
            y: center.y,
            tile: center,
            radiusHex: 2.2,
            color: '#38bdf8',
            label: '⚠️ 冰霜新星',
            duration: 1.2,
            bossUid: boss.uid,
            onResolve: () => {
              spawnVfx({ kind: 'boss_frost_nova', x: center.x, y: center.y, radius: state.hexR * 2.8, life: 0.50, maxLife: 0.50 });
              spawnBurst(center.x, center.y - 8, '#7dd3fc', 20, 88, true);
              state.shake = Math.max(state.shake, 0.55);
              addFloatingText(center.x, center.y - 30, '❄️ 冰霜新星!', '#bae6fd', 14);
              for (const t of state.tiles) {
                if (t.unit && t.unit.team === 'player' && hexDist(center, t) <= 2.25) {
                  applyDamage(t, 180, 'enemy', 'undead', { vsBuilding: 0.85, slow: 0.4, slowDuration: 2.4 });
                  if (t.unit && !t.unit.isCitadel) {
                    t.unit.freezeTimer = Math.max(t.unit.freezeTimer || 0, 2.2);
                    addFloatingText(t.x, t.y - 24, '冻结!', '#7dd3fc', 11);
                  }
                }
              }
            }
          });
        }
      }
      // Skill 2: Death & Decay (every 12s / 9s in P2, 4s dark-purple necrotic pool dealing % maxHp/s)
      if (boss.bossSkillCd2 <= 0) {
        boss.bossSkillCd2 = 12.0;
        const center = findDensestPlayerCluster(tile, 1.8);
        if (center) {
          boss.bossCasting = { name: '💀 施放：死亡凋零！', timer: 1.8 };
          state.plaguePools.push({
            tileKey: center.key,
            x: center.x,
            y: center.y,
            timer: 4.0,
            maxTimer: 4.0,
            tickTimer: 0.45,
            team: 'enemy',
            dmg: 32,
            isNecrotic: true,
            pctDmg: 0.045
          });
          spawnBurst(center.x, center.y - 6, '#a855f7', 16, 62, true);
          addFloatingText(center.x, center.y - 28, '💀 死亡凋零!', '#d8b4fe', 14);
        }
      }
    }
  }

  function buildBoard() {
    state.tiles = [];
    state.tileMap.clear();
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const mark = (MAP_ROWS[row] || '')[col] || '.';
        if (mark === '.') continue;
        const { q, r } = offsetToAxial(col, row);
        const obstacle = mark === '#';
        const chest = mark === 'C';
        const lane = obstacle ? 'wall'
          : mark === 'T' ? 'top'
          : mark === 'B' ? 'bot'
          : mark === 'M' ? 'mid'
          : chest ? (row < ROWS / 2 ? 'top' : 'bot')
          : 'base';
        const tile = {
          col,
          row,
          q,
          r,
          key: q + ',' + r,
          owner: obstacle ? 'obstacle' : 'neutral',
          obstacle,
          lane,
          chest,
          chestClaimed: { player: false, enemy: false },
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

    // Group impassable jungle hexes into continuous islands for cohesive terrain art
    const seen = new Set();
    const islands = [];
    for (const t of state.tiles) {
      if (!t.obstacle || seen.has(t.key)) continue;
      const comp = [];
      const queue = [t];
      seen.add(t.key);
      while (queue.length > 0) {
        const cur = queue.shift();
        comp.push(cur);
        for (const nb of getNeighbors(cur)) {
          if (nb.obstacle && !seen.has(nb.key)) {
            seen.add(nb.key);
            queue.push(nb);
          }
        }
      }
      comp.sort((a, b) => a.row - b.row || a.col - b.col);
      islands.push(comp);
    }
    state.obstacleIslands = islands;

    layoutBoard();
  }

  function updateResetBtnLabel() {
    if (!dom.btnResetView) return;
    const cam = state.cam;
    const isFull = cam.zoom <= (cam.fitZoom || 0.46) * 1.12;
    dom.btnResetView.textContent = isFull ? '🔍 基地' : '🗺️ 全图';
    dom.btnResetView.title = isFull ? '回到我方基地视角' : '切换全图总览';
  }

  function clampCamera() {
    const cam = state.cam;
    const minZoom = cam.fitZoom || 0.45;
    cam.zoom = Math.max(minZoom, Math.min(2.2, cam.zoom || 1));

    const w = state.canvasW;
    const h = state.canvasH;
    const b = state.boardBounds;
    if (!b) {
      cam.panX = 0;
      cam.panY = 0;
      updateResetBtnLabel();
      return;
    }

    const padX = 34;
    const padY = 44;
    const visHalfW = w / (2 * cam.zoom);
    const visHalfH = h / (2 * cam.zoom);
    const boardHalfW = b.width / 2 + padX;
    const boardHalfH = b.height / 2 + padY;

    if (boardHalfW <= visHalfW) {
      cam.panX = (w / 2 - b.cx) * cam.zoom;
    } else {
      const minCenterX = b.cx - (boardHalfW - visHalfW);
      const maxCenterX = b.cx + (boardHalfW - visHalfW);
      let curCenterX = w / 2 - cam.panX / cam.zoom;
      curCenterX = Math.max(minCenterX, Math.min(maxCenterX, curCenterX));
      cam.panX = (w / 2 - curCenterX) * cam.zoom;
    }

    if (boardHalfH <= visHalfH) {
      cam.panY = (h / 2 - b.cy) * cam.zoom;
    } else {
      const minCenterY = b.cy - (boardHalfH - visHalfH);
      const maxCenterY = b.cy + (boardHalfH - visHalfH);
      let curCenterY = h / 2 - cam.panY / cam.zoom;
      curCenterY = Math.max(minCenterY, Math.min(maxCenterY, curCenterY));
      cam.panY = (h / 2 - curCenterY) * cam.zoom;
    }

    updateResetBtnLabel();
  }

  function panToWorld(wx, wy, targetZoom) {
    const w = state.canvasW;
    const h = state.canvasH;
    if (targetZoom != null) state.cam.zoom = targetZoom;
    state.cam.panX = (w / 2 - wx) * state.cam.zoom;
    state.cam.panY = (h / 2 - wy) * state.cam.zoom;
    clampCamera();
  }

  function focusPlayerBase() {
    const pCit = tileAtColRow(P_CIT[0], P_CIT[1]);
    if (pCit) {
      // Uncrowded default 1.0x view centered on Player base + lower-mid lane entrances
      panToWorld(pCit.x + state.hexR * 3.1, pCit.y - state.hexR * 3.5, 1.0);
    } else {
      state.cam.zoom = 1.0;
      state.cam.panX = 0;
      state.cam.panY = 0;
      clampCamera();
    }
  }

  function showFullMap() {
    const b = state.boardBounds;
    const fz = state.cam.fitZoom || 0.46;
    if (b) {
      panToWorld(b.cx, b.cy, fz);
    } else {
      state.cam.zoom = fz;
      state.cam.panX = 0;
      state.cam.panY = 0;
      clampCamera();
    }
  }

  function resetCamera() {
    focusPlayerBase();
  }

  function toggleFullMapView() {
    const cam = state.cam;
    if (cam.zoom <= (cam.fitZoom || 0.46) * 1.12) {
      focusPlayerBase();
    } else {
      showFullMap();
    }
  }

  function screenToWorld(sx, sy) {
    const w = state.canvasW;
    const h = state.canvasH;
    const cam = state.cam;
    return {
      x: (sx - w / 2 - cam.panX) / cam.zoom + w / 2,
      y: (sy - h / 2 - cam.panY) / cam.zoom + h / 2
    };
  }

  function worldToScreen(wx, wy) {
    const w = state.canvasW;
    const h = state.canvasH;
    const cam = state.cam;
    return {
      x: (wx - w / 2) * cam.zoom + w / 2 + cam.panX,
      y: (wy - h / 2) * cam.zoom + h / 2 + cam.panY
    };
  }

  function zoomAt(anchorX, anchorY, nextZoom) {
    const w = state.canvasW;
    const h = state.canvasH;
    const cam = state.cam;
    const minZoom = cam.fitZoom || 0.45;
    const clampedZoom = Math.max(minZoom, Math.min(2.2, nextZoom));
    const worldBefore = screenToWorld(anchorX, anchorY);
    cam.zoom = clampedZoom;
    cam.panX = anchorX - w / 2 - (worldBefore.x - w / 2) * cam.zoom;
    cam.panY = anchorY - h / 2 - (worldBefore.y - h / 2) * cam.zoom;
    clampCamera();
  }

  function layoutBoard() {
    const w = state.canvasW;
    const h = state.canvasH;

    // Comfortable, uncrowded world hex scale so units, badges & price tags breathe naturally at zoom=1.0
    const SQRT3 = Math.sqrt(3);
    const r = 34;
    const isoY = 0.86;
    const depth = r * 0.34;

    state.hexR = r;
    state.isoY = isoY;

    const dx = SQRT3 * r;
    const dy = 1.5 * r * isoY;
    const halfW = dx / 2;
    const halfH = r * isoY;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const t of state.tiles) {
      t.x = t.col * dx + (t.row % 2 === 1 ? dx / 2 : 0);
      t.y = t.row * dy;
      if (t.x < minX) minX = t.x;
      if (t.x > maxX) maxX = t.x;
      if (t.y < minY) minY = t.y;
      if (t.y > maxY) maxY = t.y;
    }

    const visMinX = minX - halfW;
    const visMaxX = maxX + halfW;
    const visMinY = minY - halfH;
    const visMaxY = maxY + halfH + depth;

    // Center world board around canvas center (w/2, h/2)
    const ox = (w - (visMinX + visMaxX)) / 2;
    const oy = (h - (visMinY + visMaxY)) / 2;
    for (const t of state.tiles) {
      t.x += ox;
      t.y += oy;
    }

    const bMinX = visMinX + ox;
    const bMaxX = visMaxX + ox;
    const bMinY = visMinY + oy;
    const bMaxY = visMaxY + oy;
    const bw = bMaxX - bMinX;
    const bh = bMaxY - bMinY;

    state.boardBounds = {
      minX: bMinX,
      maxX: bMaxX,
      minY: bMinY,
      maxY: bMaxY,
      cx: (bMinX + bMaxX) / 2,
      cy: (bMinY + bMaxY) / 2,
      width: bw,
      height: bh,
      fillW: bw / w,
      fillH: bh / h
    };

    // Exact zoom level that fits the entire 13x22 island cleanly inside the battle canvas
    state.cam.fitZoom = Math.min((w * 0.94) / bw, (h * 0.93) / bh);
    state.sortedTiles = [...state.tiles].sort((a, b) => a.y - b.y || a.x - b.x);
    clampCamera();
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

  function initMatch(overrideStage) {
    const rawStage = overrideStage || state.retryStage || state.save.stage || 1;
    const stageNum = Math.max(1, Math.min(MAX_STAGE, Math.floor(rawStage)));
    state.retryStage = null;
    state.currentStage = stageNum;
    state.stageCfg = getStageConfig(stageNum);

    state.enemyRaceId = state.stageCfg.enemyRace || pickEnemyRace(state.playerRaceId, state.save.matchesPlayed);
    state.elapsed = 0;
    state.gold = 160;
    state.enemyGold = state.stageCfg.startGold;
    state.totalSummons = 0;
    state.totalDamage = 0;
    state.kills = 0;
    state.playerDeaths = 0;
    state.redFlips = 0;
    state.footCaptures = 0;
    state.movesCount = 0;
    state.tickId = 0;
    state.enemyUpgrades = 0;
    state.counterWavesTriggered = 0;
    state.counterWave65 = false;
    state.counterWave30 = false;
    state.projectiles = [];
    state.vfx = [];
    state.delayedShots = [];
    state.particles = [];
    state.floatingTexts = [];
    state.blizzardZones = [];
    state.starfallBeams = [];
    state.plaguePools = [];
    state.bossTelegraphs = [];
    state.bossKilled = false;
    state.ultEnergy = 0;
    state.ultReadyHold = 0;
    state.ultCasts = 0;
    state.bloodlustTimer = 0;
    state.enemyOpeningDelay = state.stageCfg.openingDelay || 4.0;
    state.enemySkeletonRaiseCd = 0;
    state.shieldsGranted = 0;
    state.frenzyHits = 0;
    state.ancientMoves = 0;
    state.dodgesCount = 0;
    state.blightHeals = 0;
    state.plagueTicks = 0;
    state.shake = 0;
    state.autoTimer = 0;
    state.enemyDecisionTimer = state.stageCfg.thinkInterval;
    state.lastSynergyLv = 0;

    buildBoard();
    resetCamera();

    const pRace = RACES[state.playerRaceId];
    const eRace = RACES[state.enemyRaceId];
    const cfg = state.stageCfg;

    // Player starting territory (bottom-left: 13-hex base + 6 lane-exit hexes)
    const pCoords = [
      [1, 18], [2, 18], [0, 19], [1, 19], [2, 19], [3, 19],
      [0, 20], [1, 20], [2, 20], [3, 20], [0, 21], [1, 21], [2, 21],
      [0, 18], [0, 17], [1, 17], [4, 18], [4, 20], [3, 21]
    ];
    for (const c of pCoords) {
      const t = tileAtColRow(c[0], c[1]);
      if (t && !t.obstacle) t.owner = 'player';
    }
    const pCitTile = tileAtColRow(P_CIT[0], P_CIT[1]);
    pCitTile.unit = createUnitFromDef(pRace.citadel, 'player', pRace.id, true);

    // Enemy starting territory (base + stage-specific opening territory)
    const eCoords = [
      [11, 3], [10, 3], [12, 2], [11, 2], [10, 2], [9, 2],
      [12, 1], [11, 1], [10, 1], [9, 1], [12, 0], [11, 0], [10, 0],
      [12, 3], [12, 4], [11, 4], [8, 3], [8, 1], [9, 0]
    ];
    if (cfg.extraEnemyTiles && cfg.extraEnemyTiles.length) {
      for (const c of cfg.extraEnemyTiles) eCoords.push(c);
    }
    for (const c of eCoords) {
      const t = tileAtColRow(c[0], c[1]);
      if (t && !t.obstacle) t.owner = 'enemy';
    }

    // Enemy Citadel (supports ★1 / ★2 / ★3 campaign starts)
    const eCitTile = tileAtColRow(E_CIT[0], E_CIT[1]);
    const eCitDef = Object.assign({}, eRace.citadel, { hp: Math.round(eRace.citadel.hp * cfg.citadelHpMult) });
    const eCit = createUnitFromDef(eCitDef, 'enemy', eRace.id, true);
    const targetCitStar = Math.max(1, Math.min(3, cfg.enemyCitadelStar || 1));
    while (eCit.star < targetCitStar) {
      eCit.star++;
      eCit.maxHp = Math.round(eCit.maxHp * 1.42);
      eCit.hp = eCit.maxHp;
      eCit.dmg = Math.round(eCit.dmg * 1.38);
      eCit.range = +(eCit.range + 0.45).toFixed(2);
      if (eCit.citadelIncome && eCit.citadelIncome[eCit.star - 1]) eCit.income = eCit.citadelIncome[eCit.star - 1];
      if (eCit.tierNames && eCit.tierNames[eCit.star - 1]) eCit.name = eCit.tierNames[eCit.star - 1];
    }
    eCitTile.unit = eCit;

    // Stage-specific opening units (every coordinate verified walkable)
    if (cfg.openingUnits && cfg.openingUnits.length) {
      for (const ou of cfg.openingUnits) {
        const t = tileAtColRow(ou.pos[0], ou.pos[1]);
        const def = ou.id === 'ud_skeleton'
          ? SKELETON_UNIT
          : eRace.units.find((u) => u.id === ou.id);
        if (t && !t.obstacle && !t.unit && def) {
          t.owner = 'enemy';
          t.unit = createScaledEnemyUnit(def, eRace.id, cfg, ou.star || 1);
        }
      }
    }

    // Spawn Stage Boss (Stages 3, 6, 8, 10) cleanly on a walkable hex
    if (cfg.boss) {
      const bt = tileAtColRow(cfg.boss.pos[0], cfg.boss.pos[1]);
      if (bt && !bt.obstacle) {
        bt.owner = 'enemy';
        bt.unit = createBossUnit(cfg.boss);
      }
    }

    if (dom.toastLayer) dom.toastLayer.innerHTML = '';
    showStageBanner(cfg);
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

  function rollBlindBoxUnit(race, tile) {
    const isFront = state.isFrontlineHex(tile);
    const allowMine = !isFront && state.canTileRollMine(tile, 'player');

    let mines = 0;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team === 'player' && t.unit.kind === 'mine') mines++;
    }

    // Smooth opening pacing while strictly honoring frontline combat & safe-backline mine rules
    if (allowMine && mines === 0 && state.totalSummons <= 2) {
      return race.units.find((u) => u.kind === 'mine');
    }
    if (state.totalSummons === 1) {
      return race.units.find((u) => u.kind === 'melee') || race.units[1];
    }
    if (state.totalSummons === 2) {
      return race.units.find((u) => u.kind === 'ranged') || race.units[2];
    }
    if (allowMine && mines < 2 && state.totalSummons === 4) {
      return race.units.find((u) => u.kind === 'mine');
    }

    const pool = allowMine ? race.units : race.units.filter((u) => u.kind !== 'mine');
    let totalW = 0;
    const weighted = pool.map((u) => {
      let w = u.weight;
      if (u.kind === 'mine') {
        if (mines >= 4) w = 2;
        else if (mines >= 3) w = 9;
      } else if (isFront) {
        if (u.kind === 'melee' || u.kind === 'ranged') w *= 1.3;
        else if (u.kind === 'siege') w *= 1.25;
        else if (u.kind === 'tower' && !u.canMove) w *= 0.7;
      }
      totalW += w;
      return { u, w };
    });

    let roll = Math.random() * totalW;
    for (const item of weighted) {
      roll -= item.w;
      if (roll <= 0) return item.u;
    }
    return pool[0];
  }

  function pickEnemyCombatDef(eRace, cfg, preferDefense) {
    const pool = eRace.units.filter((u) => u.kind !== 'mine');
    if (!cfg.smartPool) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    let totalW = 0;
    const weighted = pool.map((u) => {
      let w = u.weight;
      if (preferDefense && (u.kind === 'tower' || u.kind === 'ranged')) w *= 1.45;
      else if (u.kind === 'melee' || u.kind === 'ranged') w *= 1.28;
      totalW += w;
      return { u, w };
    });
    let roll = Math.random() * totalW;
    for (const item of weighted) {
      roll -= item.w;
      if (roll <= 0) return item.u;
    }
    return pool[0];
  }

  function hasAdjacentOwnedHex(tile, team) {
    for (const nb of getNeighbors(tile)) {
      if (nb.owner === team) return true;
    }
    return false;
  }

  function flipTileTo(tile, newOwner) {
    if (!tile || tile.obstacle || tile.owner === newOwner) return false;
    const prev = tile.owner;
    tile.owner = newOwner;
    tile.flipAnim = 1;
    if (newOwner === 'player') {
      spawnBurst(tile.x, tile.y, '#7dd3fc', 7, 45, true);
      SFX.flip();
    } else if (newOwner === 'enemy') {
      if (prev === 'player') state.redFlips++;
      spawnBurst(tile.x, tile.y, '#ff4d4d', 10, 54, true);
      SFX.redFlip();
    } else if (newOwner === 'neutral') {
      spawnBurst(tile.x, tile.y, '#a7f3d0', 5, 36, false);
    }
    return true;
  }

  // Anti-softlock safeguard ONLY: if a team has 0 empty friendly hexes AND 0 mobile units alive,
  // allow claiming 1 directly adjacent empty neutral hex so the match can never deadlock.
  function tryAntiSoftlockClaim(team) {
    let emptyFriendly = 0;
    let mobileAlive = 0;
    for (const t of state.tiles) {
      if (t.owner === team && !t.unit) emptyFriendly++;
      if (t.unit && t.unit.team === team && t.unit.canMove) mobileAlive++;
    }
    if (emptyFriendly > 0 || mobileAlive > 0) return null;

    const oppCit = team === 'player' ? tileAtColRow(E_CIT[0], E_CIT[1]) : tileAtColRow(P_CIT[0], P_CIT[1]);
    const cands = [];
    const seen = new Set();
    for (const t of state.tiles) {
      if (t.owner !== team) continue;
      for (const nb of getNeighbors(t)) {
        if (!nb.obstacle && nb.owner === 'neutral' && !nb.unit && !seen.has(nb.key)) {
          seen.add(nb.key);
          cands.push(nb);
        }
      }
    }
    if (cands.length === 0) return null;
    cands.sort((a, b) => hexDist(a, oppCit) - hexDist(b, oppCit));
    flipTileTo(cands[0], team);
    return cands[0];
  }

  function trySummonOnTile(tile) {
    if (state.phase !== 'playing') return false;
    if (!tile || tile.obstacle || tile.owner !== 'player' || tile.unit) return false;
    if (!hasPopulationRoom('player')) return false;
    const isFront = state.isFrontlineHex(tile);
    const cost = state.getTileSummonCost(tile);
    if (state.gold < cost) return false;

    state.gold -= cost;
    const race = RACES[state.playerRaceId];
    const def = rollBlindBoxUnit(race, tile);
    const unit = createUnitFromDef(def, 'player', race.id, false);
    tile.unit = unit;
    assignUnitLane(unit, tile);
    state.totalSummons++;

    SFX.summon();
    spawnBurst(tile.x, tile.y - 6, isFront ? '#fb923c' : '#ffe066', 10, 58, true);
    addFloatingText(tile.x, tile.y - 22, (isFront ? '⚔ ' : '') + unit.name, isFront ? '#fed7aa' : '#ffe885', 12);

    checkSynergyToast();
    updateHud();
    return true;
  }

  function tryUpgradeTile(tile) {
    if (state.phase !== 'playing') return false;
    if (!tile || !tile.unit || tile.unit.team !== 'player') return false;
    const u = tile.unit;
    if (u.star >= 3) return false;
    const cost = state.getUnitUpgradeCost(u);
    if (state.gold < cost) return false;

    state.gold -= cost;
    u.star++;
    if (u.isCitadel) {
      const oldMax = u.maxHp;
      u.maxHp = Math.round(u.maxHp * 1.45);
      u.hp = Math.min(u.maxHp, u.hp + Math.round((u.maxHp - oldMax) + oldMax * 0.20));
      u.dmg = Math.round(u.dmg * 1.45);
      u.range = +(u.range + 0.45).toFixed(2);
      if (u.citadelIncome && u.citadelIncome[u.star - 1]) {
        u.income = u.citadelIncome[u.star - 1];
      }
      if (u.tierNames && u.tierNames[u.star - 1]) {
        u.name = u.tierNames[u.star - 1];
      }
      u.spawnAnim = 1;
      SFX.upgrade();
      spawnBurst(tile.x, tile.y - 10, '#facc15', 20, 82, true);
      addFloatingText(tile.x, tile.y - 30, '★' + u.star + ' ' + u.name + '!', '#fde047', 14);
      showToast('🏰 主城升级为【' + u.name + '】(+收入 +' + u.income + '/s · 人口上限 ' + getPopulation('player').cap + ')');
    } else {
      const hpMult = u.star === 2 ? 1.62 : 1.52;
      const dmgMult = u.star === 2 ? 1.52 : 1.45;
      u.maxHp = Math.round(u.maxHp * hpMult);
      u.hp = u.maxHp;
      u.dmg = Math.round(u.dmg * dmgMult);
      if (u.kind === 'mine') u.income = Math.round(u.income * 1.65);
      u.spawnAnim = 1;

      SFX.upgrade();
      spawnBurst(tile.x, tile.y - 8, '#fde047', 14, 70, true);
      addFloatingText(tile.x, tile.y - 26, '★' + u.star + ' 升星!', '#ffe066', 14);
      tryAntiSoftlockClaim('player');
    }
    updateHud();
    return true;
  }

  function tryUpgradeEnemyTile(tile, freeUpgrade) {
    if (!tile || !tile.unit || tile.unit.team !== 'enemy' || tile.unit.isCitadel || tile.unit.kind === 'mine') return false;
    const u = tile.unit;
    const cfg = state.stageCfg;
    if (u.star >= cfg.maxStar) return false;
    const baseUp = state.getUnitUpgradeCost(u);
    const cost = Math.round(baseUp * cfg.costDiscount);
    if (!freeUpgrade) {
      if (state.enemyGold < cost) return false;
      state.enemyGold -= cost;
    }

    u.star++;
    const hpMult = u.star === 2 ? 1.62 : 1.52;
    const dmgMult = u.star === 2 ? 1.50 : 1.45;
    u.maxHp = Math.round(u.maxHp * hpMult);
    u.hp = u.maxHp;
    u.dmg = Math.round(u.dmg * dmgMult);
    u.spawnAnim = 1;
    state.enemyUpgrades++;

    spawnBurst(tile.x, tile.y - 8, '#ff5252', 12, 64, true);
    addFloatingText(tile.x, tile.y - 24, '敌军 ★' + u.star + '!', '#fca5a5', 13);
    tryAntiSoftlockClaim('enemy');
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

  function spawnVfx(v) {
    state.vfx.push(v);
  }

  function makeLightningPoints(x1, y1, x2, y2) {
    const pts = [{ x: x1, y: y1 }];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const segs = 4;
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const jitter = (Math.random() - 0.5) * Math.min(18, len * 0.24);
      pts.push({ x: x1 + dx * f + nx * jitter, y: y1 + dy * f + ny * jitter });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
  }

  function performUnitAttack(fromTile, toTile, unit, dmg) {
    const ang = Math.atan2(toTile.y - fromTile.y, toTile.x - fromTile.x);
    const meta = {
      team: unit.team,
      raceId: unit.raceId,
      slow: unit.slow,
      slowDuration: unit.slowDuration,
      vsBuilding: unit.vsBuilding,
      attackerUnit: unit,
      ensnare: unit.ensnare,
      poison: unit.poison
    };

    // 1. Distinct Melee Attacks (instant/snappy directional VFX, not tiny arrow dots!)
    if (unit.proj === 'shield_slash') {
      spawnVfx({ kind: 'slash_arc', x: toTile.x, y: toTile.y - 8, angle: ang, color: '#fef08a', radius: 17, life: 0.22, maxLife: 0.22 });
      applyDamage(toTile, dmg, unit.team, unit.raceId, Object.assign({}, meta, { slow: 0.35, slowDuration: 0.55 }));
      // Self brief shield on Shield-Bash
      const bashShield = Math.round(unit.maxHp * 0.06);
      const cap = Math.round(unit.maxHp * 0.22);
      unit.shield = Math.min(cap, (unit.shield || 0) + bashShield);
      unit.maxShield = Math.max(unit.maxShield || 0, cap);
      return;
    }

    if (unit.proj === 'axe_cleave') {
      spawnVfx({ kind: 'slash_arc', x: toTile.x, y: toTile.y - 8, angle: ang, color: '#ef4444', radius: 22, wide: true, life: 0.26, maxLife: 0.26 });
      applyDamage(toTile, dmg, unit.team, unit.raceId, meta);
      if (unit.cleave > 0) {
        const adj = getNeighbors(toTile).filter((nb) => nb.unit && nb.unit.team !== unit.team);
        for (let c = 0; c < Math.min(unit.cleave, adj.length); c++) {
          applyDamage(adj[c], dmg * 0.70, unit.team, unit.raceId, meta);
        }
      }
      return;
    }

    if (unit.proj === 'ensnare_pounce') {
      spawnVfx({ kind: 'slash_arc', x: toTile.x, y: toTile.y - 8, angle: ang, color: '#fb923c', radius: 17, life: 0.22, maxLife: 0.22 });
      spawnVfx({ kind: 'ensnare_net', sx: fromTile.x, sy: fromTile.y - 12, tx: toTile.x, ty: toTile.y - 6, life: 0.34, maxLife: 0.34 });
      applyDamage(toTile, dmg, unit.team, unit.raceId, meta);
      return;
    }

    if (unit.proj === 'root_slam') {
      spawnVfx({ kind: 'shockwave', x: toTile.x, y: toTile.y - 2, color: '#4ade80', fill: 'rgba(74,222,128,0.22)', maxRadius: 27, life: 0.30, maxLife: 0.30 });
      applyDamage(toTile, dmg, unit.team, unit.raceId, meta);
      return;
    }

    if (unit.proj === 'dual_claw') {
      spawnVfx({ kind: 'dual_claw', x: toTile.x, y: toTile.y - 8, angle: ang, life: 0.20, maxLife: 0.20 });
      applyDamage(toTile, dmg * 0.56, unit.team, unit.raceId, meta);
      state.delayedShots.push({
        delay: 0.14,
        kind: 'dual_claw_2',
        fromTile, toTile,
        targetUid: toTile.unit ? toTile.unit.uid : 0,
        unit, dmg: dmg * 0.56, ang, meta
      });
      return;
    }

    if (unit.proj === 'cleaver_slam') {
      spawnVfx({ kind: 'shockwave', x: toTile.x, y: toTile.y - 2, color: '#a3e635', fill: 'rgba(163,230,53,0.22)', maxRadius: 34, life: 0.32, maxLife: 0.32 });
      applyDamage(toTile, dmg, unit.team, unit.raceId, meta);
      for (const nb of getNeighbors(toTile)) {
        if (nb.unit && nb.unit.team !== unit.team) {
          applyDamage(nb, dmg * 0.55, unit.team, unit.raceId, meta);
        }
      }
      return;
    }

    if (unit.proj === 'slash') {
      spawnVfx({ kind: 'slash_arc', x: toTile.x, y: toTile.y - 8, angle: ang, color: '#e2e8f0', radius: 15, life: 0.19, maxLife: 0.19 });
      applyDamage(toTile, dmg, unit.team, unit.raceId, meta);
      return;
    }

    // 2. Instant Beam & Chain Attacks (Orc Totem Chain Lightning, Undead Ziggurat Frost Ray)
    if (unit.proj === 'chain_lightning') {
      const hitSet = new Set([toTile]);
      spawnVfx({ kind: 'chain_bolt', points: makeLightningPoints(fromTile.x, fromTile.y - 24, toTile.x, toTile.y - 10), color: '#38bdf8', life: 0.28, maxLife: 0.28 });
      applyDamage(toTile, dmg, unit.team, unit.raceId, meta);
      let cur = toTile;
      let curDmg = dmg * 0.65;
      const jumps = unit.bounce || 2;
      for (let j = 0; j < jumps; j++) {
        const next = state.tiles
          .filter((cand) => !hitSet.has(cand) && cand.unit && cand.unit.team !== unit.team && hexDist(cur, cand) <= 2.2)
          .sort((a, b) => hexDist(cur, a) - hexDist(cur, b))[0];
        if (!next) break;
        hitSet.add(next);
        spawnVfx({ kind: 'chain_bolt', points: makeLightningPoints(cur.x, cur.y - 10, next.x, next.y - 10), color: '#7dd3fc', life: 0.28, maxLife: 0.28 });
        applyDamage(next, curDmg, unit.team, unit.raceId, meta);
        cur = next;
        curDmg *= 0.75;
      }
      return;
    }

    if (unit.proj === 'frost_ray') {
      spawnVfx({ kind: 'frost_ray', sx: fromTile.x, sy: fromTile.y - 24, tx: toTile.x, ty: toTile.y - 10, life: 0.26, maxLife: 0.26 });
      applyDamage(toTile, dmg, unit.team, unit.raceId, meta);
      return;
    }

    // 3. Twin-Burst Musket Shot (Human Rifleman)
    if (unit.proj === 'musket_burst') {
      spawnVfx({ kind: 'muzzle_flash', x: fromTile.x + Math.cos(ang) * 14, y: fromTile.y - 10 + Math.sin(ang) * 8, radius: 9, life: 0.14, maxLife: 0.14 });
      fireProjectile(fromTile, toTile, unit, dmg * 0.56, false);
      state.delayedShots.push({
        delay: 0.11,
        kind: 'musket_2',
        fromTile, toTile,
        targetUid: toTile.unit ? toTile.unit.uid : 0,
        unit, dmg: dmg * 0.56, ang
      });
      return;
    }

    // 4. All other Ranged / Siege projectiles
    fireProjectile(fromTile, toTile, unit, dmg, false);
  }

  function fireProjectile(fromTile, toTile, unit, dmg, isBounce) {
    const distPx = Math.hypot(toTile.x - fromTile.x, toTile.y - fromTile.y);
    const isLob = ['shell', 'fireboulder', 'arcaneboulder', 'plague'].includes(unit.proj);
    const isFast = ['musket_burst', 'bullet', 'spear', 'moonarrow'].includes(unit.proj);
    const speed = isFast ? 560 : isLob ? 245 : 430;
    const duration = Math.max(0.11, distPx / speed);

    state.projectiles.push({
      sx: fromTile.x,
      sy: fromTile.y - 12,
      tx: toTile.x,
      ty: toTile.y - 10,
      targetTile: toTile,
      targetUid: toTile.unit ? toTile.unit.uid : 0,
      team: unit.team,
      raceId: unit.raceId,
      kind: unit.proj,
      dmg,
      aoe: isBounce ? 0 : unit.aoe,
      slow: unit.slow,
      slowDuration: unit.slowDuration,
      poison: !!unit.poison,
      plague: !!unit.plague || unit.proj === 'plague',
      chainSpark: !isBounce && !!unit.chainSpark,
      pierceLeft: isBounce ? 0 : (unit.pierce || 0),
      vsBuilding: unit.vsBuilding,
      attackerUnit: unit,
      bounceLeft: isBounce ? 0 : unit.bounce,
      spin: ['glaive', 'big_glaive', 'hammer'].includes(unit.proj),
      arcHeight: isFast ? Math.min(12, distPx * 0.08) : isLob ? Math.min(72, distPx * 0.42) : Math.min(26, distPx * 0.16),
      progress: 0,
      duration
    });
  }

  function triggerCounterWave(waveNum) {
    const eRace = RACES[state.enemyRaceId];
    const cfg = state.stageCfg;
    const count = waveNum === 1 ? cfg.wave1Count : cfg.wave2Count;
    if (count <= 0) return;

    state.counterWavesTriggered++;
    state.shake = Math.min(1.2, state.shake + 0.65);
    SFX.warn();

    const msg = waveNum === 1
      ? ('⚠️ ' + eRace.icon + ' ' + eRace.name + '发起反扑！')
      : ('🔥 ' + eRace.icon + ' ' + eRace.name + '决死反扑！');
    showToast(msg, true);

    const eCit = tileAtColRow(E_CIT[0], E_CIT[1]);
    const pCit = tileAtColRow(P_CIT[0], P_CIT[1]);

    // Reclaim 1-2 empty tiles contiguous with Enemy Citadel if enemy is boxed in
    for (let k = 0; k < (waveNum === 2 ? 2 : 1); k++) {
      const emptyNearBase = state.tiles
        .filter((t) => !t.obstacle && !t.unit && t.owner !== 'enemy' && hexDist(t, eCit) <= 2 && hasAdjacentOwnedHex(t, 'enemy'))
        .sort((a, b) => hexDist(a, eCit) - hexDist(b, eCit));
      if (emptyNearBase.length > 0) {
        flipTileTo(emptyNearBase[0], 'enemy');
      }
    }

    // Spawn immediate reinforcements on defending/frontline red hexes
    let spawned = 0;
    const emptyRed = state.tiles
      .filter((t) => t.owner === 'enemy' && !t.unit)
      .sort((a, b) => {
        // Prioritize defending close to citadel & frontline
        const scoreA = hexDist(a, eCit) * 0.6 + hexDist(a, pCit) * 0.4;
        const scoreB = hexDist(b, eCit) * 0.6 + hexDist(b, pCit) * 0.4;
        return scoreA - scoreB;
      });

    for (let i = 0; i < count && i < emptyRed.length; i++) {
      if (!hasPopulationRoom('enemy')) break; // Remaining wave slots upgrade existing defenders.
      const spot = emptyRed[i];
      const def = pickEnemyCombatDef(eRace, cfg, true);
      const star = (waveNum === 2 && cfg.stage >= 3) ? 2 : 1;
      spot.unit = createScaledEnemyUnit(def, eRace.id, cfg, star);
      spawnBurst(spot.x, spot.y - 6, '#ff4d4d', 12, 62, true);
      addFloatingText(spot.x, spot.y - 22, '援军!', '#fca5a5', 12);
      spawned++;
    }

    // Any leftover wave quota immediately star-ups existing defenders!
    const leftover = Math.max(waveNum === 2 ? 1 : 0, count - spawned);
    if (leftover > 0) {
      const defenders = state.tiles
        .filter((t) => t.unit && t.unit.team === 'enemy' && !t.unit.isCitadel && t.unit.kind !== 'mine' && t.unit.star < cfg.maxStar)
        .sort((a, b) => hexDist(a, eCit) - hexDist(b, eCit));
      for (let i = 0; i < Math.min(leftover, defenders.length); i++) {
        tryUpgradeEnemyTile(defenders[i], true);
      }
    }
  }


  function addUltEnergy(amount) {
    if (state.phase !== 'playing' || amount <= 0) return;
    state.ultEnergy = Math.min(100, state.ultEnergy + amount);
  }

  function grantHumanShield(targetTile, amount, healAmt) {
    const u = targetTile.unit;
    if (!u || u.hp <= 0) return;
    const cap = Math.round(u.maxHp * 0.32);
    u.maxShield = Math.max(u.maxShield || 0, cap);
    u.shield = Math.min(cap, (u.shield || 0) + amount);
    if (healAmt > 0 && u.hp < u.maxHp) {
      u.hp = Math.min(u.maxHp, u.hp + healAmt);
    }
    state.shieldsGranted++;
    spawnBurst(targetTile.x, targetTile.y - 8, '#fde047', 4, 28, false);
  }

  function countActiveSkeletons(team) {
    let c = 0;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team === team && t.unit.id === 'ud_skeleton') c++;
    }
    return c;
  }

  function castPlayerUltimate() {
    if (state.phase !== 'playing' || state.ultEnergy < 100) return false;
    const race = RACES[state.playerRaceId];
    const ult = race.ultimate;
    state.ultEnergy = 0;
    state.ultReadyHold = 0;
    state.ultCasts++;
    state.shake = 0.85;
    SFX.ultimate();
    showToast(ult.icon + ' 释放大招：' + ult.name + '！', false);

    if (ult.id === 'blizzard') {
      // Find densest enemy unit cluster
      const enemies = state.tiles.filter((t) => t.unit && t.unit.team === 'enemy');
      let bestTile = enemies[0] || tileAtColRow(3, 3);
      let bestScore = -1;
      for (const et of enemies) {
        let sc = et.unit.isCitadel ? 1.5 : 2;
        for (const other of enemies) {
          if (other !== et && hexDist(et, other) <= 2) sc += 1.5;
        }
        if (sc > bestScore) { bestScore = sc; bestTile = et; }
      }
      if (bestTile) {
        state.blizzardZones.push({
          x: bestTile.x,
          y: bestTile.y,
          r: state.hexR * 2.85,
          timer: 3.5,
          maxTimer: 3.5,
          tickTimer: 0.05,
          team: 'player',
          dmg: 72
        });
        spawnBurst(bestTile.x, bestTile.y, '#bae6fd', 18, 80, true);
      }
    } else if (ult.id === 'bloodlust') {
      state.bloodlustTimer = 6.0;
      for (const t of state.tiles) {
        if (t.unit && t.unit.team === 'player' && !t.unit.isCitadel && t.unit.kind !== 'mine') {
          t.unit.isFrenzy = true;
          const heal = Math.round(t.unit.maxHp * 0.15);
          t.unit.hp = Math.min(t.unit.maxHp, t.unit.hp + heal);
          spawnBurst(t.x, t.y - 8, '#ef4444', 10, 62, true);
          addFloatingText(t.x, t.y - 24, '嗜血狂暴!', '#fca5a5', 12);
        }
      }
    } else if (ult.id === 'starfall') {
      const pCit = tileAtColRow(P_CIT[0], P_CIT[1]);
      const enemies = state.tiles
        .filter((t) => t.unit && t.unit.team === 'enemy')
        .sort((a, b) => {
          if (a.unit.isCitadel !== b.unit.isCitadel) return a.unit.isCitadel ? 1 : -1;
          return hexDist(a, pCit) - hexDist(b, pCit);
        })
        .slice(0, 7);
      for (const et of enemies) {
        state.starfallBeams.push({ x: et.x, y: et.y - 6, timer: 0.85, maxTimer: 0.85 });
        spawnBurst(et.x, et.y - 8, '#e879f9', 12, 74, true);
        const dmg = et.unit.isCitadel ? 115 : 170;
        applyDamage(et, dmg, 'player', 'nightelf', { vsBuilding: 1, isUlt: true });
      }
    } else if (ult.id === 'army_of_dead') {
      const eCit = tileAtColRow(E_CIT[0], E_CIT[1]);
      // Burst heal all friendly Undead
      for (const t of state.tiles) {
        if (t.unit && t.unit.team === 'player') {
          const heal = Math.round(t.unit.maxHp * 0.30);
          t.unit.hp = Math.min(t.unit.maxHp, t.unit.hp + heal);
          spawnBurst(t.x, t.y - 6, '#4ade80', 7, 45, false);
          if (!t.unit.isCitadel) addFloatingText(t.x, t.y - 20, '+' + heal, '#86efac', 11);
        }
      }
      // Summon up to 5 Skeleton Warriors on frontline empty player hexes (or adjacent neutral hexes)
      let cands = state.tiles
        .filter((t) => t.owner === 'player' && !t.unit)
        .sort((a, b) => hexDist(a, eCit) - hexDist(b, eCit));
      if (cands.length < 5) {
        const extra = state.tiles
          .filter((t) => !t.obstacle && t.owner === 'neutral' && !t.unit && hasAdjacentOwnedHex(t, 'player'))
          .sort((a, b) => hexDist(a, eCit) - hexDist(b, eCit));
        cands = cands.concat(extra);
      }
      let spawned = 0;
      for (const spot of cands) {
        if (spawned >= 5 || countActiveSkeletons('player') >= 8 || !hasSkeletonRoom('player')) break;
        if (spot.owner !== 'player') flipTileTo(spot, 'player');
        spot.unit = createUnitFromDef(SKELETON_UNIT, 'player', 'undead', false);
        spawnBurst(spot.x, spot.y - 6, '#a855f7', 10, 56, true);
        addFloatingText(spot.x, spot.y - 22, '亡者苏醒!', '#d8b4fe', 11);
        spawned++;
      }
    }

    updateHud();
    return true;
  }

  function applyDamage(targetTile, rawDmg, attackerTeam, attackerRaceId, projMeta) {
    const target = targetTile.unit;
    if (!target || target.team === attackerTeam) return;

    // Night Elf dodge synergy (works for both player and enemy!)
    const defSyn = getSynergyState(target.team);
    if (defSyn.race.id === 'nightelf' && defSyn.tier && defSyn.tier.dodge && !target.isCitadel) {
      if (Math.random() < defSyn.tier.dodge) {
        state.dodgesCount++;
        addFloatingText(targetTile.x, targetTile.y - 20, '闪避!', '#e9d5ff', 12);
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

    if (target.bossShieldTimer > 0) dmg *= 0.25;
    if (target.bossFrostArmor) dmg *= 0.75;
    const finalDmg = Math.max(1, Math.round(dmg));
    let remainingDmg = finalDmg;

    // Human Holy Shield absorbs damage first!
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, remainingDmg);
      target.shield -= absorbed;
      remainingDmg -= absorbed;
      if (absorbed > 0) {
        spawnBurst(targetTile.x, targetTile.y - 8, '#fde047', 4, 34, false);
      }
    }

    target.hp -= remainingDmg;
    target.hitFlash = 1;
    if (projMeta && projMeta.slow) {
      target.slowTimer = Math.max(target.slowTimer, projMeta.slowDuration || 2.0);
    }
    if (projMeta && projMeta.ensnare && !target.isCitadel) {
      target.ensnareTimer = Math.max(target.ensnareTimer || 0, projMeta.slowDuration || 1.8);
      target.slowTimer = Math.max(target.slowTimer, projMeta.slowDuration || 1.8);
    }
    if (projMeta && projMeta.poison && !target.isCitadel) {
      target.poisonTimer = Math.max(target.poisonTimer || 0, 2.6);
      target.poisonTickTimer = target.poisonTickTimer > 0 ? target.poisonTickTimer : 0.75;
      target.poisonDmg = Math.max(target.poisonDmg || 0, Math.max(8, Math.round(finalDmg * 0.24)));
      target.poisonTeam = attackerTeam;
    }

    // Orc Bloodlust Frenzy lifesteal
    if (projMeta && projMeta.attackerUnit && projMeta.attackerUnit.raceId === 'orc' && projMeta.attackerUnit.isFrenzy && projMeta.attackerUnit.hp > 0) {
      const lsRatio = (attackerTeam === 'player' && state.bloodlustTimer > 0) ? 0.30 : 0.25;
      const heal = Math.max(2, Math.round(finalDmg * lsRatio));
      projMeta.attackerUnit.hp = Math.min(projMeta.attackerUnit.maxHp, projMeta.attackerUnit.hp + heal);
      state.frenzyHits++;
    }

    if (attackerTeam === 'player') {
      state.totalDamage += finalDmg;
      if (!projMeta || !projMeta.isUlt) addUltEnergy(Math.min(1.8, finalDmg * 0.015));
    } else if (target.team === 'player') {
      addUltEnergy(Math.min(1.4, finalDmg * 0.010));
    }

    const isCrit = finalDmg >= 90;
    const txtColor = attackerTeam === 'player'
      ? (isCrit ? '#ffe066' : '#ffffff')
      : '#ff8a8a';
    addFloatingText(targetTile.x, targetTile.y - 18, '-' + finalDmg, txtColor, isCrit ? 15 : 12);

    if (target.isCitadel && finalDmg >= 55) {
      state.shake = Math.min(1, state.shake + 0.32);
    }

    // Check Enemy Citadel Counter-Push Wave thresholds
    if (target.isCitadel && target.team === 'enemy' && target.hp > 0) {
      const ratio = target.hp / target.maxHp;
      if (!state.counterWave65 && ratio <= 0.65) {
        state.counterWave65 = true;
        triggerCounterWave(1);
      } else if (!state.counterWave30 && ratio <= 0.30 && state.stageCfg.wave2Count > 0) {
        state.counterWave30 = true;
        triggerCounterWave(2);
      }
    }

    // Boss Phase / Enrage Thresholds
    if (target.isBoss && target.hp > 0) {
      const ratio = target.hp / target.maxHp;
      if (target.bossId === 'grom' && !target.bossEnraged && ratio <= 0.50) {
        target.bossEnraged = true;
        target.bossBloodlustTimer = 5.0;
        target.isFrenzy = true;
        spawnBurst(targetTile.x, targetTile.y - 10, '#ef4444', 20, 80, true);
        showToast('👑 地狱咆哮触发【嗜血狂怒】！攻速飙升 80%！', true);
        addFloatingText(targetTile.x, targetTile.y - 34, '🔥 嗜血狂怒!', '#fca5a5', 14);
      } else if (target.bossId === 'lich_king' && target.bossPhase === 1 && ratio <= 0.50) {
        triggerLichKingPhase2(targetTile, target);
      }
    }

    if (target.hp <= 0) {
      handleUnitDeath(targetTile, attackerTeam);
    }
  }

  function tryUndeadSummon(nearTile, team) {
    const syn = getSynergyState(team);
    if (syn.race.id !== 'undead' || !syn.tier) return;
    if (team === 'enemy') {
      if (state.enemySkeletonRaiseCd > 0) return;
      if (countActiveSkeletons('enemy') >= 3) return;
    } else {
      if (countActiveSkeletons('player') >= 6) return;
    }
    if (!hasSkeletonRoom(team)) return;
    if (Math.random() > syn.tier.summonChance) return;

    const cands = getNeighbors(nearTile).filter((nb) => nb.owner === team && !nb.unit);
    if (cands.length > 0) {
      const spot = cands[Math.floor(Math.random() * cands.length)];
      if (team === 'enemy') {
        spot.unit = createScaledEnemyUnit(SKELETON_UNIT, 'undead', state.stageCfg, 1);
        state.enemySkeletonRaiseCd = 1.6;
      } else {
        spot.unit = createUnitFromDef(SKELETON_UNIT, 'player', 'undead', false);
      }
      spawnBurst(spot.x, spot.y - 6, '#4ade80', 8, 45, false);
      addFloatingText(spot.x, spot.y - 20, '召唤骷髅!', '#86efac', 11);
    }
  }

  function handleUnitDeath(tile, killerTeam) {
    const dead = tile.unit;
    if (!dead) return;
    tile.unit = null;

    spawnBurst(tile.x, tile.y - 6, dead.team === 'enemy' ? '#ff9f43' : '#ef4444', 14, 72, true);
    SFX.hit();

    if (dead.isCitadel) {
      state.shake = 1.4;
      endMatch(dead.team === 'enemy');
      return;
    }

    if (dead.team === 'enemy') {
      state.kills++;
      addUltEnergy(2.5);
      const bounty = dead.isBoss ? 85
        : dead.kind === 'tower' ? 42
        : dead.kind === 'siege' ? 38
        : (dead.kind === 'mine' || dead.id === 'ud_skeleton') ? 16 : 26;
      state.gold += bounty;
      addFloatingText(tile.x, tile.y - 28, '+' + bounty + '🪙', '#ffe066', dead.isBoss ? 16 : 13);
      if (dead.isBoss) {
        state.bossKilled = true;
        addUltEnergy(25);
        state.shake = Math.max(state.shake, 0.85);
        spawnBurst(tile.x, tile.y - 10, '#fde047', 26, 95, true);
        showToast('⚔️ 击败 Boss「' + dead.bossName + '」！获得 +' + bounty + '🪙！');
      }

      // Contiguous kill flip: adjacent to player territory -> flip ONLY this hex;
      // distant snipe -> clear to neutral (no floating blue islands!)
      if (hasAdjacentOwnedHex(tile, 'player')) {
        flipTileTo(tile, 'player');
      } else {
        flipTileTo(tile, 'neutral');
      }

      tryUndeadSummon(tile, 'player');
      tryUndeadSummon(tile, 'enemy');
    } else {
      state.playerDeaths++;
      state.enemyGold += state.stageCfg.killBounty;

      // Contiguous kill flip for enemy too
      if (hasAdjacentOwnedHex(tile, 'enemy')) {
        flipTileTo(tile, 'enemy');
      } else {
        flipTileTo(tile, 'neutral');
      }

      tryUndeadSummon(tile, 'player');
      tryUndeadSummon(tile, 'enemy');
    }

    // Check total board conquest
    let enemyLeft = 0;
    let playerLeft = 0;
    for (const t of state.tiles) {
      if (t.owner === 'enemy' || (t.unit && t.unit.team === 'enemy')) enemyLeft++;
      if (t.owner === 'player' || (t.unit && t.unit.team === 'player')) playerLeft++;
    }
    if (enemyLeft === 0) {
      endMatch(true);
    } else if (playerLeft === 0) {
      endMatch(false);
    }
  }

  function updateEnemyAI(dt) {
    if (state.stageBannerTimer > 0 && dom.stageBanner) {
      state.stageBannerTimer = Math.max(0, state.stageBannerTimer - dt);
      if (state.stageBannerTimer <= 0.4 && !dom.stageBanner.classList.contains('fading')) {
        dom.stageBanner.classList.add('fading');
      }
      if (state.stageBannerTimer <= 0) {
        dom.stageBanner.classList.add('hidden');
      }
    }

    if (state.phase !== 'playing') return;

    // Update Boss warning telegraphs
    for (let i = state.bossTelegraphs.length - 1; i >= 0; i--) {
      const tg = state.bossTelegraphs[i];
      tg.timer -= dt;
      if (tg.kind === 'whirlwind' && tg.bossUid) {
        const bt = findActiveBossTile();
        if (bt && bt.unit && bt.unit.uid === tg.bossUid) {
          tg.x = bt.x;
          tg.y = bt.y;
          tg.tile = bt;
        }
      }
      if (tg.timer <= 0) {
        state.bossTelegraphs.splice(i, 1);
        if (typeof tg.onResolve === 'function') tg.onResolve();
      }
    }
    const cfg = state.stageCfg;

    // Enemy passive income
    state.enemyGold += cfg.passiveIncome * dt;

    // Clean opening pacing window before enemy AI's first extra deploy
    if (state.enemyOpeningDelay > 0) {
      state.enemyOpeningDelay = Math.max(0, state.enemyOpeningDelay - dt);
      return;
    }

    state.enemyDecisionTimer -= dt;
    if (state.enemyDecisionTimer > 0) return;
    state.enemyDecisionTimer = cfg.thinkInterval;

    const eRace = RACES[state.enemyRaceId];
    const pCit = tileAtColRow(P_CIT[0], P_CIT[1]);
    const eCit = tileAtColRow(E_CIT[0], E_CIT[1]);

    const emptyRed = state.tiles.filter((t) => t.owner === 'enemy' && !t.unit);
    let enemyCombat = 0;
    let enemyMines = 0;
    let enemyTotal = 0;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team === 'enemy' && !t.unit.isCitadel) {
        enemyTotal++;
        if (t.unit.kind === 'mine') enemyMines++;
        else enemyCombat++;
      }
    }

    // Detect if player is threatening Enemy Citadel
    let baseUnderThreat = false;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team === 'player' && !t.unit.isCitadel && hexDist(t, eCit) <= 3) {
        baseUnderThreat = true;
        break;
      }
    }

    // Enemy citadel upgrades unlock the same population tiers as the player's.
    const enemyPop = getPopulation('enemy');
    if (enemyPop.pop >= enemyPop.cap - 1 && eCit.unit && eCit.unit.star < 3) {
      if (tryUpgradeEnemyCitadel()) return;
    }
    if (enemyPop.pop >= enemyPop.cap) {
      const candidates = state.tiles
        .filter((t) => t.unit && t.unit.team === 'enemy' && !t.unit.isCitadel && t.unit.kind !== 'mine' && t.unit.star < cfg.maxStar)
        .sort((a, b) => a.unit.star - b.unit.star || hexDist(a, pCit) - hexDist(b, pCit));
      // Alternate between saving for the citadel and strengthening existing troops.
      const citMaxed = !eCit.unit || eCit.unit.star >= 3;
      state.enemyCapTurns = (state.enemyCapTurns || 0) + 1;
      if (candidates.length > 0 && (citMaxed || state.enemyCapTurns % 3 === 0)) {
        tryUpgradeEnemyTile(candidates[0], false);
      }
      tryAntiSoftlockClaim('enemy');
      return;
    }

    // 1. Build backline Gold Mines early for real enemy economy
    const mineDef = eRace.units.find((u) => u.kind === 'mine');
    const mineCost = Math.round(55 * cfg.costDiscount);
    if (mineDef && !baseUnderThreat && enemyMines < cfg.targetMines && emptyRed.length > 0 && state.enemyGold >= mineCost) {
      const safeSpots = emptyRed.filter((t) => state.canTileRollMine(t, 'enemy')).sort((a, b) => hexDist(b, pCit) - hexDist(a, pCit));
      if (safeSpots.length > 0) {
        const spot = safeSpots[0];
        state.enemyGold -= mineCost;
        spot.unit = createScaledEnemyUnit(mineDef, eRace.id, cfg, 1);
        spawnBurst(spot.x, spot.y - 6, '#f59e0b', 8, 45, false);
        addFloatingText(spot.x, spot.y - 20, '敌建金矿', '#fde68a', 11);
        return;
      }
    }

    // 2. Smart Star-Up of frontline / defending units
    const upgradable = state.tiles.filter(
      (t) => t.unit && t.unit.team === 'enemy' && !t.unit.isCitadel && t.unit.kind !== 'mine' && t.unit.star < cfg.maxStar
    );
    if (upgradable.length > 0) {
      const shouldTryUpgrade = emptyRed.length === 0 || (enemyCombat >= cfg.upgradeAfter && Math.random() < cfg.upgradeChance);
      if (shouldTryUpgrade) {
        upgradable.sort((a, b) => {
          if (a.unit.star !== b.unit.star) return a.unit.star - b.unit.star;
          const da = baseUnderThreat ? hexDist(a, eCit) : hexDist(a, pCit);
          const db = baseUnderThreat ? hexDist(b, eCit) : hexDist(b, pCit);
          return da - db;
        });
        if (tryUpgradeEnemyTile(upgradable[0], false)) {
          return;
        }
      }
    }

    // 3. Tactical Frontline Combat Deployment + Red Expansion toward Player Citadel
    const deployCost = state.getEnemyDeployCost();
    if (emptyRed.length > 0 && hasPopulationRoom('enemy') && state.enemyGold >= deployCost) {
      state.enemyGold -= deployCost;
      // 3-lane awareness: answer the lane the player is pushing, otherwise rotate Top / Mid / Bot.
      const lanePressure = { top: 0, mid: 0, bot: 0 };
      const laneEnemy = { top: 0, mid: 0, bot: 0 };
      for (const t of state.tiles) {
        if (!t.unit || t.unit.isCitadel || t.obstacle) continue;
        const ln = (t.lane === 'top' || t.lane === 'mid' || t.lane === 'bot') ? t.lane : laneForTile(t, t.unit.team);
        if (t.unit.team === 'player') lanePressure[ln] = (lanePressure[ln] || 0) + 1;
        else if (t.unit.team === 'enemy' && t.unit.kind !== 'mine') laneEnemy[ln] = (laneEnemy[ln] || 0) + 1;
      }
      const lanes = ['top', 'mid', 'bot'];
      let focusLane = lanes[state.enemyLaneCursor % 3];
      state.enemyLaneCursor = (state.enemyLaneCursor + 1) % 3;
      let worstGap = -Infinity;
      for (const ln of lanes) {
        const gap = (lanePressure[ln] || 0) - (laneEnemy[ln] || 0);
        if (gap > worstGap) {
          worstGap = gap;
          if (gap >= 1) focusLane = ln;
        }
      }
      const laneOfEmpty = (t) => (t.lane === 'top' || t.lane === 'mid' || t.lane === 'bot') ? t.lane : laneForTile(t, 'enemy');
      emptyRed.sort((a, b) => {
        const aFocus = laneOfEmpty(a) === focusLane ? 0 : 1;
        const bFocus = laneOfEmpty(b) === focusLane ? 0 : 1;
        if (aFocus !== bFocus) return aFocus - bFocus;
        if (baseUnderThreat) return hexDist(a, eCit) - hexDist(b, eCit);
        return hexDist(a, pCit) - hexDist(b, pCit);
      });
      const focused = emptyRed.filter((t) => laneOfEmpty(t) === focusLane);
      const pool = focused.length > 0 ? focused : emptyRed;
      const spot = pool[Math.floor(Math.random() * Math.min(2, pool.length))];
      const def = pickEnemyCombatDef(eRace, cfg, baseUnderThreat);
      spot.unit = createScaledEnemyUnit(def, eRace.id, cfg, 1);
      spawnBurst(spot.x, spot.y - 6, '#f87171', 8, 48, false);

      return;
    }

    // 4. Anti-softlock safeguard if enemy has no empty red hexes and no mobile units
    tryAntiSoftlockClaim('enemy');

    // 5. If enemy is at unit cap and has spare gold, upgrade frontline defenders
    if (upgradable.length > 0 && state.enemyGold >= 130) {
      upgradable.sort((a, b) => a.unit.star - b.unit.star || hexDist(a, pCit) - hexDist(b, pCit));
      tryUpgradeEnemyTile(upgradable[0], false);
    }
  }

  function updateAutoBuy(dt) {
    if (!state.autoBuy || state.phase !== 'playing') return;
    state.autoTimer -= dt;
    if (state.autoTimer > 0) return;

    const baseCost = state.getBlindBoxCost();
    const emptyBlue = state.tiles.filter((t) => t.owner === 'player' && !t.unit);
    const eCit = tileAtColRow(E_CIT[0], E_CIT[1]);
    const pCit = tileAtColRow(P_CIT[0], P_CIT[1]);

    let mines = 0;
    for (const t of state.tiles) {
      if (t.unit && t.unit.team === 'player' && t.unit.kind === 'mine') mines++;
    }

    if (!hasPopulationRoom('player')) {
      // At the cap, expand the citadel first; otherwise strengthen existing units.
      if (pCit && pCit.unit && pCit.unit.isCitadel && pCit.unit.star < 3) {
        if (tryUpgradeTile(pCit)) state.autoTimer = 0.5;
        else state.autoTimer = 0.3;
        return;
      }
      const upgrades = state.tiles
        .filter((t) => t.unit && t.unit.team === 'player' && t.unit.star < 3 && state.gold >= state.getUnitUpgradeCost(t.unit))
        .sort((a, b) => a.unit.star - b.unit.star || hexDist(a, eCit) - hexDist(b, eCit));
      const combatUpgrade = upgrades.find((t) => t.unit.kind !== 'mine') || upgrades[0];
      if (combatUpgrade) tryUpgradeTile(combatUpgrade);
      state.autoTimer = 0.55;
      return;
    }

    // Mix in affordable unit / citadel star-ups once base summon cost climbs
    if (baseCost >= 105) {
      const upgradable = state.tiles.filter(
        (t) => t.unit && t.unit.team === 'player' && t.unit.star < 3 && state.gold >= state.getUnitUpgradeCost(t.unit)
      );
      if (upgradable.length > 0 && (emptyBlue.length === 0 || Math.random() < 0.42)) {
        upgradable.sort((a, b) => a.unit.star - b.unit.star || state.getUnitUpgradeCost(a.unit) - state.getUnitUpgradeCost(b.unit));
        if (tryUpgradeTile(upgradable[0])) {
          state.autoTimer = 0.5;
          return;
        }
      }
    }

    if (emptyBlue.length > 0) {
      const combatNow = getSynergyState('player').combatCount;
      // Early game: pick safe backline for 1st/2nd mines, then frontline for guaranteed combat units
      const candidates = (mines < 2 && state.totalSummons < 5)
        ? emptyBlue.filter((t) => state.canTileRollMine(t, 'player'))
        : emptyBlue;
      let list = candidates.length > 0 ? [...candidates] : [...emptyBlue];
      const earlyMine = mines < 2 && state.totalSummons < 5;
      if (!earlyMine) {
        const lanes = ['top', 'mid', 'bot'];
        const want = lanes[(state.playerLaneCursor || 0) % 3];
        state.playerLaneCursor = ((state.playerLaneCursor || 0) + 1) % 3;
        const laneOf = (t) => (t.lane === 'top' || t.lane === 'mid' || t.lane === 'bot') ? t.lane : laneForTile(t, 'player');
        const focused = list.filter((t) => laneOf(t) === want);
        if (focused.length > 0) list = focused;
      }
      list.sort((a, b) => {
        if (earlyMine) {
          return hexDist(a, pCit) - hexDist(b, pCit);
        }
        const da = hexDist(a, eCit);
        const db = hexDist(b, eCit);
        if (combatNow < 5) return Math.abs(da - 3.5) - Math.abs(db - 3.5);
        return da - db;
      });
      const pick = list.find((t) => state.gold >= state.getTileSummonCost(t));
      if (pick && trySummonOnTile(pick)) {
        state.autoTimer = 0.42;
        return;
      }
    }

    if (emptyBlue.length === 0) {
      const upgradable = state.tiles.filter(
        (t) => t.unit && t.unit.team === 'player' && t.unit.star < 3 && state.gold >= state.getUnitUpgradeCost(t.unit)
      );
      if (upgradable.length > 0) {
        upgradable.sort((a, b) => a.unit.star - b.unit.star || hexDist(a, eCit) - hexDist(b, eCit));
        if (tryUpgradeTile(upgradable[0])) {
          state.autoTimer = 0.55;
        }
      }
    }
  }

  function checkBoardConquest() {
    if (state.phase !== 'playing') return;
    let enemyLeft = 0;
    let playerLeft = 0;
    for (const t of state.tiles) {
      if (t.owner === 'enemy' || (t.unit && t.unit.team === 'enemy')) enemyLeft++;
      if (t.owner === 'player' || (t.unit && t.unit.team === 'player')) playerLeft++;
    }
    if (enemyLeft === 0) {
      endMatch(true);
    } else if (playerLeft === 0) {
      endMatch(false);
    }
  }

  function laneForTile(tile, team) {
    if (!tile || tile.obstacle) return 'mid';
    if (tile.lane === 'top' || tile.lane === 'mid' || tile.lane === 'bot') return tile.lane;
    // Home-base hexes feed a lane by which exit they sit beside (symmetric 13x22 bases).
    if (team === 'player') {
      if (tile.col <= 1 && tile.row <= 20) return 'top';
      if (tile.row >= 20 && tile.col >= 2) return 'bot';
      return 'mid';
    }
    if (tile.row <= 1 && tile.col <= 10) return 'top';
    if (tile.col >= 11 && tile.row >= 1) return 'bot';
    return 'mid';
  }

  function assignUnitLane(unit, tile) {
    if (!unit || unit.isCitadel) return;
    if (!unit.lane) unit.lane = laneForTile(tile, unit.team);
  }

  function walkableNeighbors(tile) {
    return getNeighbors(tile).filter((nb) => !nb.obstacle);
  }

  function laneStepCost(tile, preferred) {
    if (!preferred || !tile || tile.lane === 'base' || tile.lane === preferred) return 1;
    return 5;
  }

  function chooseMarchGoal(tile, unit) {
    const oppCit = unit.team === 'player' ? tileAtColRow(E_CIT[0], E_CIT[1]) : tileAtColRow(P_CIT[0], P_CIT[1]);
    const preferred = unit.lane || laneForTile(tile, unit.team);
    let best = null;
    let bestScore = Infinity;
    for (const t of state.tiles) {
      if (!t.unit || t.unit.team === unit.team || t.obstacle) continue;
      const sameLane = t.lane === preferred || t.lane === 'base';
      const score = hexDist(tile, t) + (sameLane ? 0 : 6);
      if (score < bestScore) {
        bestScore = score;
        best = t;
      }
    }
    if (best && (best.lane === preferred || best.lane === 'base' || hexDist(tile, best) <= 3)) return best;
    return oppCit || best;
  }

  function grantChest(tile, team) {
    if (!tile || !tile.chest || !tile.chestClaimed || tile.chestClaimed[team]) return;
    tile.chestClaimed[team] = true;
    const goldAmt = (state.stageCfg && state.stageCfg.chestGold) || 25;
    if (team === 'player') {
      state.gold += goldAmt;
      addFloatingText(tile.x, tile.y - 26, (goldAmt >= 60 ? '双倍宝箱 +' : '宝箱 +') + goldAmt + '🪙', '#fde047', goldAmt >= 60 ? 15 : 13);
    } else {
      state.enemyGold += goldAmt;
      addFloatingText(tile.x, tile.y - 26, '敌获宝箱 +' + goldAmt, '#fca5a5', 12);
    }
    spawnBurst(tile.x, tile.y - 6, '#facc15', 12, 60, true);
  }

  function canYieldToFriendly(unit, other) {
    return !!other && other.team === unit.team && !other.isCitadel && !!other.canMove && other.kind !== 'mine';
  }

  // Forward route to an attack position. Friendly mobile units add congestion cost;
  // terrain, stationary buildings and enemy-occupied hexes are never traversed.
  function findTrafficRoute(start, unit, goal, preferred, escapeBuildings = false) {
    if (!goal || goal.obstacle) return [];
    const reach = Math.max(1, Math.floor((unit.range || 1) + 0.0001));
    const dist = new Map([[start.key, 0]]);
    const prev = new Map();
    const heap = [];
    function push(node) {
      heap.push(node);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p].d <= node.d) break;
        heap[i] = heap[p];
        i = p;
      }
      heap[i] = node;
    }
    function pop() {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length > 0) {
        let i = 0;
        while (true) {
          const l = i * 2 + 1, r = l + 1;
          if (l >= heap.length) break;
          const c = r < heap.length && heap[r].d < heap[l].d ? r : l;
          if (heap[c].d >= last.d) break;
          heap[i] = heap[c];
          i = c;
        }
        heap[i] = last;
      }
      return top;
    }
    push({ tile: start, d: 0 });
    while (heap.length > 0) {
      const cur = pop();
      if (cur.d !== dist.get(cur.tile.key)) continue;
      if (cur.tile !== start && hexDist(cur.tile, goal) <= reach) {
        const route = [];
        let t = cur.tile;
        while (t !== start) {
          route.push(t);
          t = prev.get(t.key);
        }
        return route.reverse();
      }
      for (const nb of walkableNeighbors(cur.tile)) {
        const friendlyBuilding = escapeBuildings && nb.unit && nb.unit.team === unit.team && !canYieldToFriendly(unit, nb.unit);
        if (nb.unit && !canYieldToFriendly(unit, nb.unit) && !friendlyBuilding) continue;
        let cost = laneStepCost(nb, preferred);
        if (nb.unit) cost += friendlyBuilding ? 6 : 1.6;
        if (cur.tile === start && nb.key === unit.lastTileKey) cost += 1.2;
        const nd = cur.d + cost;
        if (nd < (dist.has(nb.key) ? dist.get(nb.key) : Infinity)) {
          dist.set(nb.key, nd);
          prev.set(nb.key, cur.tile);
          push({ tile: nb, d: nd });
        }
      }
    }
    return [];
  }

  function moveUnitTo(from, dest, unit) {
    dest.unit = unit;
    unit.lastTileKey = from.key;
    unit.moveFromX = from.x;
    unit.moveFromY = from.y;
    unit.moveProgress = 0;
    unit.facingAngle = Math.atan2(dest.y - from.y, dest.x - from.x);
    unit.moveTimer = unit.moveCd * (0.92 + Math.random() * 0.16);
    state.movesCount++;
    if (unit.id === 'ne_ancient') state.ancientMoves++;
  }

  function tryAdvanceSoldier(tile, unit) {
    assignUnitLane(unit, tile);
    const preferred = unit.lane || 'mid';
    const goalTile = chooseMarchGoal(tile, unit);
    if (!goalTile || goalTile.obstacle) return false;

    let route = findTrafficRoute(tile, unit, goalTile, preferred);
    if (route.length > 0 && route[0].unit && (unit.blockedCount || 0) >= 1) {
      // A congested direct route may have a clear alternative toward another enemy.
      const alternatives = state.tiles
        .filter((t) => t.unit && !t.obstacle && t.unit.team !== unit.team && t !== goalTile)
        .sort((a, b) => hexDist(tile, a) - hexDist(tile, b))
        .slice(0, 2);
      for (const alt of alternatives) {
        const altRoute = findTrafficRoute(tile, unit, alt, preferred);
        if (altRoute.length > 0 && !altRoute[0].unit && altRoute.length <= route.length + 3) {
          route = altRoute;
          break;
        }
      }
    }
    if (route.length === 0) {
      const oppCit = unit.team === 'player' ? tileAtColRow(E_CIT[0], E_CIT[1]) : tileAtColRow(P_CIT[0], P_CIT[1]);
      const alternatives = [oppCit].concat(state.tiles.filter((t) => t.unit && t.unit.team !== unit.team).slice(0, 3));
      for (const alt of alternatives) {
        if (!alt || alt === goalTile || !alt.unit || alt.unit.team === unit.team) continue;
        route = findTrafficRoute(tile, unit, alt, preferred);
        if (route.length > 0) break;
      }
    }
    // Last resort for units enclosed by friendly buildings: leave buildings in
    // place and march out to the first open hex along an escape route.
    if (route.length === 0) {
      const enemies = [goalTile].concat(
        state.tiles.filter((t) => t.unit && t.unit.team !== unit.team && t !== goalTile)
          .sort((a, b) => hexDist(tile, a) - hexDist(tile, b)).slice(0, 3)
      );
      for (const enemy of enemies) {
        route = findTrafficRoute(tile, unit, enemy, preferred, true);
        if (route.length > 0) break;
      }
      unit.escapeBlocked = (unit.escapeBlocked || 0) + 1;
      if (unit.escapeBlocked < 2) return false;
    }

    let dest = route[0];
    if (dest.unit) {
      unit.blockedCount = (unit.blockedCount || 0) + 1;
      if (unit.blockedCount < 2) return false;

      // Pass through a short queue of friendly mobile units into the next open hex.
      let passed = false;
      for (let i = 1; i < Math.min(route.length, 4); i++) {
        if (!route[i].unit) {
          dest = route[i];
          passed = true;
          break;
        }
        if (!canYieldToFriendly(unit, route[i].unit)) break;
      }
      if (!passed && !canYieldToFriendly(unit, dest.unit)) {
        for (let i = 1; i < route.length; i++) {
          const occupant = route[i].unit;
          if (!occupant) {
            dest = route[i];
            passed = true;
            break;
          }
          if (occupant.team !== unit.team) break;
          // Prefer reaching an empty hex; the search below handles a full front.
        }
        if (!passed) {
          for (let i = 1; i < route.length; i++) {
            if (canYieldToFriendly(unit, route[i].unit)) {
              dest = route[i];
              break;
            }
          }
        }
      }
      if (!passed) {
        const other = dest.unit;
        if (!canYieldToFriendly(unit, other)) return false;
        if (other.moveProgress < 1) return false;
        moveUnitTo(tile, dest, unit);
        moveUnitTo(dest, tile, other);
        other.lastStepTick = state.tickId;
        unit.blockedCount = 0;
        return true;
      }
    }

    if (!dest || dest.obstacle || dest.unit) return false;
    moveUnitTo(tile, dest, unit);
    tile.unit = null;
    unit.blockedCount = 0;
    unit.escapeBlocked = 0;

    if ((dest.lane === 'top' || dest.lane === 'mid' || dest.lane === 'bot') &&
        (tile.lane === 'base' || dest.lane === preferred || !unit.lane)) {
      unit.lane = dest.lane;
    }

    if (dest.owner !== unit.team) {
      flipTileTo(dest, unit.team);
      state.footCaptures++;
      grantChest(dest, unit.team);
      checkBoardConquest();
    } else {
      grantChest(dest, unit.team);
    }
    return true;
  }

  function stepGame(dt) {
    state.elapsed += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3.5);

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

    // Player base passive income (10/s + Citadel tier income: +6 / +14 / +24)
    const pCitTileNow = tileAtColRow(P_CIT[0], P_CIT[1]);
    const citInc = (pCitTileNow && pCitTileNow.unit && pCitTileNow.unit.isCitadel) ? (pCitTileNow.unit.income || 6) : 6;
    state.gold += (10 + citInc) * dt;

    // Update attack VFX
    for (let i = state.vfx.length - 1; i >= 0; i--) {
      state.vfx[i].life -= dt;
      if (state.vfx[i].life <= 0) state.vfx.splice(i, 1);
    }

    // Update delayed multi-hit shots (Rifleman twin-burst, Ghoul dual-claw)
    for (let i = state.delayedShots.length - 1; i >= 0; i--) {
      const ds = state.delayedShots[i];
      ds.delay -= dt;
      if (ds.delay <= 0) {
        state.delayedShots.splice(i, 1);
        if (!ds.unit || ds.unit.hp <= 0) continue;
        let tt = ds.toTile;
        if ((!tt.unit || tt.unit.team === ds.unit.team) && ds.targetUid) {
          const moved = getNeighbors(tt).find((nb) => nb.unit && nb.unit.uid === ds.targetUid && nb.unit.team !== ds.unit.team);
          if (moved) tt = moved;
        }
        if (ds.kind === 'musket_2') {
          spawnVfx({ kind: 'muzzle_flash', x: ds.fromTile.x + Math.cos(ds.ang) * 14, y: ds.fromTile.y - 10 + Math.sin(ds.ang) * 8, radius: 8, life: 0.13, maxLife: 0.13 });
          fireProjectile(ds.fromTile, tt, ds.unit, ds.dmg, false);
        } else if (ds.kind === 'dual_claw_2') {
          spawnVfx({ kind: 'dual_claw', x: tt.x, y: tt.y - 8, angle: ds.ang + 0.5, life: 0.18, maxLife: 0.18 });
          if (tt.unit && tt.unit.team !== ds.unit.team) {
            applyDamage(tt, ds.dmg, ds.unit.team, ds.unit.raceId, ds.meta);
          }
        }
      }
    }
    addUltEnergy(3.0 * dt);

    if (state.bloodlustTimer > 0) {
      state.bloodlustTimer = Math.max(0, state.bloodlustTimer - dt);
    }
    if (state.enemySkeletonRaiseCd > 0) {
      state.enemySkeletonRaiseCd = Math.max(0, state.enemySkeletonRaiseCd - dt);
    }

    // Auto-cast Ultimate in Auto mode after holding 100% for >1.8s
    if (state.autoBuy && state.ultEnergy >= 100) {
      state.ultReadyHold += dt;
      if (state.ultReadyHold >= 1.85) {
        castPlayerUltimate();
      }
    } else {
      state.ultReadyHold = 0;
    }

    // Update Blizzard ultimate zones
    for (let i = state.blizzardZones.length - 1; i >= 0; i--) {
      const z = state.blizzardZones[i];
      z.timer -= dt;
      z.tickTimer -= dt;
      if (z.tickTimer <= 0) {
        z.tickTimer = 0.45;
        for (const t of state.tiles) {
          if (t.unit && t.unit.team !== z.team) {
            const dx = t.x - z.x;
            const dy = (t.y - z.y) / ISO_Y;
            if (Math.hypot(dx, dy) <= z.r) {
              applyDamage(t, z.dmg, z.team, 'human', { slow: 0.5, slowDuration: 2.5, vsBuilding: 1, isUlt: true });
              spawnBurst(t.x, t.y - 8, '#bae6fd', 4, 38, false);
            }
          }
        }
      }
      if (z.timer <= 0) state.blizzardZones.splice(i, 1);
    }

    // Update Starfall sky beams
    for (let i = state.starfallBeams.length - 1; i >= 0; i--) {
      state.starfallBeams[i].timer -= dt;
      if (state.starfallBeams[i].timer <= 0) state.starfallBeams.splice(i, 1);
    }

    // Update Undead Meat Wagon Plague Clouds
    for (let i = state.plaguePools.length - 1; i >= 0; i--) {
      const pool = state.plaguePools[i];
      pool.timer -= dt;
      pool.tickTimer -= dt;
      if (pool.tickTimer <= 0) {
        pool.tickTimer = 0.6;
        const centerTile = state.tileMap.get(pool.tileKey);
        if (centerTile) {
          const calcPoolDmg = (u, scale) => {
            if (pool.isNecrotic && pool.pctDmg) {
              const pctAmt = Math.round(u.maxHp * pool.pctDmg * scale);
              return Math.max(16, u.isCitadel ? Math.min(75, pctAmt) : pctAmt);
            }
            return Math.round(pool.dmg * scale);
          };
          if (centerTile.unit && centerTile.unit.team !== pool.team) {
            applyDamage(centerTile, calcPoolDmg(centerTile.unit, 1.0), pool.team, 'undead', { vsBuilding: 1 });
            state.plagueTicks++;
          }
          for (const nb of getNeighbors(centerTile)) {
            if (nb.unit && nb.unit.team !== pool.team) {
              applyDamage(nb, calcPoolDmg(nb.unit, pool.isNecrotic ? 0.85 : 0.45), pool.team, 'undead', { vsBuilding: 1 });
              state.plagueTicks++;
            }
          }
        }
      }
      if (pool.timer <= 0) state.plaguePools.splice(i, 1);
    }

    state.tickId++;
    const pSyn = getSynergyState('player');
    const eSyn = getSynergyState('enemy');

    for (const tile of state.tiles) {
      if (tile.flipAnim > 0) tile.flipAnim = Math.max(0, tile.flipAnim - dt * 2.8);
      const u = tile.unit;
      if (!u || u.lastStepTick === state.tickId) continue;
      u.lastStepTick = state.tickId;
      if (u.spawnAnim > 0) u.spawnAnim = Math.max(0, u.spawnAnim - dt * 3.5);
      if (u.atkAnim > 0) u.atkAnim = Math.max(0, u.atkAnim - dt * 4.2);
      if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt * 5.0);
      if (u.slowTimer > 0) u.slowTimer = Math.max(0, u.slowTimer - dt);
      if (u.ensnareTimer > 0) u.ensnareTimer = Math.max(0, u.ensnareTimer - dt);
      if (u.stunTimer > 0) u.stunTimer = Math.max(0, u.stunTimer - dt);
      if (u.freezeTimer > 0) u.freezeTimer = Math.max(0, u.freezeTimer - dt);
      if (u.bossShieldTimer > 0) u.bossShieldTimer = Math.max(0, u.bossShieldTimer - dt);
      if (u.bossBloodlustTimer > 0) u.bossBloodlustTimer = Math.max(0, u.bossBloodlustTimer - dt);
      if (u.rootTimer > 0) {
        u.rootTimer = Math.max(0, u.rootTimer - dt);
        u.rootTickTimer = (u.rootTickTimer || 0.5) - dt;
        if (u.rootTickTimer <= 0 && u.hp > 0) {
          u.rootTickTimer = 0.5;
          applyDamage(tile, 12, 'enemy', 'nightelf', null);
          if (tile.unit !== u || u.hp <= 0) continue;
        }
      }
      if (u.poisonTimer > 0) {
        u.poisonTimer = Math.max(0, u.poisonTimer - dt);
        u.poisonTickTimer -= dt;
        if (u.poisonTickTimer <= 0 && u.hp > 0) {
          u.poisonTickTimer = 0.80;
          const pTeam = u.poisonTeam || (u.team === 'player' ? 'enemy' : 'player');
          applyDamage(tile, u.poisonDmg || 10, pTeam, 'undead', null);
          if (tile.unit !== u || u.hp <= 0) continue;
        }
      }
      if (u.moveProgress < 1) u.moveProgress = Math.min(1, u.moveProgress + dt / 0.26);

      // Gold Mines (both Player & Enemy!)
      if (u.kind === 'mine') {
        if (u.team === 'player') {
          state.gold += u.income * 1.30 * dt;
          u.incomeTimer -= dt;
          if (u.incomeTimer <= 0) {
            u.incomeTimer = 2.2;
            addFloatingText(tile.x, tile.y - 18, '+' + Math.round(u.income * 1.30 * 2.2), '#8bf7a7', 11);
          }
        } else {
          const eRate = u.income * state.stageCfg.mineMult;
          state.enemyGold += eRate * dt;
          u.incomeTimer -= dt;
          if (u.incomeTimer <= 0) {
            u.incomeTimer = 2.6;
            addFloatingText(tile.x, tile.y - 18, '+' + Math.round(eRate * 2.6), '#fca5a5', 10);
          }
        }
        continue;
      }

      // Undead Blight Territory: Undead units standing on Undead-owned hexes regenerate HP
      const tileOwnerRace = tile.owner === 'player' ? state.playerRaceId : (tile.owner === 'enemy' ? state.enemyRaceId : null);
      if (u.raceId === 'undead' && tileOwnerRace === 'undead' && u.hp < u.maxHp) {
        const regen = Math.max(4, u.maxHp * 0.032) * dt;
        u.hp = Math.min(u.maxHp, u.hp + regen);
        state.blightHeals += regen;
        u.blightHealVisTimer -= dt;
        if (u.blightHealVisTimer <= 0) {
          u.blightHealVisTimer = 1.6;
          spawnBurst(tile.x, tile.y - 6, '#a855f7', 3, 22, false);
        }
      }

      // Human Holy Shield Aura: Human towers & Citadel grant golden shields + gentle heal to self & adjacent allies
      if (u.raceId === 'human' && (u.kind === 'tower' || u.isCitadel)) {
        u.shieldAuraTimer -= dt;
        if (u.shieldAuraTimer <= 0) {
          u.shieldAuraTimer = 3.0;
          grantHumanShield(tile, Math.round(u.maxHp * 0.20), Math.round(u.maxHp * 0.04));
          for (const nb of getNeighbors(tile)) {
            if (nb.unit && nb.unit.team === u.team && nb.unit.kind !== 'mine') {
              grantHumanShield(nb, Math.round(nb.unit.maxHp * 0.24), Math.round(nb.unit.maxHp * 0.05));
            }
          }
        }
      }

      // Orc Bloodlust Frenzy: below 55% HP or during Bloodlust Ultimate
      if (u.raceId === 'orc' && !u.isCitadel && u.kind !== 'mine') {
        const ultActive = (u.team === 'player' && state.bloodlustTimer > 0);
        u.isFrenzy = ultActive || (u.hp / u.maxHp < 0.55);
      } else {
        u.isFrenzy = false;
      }

      // Combat unit attack cooldown (racial synergies apply to both sides!)
      const syn = u.team === 'player' ? pSyn : eSyn;
      let spdMult = u.slowTimer > 0 ? 0.50 : 1.0;
      if (syn.race.id === 'orc' && syn.tier) spdMult *= syn.tier.atkSpeed;
      if (u.isFrenzy) {
        spdMult *= (u.team === 'player' && state.bloodlustTimer > 0) ? 1.80 : 1.70;
      }

      let effRange = u.range;
      if (syn.race.id === 'human' && syn.tier && (u.kind === 'ranged' || u.kind === 'tower' || u.kind === 'siege')) {
        effRange += syn.tier.rangeBonus;
      }

      if (u.isBoss) {
        if (u.bossBloodlustTimer > 0) spdMult *= 1.80;
        updateBossSkills(tile, u, dt);
        if (tile.unit !== u || u.hp <= 0) continue;
      }
      if (u.stunTimer > 0 || u.freezeTimer > 0) continue;

      const targetInRange = findNearestEnemyTile(tile, u.team, effRange);

      if (targetInRange) {
        u.cdTimer -= dt * spdMult;
        if (u.cdTimer <= 0) {
          u.cdTimer = u.cd;
          u.atkAnim = 1;
          u.facingAngle = Math.atan2(targetInRange.y - tile.y, targetInRange.x - tile.x);

          let effDmg = u.dmg;
          if (syn.race.id === 'human' && syn.tier && (u.kind === 'ranged' || u.kind === 'tower' || u.kind === 'siege')) {
            effDmg *= syn.tier.rangedDmg;
          }

          performUnitAttack(tile, targetInRange, u, effDmg);
          if (u.team === 'player' && Math.random() < 0.35) SFX.shoot();
        }
      } else {
        // Keep attack ready as soon as soldier steps into range
        if (u.cdTimer > 0.12) u.cdTimer = Math.max(0.12, u.cdTimer - dt * spdMult);
        // Mobile soldiers march forward hex-by-hex when no enemy is in range!
        if (u.canMove && u.moveProgress >= 1 && !(u.rootTimer > 0)) {
          let moveMult = u.slowTimer > 0 ? 0.55 : 1.0;
          if (u.team === 'player' && u.raceId === 'orc' && state.bloodlustTimer > 0) moveMult *= 1.40;
          u.moveTimer -= dt * moveMult;
          if (u.moveTimer <= 0) {
            const moved = tryAdvanceSoldier(tile, u);
            if (!moved) {
              u.moveTimer = 0.35;
            }
          }
        }
      }
    }

    // Update projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.progress += dt / p.duration;
      if (p.progress >= 1) {
        state.projectiles.splice(i, 1);
        let tt = p.targetTile;
        if ((!tt.unit || tt.unit.team === p.team) && p.targetUid) {
          const movedTarget = getNeighbors(tt).find((nb) => nb.unit && nb.unit.uid === p.targetUid && nb.unit.team !== p.team);
          if (movedTarget) tt = movedTarget;
        }
        if (tt.unit && tt.unit.team !== p.team) {
          applyDamage(tt, p.dmg, p.team, p.raceId, p);
        }
        if (p.aoe > 0) {
          const isFire = p.kind === 'shell' || p.kind === 'fireboulder';
          if (isFire) {
            spawnVfx({ kind: 'shockwave', x: tt.x, y: tt.y - 2, color: '#fb923c', fill: 'rgba(251,146,60,0.22)', maxRadius: 34, life: 0.30, maxLife: 0.30 });
          } else if (p.kind === 'arcaneboulder') {
            spawnVfx({ kind: 'shockwave', x: tt.x, y: tt.y - 2, color: '#c084fc', fill: 'rgba(192,132,252,0.20)', maxRadius: 28, life: 0.26, maxLife: 0.26 });
          }
          spawnBurst(tt.x, tt.y - 8, p.kind === 'plague' ? '#4ade80' : '#fb923c', 9, 52, true);
          for (const nb of getNeighbors(tt)) {
            if (nb.unit && nb.unit.team !== p.team) {
              applyDamage(nb, p.dmg * 0.6, p.team, p.raceId, p);
            }
          }
        }
        // Gryphon Storm Hammer instant blue lightning arc spark
        if (p.chainSpark) {
          const sparkTarget = state.tiles
            .filter((cand) => cand !== tt && cand.unit && cand.unit.team !== p.team && hexDist(tt, cand) <= 2.1)
            .sort((a, b) => hexDist(tt, a) - hexDist(tt, b))[0];
          if (sparkTarget) {
            spawnVfx({ kind: 'chain_bolt', points: makeLightningPoints(tt.x, tt.y - 10, sparkTarget.x, sparkTarget.y - 10), color: '#38bdf8', life: 0.24, maxLife: 0.24 });
            applyDamage(sparkTarget, p.dmg * 0.58, p.team, p.raceId, p);
          }
        }
        // Night Elf Glaive Thrower line-piercing continuation through enemy behind target
        if (p.pierceLeft > 0) {
          const vx = p.tx - p.sx;
          const vy = p.ty - p.sy;
          const vlen = Math.max(1, Math.hypot(vx, vy));
          const ux = vx / vlen;
          const uy = vy / vlen;
          const behind = state.tiles
            .filter((cand) => {
              if (cand === tt || !cand.unit || cand.unit.team === p.team) return false;
              const d = hexDist(tt, cand);
              if (d > 2.4) return false;
              const dx = cand.x - tt.x;
              const dy = cand.y - tt.y;
              const dl = Math.max(1, Math.hypot(dx, dy));
              return (dx * ux + dy * uy) / dl > 0.35;
            })
            .sort((a, b) => hexDist(tt, a) - hexDist(tt, b))[0];
          if (behind) {
            state.projectiles.push({
              sx: tt.x, sy: tt.y - 10,
              tx: behind.x, ty: behind.y - 10,
              targetTile: behind,
              targetUid: behind.unit ? behind.unit.uid : 0,
              team: p.team, raceId: p.raceId, kind: p.kind,
              dmg: p.dmg * 0.80, aoe: 0, slow: p.slow, vsBuilding: p.vsBuilding,
              bounceLeft: 0, pierceLeft: 0, isBounced: true, spin: true,
              arcHeight: 4, progress: 0, duration: 0.14
            });
          }
        }
        // Undead Meat Wagon leaves lingering 3.5s green Plague Cloud on impacted hex
        if (p.plague && !p.isBounced) {
          const existing = state.plaguePools.find((pl) => pl.tileKey === tt.key && pl.team === p.team);
          if (existing) {
            existing.timer = 3.5;
            existing.dmg = Math.max(existing.dmg, Math.round(p.dmg * 0.26));
          } else {
            state.plaguePools.push({
              tileKey: tt.key,
              x: tt.x,
              y: tt.y,
              timer: 3.5,
              maxTimer: 3.5,
              tickTimer: 0.45,
              team: p.team,
              dmg: Math.max(14, Math.round(p.dmg * 0.26))
            });
          }
          spawnBurst(tt.x, tt.y - 6, '#22c55e', 8, 44, false);
        }

        // Bounce (Night Elf synergy + unit multi-bounce across clustered enemies within 2 hexes)
        const syn = getSynergyState(p.team);
        const extraB = (syn.race.id === 'nightelf' && syn.tier) ? syn.tier.extraBounce : 0;
        const bounceRatio = (syn.race.id === 'nightelf' && syn.tier) ? syn.tier.bounceRatio : 0.55;
        const totalBounce = (p.bounceLeft || 0) + (p.isBounced ? 0 : extraB);
        if (totalBounce > 0) {
          const bounceTargets = state.tiles
            .filter((cand) => cand !== tt && cand.unit && cand.unit.team !== p.team && hexDist(tt, cand) <= 2)
            .sort((a, b) => hexDist(tt, a) - hexDist(tt, b));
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
    const playedStage = state.currentStage;
    const cfg = state.stageCfg;
    const isGrandVictory = playerWon && playedStage >= MAX_STAGE;

    if (playerWon) {
      state.save.winStreak = (state.save.winStreak || 0) + 1;
      if (!state.save.clearedStages.includes(playedStage)) {
        state.save.clearedStages.push(playedStage);
      }
      const nextStageNum = Math.min(MAX_STAGE, playedStage + 1);
      state.save.maxUnlockedStage = Math.max(state.save.maxUnlockedStage || 1, nextStageNum);
      state.save.stage = nextStageNum;
      state.retryStage = null;
      SFX.victory();
      state.fireworkTimer = 0.05;
    } else {
      state.save.winStreak = 0;
      state.retryStage = playedStage;
      SFX.defeat();
    }
    writeSave(state.save);

    const nextCfg = getStageConfig(Math.min(MAX_STAGE, playedStage + 1));
    if (dom.resultCard) dom.resultCard.classList.toggle('grand-victory', isGrandVictory);
    if (dom.resultShield) dom.resultShield.textContent = isGrandVictory ? '🏆' : '🛡️';

    if (isGrandVictory) {
      dom.resultTitle.textContent = '🏆 艾泽拉斯大获全胜！';
      dom.resultStreak.textContent = '征服全部 10 关战役 · 击败巫妖王（连胜 x' + state.save.winStreak + '）';
      dom.btnNextMatch.textContent = '再战第 10 关（冰冠王座）';
    } else if (playerWon) {
      dom.resultTitle.textContent = '第 ' + playedStage + ' 关 · 大获全胜！';
      dom.resultStreak.textContent = '连胜 x' + state.save.winStreak + ' · 下一关：第 ' + nextCfg.stage + ' 关 ' + nextCfg.name;
      dom.btnNextMatch.textContent = '挑战第 ' + nextCfg.stage + ' 关（' + nextCfg.name + '）';
    } else {
      dom.resultTitle.textContent = '第 ' + playedStage + ' 关 · 防线失守';
      dom.resultStreak.textContent = cfg.name + '（' + cfg.tierName + '）攻破了防线';
      dom.btnNextMatch.textContent = '再战第 ' + playedStage + ' 关';
    }

    dom.resultCrest.style.display = playerWon ? 'flex' : 'none';
    dom.resultStats.innerHTML =
      '<div class="stat-cell"><div class="stat-num">' + Math.round(state.elapsed) + 's</div><div class="stat-lbl">耗时</div></div>' +
      '<div class="stat-cell"><div class="stat-num">' + state.kills + '</div><div class="stat-lbl">击杀敌军</div></div>' +
      '<div class="stat-cell"><div class="stat-num">' + state.totalDamage.toLocaleString() + '</div><div class="stat-lbl">总输出</div></div>';

    dom.resultModal.classList.remove('hidden');
    updateHud();
  }

  function updateHud() {
    const pRace = RACES[state.playerRaceId];
    const eRace = RACES[state.enemyRaceId];
    const cfg = state.stageCfg;

    dom.playerEmblem.textContent = pRace.icon;
    dom.playerRaceLabel.textContent = pRace.name;
    dom.enemyEmblem.textContent = eRace.icon;
    dom.enemyRaceLabel.textContent = eRace.name;
    dom.bottomRaceIcon.textContent = pRace.icon;

    if (dom.stagePill) {
      dom.stagePill.textContent = '第 ' + cfg.stage + '/' + MAX_STAGE + ' 关 · ' + cfg.name + ' ▾';
      dom.stagePill.className = 'stage-pill ' + cfg.tierClass;
    }

    let pHex = 0, eHex = 0, income = 10;
    let pCit = null, eCit = null;
    for (const t of state.tiles) {
      if (t.owner === 'player') pHex++;
      else if (t.owner === 'enemy') eHex++;
      if (t.unit) {
        if (t.unit.isCitadel && t.unit.team === 'player') {
          pCit = t.unit;
          income += (t.unit.income || 6);
        }
        if (t.unit.isCitadel && t.unit.team === 'enemy') eCit = t.unit;
        if (t.unit.team === 'player' && t.unit.kind === 'mine') income += Math.round(t.unit.income * 1.30);
      }
    }

    dom.playerHexCount.textContent = pHex + '格';
    dom.enemyHexCount.textContent = eHex + '格';
    dom.playerHpBar.style.width = (pCit ? Math.max(0, (pCit.hp / pCit.maxHp) * 100) : 0) + '%';
    dom.enemyHpBar.style.width = (eCit ? Math.max(0, (eCit.hp / eCit.maxHp) * 100) : 0) + '%';

    dom.goldValue.textContent = Math.floor(state.gold).toLocaleString();
    dom.goldRate.textContent = '+' + Math.round(income) + '/s';

    for (const team of ['player', 'enemy']) {
      const el = document.getElementById(team + '-pop-count');
      if (!el) continue;
      const p = getPopulation(team);
      const extra = Math.max(0, p.pop - p.cap);
      el.textContent = '👥 ' + p.pop + '/' + p.cap;
      el.classList.toggle('pop-full', p.pop >= p.cap);
      const title = '主城 ★' + p.star + ' · 人口上限 ' + p.cap +
        (p.star < 3 ? '（升级主城后 ' + POP_CAPS[p.star] + '）' : '') +
        '。主城不占人口，金矿和战斗单位各占 1 人口；不死族骷髅可额外召唤最多 3 个。' +
        (extra > 0 ? '当前骷髅超编 ' + extra + ' 个。' : '');
      if (el.title !== title) el.title = title;
    }

    if (dom.btnUltimate && pRace.ultimate) {
      const pct = Math.min(100, Math.floor(state.ultEnergy));
      const ready = pct >= 100 && state.phase === 'playing';
      dom.ultIcon.textContent = pRace.ultimate.icon;
      dom.ultName.textContent = pRace.ultimate.name;
      dom.ultPct.textContent = ready ? '点击释放!' : pct + '%';
      dom.ultFill.style.width = pct + '%';
      dom.ultFill.style.background = ready
        ? 'linear-gradient(90deg, ' + pRace.ultimate.color + ' 0%, #fde047 100%)'
        : 'linear-gradient(90deg, ' + pRace.ultimate.color + '66 0%, ' + pRace.ultimate.color + 'aa 100%)';
      dom.btnUltimate.disabled = !ready;
      dom.btnUltimate.classList.toggle('ready', ready);
    }

    const syn = getSynergyState('player');
    if (syn.lv > 0) {
      dom.synergyText.textContent = pRace.name + '·' + pRace.synergyName + ' Lv.' + syn.lv + ' · ' + syn.tier.label;
    } else {
      dom.synergyText.textContent = pRace.name + '·' + pRace.synergyName + ' (' + syn.combatCount + '/2 激活)';
    }

    const eSyn = getSynergyState('enemy');
    if (dom.enemySynergyPill && dom.enemySynergyText) {
      if (eSyn.lv > 0) {
        dom.enemySynergyPill.classList.remove('hidden');
        dom.enemySynergyText.textContent = '敌' + eRace.synergyName + ' Lv.' + eSyn.lv;
      } else {
        dom.enemySynergyPill.classList.add('hidden');
      }
    }

    if (state.save.winStreak > 0) {
      dom.streakPill.classList.remove('hidden');
      dom.streakNum.textContent = String(state.save.winStreak);
    } else {
      dom.streakPill.classList.add('hidden');
    }

    const curCfg = getStageConfig(state.save.stage || 1);
    if (dom.startStageVal) {
      dom.startStageVal.textContent = '第 ' + curCfg.stage + '/' + MAX_STAGE + ' 关 · ' + curCfg.name;
    }
    dom.startStreakVal.textContent = String(state.save.winStreak);
    dom.btnSound.textContent = SFX.muted ? '🔇' : '🔊';
    updateBossHud();
  }

  function updateBossHud() {
    if (!dom.bossHudBar) return;
    const bt = findActiveBossTile();
    if (!bt || !bt.unit) {
      dom.bossHudBar.classList.add('hidden');
      return;
    }
    const b = bt.unit;
    dom.bossHudBar.classList.remove('hidden');
    dom.bossHudBar.classList.toggle('boss-ice', b.bossId === 'lich_king');
    dom.bossHudName.textContent = b.bossName || b.name;
    const hpRatio = Math.max(0, Math.min(100, (b.hp / Math.max(1, b.maxHp)) * 100));
    dom.bossHudHpFill.style.width = hpRatio.toFixed(1) + '%';
    dom.bossHudHpText.textContent = Math.max(0, Math.ceil(b.hp)) + ' / ' + b.maxHp;

    if (dom.bossHudPhase) {
      if (b.bossId === 'lich_king') {
        dom.bossHudPhase.textContent = b.bossPhase >= 2 ? 'P2 狂暴' : 'P1';
        dom.bossHudPhase.classList.toggle('phase-2', b.bossPhase >= 2);
      } else if (b.bossEnraged) {
        dom.bossHudPhase.textContent = '狂暴';
        dom.bossHudPhase.classList.add('phase-2');
      } else {
        dom.bossHudPhase.textContent = 'BOSS';
        dom.bossHudPhase.classList.remove('phase-2');
      }
    }

    if (dom.bossHudSkill) {
      const activeTg = state.bossTelegraphs.find((tg) => tg.bossUid === b.uid);
      if (activeTg && activeTg.label) {
        dom.bossHudSkill.textContent = activeTg.label + ' 即将爆发 (' + activeTg.timer.toFixed(1) + 's)';
        dom.bossHudSkill.classList.remove('hidden');
      } else if (b.bossCasting && b.bossCasting.name) {
        dom.bossHudSkill.textContent = b.bossCasting.name;
        dom.bossHudSkill.classList.remove('hidden');
      } else if (b.bossShieldTimer > 0) {
        dom.bossHudSkill.textContent = '🛡️ 圣盾术激活中 (' + b.bossShieldTimer.toFixed(1) + 's)';
        dom.bossHudSkill.classList.remove('hidden');
      } else {
        dom.bossHudSkill.classList.add('hidden');
      }
    }
  }

  function openStageModal() {
    if (!dom.stageModal || !dom.stageList) return;
    if (state.phase === 'playing') {
      state.stageModalReturnPhase = 'playing';
      state.phase = 'paused';
    } else {
      state.stageModalReturnPhase = null;
    }
    dom.pauseModal.classList.add('hidden');
    dom.resultModal.classList.add('hidden');
    const maxUnlocked = Math.max(state.currentStage, state.save.maxUnlockedStage || 1);
    if (dom.stageModalSub) {
      dom.stageModalSub.textContent = '已解锁 ' + maxUnlocked + ' / ' + MAX_STAGE + ' 关 · 点击任意已解锁关卡立即挑战';
    }
    dom.stageList.innerHTML = '';
    for (const st of CAMPAIGN_STAGES) {
      const unlocked = st.stage <= maxUnlocked;
      const cleared = (state.save.clearedStages || []).includes(st.stage);
      const isCurrent = st.stage === state.currentStage;
      const eRace = RACES[st.enemyRace] || RACES.orc;
      const btn = document.createElement('button');
      btn.className = 'stage-item' +
        (isCurrent ? ' current' : '') +
        (st.boss ? ' boss-stage' : '') +
        (!unlocked ? ' locked' : '');
      btn.disabled = !unlocked;
      const statusHtml = !unlocked
        ? '<span class="stage-item-status locked">🔒 未解锁</span>'
        : isCurrent
          ? '<span class="stage-item-status active">当前 ▶</span>'
          : cleared
            ? '<span class="stage-item-status cleared">已通关 ✅</span>'
            : '<span class="stage-item-status open">可挑战</span>';
      btn.innerHTML =
        '<div class="stage-num-badge">' + st.stage + '</div>' +
        '<div class="stage-item-main">' +
          '<div class="stage-item-top">' +
            '<span class="stage-item-name">' + st.name + '</span>' +
            (st.boss ? '<span class="stage-boss-chip">👑 ' + st.boss.name + '</span>' : '') +
          '</div>' +
          '<div class="stage-item-meta">' + eRace.icon + ' 敌方：' + eRace.name + ' · ' + st.starsLabel + ' ' + st.tierName + '</div>' +
        '</div>' +
        statusHtml;
      if (unlocked) {
        btn.addEventListener('click', () => {
          SFX.unlock();
          dom.stageModal.classList.add('hidden');
          dom.raceModal.classList.add('hidden');
          state.stageModalReturnPhase = null;
          state.save.stage = st.stage;
          writeSave(state.save);
          initMatch(st.stage);
          state.phase = 'playing';
        });
      }
      dom.stageList.appendChild(btn);
    }
    dom.stageModal.classList.remove('hidden');
  }

  function closeStageModal() {
    if (!dom.stageModal) return;
    dom.stageModal.classList.add('hidden');
    if (state.stageModalReturnPhase === 'playing') {
      state.phase = 'playing';
    }
    state.stageModalReturnPhase = null;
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
        '<div class="race-opt-tag">' + r.faction + ' · ' + (r.priceTag || '') + '</div>' +
        '<div class="race-opt-desc">' + r.synergyShort + ' · 大招：' + r.ultimate.icon + r.ultimate.name + '</div>';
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
      '<strong>【' + r.synergyName + '】</strong> ' + r.synergyDesc +
      '<br><span style="color:#93c5fd">需上阵 2 / 5 / 9 个战斗单位逐级强化</span>' +
      '<div class="info-trait-box">' +
        '<div><strong style="color:#fde047">★ 种族特性 · ' + r.traitName + '：</strong>' + r.traitDesc + '</div>' +
        '<div style="margin-top:4px"><strong style="color:' + r.ultimate.color + '">' + r.ultimate.icon + ' 种族大招 · ' + r.ultimate.name + '：</strong>' + r.ultimate.desc + '</div>' +
      '</div>';
    const citNames = (r.citadel.tierNames || [r.citadel.name]).join(' → ');
    const citUp = r.citadel.upgradeCost || [160, 320];
    const citRow =
      '<div class="info-unit-item" style="border-color:rgba(250,204,21,0.45)">' +
        '<strong>🏰 ' + citNames + '</strong>' +
        '<span class="u-role">可升星 ★2:' + citUp[0] + '金 / ★3:' + citUp[1] + '金 · 收入+6/+14/+24/s</span>' +
      '</div>';
    dom.infoUnitList.innerHTML = citRow + r.units.map((u) => {
      const uc = u.upgradeCost || [110, 235];
      return '<div class="info-unit-item"><strong>' + u.name + '</strong><span class="u-role">' + u.role + ' · 升星 ' + uc[0] + '/' + uc[1] + '金</span></div>';
    }).join('');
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

  function findTileAtPoint(wx, wy) {
    let best = null;
    let bestDist = Infinity;
    const hitR = state.hexR * 0.98;
    const iso = state.isoY || ISO_Y;
    for (const t of state.tiles) {
      const dx = wx - t.x;
      const dy = (wy - t.y) / iso;
      const d = Math.hypot(dx, dy);
      if (d <= hitR && d < bestDist) {
        bestDist = d;
        best = t;
      }
    }
    return best;
  }

  function handleTileTap(sx, sy) {
    if (state.phase !== 'playing') return;
    const world = screenToWorld(sx, sy);
    const tile = findTileAtPoint(world.x, world.y);
    if (!tile || tile.obstacle) return;

    if (tile.owner === 'player' && !tile.unit) {
      if (!trySummonOnTile(tile)) {
        const p = getPopulation('player');
        if (p.pop >= p.cap) {
          showToast('人口已满 (' + p.pop + '/' + p.cap + ')，请升级主城或升星兵种！', true);
        } else {
          addFloatingText(tile.x, tile.y - 14, '金币不足', '#fca5a5', 12);
        }
      }
    } else if (tile.unit && tile.unit.team === 'player') {
      tryUpgradeTile(tile);
    }
  }

  // Unified Camera Pan / Pinch-to-Zoom / Tap-vs-Drag Input
  const DRAG_THRESHOLD = 8;
  const activePointers = new Map();
  let dragState = null;
  let pinchState = null;
  let minimapPointerId = null;
  let suppressTap = false;

  function getCanvasLocal(e) {
    const rect = dom.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function isInsideMinimap(pt) {
    const mm = state.minimapRect;
    if (!mm) return false;
    return pt.x >= mm.x && pt.x <= mm.x + mm.w && pt.y >= mm.y && pt.y <= mm.y + mm.h;
  }

  function panCameraFromMinimap(pt) {
    const mm = state.minimapRect;
    const b = state.boardBounds;
    if (!mm || !b) return;
    const wx = (pt.x - mm.offX) / mm.scale + b.minX;
    const wy = (pt.y - mm.offY) / mm.scale + b.minY;
    // If currently in full-map overview, smoothly zoom to comfortable battle zoom around tapped spot
    const targetZoom = state.cam.zoom <= (state.cam.fitZoom || 0.46) * 1.12 ? 1.0 : state.cam.zoom;
    panToWorld(wx, wy, targetZoom);
  }

  dom.canvas.addEventListener('pointerdown', (e) => {
    SFX.unlock();
    const pt = getCanvasLocal(e);
    activePointers.set(e.pointerId, pt);
    try { dom.canvas.setPointerCapture(e.pointerId); } catch (err) {}

    // Interactive Minimap: tap or drag immediately pans the main camera without triggering tile click
    if (activePointers.size === 1 && isInsideMinimap(pt)) {
      minimapPointerId = e.pointerId;
      suppressTap = true;
      dragState = null;
      pinchState = null;
      panCameraFromMinimap(pt);
      return;
    }

    if (activePointers.size === 1) {
      minimapPointerId = null;
      suppressTap = false;
      pinchState = null;
      dragState = {
        id: e.pointerId,
        startX: pt.x,
        startY: pt.y,
        startPanX: state.cam.panX,
        startPanY: state.cam.panY,
        moved: false
      };
    } else if (activePointers.size === 2) {
      minimapPointerId = null;
      suppressTap = true;
      dragState = null;
      const pts = Array.from(activePointers.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      pinchState = {
        startDist: dist,
        startZoom: state.cam.zoom,
        lastMidX: midX,
        lastMidY: midY
      };
      dom.canvas.classList.add('dragging');
    }
  });

  dom.canvas.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    const pt = getCanvasLocal(e);
    activePointers.set(e.pointerId, pt);

    if (minimapPointerId === e.pointerId) {
      panCameraFromMinimap(pt);
      return;
    }

    if (activePointers.size === 2 && pinchState) {
      const pts = Array.from(activePointers.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      // Apply midpoint pan delta first, then zoom around current midpoint
      state.cam.panX += midX - pinchState.lastMidX;
      state.cam.panY += midY - pinchState.lastMidY;
      pinchState.lastMidX = midX;
      pinchState.lastMidY = midY;
      const targetZoom = pinchState.startZoom * (dist / pinchState.startDist);
      zoomAt(midX, midY, targetZoom);
      return;
    }

    if (activePointers.size === 1 && dragState && dragState.id === e.pointerId) {
      const dx = pt.x - dragState.startX;
      const dy = pt.y - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        dragState.moved = true;
        suppressTap = true;
        dom.canvas.classList.add('dragging');
      }
      if (dragState.moved) {
        state.cam.panX = dragState.startPanX + dx;
        state.cam.panY = dragState.startPanY + dy;
        clampCamera();
      }
    }
  });

  function finishPointer(e, cancelled) {
    if (!activePointers.has(e.pointerId)) return;
    const pt = getCanvasLocal(e);
    activePointers.delete(e.pointerId);

    if (minimapPointerId === e.pointerId) {
      minimapPointerId = null;
      if (activePointers.size === 0) {
        dom.canvas.classList.remove('dragging');
        dragState = null;
        pinchState = null;
        suppressTap = false;
      }
      return;
    }

    if (activePointers.size === 0) {
      dom.canvas.classList.remove('dragging');
      const shouldTap = !cancelled && !suppressTap && dragState && dragState.id === e.pointerId && !dragState.moved;
      dragState = null;
      pinchState = null;
      suppressTap = false;
      if (shouldTap) {
        handleTileTap(pt.x, pt.y);
      }
    } else if (activePointers.size === 1) {
      // Transition cleanly from 2-finger pinch to 1-finger pan without firing a tap
      pinchState = null;
      const rem = activePointers.entries().next().value;
      dragState = {
        id: rem[0],
        startX: rem[1].x,
        startY: rem[1].y,
        startPanX: state.cam.panX,
        startPanY: state.cam.panY,
        moved: true
      };
    }
  }

  dom.canvas.addEventListener('pointerup', (e) => finishPointer(e, false));
  dom.canvas.addEventListener('pointercancel', (e) => finishPointer(e, true));

  dom.canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const pt = getCanvasLocal(e);
    const factor = Math.exp(-e.deltaY * 0.0016);
    zoomAt(pt.x, pt.y, state.cam.zoom * factor);
  }, { passive: false });

  if (dom.btnResetView) {
    dom.btnResetView.addEventListener('click', () => {
      SFX.unlock();
      toggleFullMapView();
    });
  }

  // UI Button Bindings
  dom.btnStartGame.addEventListener('click', () => {
    SFX.unlock();
    dom.raceModal.classList.add('hidden');
    state.retryStage = null;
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
  if (dom.stagePill) {
    dom.stagePill.addEventListener('click', () => {
      SFX.unlock();
      openStageModal();
    });
  }
  if (dom.btnCloseStage) dom.btnCloseStage.addEventListener('click', closeStageModal);
  if (dom.btnPauseStages) dom.btnPauseStages.addEventListener('click', openStageModal);
  if (dom.btnResultStages) dom.btnResultStages.addEventListener('click', openStageModal);

  dom.btnPause.addEventListener('click', () => {
    if (state.phase === 'playing') {
      state.phase = 'paused';
      dom.pauseModal.classList.remove('hidden');
    } else if (state.phase === 'paused') {
      dom.pauseModal.classList.add('hidden');
      state.phase = 'playing';
    }
  });

  dom.btnResume.addEventListener('click', () => {
    dom.pauseModal.classList.add('hidden');
    state.phase = 'playing';
  });

  dom.btnRestart.addEventListener('click', () => {
    dom.pauseModal.classList.add('hidden');
    initMatch(state.currentStage);
    state.phase = 'playing';
  });

  function openRacePicker() {
    dom.pauseModal.classList.add('hidden');
    dom.resultModal.classList.add('hidden');
    state.retryStage = null;
    state.phase = 'title';
    renderRaceModal();
    updateHud();
    dom.raceModal.classList.remove('hidden');
  }

  if (dom.btnUltimate) {
    dom.btnUltimate.addEventListener('click', () => {
      SFX.unlock();
      castPlayerUltimate();
    });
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
    getStageConfig,
    getCampaignStages: () => CAMPAIGN_STAGES,
    openStageModal,
    closeStageModal,
    getActiveBoss: () => findActiveBossTile(),
    unlockAllStages: () => {
      state.save.maxUnlockedStage = MAX_STAGE;
      state.save.clearedStages = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      writeSave(state.save);
    },
    getSynergyState,
    initMatch,
    trySummonOnTile,
    tryUpgradeTile,
    castUltimate: castPlayerUltimate,
    setCamera: (zoom, panX, panY) => {
      state.cam.zoom = zoom;
      state.cam.panX = panX || 0;
      state.cam.panY = panY || 0;
      clampCamera();
      renderFrame(ctx, state, state.canvasW, state.canvasH);
    },
    zoomAt: (sx, sy, zoom) => {
      zoomAt(sx, sy, zoom);
      renderFrame(ctx, state, state.canvasW, state.canvasH);
    },
    resetCamera: () => {
      resetCamera();
      renderFrame(ctx, state, state.canvasW, state.canvasH);
    },
    showFullMap: () => {
      showFullMap();
      renderFrame(ctx, state, state.canvasW, state.canvasH);
    },
    panToWorld: (wx, wy, z) => {
      panToWorld(wx, wy, z);
      renderFrame(ctx, state, state.canvasW, state.canvasH);
    },
    screenToWorld,
    worldToScreen,
    getNeighbors,
    getPopulation,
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
