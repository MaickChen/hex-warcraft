(function (global) {
  'use strict';

  const RACES = {
    human: {
      id: 'human',
      name: '人族',
      faction: '联盟 · 铁壁炮台流',
      icon: '🛡️',
      accent: '#3b82f6',
      accentLight: '#93c5fd',
      synergyName: '联盟炮台',
      synergyShort: '圣光护盾 · 超远炮台火力网',
      synergyDesc: '远程与防御塔伤害 +20% / +35% / +55%，射程 +0.5 / +0.8 / +1.2 格',
      traitName: '圣光护盾',
      traitDesc: '箭塔与主城每 3 秒为自身及邻近友军套上金色圣光护盾并微量回血',
      priceTag: '高价精锐 (30~250金)',
      boxCurve: [30, 55, 85, 120, 160, 205, 250],
      ultimate: {
        id: 'blizzard',
        name: '暴风雪',
        icon: '❄️',
        desc: '在敌军密集区降下 3.5 秒冰雨，造成持续范围伤害并减速 50%',
        color: '#38bdf8'
      },
      tiers: [
        { count: 2, label: '远程/塔+20% · 射程+0.5', rangedDmg: 1.20, rangeBonus: 0.5 },
        { count: 5, label: '远程/塔+35% · 射程+0.8', rangedDmg: 1.35, rangeBonus: 0.8 },
        { count: 9, label: '远程/塔+55% · 射程+1.2', rangedDmg: 1.55, rangeBonus: 1.2 }
      ],
      citadel: { name: '城镇大厅', tierNames: ['城镇大厅', '主城要塞', '暴风城堡'], hp: 1920, dmg: 50, range: 3.8, cd: 1.06, proj: 'arrow', upgradeCost: [160, 320], citadelIncome: [6, 14, 24] },
      units: [
        {
          id: 'human_mine', kind: 'mine', tier: 1, name: '农民金矿',
          role: '精锐经济 · +22金/秒',
          hp: 240, dmg: 0, range: 0, cd: 1.8, income: 22, weight: 22,
          upgradeCost: [80, 175],
          canMove: false, color: '#facc15', sprite: 'human_mine'
        },
        {
          id: 'human_footman', kind: 'melee', tier: 1, name: '步兵',
          role: '盾击剑弧 · 扛线微控并自套小盾',
          hp: 560, dmg: 46, range: 1.25, cd: 0.88, weight: 19,
          shieldBash: true, upgradeCost: [85, 185],
          canMove: true, moveCd: 1.62, color: '#3b82f6', proj: 'shield_slash', sprite: 'human_footman'
        },
        {
          id: 'human_rifleman', kind: 'ranged', tier: 2, name: '火枪手',
          role: '双发连射 · 炙热膛口火光',
          hp: 255, dmg: 52, range: 4.1, cd: 0.88, weight: 20,
          twinBurst: true, upgradeCost: [115, 240],
          canMove: true, moveCd: 1.58, color: '#60a5fa', proj: 'musket_burst', sprite: 'human_rifleman'
        },
        {
          id: 'human_tower', kind: 'tower', tier: 2, name: '圣光箭塔',
          role: '4.9格超远射程 · 周围套圣光护盾',
          hp: 565, dmg: 37, range: 4.9, cd: 0.56, weight: 18,
          upgradeCost: [125, 260],
          canMove: false, color: '#94a3b8', proj: 'arrow', sprite: 'human_tower'
        },
        {
          id: 'human_mortar', kind: 'siege', tier: 3, name: '迫击炮小队',
          role: '高弧爆弹 · 5.5格烈焰弹坑轰炸',
          hp: 275, dmg: 96, range: 5.5, cd: 1.82, aoe: 1.3, weight: 12,
          upgradeCost: [165, 335],
          canMove: false, color: '#f59e0b', proj: 'shell', sprite: 'human_mortar'
        },
        {
          id: 'human_gryphon', kind: 'ranged', tier: 3, name: '狮鹫骑士',
          role: '风暴战锤 · 命中触发蓝色电弧弹射',
          hp: 390, dmg: 80, range: 4.3, cd: 1.02, bounce: 1, chainSpark: true, weight: 9,
          upgradeCost: [170, 345],
          canMove: true, moveCd: 1.28, color: '#38bdf8', proj: 'hammer', sprite: 'human_gryphon'
        }
      ]
    },

    orc: {
      id: 'orc',
      name: '兽族',
      faction: '部落 · 狂暴冲锋流',
      icon: '🪓',
      accent: '#ef4444',
      accentLight: '#fca5a5',
      synergyName: '部落嗜血',
      synergyShort: '半血嗜血吸血 · 狂暴拆塔',
      synergyDesc: '全军攻速 +20% / +35% / +50%，对防御塔与主城额外 +40% 伤害',
      traitName: '半血嗜血',
      traitDesc: '兽族战斗单位血量低于 55% 触发红光狂暴：攻速 +70%、攻击附带 25% 吸血',
      priceTag: '快攻中低价 (25~200金)',
      boxCurve: [25, 42, 65, 92, 125, 160, 200],
      ultimate: {
        id: 'bloodlust',
        name: '嗜血战吼',
        icon: '🔥',
        desc: '全军 6 秒红光狂暴：攻速 +80%、移速 +40%、攻击 30% 吸血',
        color: '#ef4444'
      },
      tiers: [
        { count: 2, label: '攻速+20% · 拆塔+40%', atkSpeed: 1.20, siegeBonus: 1.40 },
        { count: 5, label: '攻速+35% · 拆塔+40%', atkSpeed: 1.35, siegeBonus: 1.40 },
        { count: 9, label: '攻速+50% · 拆塔+40%', atkSpeed: 1.50, siegeBonus: 1.40 }
      ],
      citadel: { name: '大厅', tierNames: ['大厅', '部落要塞', '奥格堡垒'], hp: 1880, dmg: 54, range: 3.8, cd: 1.06, proj: 'spear', upgradeCost: [160, 320], citadelIncome: [6, 14, 24] },
      units: [
        {
          id: 'orc_mine', kind: 'mine', tier: 1, name: '苦工金矿',
          role: '经济 · +18金/秒',
          hp: 220, dmg: 0, range: 0, cd: 1.8, income: 18, weight: 22,
          upgradeCost: [80, 175],
          canMove: false, color: '#facc15', sprite: 'orc_mine'
        },
        {
          id: 'orc_grunt', kind: 'melee', tier: 1, name: '兽人步兵',
          role: '猩红重斧横扫 · 顺劈1名邻近敌军',
          hp: 545, dmg: 56, range: 1.25, cd: 0.88, weight: 24,
          cleave: 1, upgradeCost: [85, 185],
          canMove: true, moveCd: 1.24, color: '#22c55e', proj: 'axe_cleave', sprite: 'orc_grunt'
        },
        {
          id: 'orc_raider', kind: 'melee', tier: 2, name: '狼骑兵',
          role: '扑咬诱捕网 · 减速45%+拆建筑1.65倍',
          hp: 460, dmg: 66, range: 1.25, cd: 0.80, vsBuilding: 1.65,
          ensnare: true, slow: 0.45, slowDuration: 1.8, weight: 22,
          upgradeCost: [120, 250],
          canMove: true, moveCd: 0.96, color: '#a16207', proj: 'ensnare_pounce', sprite: 'orc_raider'
        },
        {
          id: 'orc_headhunter', kind: 'ranged', tier: 2, name: '巨魔猎头',
          role: '疾速投矛 · 高频穿刺长矛',
          hp: 250, dmg: 48, range: 3.9, cd: 0.74, weight: 17,
          upgradeCost: [110, 230],
          canMove: true, moveCd: 1.45, color: '#14b8a6', proj: 'spear', sprite: 'orc_headhunter'
        },
        {
          id: 'orc_totem', kind: 'tower', tier: 2, name: '萨满图腾塔',
          role: '瞬发连锁闪电 · 锯齿电弧跳跃2~3敌',
          hp: 475, dmg: 45, range: 4.3, cd: 0.84, bounce: 2, weight: 7,
          upgradeCost: [120, 250],
          canMove: false, color: '#f97316', proj: 'chain_lightning', sprite: 'orc_totem'
        },
        {
          id: 'orc_catapult', kind: 'siege', tier: 3, name: '投石车',
          role: '烈焰焦油巨石 · 燃烧拖尾范围溅射',
          hp: 290, dmg: 98, range: 5.2, cd: 1.82, aoe: 1.35, weight: 8,
          upgradeCost: [165, 330],
          canMove: false, color: '#dc2626', proj: 'fireboulder', sprite: 'orc_catapult'
        }
      ]
    },

    nightelf: {
      id: 'nightelf',
      name: '暗夜精灵',
      faction: '自然 · 灵动弹幕流',
      icon: '🌙',
      accent: '#a855f7',
      accentLight: '#d8b4fe',
      synergyName: '月神弹射',
      synergyShort: '古树拔根行军 · 多段月刃弹幕',
      synergyDesc: '全军攻击弹射 1 / 2 / 3 个邻近敌人，并获得 14% / 22% / 30% 闪避',
      traitName: '古树拔根',
      traitDesc: '连守护古树防御塔都会自己拔根往前走！弓手与女猎手高频多段月刃弹射 + 高闪避',
      priceTag: '均衡中价 (28~225金)',
      boxCurve: [28, 48, 72, 105, 140, 180, 225],
      ultimate: {
        id: 'starfall',
        name: '星辰坠落',
        icon: '🌠',
        desc: '召唤银紫星光光束轰击全图最多 7 名敌军，造成巨额魔法伤害',
        color: '#c084fc'
      },
      tiers: [
        { count: 2, label: '弹射+1目标 · 闪避14%', extraBounce: 1, bounceRatio: 0.52, dodge: 0.14 },
        { count: 5, label: '弹射+2目标 · 闪避22%', extraBounce: 2, bounceRatio: 0.62, dodge: 0.22 },
        { count: 9, label: '弹射+3目标 · 闪避30%', extraBounce: 3, bounceRatio: 0.70, dodge: 0.30 }
      ],
      citadel: { name: '生命之树', tierNames: ['生命之树', '远古之树', '永恒之树'], hp: 1840, dmg: 54, range: 4.0, cd: 1.00, proj: 'arcaneboulder', aoe: 0.85, upgradeCost: [160, 320], citadelIncome: [6, 14, 24] },
      units: [
        {
          id: 'ne_mine', kind: 'mine', tier: 1, name: '小精灵金矿',
          role: '经济 · +19金/秒',
          hp: 205, dmg: 0, range: 0, cd: 1.7, income: 19, weight: 22,
          upgradeCost: [80, 175],
          canMove: false, color: '#38bdf8', sprite: 'ne_mine'
        },
        {
          id: 'ne_treant', kind: 'melee', tier: 1, name: '树人守卫',
          role: '树根重击 · 翠绿大地震荡波',
          hp: 545, dmg: 47, range: 1.25, cd: 0.94, weight: 18,
          upgradeCost: [85, 185],
          canMove: true, moveCd: 1.54, color: '#16a34a', proj: 'root_slam', sprite: 'ne_treant'
        },
        {
          id: 'ne_archer', kind: 'ranged', tier: 1, name: '弓箭手',
          role: '疾射银月箭 · 超快攻速微光箭尾',
          hp: 230, dmg: 39, range: 4.2, cd: 0.60, bounce: 1, weight: 21,
          upgradeCost: [80, 175],
          canMove: true, moveCd: 1.48, color: '#a855f7', proj: 'moonarrow', sprite: 'ne_archer'
        },
        {
          id: 'ne_huntress', kind: 'ranged', tier: 2, name: '女猎手',
          role: '旋刃连弹 · 巨型月刃弹射2~3敌',
          hp: 345, dmg: 48, range: 3.4, cd: 0.80, bounce: 2, weight: 18,
          upgradeCost: [120, 250],
          canMove: true, moveCd: 1.48, color: '#c084fc', proj: 'glaive', sprite: 'ne_huntress'
        },
        {
          id: 'ne_ancient', kind: 'tower', tier: 3, name: '守护古树',
          role: '拔根行军塔 · 抛射奥术巨岩',
          hp: 535, dmg: 54, range: 4.5, cd: 0.92, weight: 13,
          upgradeCost: [160, 325],
          canMove: true, moveCd: 1.85, color: '#4ade80', proj: 'arcaneboulder', sprite: 'ne_ancient'
        },
        {
          id: 'ne_glaive', kind: 'siege', tier: 3, name: '投刃车',
          role: '直线贯穿巨刃 · 穿透目标再斩后排',
          hp: 275, dmg: 86, range: 5.2, cd: 1.50, aoe: 0.9, pierce: 1, weight: 8,
          upgradeCost: [165, 335],
          canMove: false, color: '#e879f9', proj: 'big_glaive', sprite: 'ne_glaive'
        }
      ]
    },

    undead: {
      id: 'undead',
      name: '不死族',
      faction: '亡灵 · 腐地尸海流',
      icon: '💀',
      accent: '#10b981',
      accentLight: '#6ee7b7',
      synergyName: '亡灵天灾',
      synergyShort: '暗紫腐地回血 · 毒雾尸海',
      synergyDesc: '击杀或阵亡时 35% / 55% / 75% 概率在附近腐地免费召唤骷髅战士',
      traitName: '暗紫腐地',
      traitDesc: '占领地块染成暗紫腐地（亡灵站在上面持续回血），绞肉车留下 3.5 秒绿毒瘟疫池',
      priceTag: '廉价尸海 (20~185金)',
      boxCurve: [20, 35, 55, 80, 110, 145, 185],
      ultimate: {
        id: 'army_of_dead',
        name: '亡者大军',
        icon: '💀',
        desc: '在前线瞬间召唤 4-5 名骷髅战士，并为全体友方亡灵爆发回血',
        color: '#22c55e'
      },
      tiers: [
        { count: 2, label: '35%召骷髅 · 腐地回血', summonChance: 0.35 },
        { count: 5, label: '55%召骷髅 · 腐地回血', summonChance: 0.55 },
        { count: 9, label: '75%召骷髅 · 腐地回血', summonChance: 0.75 }
      ],
      citadel: { name: '通灵塔城', tierNames: ['通灵塔城', '亡者大厅', '黑色城堡'], hp: 1860, dmg: 50, range: 3.9, cd: 1.04, proj: 'frost_ray', slow: 0.35, slowDuration: 2.0, upgradeCost: [160, 320], citadelIncome: [6, 14, 24] },
      units: [
        {
          id: 'ud_mine', kind: 'mine', tier: 1, name: '侍僧金矿',
          role: '经济 · +18金/秒',
          hp: 215, dmg: 0, range: 0, cd: 1.8, income: 18, weight: 22,
          upgradeCost: [75, 165],
          canMove: false, color: '#a855f7', sprite: 'ud_mine'
        },
        {
          id: 'ud_ghoul', kind: 'melee', tier: 1, name: '食尸鬼',
          role: '疾速双爪连抓 · 2段绿红爪痕',
          hp: 405, dmg: 48, range: 1.25, cd: 0.72, weight: 20,
          dualHit: true, upgradeCost: [75, 165],
          canMove: true, moveCd: 1.12, color: '#4ade80', proj: 'dual_claw', sprite: 'ud_ghoul'
        },
        {
          id: 'ud_fiend', kind: 'ranged', tier: 2, name: '穴居恶魔',
          role: '蛛网毒刺 · 减速35%+持续中毒',
          hp: 275, dmg: 44, range: 4.0, cd: 0.86, slow: 0.35, slowDuration: 2.0,
          poison: true, weight: 19,
          upgradeCost: [110, 235],
          canMove: true, moveCd: 1.56, color: '#2dd4bf', proj: 'venom', sprite: 'ud_fiend'
        },
        {
          id: 'ud_ziggurat', kind: 'tower', tier: 2, name: '通灵塔',
          role: '冰晶射线 · 瞬发寒冰光束+冻环减速',
          hp: 500, dmg: 42, range: 4.6, cd: 0.80, slow: 0.40, slowDuration: 2.0, weight: 13,
          upgradeCost: [120, 250],
          canMove: false, color: '#38bdf8', proj: 'frost_ray', sprite: 'ud_ziggurat'
        },
        {
          id: 'ud_abom', kind: 'melee', tier: 3, name: '憎恶',
          role: '屠刀震荡波 · 巨坦范围劈砍',
          hp: 685, dmg: 62, range: 1.25, cd: 1.10, aoe: 1.0, weight: 15,
          upgradeCost: [155, 315],
          canMove: true, moveCd: 1.66, color: '#84cc16', proj: 'cleaver_slam', sprite: 'ud_abom'
        },
        {
          id: 'ud_meatwagon', kind: 'siege', tier: 3, name: '绞肉车',
          role: '瘟疫毒桶 · 爆出3.5秒冒泡绿毒池',
          hp: 275, dmg: 86, range: 5.2, cd: 1.78, aoe: 1.35, plague: true, weight: 11,
          upgradeCost: [165, 335],
          canMove: false, color: '#22c55e', proj: 'plague', sprite: 'ud_meatwagon'
        }
      ]
    }
  };

  const SKELETON_UNIT = {
    id: 'ud_skeleton',
    kind: 'melee',
    tier: 1,
    name: '骷髅战士',
    role: '召唤近战 · 天灾兵海',
    hp: 250,
    dmg: 36,
    range: 1.25,
    cd: 0.82,
    weight: 0,
    upgradeCost: [75, 165],
    canMove: true,
    moveCd: 1.18,
    color: '#e2e8f0',
    proj: 'slash',
    sprite: 'ud_skeleton'
  };

  const RACE_ORDER = ['human', 'orc', 'nightelf', 'undead'];

  function pickEnemyRace(playerRaceId, matchNum) {
    const others = RACE_ORDER.filter((r) => r !== playerRaceId);
    return others[matchNum % others.length];
  }

  global.HEX_RACES = {
    RACES,
    RACE_ORDER,
    SKELETON_UNIT,
    pickEnemyRace
  };
})(window);
