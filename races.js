(function (global) {
  'use strict';

  const RACES = {
    human: {
      id: 'human',
      name: '人族',
      faction: '联盟 · 坚壁远程',
      icon: '🛡️',
      accent: '#3b82f6',
      accentLight: '#93c5fd',
      synergyName: '联盟炮台',
      synergyShort: '远程与塔伤加成+射程',
      synergyDesc: '远程与防御塔伤害 +20% / +35% / +55%，射程 +0.5 / +0.8 / +1.2 格',
      tiers: [
        { count: 2, label: '远程/塔+20% · 射程+0.5', rangedDmg: 1.20, rangeBonus: 0.5 },
        { count: 5, label: '远程/塔+35% · 射程+0.8', rangedDmg: 1.35, rangeBonus: 0.8 },
        { count: 9, label: '远程/塔+55% · 射程+1.2', rangedDmg: 1.55, rangeBonus: 1.2 }
      ],
      citadel: { name: '暴风主城', hp: 1800, dmg: 46, range: 3.4, cd: 1.15, proj: 'arrow' },
      units: [
        {
          id: 'human_mine', kind: 'mine', name: '农民金矿', role: '经济 · +18金/秒',
          hp: 210, dmg: 0, range: 0, cd: 1.8, income: 18, weight: 23,
          canMove: false, color: '#facc15', sprite: 'human_mine'
        },
        {
          id: 'human_footman', kind: 'melee', name: '步兵', role: '近战推进 · 坚盾踩地',
          hp: 480, dmg: 46, range: 1.25, cd: 0.88, weight: 20,
          canMove: true, moveCd: 1.68, color: '#3b82f6', proj: 'slash', sprite: 'human_footman'
        },
        {
          id: 'human_rifleman', kind: 'ranged', name: '火枪手', role: '机动远程 · 高伤连射',
          hp: 245, dmg: 48, range: 4.0, cd: 0.85, weight: 21,
          canMove: true, moveCd: 1.62, color: '#60a5fa', proj: 'bullet', sprite: 'human_rifleman'
        },
        {
          id: 'human_tower', kind: 'tower', name: '箭塔', role: '固定防御塔 · 极速箭雨',
          hp: 500, dmg: 34, range: 4.6, cd: 0.58, weight: 16,
          canMove: false, color: '#94a3b8', proj: 'arrow', sprite: 'human_tower'
        },
        {
          id: 'human_mortar', kind: 'siege', name: '迫击炮小队', role: '固定攻城 · 弧线溅射',
          hp: 260, dmg: 88, range: 5.2, cd: 1.85, aoe: 1.25, weight: 11,
          canMove: false, color: '#f59e0b', proj: 'shell', sprite: 'human_mortar'
        },
        {
          id: 'human_gryphon', kind: 'ranged', name: '狮鹫骑士', role: '机动精英 · 雷霆战锤',
          hp: 365, dmg: 76, range: 4.2, cd: 1.05, bounce: 1, weight: 9,
          canMove: true, moveCd: 1.32, color: '#38bdf8', proj: 'hammer', sprite: 'human_gryphon'
        }
      ]
    },

    orc: {
      id: 'orc',
      name: '兽族',
      faction: '部落 · 嗜血狂暴',
      icon: '🪓',
      accent: '#ef4444',
      accentLight: '#fca5a5',
      synergyName: '部落嗜血',
      synergyShort: '全军高攻速+拆塔猛',
      synergyDesc: '全军攻速 +20% / +35% / +50%，对防御塔与主城额外 +35% 伤害',
      tiers: [
        { count: 2, label: '攻速+20% · 拆塔+35%', atkSpeed: 1.20, siegeBonus: 1.35 },
        { count: 5, label: '攻速+35% · 拆塔+35%', atkSpeed: 1.35, siegeBonus: 1.35 },
        { count: 9, label: '攻速+50% · 拆塔+35%', atkSpeed: 1.50, siegeBonus: 1.35 }
      ],
      citadel: { name: '奥格要塞', hp: 1850, dmg: 50, range: 3.3, cd: 1.15, proj: 'spear' },
      units: [
        {
          id: 'orc_mine', kind: 'mine', name: '苦工金矿', role: '经济 · +18金/秒',
          hp: 220, dmg: 0, range: 0, cd: 1.8, income: 18, weight: 23,
          canMove: false, color: '#facc15', sprite: 'orc_mine'
        },
        {
          id: 'orc_grunt', kind: 'melee', name: '兽人步兵', role: '近战推进 · 巨斧重劈',
          hp: 520, dmg: 54, range: 1.25, cd: 0.90, weight: 20,
          canMove: true, moveCd: 1.40, color: '#22c55e', proj: 'axe', sprite: 'orc_grunt'
        },
        {
          id: 'orc_headhunter', kind: 'ranged', name: '巨魔猎头', role: '机动远程 · 疾速投矛',
          hp: 245, dmg: 46, range: 3.9, cd: 0.78, weight: 20,
          canMove: true, moveCd: 1.55, color: '#14b8a6', proj: 'spear', sprite: 'orc_headhunter'
        },
        {
          id: 'orc_raider', kind: 'melee', name: '狼骑兵', role: '疾速突袭 · 拆建筑专精',
          hp: 430, dmg: 64, range: 1.25, cd: 0.80, vsBuilding: 1.45, weight: 16,
          canMove: true, moveCd: 1.05, color: '#a16207', proj: 'slash', sprite: 'orc_raider'
        },
        {
          id: 'orc_totem', kind: 'tower', name: '萨满图腾塔', role: '固定防御塔 · 连锁闪电',
          hp: 480, dmg: 42, range: 4.4, cd: 0.82, bounce: 1, weight: 12,
          canMove: false, color: '#f97316', proj: 'lightning', sprite: 'orc_totem'
        },
        {
          id: 'orc_catapult', kind: 'siege', name: '投石车', role: '固定攻城 · 烈焰巨石',
          hp: 290, dmg: 96, range: 5.3, cd: 1.85, aoe: 1.35, weight: 9,
          canMove: false, color: '#dc2626', proj: 'fireboulder', sprite: 'orc_catapult'
        }
      ]
    },

    nightelf: {
      id: 'nightelf',
      name: '暗夜精灵',
      faction: '月神 · 迅捷弹射',
      icon: '🌙',
      accent: '#a855f7',
      accentLight: '#d8b4fe',
      synergyName: '月神弹射',
      synergyShort: '全军攻击弹射+闪避',
      synergyDesc: '全军攻击弹射 1 / 1 / 2 个邻近敌人，并获得 12% / 18% / 25% 闪避',
      tiers: [
        { count: 2, label: '弹射+1目标 · 闪避12%', extraBounce: 1, bounceRatio: 0.48, dodge: 0.12 },
        { count: 5, label: '弹射+1强力 · 闪避18%', extraBounce: 1, bounceRatio: 0.62, dodge: 0.18 },
        { count: 9, label: '弹射+2目标 · 闪避25%', extraBounce: 2, bounceRatio: 0.70, dodge: 0.25 }
      ],
      citadel: { name: '生命之树', hp: 1780, dmg: 44, range: 3.6, cd: 1.05, proj: 'moonarrow' },
      units: [
        {
          id: 'ne_mine', kind: 'mine', name: '小精灵金矿', role: '经济 · +19金/秒',
          hp: 200, dmg: 0, range: 0, cd: 1.7, income: 19, weight: 23,
          canMove: false, color: '#38bdf8', sprite: 'ne_mine'
        },
        {
          id: 'ne_treant', kind: 'melee', name: '树人守卫', role: '近战巨坦 · 古木踩地',
          hp: 540, dmg: 46, range: 1.25, cd: 0.96, weight: 19,
          canMove: true, moveCd: 1.58, color: '#16a34a', proj: 'leaf', sprite: 'ne_treant'
        },
        {
          id: 'ne_archer', kind: 'ranged', name: '弓箭手', role: '机动远程 · 银月连箭',
          hp: 225, dmg: 40, range: 4.2, cd: 0.65, weight: 21,
          canMove: true, moveCd: 1.52, color: '#a855f7', proj: 'moonarrow', sprite: 'ne_archer'
        },
        {
          id: 'ne_huntress', kind: 'ranged', name: '女猎手', role: '疾速中程 · 月刃连弹',
          hp: 335, dmg: 50, range: 3.3, cd: 0.84, bounce: 1, weight: 16,
          canMove: true, moveCd: 1.58, color: '#c084fc', proj: 'glaive', sprite: 'ne_huntress'
        },
        {
          id: 'ne_ancient', kind: 'tower', name: '守护古树', role: '固定防御塔 · 秘法飞石',
          hp: 510, dmg: 52, range: 4.7, cd: 0.95, weight: 12,
          canMove: false, color: '#4ade80', proj: 'arcaneboulder', sprite: 'ne_ancient'
        },
        {
          id: 'ne_glaive', kind: 'siege', name: '投刃车', role: '固定攻城 · 巨刃贯穿',
          hp: 270, dmg: 84, range: 5.2, cd: 1.55, aoe: 1.15, weight: 9,
          canMove: false, color: '#e879f9', proj: 'big_glaive', sprite: 'ne_glaive'
        }
      ]
    },

    undead: {
      id: 'undead',
      name: '不死族',
      faction: '天灾 · 骷髅兵海',
      icon: '💀',
      accent: '#10b981',
      accentLight: '#6ee7b7',
      synergyName: '亡灵天灾',
      synergyShort: '击杀/阵亡免费召骷髅',
      synergyDesc: '击杀或阵亡时 35% / 55% / 75% 概率在附近己方格免费召唤骷髅战士',
      tiers: [
        { count: 2, label: '35%概率召骷髅', summonChance: 0.35 },
        { count: 5, label: '55%概率召骷髅', summonChance: 0.55 },
        { count: 9, label: '75%概率召骷髅', summonChance: 0.75 }
      ],
      citadel: { name: '亡灵通灵城', hp: 1820, dmg: 48, range: 3.5, cd: 1.1, proj: 'frostbolt' },
      units: [
        {
          id: 'ud_mine', kind: 'mine', name: '侍僧金矿', role: '经济 · +18金/秒',
          hp: 215, dmg: 0, range: 0, cd: 1.8, income: 18, weight: 23,
          canMove: false, color: '#a855f7', sprite: 'ud_mine'
        },
        {
          id: 'ud_ghoul', kind: 'melee', name: '食尸鬼', role: '疾速近战 · 极速利爪',
          hp: 400, dmg: 48, range: 1.25, cd: 0.70, weight: 20,
          canMove: true, moveCd: 1.10, color: '#4ade80', proj: 'claw', sprite: 'ud_ghoul'
        },
        {
          id: 'ud_fiend', kind: 'ranged', name: '穴居恶魔', role: '机动远程 · 毒刺连发',
          hp: 275, dmg: 46, range: 4.0, cd: 0.85, weight: 20,
          canMove: true, moveCd: 1.58, color: '#2dd4bf', proj: 'venom', sprite: 'ud_fiend'
        },
        {
          id: 'ud_ziggurat', kind: 'tower', name: '通灵塔', role: '固定防御塔 · 寒冰减速',
          hp: 500, dmg: 40, range: 4.6, cd: 0.78, slow: 0.35, weight: 14,
          canMove: false, color: '#38bdf8', proj: 'frostbolt', sprite: 'ud_ziggurat'
        },
        {
          id: 'ud_abom', kind: 'melee', name: '憎恶', role: '近战巨坦 · 缝合肉盾',
          hp: 690, dmg: 64, range: 1.25, cd: 1.10, aoe: 0.9, weight: 14,
          canMove: true, moveCd: 1.68, color: '#84cc16', proj: 'claw', sprite: 'ud_abom'
        },
        {
          id: 'ud_meatwagon', kind: 'siege', name: '绞肉车', role: '固定攻城 · 绿毒瘟疫',
          hp: 270, dmg: 90, range: 5.2, cd: 1.8, aoe: 1.35, weight: 9,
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
    hp: 260,
    dmg: 38,
    range: 1.25,
    cd: 0.80,
    weight: 0,
    canMove: true,
    moveCd: 1.15,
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
