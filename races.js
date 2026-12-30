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
      citadel: { name: '暴风主城', hp: 1850, dmg: 46, range: 3.5, cd: 1.12, proj: 'arrow' },
      units: [
        {
          id: 'human_mine', kind: 'mine', name: '农民金矿', role: '经济 · +18金/秒',
          hp: 220, dmg: 0, range: 0, cd: 1.8, income: 18, weight: 22,
          canMove: false, color: '#facc15', sprite: 'human_mine'
        },
        {
          id: 'human_footman', kind: 'melee', name: '步兵', role: '近战铁盾 · 扛线吃盾踩地',
          hp: 520, dmg: 44, range: 1.25, cd: 0.88, weight: 19,
          canMove: true, moveCd: 1.65, color: '#3b82f6', proj: 'slash', sprite: 'human_footman'
        },
        {
          id: 'human_rifleman', kind: 'ranged', name: '火枪手', role: '机动远程 · 精准连射',
          hp: 245, dmg: 48, range: 4.1, cd: 0.84, weight: 20,
          canMove: true, moveCd: 1.60, color: '#60a5fa', proj: 'bullet', sprite: 'human_rifleman'
        },
        {
          id: 'human_tower', kind: 'tower', name: '圣光箭塔', role: '全游最长射程 · 周围套圣光护盾',
          hp: 540, dmg: 35, range: 4.9, cd: 0.56, weight: 18,
          canMove: false, color: '#94a3b8', proj: 'arrow', sprite: 'human_tower'
        },
        {
          id: 'human_mortar', kind: 'siege', name: '迫击炮小队', role: '超远攻城 · 5.5格弧线轰炸',
          hp: 265, dmg: 92, range: 5.5, cd: 1.82, aoe: 1.3, weight: 12,
          canMove: false, color: '#f59e0b', proj: 'shell', sprite: 'human_mortar'
        },
        {
          id: 'human_gryphon', kind: 'ranged', name: '狮鹫骑士', role: '机动精英 · 雷霆战锤弹射',
          hp: 375, dmg: 78, range: 4.3, cd: 1.02, bounce: 1, weight: 9,
          canMove: true, moveCd: 1.30, color: '#38bdf8', proj: 'hammer', sprite: 'human_gryphon'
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
      citadel: { name: '奥格要塞', hp: 1860, dmg: 50, range: 3.3, cd: 1.15, proj: 'spear' },
      units: [
        {
          id: 'orc_mine', kind: 'mine', name: '苦工金矿', role: '经济 · +18金/秒',
          hp: 220, dmg: 0, range: 0, cd: 1.8, income: 18, weight: 22,
          canMove: false, color: '#facc15', sprite: 'orc_mine'
        },
        {
          id: 'orc_grunt', kind: 'melee', name: '兽人步兵', role: '狂暴近战 · 半血嗜血吸血',
          hp: 540, dmg: 58, range: 1.25, cd: 0.86, weight: 24,
          canMove: true, moveCd: 1.24, color: '#22c55e', proj: 'axe', sprite: 'orc_grunt'
        },
        {
          id: 'orc_raider', kind: 'melee', name: '狼骑兵', role: '疾速突袭 · 拆建筑/金矿专精',
          hp: 455, dmg: 68, range: 1.25, cd: 0.78, vsBuilding: 1.65, weight: 22,
          canMove: true, moveCd: 0.96, color: '#a16207', proj: 'slash', sprite: 'orc_raider'
        },
        {
          id: 'orc_headhunter', kind: 'ranged', name: '巨魔猎头', role: '机动远程 · 疾速投矛',
          hp: 250, dmg: 48, range: 3.9, cd: 0.75, weight: 17,
          canMove: true, moveCd: 1.45, color: '#14b8a6', proj: 'spear', sprite: 'orc_headhunter'
        },
        {
          id: 'orc_totem', kind: 'tower', name: '萨满图腾塔', role: '战鼓图腾 · 连锁闪电',
          hp: 470, dmg: 44, range: 4.3, cd: 0.82, bounce: 1, weight: 7,
          canMove: false, color: '#f97316', proj: 'lightning', sprite: 'orc_totem'
        },
        {
          id: 'orc_catapult', kind: 'siege', name: '投石车', role: '固定攻城 · 烈焰巨石',
          hp: 290, dmg: 98, range: 5.2, cd: 1.82, aoe: 1.35, weight: 8,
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
      citadel: { name: '生命之树', hp: 1800, dmg: 45, range: 3.6, cd: 1.02, proj: 'moonarrow' },
      units: [
        {
          id: 'ne_mine', kind: 'mine', name: '小精灵金矿', role: '经济 · +19金/秒',
          hp: 205, dmg: 0, range: 0, cd: 1.7, income: 19, weight: 22,
          canMove: false, color: '#38bdf8', sprite: 'ne_mine'
        },
        {
          id: 'ne_treant', kind: 'melee', name: '树人守卫', role: '近战巨坦 · 古木踩地',
          hp: 540, dmg: 46, range: 1.25, cd: 0.94, weight: 18,
          canMove: true, moveCd: 1.54, color: '#16a34a', proj: 'leaf', sprite: 'ne_treant'
        },
        {
          id: 'ne_archer', kind: 'ranged', name: '弓箭手', role: '灵动远程 · 高频银月弹射',
          hp: 230, dmg: 39, range: 4.2, cd: 0.62, bounce: 1, weight: 21,
          canMove: true, moveCd: 1.48, color: '#a855f7', proj: 'moonarrow', sprite: 'ne_archer'
        },
        {
          id: 'ne_huntress', kind: 'ranged', name: '女猎手', role: '弹幕核心 · 多段月刃连弹',
          hp: 345, dmg: 48, range: 3.4, cd: 0.80, bounce: 2, weight: 18,
          canMove: true, moveCd: 1.48, color: '#c084fc', proj: 'glaive', sprite: 'ne_huntress'
        },
        {
          id: 'ne_ancient', kind: 'tower', name: '守护古树', role: '拔根行军塔 · 没敌人就自己往前走',
          hp: 530, dmg: 52, range: 4.5, cd: 0.92, weight: 13,
          canMove: true, moveCd: 1.85, color: '#4ade80', proj: 'arcaneboulder', sprite: 'ne_ancient'
        },
        {
          id: 'ne_glaive', kind: 'siege', name: '投刃车', role: '固定攻城 · 巨刃贯穿弹射',
          hp: 270, dmg: 84, range: 5.2, cd: 1.52, aoe: 1.15, bounce: 1, weight: 8,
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
      citadel: { name: '亡灵通灵城', hp: 1840, dmg: 48, range: 3.5, cd: 1.1, proj: 'frostbolt' },
      units: [
        {
          id: 'ud_mine', kind: 'mine', name: '侍僧金矿', role: '经济 · +18金/秒',
          hp: 215, dmg: 0, range: 0, cd: 1.8, income: 18, weight: 22,
          canMove: false, color: '#a855f7', sprite: 'ud_mine'
        },
        {
          id: 'ud_ghoul', kind: 'melee', name: '食尸鬼', role: '疾速近战 · 腐地回血利爪',
          hp: 405, dmg: 48, range: 1.25, cd: 0.70, weight: 20,
          canMove: true, moveCd: 1.12, color: '#4ade80', proj: 'claw', sprite: 'ud_ghoul'
        },
        {
          id: 'ud_fiend', kind: 'ranged', name: '穴居恶魔', role: '机动远程 · 毒刺连发',
          hp: 275, dmg: 46, range: 4.0, cd: 0.85, weight: 19,
          canMove: true, moveCd: 1.56, color: '#2dd4bf', proj: 'venom', sprite: 'ud_fiend'
        },
        {
          id: 'ud_ziggurat', kind: 'tower', name: '通灵塔', role: '固定防御塔 · 寒冰减速',
          hp: 500, dmg: 40, range: 4.6, cd: 0.78, slow: 0.35, weight: 13,
          canMove: false, color: '#38bdf8', proj: 'frostbolt', sprite: 'ud_ziggurat'
        },
        {
          id: 'ud_abom', kind: 'melee', name: '憎恶', role: '近战巨坦 · 腐地缝合肉盾',
          hp: 680, dmg: 62, range: 1.25, cd: 1.10, aoe: 0.9, weight: 15,
          canMove: true, moveCd: 1.66, color: '#84cc16', proj: 'claw', sprite: 'ud_abom'
        },
        {
          id: 'ud_meatwagon', kind: 'siege', name: '绞肉车', role: '瘟疫攻城 · 留下3.5秒绿毒池',
          hp: 275, dmg: 86, range: 5.2, cd: 1.78, aoe: 1.35, plague: true, weight: 11,
          canMove: false, color: '#22c55e', proj: 'plague', sprite: 'ud_meatwagon'
        }
      ]
    }
  };

  const SKELETON_UNIT = {
    id: 'ud_skeleton',
    kind: 'melee',
    name: '骷髅战士',
    role: '召唤近战 · 天灾兵海',
    hp: 250,
    dmg: 36,
    range: 1.25,
    cd: 0.82,
    weight: 0,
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
