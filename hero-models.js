(function (global) {
  'use strict';

  const ink = '#1a1412', white = '#fffbe4', mint = '#73ffcc', ice = '#93faff', fel = '#6bff4f';
  const sin = Math.sin, cos = Math.cos, tau = 2 * Math.PI;
  const paths = new Map();
  const raceIds = ['human', 'orc', 'nightelf', 'undead'];
  const heroIds = [
    'human_archmage', 'human_mk', 'human_paladin',
    'orc_blademaster', 'orc_tc', 'orc_farseer',
    'ne_dh', 'ne_potm', 'ne_kotg',
    'ud_dk', 'ud_lich', 'ud_dreadlord'
  ];
  const painters = new WeakMap();

  function painter(c) {
    function path(data, fill, w = 1.25, edge = ink) {
      let p = paths.get(data);
      if (!p) { p = new Path2D(data); paths.set(data, p); }
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (w) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(p); }
    }
    function tint(data, color) { path(data, color, 0); }
    function line(data, color = ink, w = 0.85) { path(data, null, w, color); }
    function oval(x, y, rx, ry, fill, w = 0, edge = ink, angle = 0) {
      c.beginPath();
      c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), angle, 0, tau);
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (w) { c.lineWidth = w; c.strokeStyle = edge; c.stroke(); }
    }
    function at(x, y, s, angle, fn, sy = s) {
      c.save(); c.translate(x, y);
      if (angle) c.rotate(angle);
      c.scale(s, sy); fn(); c.restore();
    }
    function pair(x, y, s, fn) {
      at(-x, y, s, 0, fn); at(x, y, -s, 0, fn, s);
    }
    function grad(top, bottom, ...colors) {
      const g = c.createLinearGradient(-3, top, 2, bottom);
      colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
      return g;
    }

    // Core material palette aligned with unit-models.js v2.0.0
    const silver = grad(-6, 6, '#ffffff', '#b8daf2', '#5b789f', '#27324d');
    const iron = grad(-6, 5, '#8a9bb5', '#474a5e', '#212035');
    const darkArmor = grad(-10, 8, '#555d78', '#2a2a3e', '#131320');
    const crimsonArmor = grad(-10, 8, '#a63344', '#5b1828', '#240b16');
    const brass = grad(-6, 5, '#fff9b5', '#ffcf4b', '#c26919', '#692e1e');
    const bronze = grad(-6, 6, '#ffe98a', '#d69232', '#723016');
    const goldStone = grad(-14, 10, '#fff9c4', '#ffd859', '#d48d22', '#7a4512');
    const wood = grad(-7, 6, '#f6af58', '#a4562c', '#522128');
    const darkWood = grad(-8, 6, '#9c633a', '#5d321f', '#2d1514');
    const bone = grad(-5, 6, '#ffffeb', '#ecdcad', '#84624e');
    const purple = grad(-8, 5, '#af93ff', '#6336a5', '#251848');
    const obsidian = grad(-10, 7, '#736490', '#352951', '#151627');
    const green = grad(-6, 5, '#c5f054', '#68ae35', '#216139');
    const darkGreen = grad(-6, 6, '#89c441', '#3f7c2d', '#184228');
    const dead = grad(-7, 6, '#dcf0af', '#8fb895', '#466165');
    const skin = grad(-5, 4, '#ffdb93', '#ef9257', '#ac462c');
    const paleSkin = grad(-5, 4, '#e6eef5', '#a9bac9', '#5a6b80');
    const elf = grad(-6, 4, '#f3c5ff', '#b17ee4', '#663b95');
    const demonSkin = grad(-10, 8, '#6f429c', '#3a1b5c', '#180b29');
    const blue = grad(-9, 6, '#78e2ff', '#136af2', '#112370');
    const red = grad(-9, 6, '#ff9b76', '#ed2339', '#770d33');
    const crimson = grad(-20, -4, '#ff7350', '#d72131', '#85152f', '#52142a');
    const highBlue = grad(-19, -5, '#75deff', '#1673eb', '#183880');
    const highRed = grad(-19, -5, '#ff8b5e', '#ed2935', '#800d34');
    const stoneWall = grad(-6, 16, '#ece8d6', '#b7becc', '#697688');
    const marble = grad(-14, 12, '#fffef5', '#dce3ed', '#8e9eb5');
    const darkStone = grad(-10, 12, '#7b7885', '#484554', '#24212e');
    const whiteHorse = grad(-10, 8, '#ffffff', '#e3ecf5', '#9ab0c7');
    const wolfWhite = grad(-10, 8, '#ffffff', '#d8e8f2', '#829eb5');
    const tigerFur = grad(-10, 8, '#ffffff', '#dce4ee', '#8c99ad');
    const stagFur = grad(-8, 8, '#d99a5b', '#96572b', '#4d2616');
    const taurenFur = grad(-10, 8, '#a66238', '#69361d', '#331811');
    const leaves = grad(-7, 5, '#e0ff74', '#4dc45a', '#136454', '#123d44');
    const lilac = grad(-7, 5, '#f7dfff', '#b487ff', '#5536a1', '#272263');
    const frostGrad = grad(-10, 6, '#e8ffff', '#6de6ff', '#1a7ab8', '#113366');
    const felGrad = grad(-10, 6, '#d9ff70', '#54f03c', '#138a36', '#0d4022');
    const beardGold = grad(-4, 10, '#ffcb52', '#c75a20', '#69221c');
    const beardWhite = grad(-4, 10, '#ffffff', '#d7e3f0', '#8fa3ba');

    let cloth, highCloth, light, dark, gold, trim, magic, time, hit, cast, phase, level, pulse, isEnemy, buffForm;

    function glow(x, y, r, color) {
      oval(x, y, r, r, color + '24');
      oval(x, y, r * 0.64, r * 0.64, color + '44');
      oval(x, y, r * 0.30, r * 0.30, color + '88');
    }
    function glint(x, y, r, color = white) {
      at(x, y, r, 0, () => tint('M0 -1 Q0 0 .85 0 Q0 0 0 1 Q0 0 -.85 0 Q0 0 0 -1', color));
    }
    function gem(x, y, s, color = magic) {
      at(x, y, s, 0, () => {
        path('M0 -3 L2.3 0 0 3 -2.3 0Z', gold, 0.65);
        tint('M0 -2 L1.45 0 0 2 -1.45 0Z', color);
        tint('M0 -2 L0 0 -1.45 0Z', white);
      });
    }
    function arc(x, y, k, a, color = ice) {
      at(x, y, k, a, () => {
        const bolt = 'M0 0 L4 -3 3.5 -.6 8 -2 6 0 12 -1';
        line(bolt, color + '66', 2.6);
        line(bolt, color, 1.25);
        line(bolt, '#ffffff', 0.5);
      });
    }
    function fire(x, y, s, color = '#ff691d', core = '#ffda37') {
      at(x, y, s, 0.08 * pulse, () => {
        glow(0, -3, 5.5, color);
        path('M-3 0 Q-5 -2 -2 -6 L-2 -3 Q1 -6 0 -10 Q4 -7 3 -4 L4 -5 Q5 1 0 1Z', color, 0.65, '#3b1520');
        tint('M-2 0 Q-3 -2 1 -6 Q1 -3 2 -4 Q4 1 0 1Z', core);
        tint('M-1 0 L.5 -3 1.5 0Z', white);
      }, s * (1 + 0.1 * sin(time * 11)));
    }
    function flag(x, y, s, h = 12, color = cloth) {
      at(x, y, s, 0, () => {
        c.fillStyle = ink; c.fillRect(-0.85, -1, 1.75, h + 1);
        c.fillStyle = '#efad4d'; c.fillRect(-0.4, 0, 0.6, h);
        at(0, 0, 1, 0.07 * pulse, () => {
          path('M0 0 C-4 -3 -7 2 -12 0 L-9 3 -11 6 Q-7 7 -5 5 Q-3 4 0 5Z', color, 1);
          line('M-1 .2 Q-3 -1 -6 1 L-6 4', light, 0.85);
          line('M-1 4 Q-3 3 -6 5 L-9 5.6', trim, 0.8);
        });
        oval(0, -1, 1.3, 1.3, trim, 0.7);
      });
    }
    function cape(x, y, s, angle = 0, color = cloth) {
      at(x, y, s, angle + 0.06 * pulse, () => {
        path('M3 -1 Q-7 -4 -10 5 Q-13 12 -19 12 C-14 18 -6 13 0 16 L4 5Z', color, 1.2);
        tint('M0 0 Q-7 1 -8 7 L-15 13 Q-10 13 -6 10 L-6 14 0 13', dark);
        line('M-2 0 Q-8 0 -10 7', light, 1.15);
        line('M-16 12.7 Q-13 15 -8 13 L-7 12 -6 13 0 14', trim, 1.05);
      });
    }
    function fist(x, y, s, color = skin) {
      at(x, y, s, 0, () => {
        path('M-3 -1 L-1 -3 2 -2.7 Q4 -1 2 2 L-1 2.6 -3 1Z', color, 1);
        line('M-1 -2 L-1 -.5 M1 -2 L1 -.6 M-3 0 L0 0', '#341c25', 0.6);
        line('M-2 -1.7 L-1 -2 1 -2', '#fff4bf99', 0.7);
      });
    }
    function shoe(x, y, s, angle = 0, color = iron) {
      at(x, y, s, angle, () => {
        path('M-3 -5 L2 -5 2 -2 Q6 -1 5 1 Q1 3 -3 2Z', color, 1.15);
        line('M-2 1 L2 .8 4 0', '#171526', 0.9);
        line('M-2 -4 L1 -4 M2 -1 L3 -.6', trim, 0.8);
      });
    }
    function plate(x, y, s, a, spiked = false, mat = gold) {
      at(x, y, s, a, () => {
        if (spiked) path('M-4 0 L-9 -7 -2 -3 -2 -9 2 -3 6 -5 4 1Z', bone, 0.95);
        path('M-6 2 Q-6 -5 0 -5 Q5 -5 6 1 L1 4Z', mat, 1.15);
        path('M-5 0 Q-4 -4 0 -4 Q4 -4 5 0 L1 2Z', spiked ? iron : cloth, 0.7);
        line('M-4 -1 Q-3 -4 1 -3.5', spiked ? '#b1b9cd' : light, 0.9);
        oval(-3.8, 0.3, 0.55, 0.55, trim);
        oval(3.7, 0.3, 0.55, 0.55, trim);
        gem(1, 0, 0.72);
      });
    }
    function skull(x, y, s, eyeColor = mint) {
      at(x, y, s, 0, () => {
        path('M-6 -1 Q-7 -8 0 -8 Q7 -8 6 -1 L4 3 4 6 -4 6 -4 3Z', bone, 1.1);
        tint('M2 -7 Q6 -6 5 -1 L3 5 0 5 1 -1Z', '#84624e55');
        oval(-2.4, -1.3, 1.7, 1.9, '#191321', 0.4);
        oval(2.4, -1.3, 1.7, 1.9, '#191321', 0.4);
        oval(-2.4, -1.3, 0.95, 1.0, eyeColor);
        oval(2.4, -1.3, 0.95, 1.0, eyeColor);
        path('M0 0 L1 2 -1 2Z', '#191321', 0.3);
        line('M-2 3.5 L-2 5.6 M0 3.5 L0 5.6 M2 3.5 L2 5.6', '#33252a', 0.75);
      });
    }
    function crystal(x, y, s, color = ice) {
      at(x, y + 1.1 * pulse, s, 0, () => {
        glow(0, 0, 8, color);
        path('M0 -9 L5 -2 0 8 -5 -2Z', color, 1.1, '#1a2438');
        tint('M0 -8 L-4 -2 0 6Z', '#ffffff66');
        tint('M0 -8 L4 -2 0 6Z', '#15204544');
        line('M0 -8 L0 7 M-4 -2 L4 -2', '#ffffffaa', 0.75);
        glint(-1.5, -4, 2.2);
      });
    }
    function foliage(x, y, s, a, color = leaves) {
      at(x, y, s, a, () => {
        path('M-10 1 Q-8 -4 -5 -4 L-6 -6 -1 -5 2 -8 5 -4 Q9 -4 10 1 L7 0 8 4 4 3 2 6 -1 3 -6 5 -5 2Z', color, 1);
        tint('M-9 0 L-4 -3 -4 -1 1 -4 -1 0 4 -2 2 2 -1 1 -5 3 -4 0Z', '#ffffff42');
        line('M-5 -3 L-3 -4 0 -3 2 -6 4 -4 M5 -2 L7 -1', '#ffffd682', 0.85);
      });
    }
    function moon(x, y, s, color = bone) {
      at(x, y, s, -0.22, () => {
        path('M3 -6 C-6 -3 -2 6 6 2 C3 10 -7 7 -7 0 Q-7 -6 3 -6Z', color, 0.95);
        line('M-5 2 Q-7 -2 -1 -5', white, 1.15);
      });
    }
    function tusk(x, y, s, a = 0) {
      at(x, y, s, a, () => {
        path('M-3 0 Q-10 -7 -7 -16 Q-5 -7 3 -5 L3 0Z', bone, 1.05);
        tint('M-7 -13 Q-6 -5 -1 -3 L-4 -4Z', white);
        path('M-4 -4 L2 -6 4 -2 -2 0Z', gold, 0.85);
      });
    }

    // ==================== HERO GROUND AURA ====================
    function heroAura(lvl, enemy, castK, form) {
      const rx = form === 'avatar' ? 18.5 : 16.2;
      const ry = form === 'avatar' ? 6.4 : 5.5;
      const y = 7.4;
      const auraCol = form === 'avatar' ? '#ffd94a'
        : form === 'metamorphosis' ? '#c85bff'
        : form === 'bladestorm' ? '#ff7d3b'
        : enemy ? '#ff5c6a' : '#4fd6ff';
      const innerCol = enemy ? '#ff2a4b' : '#1b88ff';

      // Ground drop shadow
      oval(0, y + 1.2, rx * 0.96, ry * 1.02, '#140e2166');
      // Soft ambient glow
      oval(0, y, rx + 2.8, ry + 1.5, auraCol + '22');
      // Outer rune ring
      oval(0, y, rx, ry, innerCol + '36', 2.2, '#141020cc');
      oval(0, y, rx, ry, null, 1.45, auraCol);
      // Inner hero ring
      oval(0, y, rx * 0.72, ry * 0.72, '#120e2244', 1.0, trim + 'cc');

      // Rotating arcane ticks & level pips
      const ticks = 6 + Math.min(4, lvl);
      for (let i = 0; i < ticks; i++) {
        const th = time * (0.9 + castK * 2.2) + i * tau / ticks;
        const px = (rx + 0.5) * cos(th);
        const py = y + (ry + 0.4) * sin(th);
        oval(px, py, 1.05 + lvl * 0.08, 0.62, i % 2 === 0 ? white : auraCol);
      }
      // Level >= 3 golden crown aura gleam
      if (lvl >= 3 || castK > 0.05) {
        const k = Math.min(1, (lvl >= 3 ? 0.55 : 0) + castK * 0.85);
        oval(0, y, rx + 1.8 + k * 2, ry + 1.0 + k * 0.8, null, 1.35, trim + 'aa');
        for (let i = 0; i < 4; i++) {
          const th = -time * 1.4 + i * tau / 4;
          glint((rx + 1.6) * cos(th), y + (ry + 0.8) * sin(th), 1.6 + k * 1.1, i % 2 ? auraCol : white);
        }
      }
    }

    // ==================== 4 RACE HERO ALTARS ====================
    function altarBase(rx = 23, ry = 8.2, col = stoneWall, edgeCol = light) {
      oval(0, 8.6, rx + 1, ry + 0.8, '#140e2159');
      oval(0, 7.6, rx, ry, dark + '66', 2.4, '#161221bb');
      oval(0, 7.6, rx, ry, null, 1.5, edgeCol);
      // Octagonal 2.5D stone dais
      path('M-21 5 L-13 11 13 11 21 5 18 -1 11 -5 -11 -5 -18 -1Z', col, 1.35);
      tint('M-21 5 L-13 11 13 11 21 5 18 2 11 7 -11 7 -18 2Z', '#1b1d3355');
      path('M-18 2 L-11 7 11 7 18 2 15 -2 9 -5 -9 -5 -15 -2Z', col, 1.0);
      line('M-17 2 L-11 6.5 11 6.5 17 2', '#ffffff66', 0.9);
    }

    function drawAltarHuman() {
      // Holy light column behind statue
      tint('M-8 -36 L8 -36 14 4 -14 4Z', '#ffe36e2c');
      line('M0 -35 L0 -8 M-5 -32 L-5 -7 M5 -32 L5 -7', '#fff6b078', 1.5);
      altarBase(23.5, 8.2, marble, light);
      // Stepped royal carpet & pedestal
      path('M-6 10 L-4 2 4 2 6 10Z', cloth, 1);
      line('M-5 9 L-3.5 3 M5 9 L3.5 3', trim, 0.9);
      // Flanking stone pillars with royal banners
      pair(15, -3, 1, () => {
        path('M-3.5 6 L-3 -13 3 -13 3.5 6 0 8Z', marble, 1.2);
        tint('M0 -12 L3 -12 3.3 5 0 7Z', '#35486e44');
        path('M-4.5 -13 L4.5 -13 3.5 -16 -3.5 -16Z', gold, 1);
        flag(0, -25, 0.78, 10, cloth);
      });
      // Central altar plinth
      path('M-10 3 L-9 -7 9 -7 10 3 0 6Z', marble, 1.3);
      path('M-11 -7 L0 -10 11 -7 10 -4 0 -1 -10 -4Z', gold, 1.1);
      // Royal King Statue (marble & gold trim holding upright greatsword)
      path('M-8 -7 L-7 -18 -2 -21 2 -21 7 -18 8 -7 0 -4Z', marble, 1.25);
      tint('M1 -20 L7 -18 7.5 -7 0 -4Z', '#4c608244');
      // Statue shoulder pauldrons & cape
      path('M-9 -17 Q-9 -21 -4 -21 L-3 -16 -8 -14Z M9 -17 Q9 -21 4 -21 L3 -16 8 -14Z', gold, 0.95);
      // Crowned King Head
      path('M-4.5 -21 Q-5 -28 0 -29 Q5 -28 4.5 -21 L3 -18 -3 -18Z', marble, 1.1);
      path('M-4.8 -26 L-5.5 -31 -2 -28 0 -32.5 2 -28 5.5 -31 4.8 -26Z', gold, 0.95);
      // Upright Greatsword held in center
      path('M-1.8 -6 L-1.5 -23 0 -27 1.5 -23 1.8 -6Z', silver, 0.95);
      path('M-5.5 -15 L5.5 -15 4.5 -13 -4.5 -13Z', gold, 0.9);
      gem(0, -14, 1.0, '#ffe866');
      glow(0, -30, 6.5, '#ffe161');
      glint(0, -33, 3.2);
      // Front shield crest
      path('M-4.5 -3 L4.5 -3 4 2 0 5 -4 2Z', cloth, 0.9);
      gem(0, 0.5, 0.95, '#ffdf62');
    }

    function drawAltarOrc() {
      altarBase(24, 8.4, darkStone, light);
      // War-totem stone back arch with massive curved beast horns
      path('M-15 3 L-13 -14 -7 -17 -5 3Z M15 3 L13 -14 7 -17 5 3Z', darkStone, 1.3);
      // Huge curved bone horns arching over the altar
      pair(13, -13, 1.15, () => {
        path('M0 2 Q-9 -7 -5 -19 Q-1 -10 5 -6 L3 1Z', bone, 1.2);
        tint('M-5 -16 Q-4 -8 1 -5 L-2 -5Z', white);
        path('M-3 -3 L4 -5 5 -1 -2 1Z', iron, 0.9);
      });
      // Twin storm totems with team war-drapes
      pair(12, -2, 0.9, () => {
        path('M-4 6 L-3 -16 3 -16 4 6Z', wood, 1.15);
        path('M-5 -14 L5 -14 4 -8 0 -6 -4 -8Z', cloth, 0.95);
        line('M-4 -10 L0 -8 4 -10', trim, 1);
        oval(-1.5, -12, 0.9, 0.9, ice);
        oval(1.5, -12, 0.9, 0.9, ice);
      });
      // Central tribal stone sacrificial table & glowing storm brazier
      path('M-11 4 L-9 -7 9 -7 11 4 0 7Z', iron, 1.3);
      path('M-8 -7 L-10 -12 10 -12 8 -7Z', darkStone, 1.1);
      // Crimson/team banner front
      path('M-5 -6 L5 -6 4 3 0 6 -4 3Z', cloth, 0.95);
      line('M-4 1 L0 4 4 1', trim, 0.95);
      // Crackling storm orb & lightning between horn tips
      glow(0, -17, 9, ice);
      oval(0, -17, 4.2, 4.2, frostGrad, 1, '#1e385c');
      glint(0, -18, 2.8, white);
      arc(-13, -25, 1.15, 0.35 + 0.1 * pulse, ice);
      arc(13, -25, 1.15, 2.75 - 0.1 * pulse, ice);
      arc(-6, -18, 1.0, -0.3 + 0.15 * pulse, '#b5f8ff');
      fire(-7, -9, 0.62, '#ff6d1f');
      fire(7, -9, 0.62, '#ff6d1f');
    }

    function drawAltarNightElf() {
      altarBase(23.5, 8.2, stoneWall, ice);
      // Shimmering Moonwell pool embedded in dais
      oval(0, 2.2, 13.5, 4.6, '#14385c', 1.2, '#73d4ff');
      oval(0, 2.2, 10.5, 3.3, '#5ae8ffaa');
      oval(0, 1.8, 6.5, 1.9, '#d6ffffcc');
      // Entwined ancient living-root arch pillars
      pair(13, 1, 1, () => {
        path('M-4 5 Q-7 -6 -3 -18 L2 -22 Q5 -10 3 4Z', wood, 1.25);
        line('M-2 2 Q-4 -8 -1 -16', '#f7be6d', 0.85);
        // Hanging moon-lantern
        at(3, -10, 0.72, 0.08 * pulse, () => {
          glow(0, 2, 4.5, ice);
          path('M-2 -1 L2 -1 3 3 0 5 -3 3Z', ice, 0.8, '#2b4d6e');
        });
      });
      // Sculpted marble elder crescent arch at back
      path('M-15 -14 Q0 -31 15 -14 L11 -11 Q0 -23 -11 -11Z', marble, 1.2);
      line('M-12 -14 Q0 -26 12 -14', trim, 1.0);
      // Luminous silver-violet & emerald ancient canopy
      foliage(-13, -19, 0.82, -0.35, lilac);
      foliage(13, -19, 0.82, 0.35, lilac);
      foliage(0, -25, 1.02, 0, leaves);
      foliage(-6, -23, 0.75, -0.2, lilac);
      foliage(6, -23, 0.75, 0.2, lilac);
      // Levitating Crescent Moon-Glaive Rune above Moonwell
      at(0, -11 + 1.5 * pulse, 1.05, 0, () => {
        glow(0, 0, 8.5, '#b682ff');
        moon(0, 0, 1.15, silver);
        gem(0, 0, 0.95, ice);
        glint(-2, -3, 2.3);
      });
      // Team drape accents
      pair(11, 4, 0.75, () => path('M-3 -3 L3 -3 2 4 0 6 -2 4Z', cloth, 0.9));
    }

    function drawAltarUndead() {
      altarBase(23.5, 8.2, obsidian, mint);
      // Glowing necromantic rune circle on dais
      oval(0, 2.5, 14, 4.8, '#1a0f2e', 1.1, mint);
      oval(0, 2.5, 10, 3.2, '#5e2ca555', 0.9, '#b57aff');
      // Flanking obsidian obelisk spikes
      pair(15, 0, 1, () => {
        path('M-4 6 L-5 -12 0 -22 5 -12 4 6Z', obsidian, 1.25);
        line('M0 -20 L0 3', '#9d6bff', 0.9);
        fire(0, -22, 0.62, '#4ee87a', '#d4ff8a');
      });
      // Central obsidian skull shrine pedestal
      path('M-11 4 L-10 -9 10 -9 11 4 0 7Z', obsidian, 1.3);
      path('M-6 -8 L6 -8 5 2 0 5 -5 2Z', cloth, 0.95);
      // Giant horned Skull Monument
      pair(8, -19, 0.9, () => path('M-2 3 Q-9 -4 -6 -13 Q-1 -6 4 -3Z', bone, 1.1));
      skull(0, -17, 1.48, mint);
      // Floating purple/green soul crystal & dark rune ring above skull
      crystal(0, -30, 0.85, mint);
      oval(0, -28, 9.5, 3.0, null, 1.1, '#c47dffaa', 0.12 * pulse);
      for (let i = 0; i < 4; i++) {
        const th = time * 1.6 + i * tau / 4;
        oval(9.5 * cos(th), -28 + 3.0 * sin(th), 1.3, 1.3, i % 2 ? mint : '#d28aff');
      }
    }

    function drawAltarFoundation(raceId) {
      const col = raceId === 'human' ? '#ffe066' : raceId === 'orc' ? '#ff8b42' : raceId === 'nightelf' ? '#8ef5ff' : '#73ffcc';
      const p = 0.65 + 0.35 * sin(time * 3.5);
      oval(0, 7.6, 22, 7.8, '#120d2244');
      // Etched translucent hexagonal rune-stone base
      c.save();
      c.globalAlpha = 0.72;
      path('M-20 4 L-12 10 12 10 20 4 17 -2 10 -6 -10 -6 -17 -2Z', darkStone, 1.2, col);
      path('M-15 2 L-9 6.5 9 6.5 15 2 13 -1.5 8 -4.5 -8 -4.5 -13 -1.5Z', '#1b203888', 1.0, col);
      c.restore();
      // Pulsing magic blueprint ring
      c.save();
      c.setLineDash([4, 3]);
      c.lineDashOffset = -time * 12;
      oval(0, 2, 16, 5.6, col + '18', 1.5, col);
      c.restore();
      // Corner rune pillars (ghostly wireframe)
      for (let i = 0; i < 4; i++) {
        const ang = i * tau / 4 + Math.PI / 4;
        const px = 13.5 * cos(ang), py = 1.5 + 4.8 * sin(ang);
        line(`M${px} ${py} L${px} ${py - 10}`, col + 'aa', 1.2);
        oval(px, py - 10, 1.5, 1.5, col);
      }
      // Hovering translucent race emblem hologram
      c.save();
      c.globalAlpha = 0.55 + 0.3 * p;
      at(0, -13 + 2.2 * sin(time * 3), 1.05, 0, () => {
        glow(0, 0, 10, col);
        if (raceId === 'human') {
          path('M0 -8 L2 -2 2 6 -2 6 -2 -2Z M-5 -1 L5 -1 4 1 -4 1Z', col, 1, white);
        } else if (raceId === 'orc') {
          path('M-6 -5 L0 -8 6 -5 4 4 0 7 -4 4Z', col, 1.1, white);
          line('M-4 -2 L4 3 M4 -2 L-4 3', white, 1.2);
        } else if (raceId === 'nightelf') {
          moon(0, 0, 1.15, col);
        } else {
          skull(0, 1, 0.95, col);
        }
      });
      c.restore();
    }

    function drawAltarRuin(raceId) {
      const mat = raceId === 'human' ? marble : raceId === 'orc' ? darkStone : raceId === 'nightelf' ? stoneWall : obsidian;
      oval(0, 8.2, 22, 7.6, '#140e2155');
      // Cracked, scorched stone dais
      path('M-20 5 L-13 10 12 10 19 4 16 -2 8 -5 -10 -4 -18 0Z', mat, 1.3);
      tint('M-16 3 L-8 8 10 8 16 2 8 -3 -8 -2Z', '#16111e77');
      // Scorched cracks
      line('M-11 2 L-4 5 2 1 8 5 M-3 -2 L-1 3 -5 7 M5 -3 L3 2', '#17111a', 1.25);
      // Broken jagged left pillar & toppled right column
      path('M-15 3 L-14 -11 -10 -8 -8 -13 -6 3Z', mat, 1.2);
      path('M5 6 L16 2 18 6 7 9Z', mat, 1.15);
      // Scattered rubble rocks
      path('M-8 7 L-5 4 -1 6 -3 9Z', darkStone, 1);
      path('M1 5 L5 3 7 6 2 8Z', mat, 1);
      path('M-18 6 L-15 4 -13 7 -16 8Z', darkStone, 0.9);
      // Broken central stump + faint rising smoke wisps
      path('M-6 2 L-5 -6 -1 -4 2 -8 6 -3 5 3Z', mat, 1.15);
      for (let i = 0; i < 3; i++) {
        const lift = ((time * 7 + i * 5) % 15);
        const alpha = Math.max(0, 1 - lift / 15) * 0.42;
        oval(-3 + i * 3 + sin(time * 2 + i) * 2, -6 - lift, 3.2 + lift * 0.18, 2.2 + lift * 0.1, `rgba(90,85,105,${alpha.toFixed(2)})`);
      }
    }

    function drawAltarCooldown(raceId, ratio) {
      const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
      const col = raceId === 'human' ? '#ffe066' : raceId === 'orc' ? '#70e8ff' : raceId === 'nightelf' ? '#c88cff' : '#73ffcc';
      // Dimmed altar body
      c.save();
      c.globalAlpha = 0.62;
      if (raceId === 'human') drawAltarHuman();
      else if (raceId === 'orc') drawAltarOrc();
      else if (raceId === 'nightelf') drawAltarNightElf();
      else drawAltarUndead();
      c.restore();

      // Darkening overlay tint + swirling central energy vortex
      oval(0, -8, 13, 13, '#110d2444');
      at(0, -10, 1, time * 2.4, () => {
        glow(0, 0, 11, col);
        for (let i = 0; i < 3; i++) {
          const a0 = i * tau / 3;
          c.beginPath();
          c.arc(0, 0, 7.5, a0, a0 + 1.35);
          c.strokeStyle = col;
          c.lineWidth = 2.0;
          c.stroke();
        }
        oval(0, 0, 3.2, 3.2, white);
      });

      // Rising soul motes
      for (let i = 0; i < 5; i++) {
        const prog = (time * 0.85 + i * 0.2) % 1;
        const px = sin(i * 2.1 + time * 2) * (10 * (1 - prog * 0.5));
        const py = 5 - prog * 26;
        oval(px, py, 1.4 * (1 - prog * 0.4), 1.4 * (1 - prog * 0.4), i % 2 ? col : white);
      }

      // Clear circular cooldown progress arc around dais base
      c.save();
      c.translate(0, 7.6);
      c.scale(1, 0.36);
      c.beginPath();
      c.arc(0, 0, 25.5, 0, tau);
      c.strokeStyle = '#120e22cc';
      c.lineWidth = 5.2;
      c.stroke();
      c.beginPath();
      c.arc(0, 0, 25.5, -Math.PI / 2, -Math.PI / 2 + tau * clamped);
      c.strokeStyle = col;
      c.lineWidth = 3.2;
      c.stroke();
      // Leading progress spark
      const endAng = -Math.PI / 2 + tau * clamped;
      oval(25.5 * cos(endAng), 25.5 * sin(endAng), 2.8, 2.8, white);
      c.restore();
    }


    // ==================== HUMAN HEROES ====================
    function heroArchmage() {
      const gallop = sin(time * 5.2) * 0.6;
      const castLift = cast * 4.5;
      // White steed tail
      at(-13, -3, 1, 0.12 * pulse, () => {
        path('M0 0 Q-7 1 -9 7 Q-4 7 -2 3 Q-5 9 -1 10 Q2 6 2 0Z', whiteHorse, 1.05);
      });
      // Steed back & front legs
      path('M-11 -1 L-12 6 -9 7 -8 1Z M7 -1 L9 6 12 6 10 -1Z', whiteHorse, 1.15);
      path('M-12 6 L-9 6 -9 8 -12 8Z M9 5.5 L12.5 5.5 12.5 7.6 9 7.6Z', iron, 0.85);
      // Armored white steed body
      path('M-13 -3 Q-14 -10 -5 -10 L6 -10 Q13 -9 13 -3 Q12 2 5 2 L-8 2 Q-13 1 -13 -3Z', whiteHorse, 1.3);
      // Royal barding caparison (team cloth + gold trim)
      path('M-11 -9 L7 -9 10 -2 5 3 -2 1 -10 3 -13 -2Z', cloth, 1.1);
      line('M-11 1.5 L-2 0 5 2 9 -2', trim, 1.25);
      // Steed neck & noble head
      at(9, -8, 1, -0.08 * gallop - hit * 0.15, () => {
        path('M-3 3 L-1 -7 4 -10 10 -7 12 -3 9 0 4 -1 2 4Z', whiteHorse, 1.2);
        // Flowing mane
        path('M-2 -6 Q-6 -3 -4 1 L-1 -2Z', '#d9e6f2', 0.8);
        // Gold chamfron armor & bridle
        path('M3 -9 L10 -6 8 -3 2 -6Z', gold, 0.85);
        oval(6.2, -5.8, 0.8, 0.9, '#1a2340');
        line('M9 -2 L2 0', trim, 0.9);
      });
      // Front nearer legs
      path('M-8 0 L-7 7 -4 8 -5 0Z M5 0 L6 7 9 7 8 0Z', whiteHorse, 1.15);
      path('M-7 6.5 L-4 6.5 -4 8.4 -7 8.4Z M6 6.2 L9.5 6.2 9.5 8.1 6 8.1Z', iron, 0.85);

      // Archmage cape & torso
      cape(-4, -17, 0.9, 0.25);
      path('M-7 -10 L-6 -19 4 -19 6 -9 0 -6 -6 -9Z', cloth, 1.2);
      line('M-4 -18 L-1 -8 3 -18 M-5 -10 L0 -8 5 -10', trim, 1.1);
      plate(-6, -16, 0.72, -0.25, false, gold);
      plate(5, -16, 0.68, 0.22, false, gold);

      // Head, long white beard & pointed wizard hat
      at(-1, -22, 1, -0.05, () => {
        path('M-4 -3 Q-4 -7 0 -7 Q4 -7 4 -3 L3 2 -3 2Z', skin, 0.95);
        // Flowing white beard
        path('M-3.5 -1 Q-5 5 -1 9 Q3 8 4.5 2 L3 -1Z', beardWhite, 0.95);
        line('M-1 1 L-1 7 M1.5 1 L1.5 6', '#9fb4cc', 0.7);
        oval(-1.3, -3.5, 0.7, 0.85, '#19355c');
        oval(2.0, -3.5, 0.7, 0.85, '#19355c');
        // Pointed Archmage wizard hat
        path('M-8 -5 Q0 -8 9 -5 Q2 -3 -8 -5Z', cloth, 1.1);
        path('M-5 -6 L-2 -16 -7 -14 2 -13 5 -6Z', highCloth, 1.15);
        line('M-5 -6 L5 -6', trim, 1.3);
        gem(0, -6.5, 0.75, ice);
      });

      // Golden Archmage Staff with swirling Water Elemental orb
      at(9 + hit * 2.5, -13 - castLift, 1, 0.14 + hit * 0.55 - cast * 0.3, () => {
        line('M0 11 L0 -15', ink, 3.0);
        line('M0 11 L0 -15', '#f2bd49', 1.5);
        // Ornate crescent finial
        path('M-4 -14 Q0 -19 4 -14 Q0 -15 -4 -14Z', gold, 0.9);
        path('M-3 -14 Q-6 -19 0 -23 Q6 -19 3 -14', null, 1.3, '#ffdf62');
        // Swirling Water Orb
        glow(0, -18, 6.5 + cast * 4 + hit * 2.5, '#4ee2ff');
        oval(0, -18, 3.6 + cast * 1.1, 3.6 + cast * 1.1, frostGrad, 0.95, '#154e7a');
        tint('M-2 -20 Q0 -21 2 -18 Q0 -17 -2 -20Z', white);
        // Orbiting water droplets
        for (let i = 0; i < 3; i++) {
          const th = time * 4.5 + i * tau / 3;
          oval(5.2 * cos(th), -18 + 3.2 * sin(th), 1.0, 1.0, ice);
        }
        glint(-1, -19.5, 2.0 + cast * 1.5);
      });
      fist(9 + hit * 1.5, -13 - castLift * 0.7, 0.85, skin);
    }

    function heroMountainKing() {
      const isAvatar = buffForm === 'avatar';
      const armorMat = isAvatar ? goldStone : silver;
      const bodyCloth = isAvatar ? brass : cloth;
      const skinMat = isAvatar ? goldStone : skin;
      const beardMat = isAvatar ? brass : beardGold;

      c.save();
      if (isAvatar) {
        c.scale(1.22, 1.22);
        // Blazing Avatar golden colossus radiance
        glow(0, -9, 20, '#ffd84d');
        arc(-11, -16, 1.1, -0.4 + 0.1 * pulse, '#fff3a1');
        arc(9, -18, 1.1, 0.4 - 0.1 * pulse, '#ffe159');
      }

      cape(-4, -13, 0.88, 0.25, bodyCloth);
      // Heavy dwarf boots
      shoe(-6, 6, 1.15, 0.12, isAvatar ? goldStone : iron);
      shoe(6, 6, 1.15, -0.12, isAvatar ? goldStone : iron);
      // Broad stocky dwarven armored torso
      path('M-11 -11 L11 -11 10 3 0 6 -10 3Z', armorMat, 1.35);
      path('M-8 -9 L8 -9 6 2 0 4 -6 2Z', bodyCloth, 0.95);
      // Belt with golden dwarf buckle
      path('M-10 0 L10 0 9 3.5 -9 3.5Z', isAvatar ? brass : darkWood, 0.95);
      path('M-3 -0.5 L3 -0.5 3 4 -3 4Z', gold, 0.9);
      gem(0, 1.8, 0.8, isAvatar ? white : ice);

      // Massive dwarven pauldrons
      plate(-11, -9, 1.0, -0.3, false, armorMat);
      plate(11, -9, 1.0, 0.3, false, armorMat);

      // Left hand: Rune Battleaxe
      at(-13 - hit * 1.5, -5 - cast * 3, 1, -0.35 - hit * 1.1 - cast * 0.4, () => {
        line('M0 8 L0 -12', ink, 3.0);
        line('M0 8 L0 -12', isAvatar ? '#ffd54a' : '#c97b3e', 1.4);
        path('M0 -11 Q-9 -15 -10 -7 Q-9 -1 0 -4Z', isAvatar ? goldStone : silver, 1.15);
        line('M-8 -10 Q-9 -7 -7 -4', white, 1.0);
        path('M0 -10 L4 -12 3 -5 0 -6Z', gold, 0.85);
        if (isAvatar || cast > 0.1) glow(-6, -8, 5, '#ffe055');
        fist(0, 0, 0.95, skinMat);
      });

      // Right hand: Stormbolt Warhammer
      at(13 + hit * 2.5, -6 - cast * 3, 1, 0.25 + hit * 1.35 - cast * 0.4, () => {
        line('M0 9 L0 -12', ink, 3.2);
        line('M0 9 L0 -12', isAvatar ? '#ffd54a' : '#c97b3e', 1.5);
        path('M-7 -17 L7 -17 8 -9 -8 -9Z', isAvatar ? goldStone : iron, 1.25);
        tint('M-6 -16 L6 -16 5 -12 -5 -12Z', isAvatar ? '#fff8ba' : '#b8cee8');
        line('M-7 -13 L7 -13', gold, 1.3);
        gem(0, -13, 0.85, isAvatar ? white : ice);
        if (hit > 0.1 || cast > 0.1 || isAvatar) {
          glow(0, -13, 6.5, isAvatar ? '#ffe055' : ice);
          arc(2, -16, 0.9, -0.3, isAvatar ? '#fff394' : ice);
        }
        fist(0, 0, 0.95, skinMat);
      });

      // Dwarf King Head: Winged/Horned Iron-Gold Helm + Thick Braided Beard
      at(0, -15, 1, 0, () => {
        // Thick braided beard with metallic clasps
        path('M-9 -1 Q-10 9 -4 14 L0 11 4 14 Q10 9 9 -1Z', beardMat, 1.2);
        line('M-5 3 L-4 11 M0 4 L0 10 M5 3 L4 11', isAvatar ? '#fff4a3' : '#ffbd4a', 1.0);
        path('M-5.5 8 L-2.5 8 -3 10 -5 10Z M2.5 8 L5.5 8 5 10 3 10Z', gold, 0.7);
        // Face & fierce eyes
        path('M-6 -3 Q-6 -8 0 -8 Q6 -8 6 -3 L5 2 -5 2Z', skinMat, 0.95);
        oval(-2.3, -2.5, 1.0, 1.0, isAvatar ? '#ffffff' : '#181828');
        oval(2.3, -2.5, 1.0, 1.0, isAvatar ? '#ffffff' : '#181828');
        if (isAvatar) { glow(-2.3, -2.5, 2.5, '#fff599'); glow(2.3, -2.5, 2.5, '#fff599'); }
        // Mustache
        path('M0 0 Q-5 -1 -8 3 Q-4 4 0 2 Q4 4 8 3 Q5 -1 0 0Z', beardMat, 0.85);
        // Winged/Horned Dwarven Crown Helm
        path('M-7 -4 Q-8 -12 0 -13 Q8 -12 7 -4 L5 -2 0 -4 -5 -2Z', armorMat, 1.25);
        path('M-1.5 -12 L1.5 -12 1 -2 -1 -2Z', gold, 0.8);
        // Curved steel-gold horns on helm
        pair(6.5, -8, 0.95, () => {
          path('M0 2 Q-5 -3 -4 -10 Q0 -5 4 -2Z', isAvatar ? goldStone : bone, 1.0);
          line('M-3 -8 Q-1 -4 2 -2', white, 0.75);
        });
        gem(0, -8.5, 0.85, isAvatar ? white : '#ff4d4d');
      });

      if (isAvatar) {
        // Carved stone-gold crack lines for Avatar colossus feel
        line('M-6 -8 L-3 -4 -5 0 M5 -7 L3 -3 6 0', '#7a4512aa', 0.9);
      }
      c.restore();
    }

    function heroPaladin() {
      const castLift = cast * 4;
      // Holy Light Halo behind head
      at(0, -21, 1, 0, () => {
        glow(0, 0, 8 + cast * 5, '#ffe366');
        oval(0, 0, 6.8, 6.8, null, 1.3, '#ffea75cc');
      });
      cape(-4, -15, 1.0, 0.25);
      // Tall golden plate boots
      shoe(-5, 6.5, 1.12, 0.14, gold);
      shoe(5, 6.5, 1.12, -0.14, gold);
      // Heavy golden & team-cloth paladin plate armor
      path('M-9 -13 L9 -13 8 4 0 7 -8 4Z', gold, 1.35);
      path('M-5 -11 L5 -11 4 4 0 6 -4 4Z', cloth, 0.95);
      line('M-3 -9 L3 -9 M0 -11 L0 4', trim, 1.3);
      // Massive Lion-Crest Pauldrons
      pair(10, -11, 1.05, () => {
        path('M-6 2 Q-7 -6 0 -6 Q6 -6 6 2 L1 5Z', gold, 1.25);
        path('M-4 0 Q-4 -4 0 -4 Q4 -4 4 0 L0 3Z', cloth, 0.75);
        line('M-3 -3 L0 -5 3 -3', white, 0.85);
        gem(0, 0, 0.75, '#fff399');
      });

      // Floating Open Holy Libram (Tome of Light) on left side
      at(-13, -6 - castLift * 0.6 + 1.2 * pulse, 1, -0.15, () => {
        glow(0, 0, 7 + cast * 4, '#ffe56b');
        path('M-5 -3 L0 -1 5 -3 5 4 0 6 -5 4Z', gold, 1.0);
        path('M-4 -2 L0 0 4 -2 4 3 0 5 -4 3Z', '#fffef0', 0.7);
        line('M-3 0 L-1 1 M1 1 L3 0 M-3 2 L-1 3 M1 3 L3 2', '#f0a824', 0.75);
        glint(0, -4, 2.0 + cast * 1.6);
      });

      // Colossal Holy Light Warhammer (right hand)
      at(11 + hit * 2.5, -8 - castLift, 1, 0.2 + hit * 1.35 - cast * 0.35, () => {
        line('M0 12 L0 -15', ink, 3.2);
        line('M0 12 L0 -15', '#d99034', 1.6);
        path('M-8 -22 L8 -22 9 -12 -9 -12Z', gold, 1.3);
        path('M-5 -20 L5 -20 5 -14 -5 -14Z', silver, 0.85);
        line('M-7 -17 L7 -17 M0 -21 L0 -13', '#fff9c4', 1.2);
        glow(0, -17, 7 + hit * 3 + cast * 4, '#ffe366');
        glint(0, -17, 2.6 + hit * 1.5);
        fist(0, 1, 0.95, gold);
      });

      // Noble Paladin Head (golden circlet + blond-white hair & tidy beard)
      at(0, -18, 1, 0, () => {
        path('M-5.5 -2 Q-6 -8 0 -8.5 Q6 -8 5.5 -2 L4 3 0 5 -4 3Z', skin, 1.1);
        // Hair & beard
        path('M-6 -3 Q-7 -9 0 -9.5 Q7 -9 6 -3 L4 -5 -4 -5Z', '#f2cf7e', 0.9);
        path('M-4.5 1 Q-4 5 0 6 Q4 5 4.5 1 L2 2.5 -2 2.5Z', '#e8be66', 0.8);
        oval(-2, -2, 0.85, 0.95, '#1b3563');
        oval(2, -2, 0.85, 0.95, '#1b3563');
        // Golden Paladin Circlet
        path('M-5.8 -4.5 L0 -7.5 5.8 -4.5 5 -3 0 -5 -5 -3Z', gold, 0.9);
        gem(0, -5.8, 0.72, ice);
      });
    }

    // ==================== ORC HEROES ====================
    function heroBlademaster() {
      const isStorm = buffForm === 'bladestorm';
      // Iconic Tall Red/Team Horde War-Banner strapped to back
      at(-5, -18, 1.05, isStorm ? sin(time * 28) * 0.35 : -0.08, () => {
        line('M0 16 L0 -16', ink, 2.6);
        line('M0 16 L0 -16', '#c98842', 1.2);
        // Rectangular samurai sashimono clan banner
        path('M-1 -15 L-12 -14 -11 -1 -1 -2Z', isEnemy ? crimson : cloth, 1.15);
        line('M-11 -14 L-1 -15 M-10 -2 L-1 -3', trim, 1.0);
        // Clan emblem on banner
        oval(-6, -8, 2.4, 2.4, '#1a1412', 0.7, trim);
        line('M-7.5 -8 L-4.5 -8 M-6 -9.5 L-6 -6.5', trim, 1.0);
      });

      // Agile wide-stance warrior legs & hakama sash
      shoe(-7, 6.5, 1.08, 0.2, darkWood);
      shoe(7, 6.5, 1.08, -0.2, darkWood);
      path('M-9 -2 L9 -2 11 5 3 4 0 1 -3 4 -11 5Z', cloth, 1.15);
      line('M-9 2 L9 2', trim, 1.0);

      // Lean muscular green orc torso
      path('M-8 -13 L8 -13 6 -1 -6 -1Z', green, 1.25);
      tint('M1 -12 L7 -12 5 -1 0 -1Z', '#21613955');
      // Giant prayer beads draped across chest
      for (let i = 0; i < 6; i++) {
        const bx = -6 + i * 2.4;
        const by = -12 + sin((i / 5) * Math.PI) * 5.5;
        oval(bx, by, 1.85, 1.85, i % 2 ? '#e03e2d' : '#ff8c38', 0.85, ink);
      }

      // Shaved orc head with battle headband & long flying topknot braid
      at(0, -17, 1, 0, () => {
        // Flying topknot braid
        path('M-1 -6 Q-7 -12 -14 -8 Q-9 -4 -4 -6 Q-8 -1 -12 1 Q-5 1 -1 -4Z', '#1f1c24', 1.0);
        path('M-5.5 -2 Q-6 -7.5 0 -7.5 Q6 -7.5 5.5 -2 L5 3 -5 3Z', green, 1.2);
        // Team headband
        path('M-6 -4 L6 -4 6 -2 -6 -2Z', cloth, 0.8);
        // Fierce eyes & white orc tusks
        path('M-4 -1 L-1 0 -3.5 1Z M4 -1 L1 0 3.5 1Z', '#ff4726', 0.5);
        path('M-4 3 L-3 0.2 -1.8 3Z M4 3 L3 0.2 1.8 3Z', bone, 0.7);
      });

      // Curved Two-Handed Masterwork Katana / Odachi
      const swingAng = isStorm ? time * 26 : (0.18 + hit * 1.55 - cast * 0.4);
      at(8 + hit * 2, -8, 1, swingAng, () => {
        // Hilt & golden tsuba guard
        line('M-4 5 L0 0', ink, 3.0);
        line('M-4 5 L0 0', '#d93829', 1.4);
        oval(0, 0, 2.8, 1.2, gold, 0.85, ink, -0.7);
        // Long sweeping curved katana blade
        path('M0 -1 Q6 -11 16 -20 Q12 -9 2 1Z', silver, 1.15);
        line('M2 -2 Q8 -10 15 -19', white, 1.1);
        fist(-1, 2, 0.9, green);
      });

      // Bladestorm whirlwind slash VFX!
      if (isStorm) {
        c.save();
        for (let i = 0; i < 3; i++) {
          const a = time * 18 + i * tau / 3;
          at(0, -8, 1, a, () => {
            c.beginPath();
            c.ellipse(0, 0, 22 - i * 2.5, 9 - i * 1.2, 0, 0, Math.PI * 1.35);
            c.strokeStyle = i === 0 ? '#ff6426cc' : i === 1 ? '#ffd84dcc' : '#ffffffdd';
            c.lineWidth = i === 0 ? 4.2 : i === 1 ? 2.6 : 1.5;
            c.stroke();
          });
        }
        for (let i = 0; i < 6; i++) {
          const th = time * 14 + i * tau / 6;
          glint(20 * cos(th), -8 + 8 * sin(th), 2.1, i % 2 ? '#ffe56b' : white);
        }
        c.restore();
      }
    }

    function heroTaurenChieftain() {
      // Twin Carved Tribal Totems strapped across back
      pair(9, -18, 0.95, () => {
        path('M-2.8 8 L-2.4 -13 2.4 -13 2.8 8Z', wood, 1.15);
        path('M-3.5 -10 L3.5 -10 3 -5 -3 -5Z', cloth, 0.85);
        line('M-2 -8 L2 -8 M-2 -2 L2 -2', trim, 0.9);
      });
      // Heavy tauren hooves
      shoe(-6.5, 6.5, 1.22, 0.1, darkStone);
      shoe(6.5, 6.5, 1.22, -0.1, darkStone);
      // Massive broad tauren torso & tribal belt
      path('M-13 -14 L13 -14 11 4 0 7 -11 4Z', taurenFur, 1.4);
      tint('M1 -13 L12 -13 10 4 0 6Z', '#26110a55');
      path('M-11 -2 L11 -2 10 4 0 6 -10 4Z', cloth, 1.1);
      line('M-10 2 L0 4.5 10 2', trim, 1.3);
      // Tribal spiked pauldrons
      plate(-12, -11, 1.05, -0.35, true, wood);
      plate(12, -11, 1.05, 0.35, true, wood);

      // Towering Bull Head with Huge Curved Ivory Horns & Nose Ring
      at(0, -17, 1.05, 0, () => {
        // Huge curved tauren horns with golden rings
        pair(7, -4, 1.05, () => {
          path('M0 2 Q-10 -2 -11 -12 Q-6 -6 2 -3Z', bone, 1.2);
          tint('M-9 -10 Q-7 -5 -1 -3Z', white);
          path('M-3 -3 L0 -4 1 0 -2 1Z', gold, 0.8);
        });
        path('M-7 -4 Q-8 -10 0 -10 Q8 -10 7 -4 L5 4 0 6 -5 4Z', taurenFur, 1.25);
        // Snout & gleaming gold nose ring
        path('M-4.5 1 L4.5 1 3.5 5 -3.5 5Z', '#4d2b22', 0.9);
        oval(0, 5.2, 2.2, 1.8, null, 1.3, '#ffdf5e');
        // War paint & glowing eyes
        line('M-5 -5 L-2 -3 M5 -5 L2 -3', white, 1.1);
        oval(-2.8, -3, 0.95, 0.95, '#ffaa2b');
        oval(2.8, -3, 0.95, 0.95, '#ffaa2b');
      });

      // Colossal Double-Headed Totem War-Axe (right hand)
      at(13 + hit * 2.5, -7 - cast * 3, 1, 0.22 + hit * 1.3 - cast * 0.4, () => {
        line('M0 14 L0 -17', ink, 3.6);
        line('M0 14 L0 -17', '#b86c34', 1.8);
        // Huge twin axe blades
        path('M0 -16 Q11 -21 12 -10 Q11 -2 0 -6Z', iron, 1.25);
        path('M0 -16 Q-9 -20 -10 -10 Q-9 -2 0 -6Z', iron, 1.25);
        line('M9 -15 Q11 -10 8 -5 M-8 -14 Q-9 -10 -7 -5', white, 1.15);
        path('M-3 -14 L3 -14 2 -7 -2 -7Z', gold, 0.9);
        gem(0, -11, 0.85, '#ff5938');
        if (hit > 0.1 || cast > 0.1) glow(0, -11, 7, '#ff7d38');
        fist(0, 1, 1.05, taurenFur);
      });
    }

    function heroFarSeer() {
      const castLift = cast * 4.5;
      // Fierce Snow-White Frostwolf Mount
      path('M-13 -2 Q-20 -1 -22 -9 L-17 -7 -16 -11 Q-11 -9 -10 -2Z', wolfWhite, 1.1); // shaggy tail
      path('M-12 0 L-13 7 -9 8 -8 1Z M7 0 L9 7 13 7 10 0Z', wolfWhite, 1.15); // back/front legs
      path('M-14 -3 Q-14 -10 -4 -10 L8 -10 Q14 -8 13 -2 Q11 3 4 3 L-9 3 Q-14 2 -14 -3Z', wolfWhite, 1.3);
      // Team war-saddle
      path('M-9 -9 L5 -9 7 -1 0 3 -8 0Z', cloth, 1.1);
      line('M-7 0 L0 2.5 6 -1', trim, 1.2);
      // Fierce Frostwolf head with glowing eyes & fangs
      at(10, -8, 1, -0.06 * pulse - hit * 0.18, () => {
        path('M-4 3 L-3 -7 2 -11 6 -7 12 -9 11 -3 15 0 11 4 4 4Z', wolfWhite, 1.25);
        tint('M2 -5 L11 -3 13 0 9 3 4 2Z', '#a8bfd466');
        oval(6.5, -4, 1.1, 0.9, '#ffae19', 0.4);
        path('M9 2 L12 2 11 5Z M12 1 L14 1 13 3.5Z', bone, 0.7);
      });
      // Nearer wolf paws
      path('M-7 1 L-6 7.5 -3 8 -4 1Z M5 1 L6 7.5 10 8 8 1Z', wolfWhite, 1.15);

      // Hooded Orc Shaman Torso & Wolf-Pelt Cloak
      cape(-4, -17, 0.9, 0.25, wolfWhite);
      path('M-7 -10 L-6 -19 5 -19 6 -10 0 -7 -6 -10Z', cloth, 1.2);
      line('M-4 -18 L0 -9 4 -18', trim, 1.1);

      // Orc Head under White Wolf-Pelt Hood
      at(-1, -21, 1, 0, () => {
        path('M-5 -2 Q-5 -7 0 -7 Q5 -7 5 -2 L4 3 -4 3Z', green, 1.05);
        // Wolf-head cowl draped over shaman's head
        path('M-7 -2 Q-8 -11 -2 -12 L0 -9 2 -12 Q8 -11 7 -2 L5 -5 0 -4 -5 -5Z', wolfWhite, 1.15);
        oval(-3.2, -7.5, 0.9, 0.9, ice);
        oval(3.2, -7.5, 0.9, 0.9, ice);
        // Shaman glowing eyes & tusks
        oval(-1.8, -1.5, 0.85, 0.85, ice);
        oval(1.8, -1.5, 0.85, 0.85, ice);
        path('M-3.5 2.5 L-2.5 0 -1.5 2.5Z M3.5 2.5 L2.5 0 1.5 2.5Z', bone, 0.65);
      });

      // Gnarled Tribal Lightning Staff + Crackling Chain-Lightning Arcs
      at(9 + hit * 2, -13 - castLift, 1, 0.15 + hit * 0.5 - cast * 0.3, () => {
        line('M0 11 L0 -15', ink, 3.0);
        line('M0 11 L0 -15', '#b56e35', 1.4);
        path('M-5 -14 Q0 -21 5 -14 L0 -11Z', wood, 1.0);
        glow(0, -17, 7 + cast * 4.5, ice);
        oval(0, -17, 3.2, 3.2, frostGrad, 0.9, '#194575');
        arc(-10, -19, 1.1, 0.25 + 0.15 * pulse, ice);
        arc(2, -20, 1.0, -0.35 - 0.15 * pulse, '#c9fbff');
        if (cast > 0.1 || hit > 0.1) arc(-6, -12, 1.25, 0.6, ice);
        glint(0, -17, 2.2 + cast * 1.4);
      });
      fist(9 + hit * 1.5, -13 - castLift * 0.7, 0.85, green);
    }


    // ==================== NIGHT ELF HEROES ====================
    function warglaive(x, y, s, a, supercharged) {
      at(x, y, s, a, () => {
        const bladeMat = supercharged ? felGrad : grad(-12, 12, '#d8ff8a', '#38e858', '#156e3a');
        glow(0, 0, supercharged ? 10 : 6.5, fel);
        // Iconic curved double-crescent Warglaive of Azzinoth
        path('M-2 -14 C-11 -9 -11 9 -2 14 C-6 7 -6 -7 -2 -14Z', bladeMat, 1.15, '#12291c');
        path('M2 -13 C9 -8 9 8 2 13 C5 6 5 -6 2 -13Z', bladeMat, 1.05, '#12291c');
        line('M-4 -11 C-8 -5 -8 5 -4 11', '#e8ffba', 1.0);
        // Ornate central hand-guard
        path('M-3.5 -3 L3.5 -3 2.5 3 -2.5 3Z', gold, 0.9);
        gem(0, 0, 0.72, supercharged ? '#e066ff' : fel);
        if (supercharged) glint(-5, -8, 2.2, '#e6ffb5');
      });
    }

    function heroDemonHunter() {
      const isMeta = buffForm === 'metamorphosis';
      const bodyMat = isMeta ? demonSkin : elf;

      c.save();
      if (isMeta) {
        c.scale(1.15, 1.15);
        // Blazing Purple-Black Metamorphosis Fel Aura
        glow(0, -10, 21, '#9d3bff');
        fire(-11, -18, 0.75, '#a63bff', '#e29eff');
        fire(11, -18, 0.75, '#a63bff', '#e29eff');
        // Huge Unfurled Tattered Demon Bat Wings
        pair(6, -12, 1.08, () => {
          at(0, 0, 1, 0.1 * pulse, () => {
            path('M0 0 Q-10 -15 -22 -11 Q-19 -2 -23 5 Q-14 2 -10 8 Q-6 2 0 5Z', demonSkin, 1.25);
            path('M-1 -1 Q-9 -12 -19 -9 Q-16 -2 -18 3 Q-12 0 -9 5 Q-5 1 -1 3Z', '#4c1878', 0.65);
            line('M0 0 Q-10 -12 -21 -10 M-6 -5 L-18 2 M-3 -2 L-10 6', '#c87aff', 0.95);
          });
        });
      }

      // Agile dark-wrapped legs & flowing tattered battle kilt
      shoe(-6, 6.5, 1.05, 0.16, darkArmor);
      shoe(6, 6.5, 1.05, -0.16, darkArmor);
      path('M-9 -2 L9 -2 11 6 3 4 0 7 -3 4 -11 6Z', isMeta ? '#2a1045' : cloth, 1.15);
      line('M-8 1 L8 1', isMeta ? '#c46bff' : trim, 1.1);

      // Lithe muscular torso with glowing fel tattoos
      path('M-7.5 -13 L7.5 -13 6 -1 -6 -1Z', bodyMat, 1.25);
      // Glowing fel-green & violet arcane chest tattoos
      line('M-5 -11 L-2 -8 -4 -4 M5 -11 L2 -8 4 -4 M0 -10 L0 -3', isMeta ? '#d88aff' : fel, 1.15);

      // Head: Black Blindfold (or Horned Demon Head in Metamorphosis)
      at(0, -17, 1, 0, () => {
        // Long night elf ears
        path('M-5 -2 L-11 -5 -6 1Z M5 -2 L11 -5 6 1Z', bodyMat, 0.9);
        // Swept-back dark hair
        path('M-6 -4 Q-7 -10 0 -10 Q7 -10 6 -4 L8 1 5 -1 -5 -1 -8 1Z', '#1b1629', 1.05);
        path('M-5 -2 Q-5.5 -7 0 -7.5 Q5.5 -7 5 -2 L4 3 0 4.5 -4 3Z', bodyMat, 1.15);
        if (isMeta) {
          // Curved Ram/Demon Horns + Blazing Fel Eyes
          pair(4.5, -6, 1.0, () => path('M0 1 Q-7 -5 -5 -13 Q-1 -7 4 -3Z', obsidian, 1.1));
          oval(-2, -1.5, 1.15, 0.95, fel);
          oval(2, -1.5, 1.15, 0.95, fel);
          glow(-2, -1.5, 3, fel); glow(2, -1.5, 3, fel);
        } else {
          // Iconic Black Blindfold with trailing cloth ribbons
          path('M-5.5 -3.5 L5.5 -3.5 5 -0.8 -5 -0.8Z', '#181421', 0.85);
          path('M-5 -2.2 Q-10 -1 -12 3 Q-9 2 -5 -1Z', '#221c2e', 0.75);
          // Faint fel glow seeping through blindfold
          line('M-3.5 -2.2 L-1.2 -2.2 M1.2 -2.2 L3.5 -2.2', fel, 0.95);
        }
      });

      // Dual Reverse-Grip Warglaives of Azzinoth
      warglaive(-13 - hit * 1.5, -6 - cast * 2, 0.95, -0.45 - hit * 1.25, isMeta);
      warglaive(13 + hit * 2.5, -6 - cast * 2, 0.95, 0.45 + hit * 1.35, isMeta);
      fist(-11 - hit, -6, 0.85, bodyMat);
      fist(11 + hit, -6, 0.85, bodyMat);
      c.restore();
    }

    function heroPriestessOfTheMoon() {
      const castLift = cast * 3.5;
      // Sleek White Nightsaber Tiger Mount
      at(-14, -2, 1, 0.14 * pulse, () => {
        path('M0 0 Q-7 -1 -10 -7 Q-6 -7 -3 -2 Q-1 1 2 1Z', tigerFur, 1.0);
      });
      // Back & front leaping paws
      path('M-12 0 L-13 7 -9 8 -8 1Z M7 0 L10 7 14 7 11 0Z', tigerFur, 1.15);
      path('M-14 -3 Q-14 -10 -4 -10 L7 -10 Q14 -9 13 -2 Q11 3 4 3 L-9 3 Q-14 2 -14 -3Z', tigerFur, 1.3);
      // Tiger stripes on flanks
      line('M-10 -8 L-9 -3 M-6 -9 L-5 -3 M-2 -8 L-1 -3 M4 -8 L5 -3', '#49526b', 1.1);
      // Elven silver & team saddle
      path('M-8 -9 L5 -9 7 -1 0 3 -7 0Z', cloth, 1.05);
      line('M-6 0 L0 2.5 6 -1', trim, 1.15);
      // Fierce White Tiger Head with Silver Moon Forehead Armor
      at(11, -7, 1, -0.05 * pulse, () => {
        path('M-4 3 L-3 -6 1 -9 6 -6 11 -7 11 -1 13 2 9 5 3 4Z', tigerFur, 1.2);
        line('M1 -6 L3 -2 M5 -5 L6 -1', '#49526b', 0.9);
        path('M1 -7 L7 -6 5 -3 0 -4Z', silver, 0.8);
        oval(6.8, -2.5, 1.0, 0.9, ice);
        path('M9 2 L11 2 10 4.5Z', bone, 0.65);
      });
      path('M-7 1 L-6 7.5 -3 8 -4 1Z M5 1 L7 7.5 11 7.5 9 1Z', tigerFur, 1.15);

      // Priestess Torso, Cape & Silver Moon Armor
      cape(-4, -17, 0.9, 0.25);
      path('M-6 -10 L-5 -19 5 -19 6 -10 0 -7 -5 -10Z', cloth, 1.15);
      path('M-5 -18 L5 -18 3 -12 -3 -12Z', silver, 0.9);
      plate(-6, -17, 0.68, -0.25, false, silver);

      // Violet-Skinned Priestess Head with Silver Hair & Crescent Tiara
      at(-1, -22, 1, 0, () => {
        path('M-4 -2 L-9 -4 -5 1Z M4 -2 L9 -4 5 1Z', elf, 0.8);
        // Flowing silver-white hair
        path('M-6 -3 Q-8 -9 0 -9 Q7 -9 6 -3 L7 3 3 1 -4 2 -7 4Z', '#e8f0ff', 1.0);
        path('M-4.5 -2 Q-4.5 -6.5 0 -6.5 Q4.5 -6.5 4.5 -2 L3.5 3 -3.5 3Z', elf, 1.0);
        oval(-1.5, -2, 0.8, 0.85, ice);
        oval(1.8, -2, 0.8, 0.85, ice);
        // Silver Crescent Moon Tiara
        path('M-5 -5 L0 -9 5 -5 3 -3.5 0 -6 -3 -3.5Z', silver, 0.85);
        gem(0, -6.8, 0.65, ice);
      });

      // Luminous Silver Crescent Longbow + Starlight Arrow
      at(9 + hit * 2, -14 - castLift * 0.6, 1, -0.15 + hit * 0.25 - cast * 0.35, () => {
        // Curved crescent bow limbs
        path('M-2 -14 C7 -10 9 10 -2 14 C3 8 3 -8 -2 -14Z', silver, 1.15);
        line('M-1 -12 C5 -7 5 7 -1 12', white, 1.0);
        // Bowstring pulled back on hit/cast
        const pull = hit * 4.5 + cast * 3;
        line(`M-2 -13 L${-4 - pull} 0 -2 13`, ice, 0.9);
        // Glowing Starlight Arrow
        line(`M${-4 - pull} 0 L13 0`, white, 1.5);
        path('M10 -2.5 L16 0 10 2.5Z', ice, 0.7);
        glow(12, 0, 5 + hit * 3 + cast * 4, ice);
        glint(13, 0, 2.2 + hit * 1.4);
      });
      fist(6, -14, 0.8, elf);
    }

    function heroKeeperOfTheGrove() {
      const castLift = cast * 4.5;
      // Classic Half-Elf, Half-Stag Centaur Lower Body!
      // Stag tail & hind/front legs
      path('M-13 -3 Q-17 -5 -16 -9 Q-12 -8 -11 -3Z', stagFur, 0.95);
      path('M-12 0 L-13 7 -10 8 -9 1Z M7 0 L9 7 12 7 10 0Z', stagFur, 1.15);
      path('M-13 6.5 L-10 6.5 -10 8.5 -13 8.5Z M9 6 L12 6 12 8 9 8Z', '#291c18', 0.8);
      // Four-legged woodland stag body
      path('M-14 -3 Q-14 -10 -4 -10 L6 -10 Q12 -9 11 -2 Q10 3 3 3 L-9 3 Q-14 2 -14 -3Z', stagFur, 1.3);
      // Leafy woodland saddle-drape (team cloth)
      path('M-10 -9 L4 -9 6 -1 -1 3 -9 0Z', cloth, 1.05);
      line('M-8 0 L-1 2.5 5 -1', trim, 1.15);
      // Nearer stag legs
      path('M-8 1 L-7 7.5 -4 8 -5 1Z M5 1 L6 7.5 9 7.5 8 1Z', stagFur, 1.15);
      path('M-7 7 L-4 7 -4 8.8 -7 8.8Z M6 6.8 L9 6.8 9 8.6 6 8.6Z', '#291c18', 0.8);

      // Muscular Violet-Skinned Elven Upper Torso rising from stag front
      path('M-4 -9 L-3 -19 7 -19 8 -9 2 -7Z', elf, 1.2);
      // Living bark & leaf-vine shoulder/arm
      foliage(-3, -17, 0.62, -0.3, leaves);
      path('M-5 -16 Q-9 -12 -7 -7 L-4 -9 -3 -15Z', wood, 1.0);

      // Wise Elven Head with Green Beard & Tall Branching Antlers
      at(2, -22, 1, 0, () => {
        // Tall branching golden-brown antlers adorned with leaves
        pair(4, -6, 1.05, () => {
          line('M0 1 L-4 -6 -8 -9 M-3 -4 L-1 -10 M-5 -7 L-9 -5', ink, 2.5);
          line('M0 1 L-4 -6 -8 -9 M-3 -4 L-1 -10 M-5 -7 L-9 -5', '#e3b366', 1.25);
          oval(-8, -9, 1.6, 1.1, '#5ee862', 0.5, '#194a28');
          oval(-1, -10, 1.5, 1.0, '#a8ff6b', 0.5, '#194a28');
        });
        path('M-4.5 -2 Q-5 -7 0 -7 Q5 -7 4.5 -2 L3.5 3 -3.5 3Z', elf, 1.05);
        // Woodland green beard
        path('M-4 0 Q-4 6 0 8 Q4 6 4 0Z', leaves, 0.9);
        oval(-1.5, -2.2, 0.8, 0.85, mint);
        oval(1.8, -2.2, 0.8, 0.85, mint);
      });

      // Twisted Living-Branch Nature Staff + Emerald Orb & Floating Leaves
      at(11 + hit * 2, -13 - castLift, 1, 0.14 + hit * 0.5 - cast * 0.3, () => {
        line('M0 12 L-1 -14', ink, 3.1);
        line('M0 12 L-1 -14', '#b87639', 1.5);
        path('M-1 -13 Q-6 -19 0 -22 Q6 -19 1 -13', null, 1.6, '#8f5524');
        glow(0, -18, 6.5 + cast * 4.5, '#54f06b');
        oval(0, -18, 3.4, 3.4, felGrad, 0.9, '#154d2b');
        glint(-1, -19.5, 2.0 + cast * 1.4);
        // Floating emerald leaf motes
        for (let i = 0; i < 3; i++) {
          const th = time * 3.8 + i * tau / 3;
          oval(5.5 * cos(th), -18 + 3.5 * sin(th), 1.4, 0.85, '#9bff6e', 0.4, '#1b4f2b', th);
        }
      });
      fist(10 + hit, -13 - castLift * 0.7, 0.85, wood);
    }

    // ==================== UNDEAD HEROES ====================
    function heroDeathKnight() {
      const castLift = cast * 4;
      // Undead Skeletal Warhorse Mount with Soul-Fire Mane & Hooves
      path('M-13 -2 Q-18 -1 -20 4 Q-16 4 -13 0Z', frostGrad, 0.85); // ghostly soul-fire tail
      // Skeletal legs + glowing icy hooves
      line('M-10 0 L-11 6 M8 0 L10 6', ink, 3.0);
      line('M-10 0 L-11 6 M8 0 L10 6', '#e6dab8', 1.4);
      glow(-11, 7, 3.5, ice); glow(10, 7, 3.5, ice);
      // Skeletal torso & dark spiked dread barding
      path('M-13 -3 Q-13 -10 -4 -10 L7 -10 Q13 -9 12 -2 Q10 3 3 3 L-9 3 Q-13 2 -13 -3Z', darkArmor, 1.3);
      // Exposed ribcage bars
      line('M-7 -4 L-6 1 M-3 -4 L-2 1 M1 -4 L2 1', '#ede2c2', 1.25);
      // Team dread caparison cloth
      path('M-10 -9 L6 -9 8 -2 3 2 -3 0 -10 2Z', cloth, 1.05);
      line('M-9 1 L3 1.5 7 -2', ice, 1.0);
      // Horned Skeletal Warhorse Skull with Blazing Cyan Eyes
      at(10, -8, 1, -0.06 * pulse - hit * 0.15, () => {
        // Soul-fire mane
        fire(-3, -6, 0.55, '#29b6ff', '#d6fbff');
        path('M-3 3 L-1 -7 5 -10 11 -6 13 -1 8 1 3 -1 1 4Z', bone, 1.2);
        path('M2 -9 L0 -14 5 -9Z', obsidian, 0.85);
        oval(6.5, -5.2, 1.1, 1.0, ice);
        glow(6.5, -5.2, 3.0, ice);
      });
      line('M-7 1 L-6 7 M6 1 L7 7', ink, 3.0);
      line('M-7 1 L-6 7 M6 1 L7 7', '#ede2c2', 1.4);

      // Tattered Dread Cape & Spiked Obsidian Plate Torso
      cape(-4, -17, 0.95, 0.28);
      path('M-7 -10 L-6 -19 5 -19 6 -10 0 -7 -6 -10Z', darkArmor, 1.25);
      path('M-4 -18 L4 -18 3 -10 0 -8 -3 -10Z', cloth, 0.9);
      plate(-7, -17, 0.82, -0.3, true, obsidian);
      plate(6, -17, 0.78, 0.3, true, obsidian);

      // Pale Fierce Death Knight Head with White Hair & Glowing Frost Eyes
      at(-1, -22, 1, 0, () => {
        // Spiked dread collar
        path('M-7 1 L-9 -5 -4 -2 4 -2 9 -5 7 1Z', obsidian, 1.0);
        // Flowing white hair
        path('M-6 -3 Q-7 -9 0 -9.5 Q7 -9 6 -3 L8 2 4 0 -4 0 -8 2Z', '#e6f2ff', 1.0);
        path('M-4.5 -2 Q-4.5 -6.5 0 -6.5 Q4.5 -6.5 4.5 -2 L3.5 3 -3.5 3Z', paleSkin, 1.0);
        oval(-1.7, -2, 0.95, 0.9, ice);
        oval(1.9, -2, 0.95, 0.9, ice);
        glow(-1.7, -2, 2.2, ice); glow(1.9, -2, 2.2, ice);
      });

      // Iconic Glowing Dark-Blue Runeblade (Frostmourne)
      at(9 + hit * 2.5, -13 - castLift, 1, 0.16 + hit * 1.35 - cast * 0.35, () => {
        glow(0, -14, 7.5 + hit * 3 + cast * 4, '#38c8ff');
        // Hilt & horned skull crossguard
        line('M0 5 L0 -3', ink, 2.8);
        path('M-6 -3 L-4 -6 0 -4 4 -6 6 -3 0 -1Z', silver, 0.95);
        skull(0, -3.5, 0.38, ice);
        // Jagged glowing Frostmourne blade
        path('M-2.6 -5 L-3.2 -16 -1.5 -19 -2.5 -22 0 -27 2.5 -22 1.5 -19 3.2 -16 2.6 -5Z', frostGrad, 1.15, '#13274a');
        line('M0 -6 L0 -25', white, 1.15);
        // Glowing frost runes down blade
        line('M-1.2 -10 L1.2 -12 M-1.2 -15 L1.2 -17', white, 0.85);
        glint(0, -24, 2.4 + hit * 1.5);
        fist(0, 1, 0.88, obsidian);
      });
    }

    function heroLich() {
      const hover = -4.5 + 1.8 * sin(time * 3.8) - cast * 3.5;
      // Rotating Icy Ground Rune Circle beneath floating Lich
      oval(0, 6.2, 13, 4.4, '#1b3d6e44', 1.2, ice);
      for (let i = 0; i < 4; i++) {
        const th = time * 1.8 + i * tau / 4;
        oval(12 * cos(th), 6.2 + 4 * sin(th), 1.3, 0.85, white);
      }

      c.save();
      c.translate(0, hover);
      // Tattered floating purple/team necromantic robes (legless!)
      path('M-8 -12 L8 -12 12 4 6 1 3 6 0 2 -4 6 -7 1 -12 4Z', purple, 1.25);
      path('M-5 -12 L5 -12 6 2 0 4 -6 2Z', cloth, 0.95);
      line('M-7 1 L-4 4 0 1 4 4 7 1', ice, 0.95);

      // Floating Heavy Frost Chains orbiting Lich
      at(0, -4, 1, 0.1 * pulse, () => {
        for (let i = -2; i <= 2; i++) {
          const cx = i * 5.2, cy = 2.5 * cos(i * 0.9);
          oval(cx, cy, 2.0, 1.3, null, 1.35, '#8ee8ff', i * 0.3);
        }
      });

      // Ornate Frost-Trimmed Necromantic Pauldrons
      plate(-9, -11, 0.85, -0.3, true, obsidian);
      plate(9, -11, 0.85, 0.3, true, obsidian);

      // Skeletal Lich Skull + Ornate Jagged Ice-Crystal Crown
      at(0, -16, 1, 0, () => {
        // Jagged Ice-Crystal Crown
        path('M-7 -4 L-9 -12 -4 -8 0 -15 4 -8 9 -12 7 -4Z', frostGrad, 1.15, '#172b52');
        line('M0 -14 L0 -5 M-7 -10 L-4 -6 M7 -10 L4 -6', white, 0.95);
        skull(0, -1, 0.98, ice);
        glow(-2.2, -2, 2.5, ice); glow(2.2, -2, 2.5, ice);
      });

      // Left & Right Bony Hands Conjuring Swirling Frost-Nova Orb
      at(-11, -8 - cast * 2, 1, -0.2, () => {
        fist(0, 0, 0.78, bone);
        glow(0, -4, 5 + cast * 3, ice);
        crystal(0, -5, 0.45, ice);
      });
      at(11 + hit * 2.5, -9 - cast * 2.5, 1, 0.2, () => {
        fist(0, 0, 0.78, bone);
        glow(0, -4, 7.5 + hit * 3 + cast * 4.5, '#4ee2ff');
        oval(0, -4, 3.8 + cast * 1.2, 3.8 + cast * 1.2, frostGrad, 0.95, '#184478');
        glint(-1, -5.5, 2.3 + hit * 1.5);
      });
      c.restore();
    }

    function heroDreadlord() {
      const castLift = cast * 3.5;
      // Wide Unfurled Black-and-Crimson Ribbed Bat Wings
      pair(6, -12, 1.08, () => {
        at(0, 0, 1, 0.09 * pulse + cast * 0.2, () => {
          path('M0 0 Q-11 -16 -23 -10 Q-19 -1 -22 6 Q-14 2 -10 8 Q-5 2 0 5Z', darkArmor, 1.3);
          path('M-1 -1 Q-10 -12 -20 -8 Q-17 -1 -19 4 Q-12 1 -9 5 Q-5 1 -1 3Z', crimsonArmor, 0.75);
          line('M0 0 Q-10 -13 -21 -9 M-6 -5 L-18 3 M-3 -2 L-10 6', '#ff6370', 0.95);
        });
      });

      // Tall Aristocratic Vampiric Armor Boots & Cloak
      shoe(-5.5, 6.5, 1.12, 0.14, darkArmor);
      shoe(5.5, 6.5, 1.12, -0.14, darkArmor);
      // Sleek Black-and-Crimson Spiked Plate Armor Torso
      path('M-9 -13 L9 -13 7 4 0 7 -7 4Z', darkArmor, 1.35);
      path('M-5 -12 L5 -12 4 4 0 6 -4 4Z', cloth, 0.95);
      line('M-5 -11 L0 -6 5 -11 M0 -6 L0 5', '#ff5468', 1.15);
      // High Vampiric Winged Collar & Spiked Pauldrons
      path('M-9 -13 L-11 -21 -4 -16 4 -16 11 -21 9 -13Z', crimsonArmor, 1.1);
      plate(-10, -11, 0.98, -0.32, true, darkArmor);
      plate(10, -11, 0.98, 0.32, true, darkArmor);

      // Aristocratic Demon Head with Swept-Back Horns & Blazing Fel-Green Eyes
      at(0, -18, 1, 0, () => {
        // Swept-back curved demon horns
        pair(4.5, -5, 1.0, () => {
          path('M0 1 Q-7 -6 -5 -13 Q-1 -7 4 -2Z', obsidian, 1.1);
          line('M-4 -10 Q-2 -6 2 -3', '#b399d4', 0.75);
        });
        path('M-5 -2 Q-5.5 -7.5 0 -8 Q5.5 -7.5 5 -2 L4 3.5 0 5 -4 3.5Z', paleSkin, 1.15);
        oval(-1.9, -2, 1.0, 0.9, fel);
        oval(1.9, -2, 1.0, 0.9, fel);
        glow(-1.9, -2, 2.5, fel); glow(1.9, -2, 2.5, fel);
        // Sinister smirk/fangs
        line('M-2 2 L0 3 2 2', '#2b121c', 0.85);
      });

      // Razor-Sharp Clawed Gauntlets Dripping with Fel-Green Shadow Energy
      at(-12 - hit, -6 - castLift, 1, -0.35 - hit * 1.1, () => {
        glow(0, 2, 5.5 + cast * 3.5, fel);
        fist(0, 0, 0.92, darkArmor);
        path('M-2 1 L-6 8 -2 3 M0 2 L-2 10 1 3 M2 1 L3 8 3 2', felGrad, 0.95, '#122e19');
      });
      at(12 + hit * 2.5, -6 - castLift, 1, 0.35 + hit * 1.35, () => {
        glow(0, 2, 6.5 + hit * 3 + cast * 4, fel);
        fist(0, 0, 0.92, darkArmor);
        path('M-2 1 L-3 8 -1 2 M0 2 L2 10 2 3 M2 1 L6 8 3 3', felGrad, 0.95, '#122e19');
        if (hit > 0.1 || cast > 0.1) glint(3, 6, 2.2, '#d8ff99');
      });
    }


    // ==================== 12 HERO PORTRAITS (0..100 SPACE) ====================
    function drawPortraitBg(raceId) {
      const bg = c.createRadialGradient(50, 42, 8, 50, 50, 72);
      let frameCol = '#ffd859', rimCol = '#fff6b8', runeCol = '#ffffff26';
      if (raceId === 'human') {
        bg.addColorStop(0, '#3a8cff'); bg.addColorStop(0.55, '#19459e'); bg.addColorStop(1, '#0c1c47');
        frameCol = '#ffd859'; rimCol = '#fff4b8'; runeCol = '#7ae4ff2e';
      } else if (raceId === 'orc') {
        bg.addColorStop(0, '#f05a28'); bg.addColorStop(0.55, '#99221f'); bg.addColorStop(1, '#3b0c12');
        frameCol = '#ffaa42'; rimCol = '#ffe399'; runeCol = '#ffb75c2e';
      } else if (raceId === 'nightelf') {
        bg.addColorStop(0, '#4f38b8'); bg.addColorStop(0.55, '#251a6b'); bg.addColorStop(1, '#0d1436');
        frameCol = '#9eeeff'; rimCol = '#e6ffff'; runeCol = '#7affd42e';
      } else {
        bg.addColorStop(0, '#5a329e'); bg.addColorStop(0.55, '#26144d'); bg.addColorStop(1, '#0b0a1f');
        frameCol = '#73ffcc'; rimCol = '#d6ffee'; runeCol = '#93faff2e';
      }
      c.fillStyle = bg;
      c.fillRect(0, 0, 100, 100);
      oval(50, 48, 38, 38, null, 1.6, runeCol);
      oval(50, 48, 28, 28, null, 1.0, runeCol);
      for (let i = 0; i < 8; i++) {
        const a = i * tau / 8;
        c.beginPath();
        c.moveTo(50 + 28 * cos(a), 48 + 28 * sin(a));
        c.lineTo(50 + 44 * cos(a), 48 + 44 * sin(a));
        c.strokeStyle = runeCol;
        c.lineWidth = 1.1;
        c.stroke();
      }
      return { frameCol, rimCol };
    }

    function drawPortraitFrame(frameCol, rimCol) {
      const vg = c.createLinearGradient(0, 72, 0, 100);
      vg.addColorStop(0, 'rgba(10,8,20,0)');
      vg.addColorStop(1, 'rgba(10,8,20,0.52)');
      c.fillStyle = vg;
      c.fillRect(0, 72, 100, 28);
      c.strokeStyle = ink;
      c.lineWidth = 5;
      c.strokeRect(2.5, 2.5, 95, 95);
      c.strokeStyle = frameCol;
      c.lineWidth = 2.6;
      c.strokeRect(3.2, 3.2, 93.6, 93.6);
      c.strokeStyle = rimCol;
      c.lineWidth = 0.9;
      c.strokeRect(5.2, 5.2, 89.6, 89.6);
    }

    function portraitBust(id) {
      cloth = blue; highCloth = highBlue; light = '#6ddcff'; dark = '#153b9c';
      trim = '#ffdf62'; gold = brass; magic = ice; time = 0.4; pulse = 0.5;
      hit = 0; cast = 0; level = 3; buffForm = null; isEnemy = false;

      if (id === 'human_archmage') {
        at(46, 86, 2.6, 0, () => {
          path('M-16 10 L-12 -8 12 -8 16 10Z', blue, 1.3);
          line('M-8 -7 L0 6 8 -7', trim, 1.4);
          plate(-12, -5, 0.95, -0.25, false, gold);
          plate(12, -5, 0.95, 0.25, false, gold);
        });
        at(80, 44, 2.0, 0, () => {
          line('M0 24 L0 2', '#f2bd49', 2.2);
          glow(0, -4, 9, '#4ee2ff');
          oval(0, -4, 5, 5, frostGrad, 1.0, '#133d6e');
          glint(-1.5, -5.5, 2.8);
        });
        at(45, 56, 2.75, 0, () => {
          path('M-7 -3 Q-7 -10 0 -10 Q7 -10 7 -3 L6 4 -6 4Z', skin, 1.1);
          path('M-6.5 1 Q-8 10 0 15 Q8 10 6.5 1 L4 0 -4 0Z', beardWhite, 1.15);
          line('M-2.5 4 L-2 11 M2.5 4 L2 11', '#9eb4cc', 0.8);
          oval(-2.6, -3.5, 1.1, 1.25, '#19355c');
          oval(2.6, -3.5, 1.1, 1.25, '#19355c');
          path('M-13 -6 Q0 -11 13 -6 Q2 -3 -13 -6Z', blue, 1.2);
          path('M-8 -7 L-3 -19 4 -14 8 -7Z', highBlue, 1.25);
          line('M-8 -7 L8 -7', trim, 1.4);
          gem(0, -7.5, 0.95, ice);
        });
      } else if (id === 'human_mk') {
        at(48, 86, 2.8, 0, () => {
          path('M-16 8 L-14 -9 14 -9 16 8Z', silver, 1.3);
          plate(-13, -6, 1.05, -0.25, false, silver);
          plate(13, -6, 1.05, 0.25, false, silver);
        });
        at(82, 42, 1.85, 0.25, () => {
          path('M-8 -7 L8 -7 9 3 -9 3Z', iron, 1.3);
          line('M-8 -2 L8 -2', gold, 1.4);
          glow(0, -2, 8, ice);
          arc(-3, -6, 1.1, -0.4, ice);
        });
        at(47, 54, 2.85, 0, () => {
          path('M-10 0 Q-11 11 -4 16 L0 12 4 16 Q11 11 10 0Z', beardGold, 1.2);
          line('M-5 4 L-4 12 M0 5 L0 11 M5 4 L4 12', '#ffbd4a', 1.0);
          path('M-7 -3 Q-7 -9 0 -9 Q7 -9 7 -3 L6 3 -6 3Z', skin, 1.0);
          oval(-2.6, -2.8, 1.1, 1.1, '#181828');
          oval(2.6, -2.8, 1.1, 1.1, '#181828');
          path('M0 1 Q-6 0 -9 4 Q-4 5 0 3 Q4 5 9 4 Q6 0 0 1Z', beardGold, 0.9);
          path('M-8 -4 Q-9 -13 0 -14 Q9 -13 8 -4 L5 -2 0 -4 -5 -2Z', silver, 1.25);
          path('M-1.5 -13 L1.5 -13 1 -2 -1 -2Z', gold, 0.85);
          pair(7.5, -8, 1.05, () => path('M0 2 Q-6 -4 -5 -12 Q0 -6 4 -2Z', bone, 1.1));
          gem(0, -9, 0.95, '#ff4d4d');
        });
      } else if (id === 'human_paladin') {
        glow(50, 44, 32, '#ffe366');
        oval(50, 42, 26, 26, null, 2.4, '#ffea75cc');
        at(48, 86, 2.8, 0, () => {
          path('M-16 8 L-14 -9 14 -9 16 8Z', gold, 1.3);
          path('M-7 -8 L7 -8 6 8 -6 8Z', blue, 0.9);
          plate(-13, -6, 1.05, -0.25, false, gold);
          plate(13, -6, 1.05, 0.25, false, gold);
        });
        at(82, 36, 1.85, 0.2, () => {
          path('M-8 -8 L8 -8 9 3 -9 3Z', gold, 1.3);
          path('M-5 -6 L5 -6 5 1 -5 1Z', silver, 0.8);
          glow(0, -2, 9, '#ffe366');
          glint(0, -2, 3.0);
        });
        at(48, 51, 2.95, 0, () => {
          path('M-6.5 -2 Q-7 -9 0 -9.5 Q7 -9 6.5 -2 L5 5 0 7 -5 5Z', skin, 1.1);
          path('M-7.5 -3 Q-8 -10 0 -11 Q8 -10 7.5 -3 L5 -5 -5 -5Z', '#f2cf7e', 0.95);
          path('M-5.5 2 Q-5 7 0 8.5 Q5 7 5.5 2 L2.5 3.5 -2.5 3.5Z', '#e8be66', 0.85);
          oval(-2.4, -2.5, 1.0, 1.1, '#1b3563');
          oval(2.4, -2.5, 1.0, 1.1, '#1b3563');
          path('M-6.8 -5 L0 -8.5 6.8 -5 6 -3.2 0 -5.6 -6 -3.2Z', gold, 0.95);
          gem(0, -6.5, 0.85, ice);
        });
      } else if (id === 'orc_blademaster') {
        // Iconic Red War-Banner behind left shoulder
        at(24, 44, 2.0, -0.08, () => {
          line('M0 24 L0 -17', '#c98842', 2.4);
          path('M-1 -15 L-11 -14 -10 2 -1 1Z', crimson, 1.2);
          oval(-5.5, -6.5, 2.6, 2.6, '#1a1412', 0.8, trim);
        });
        // Gleaming curved katana blade diagonally across right
        at(80, 46, 2.0, 0.25, () => {
          path('M-5 20 Q4 -2 10 -17 Q5 2 -1 22Z', silver, 1.2);
          line('M-3 18 Q4 -2 8.5 -15', white, 1.2);
        });
        // Muscular green shoulders + giant prayer beads
        at(50, 86, 2.75, 0, () => {
          path('M-16 8 L-13 -9 13 -9 16 8Z', green, 1.3);
          tint('M2 -8 L12 -8 15 8 1 8Z', '#1b4f2b55');
          for (let i = 0; i < 6; i++) {
            const bx = -10 + i * 4;
            const by = -6 + sin((i / 5) * Math.PI) * 7;
            oval(bx, by, 2.6, 2.6, i % 2 ? '#e03e2d' : '#ff8c38', 0.9, ink);
          }
        });
        // Sculpted Fierce Orc Head with topknot braid, red headband & prominent tusks
        at(50, 52, 2.85, 0, () => {
          // Flowing black topknot braid
          path('M-1 -9 Q-8 -16 -16 -10 Q-10 -5 -4 -7 Q-9 -1 -13 2 Q-5 2 -1 -5Z', '#1b1822', 1.15);
          // Pointed orc ears
          path('M-7 -2 L-11 -5 -7 1Z M7 -2 L11 -5 7 1Z', green, 0.95);
          // Sculpted jaw & brow
          path('M-7.5 -3 Q-8 -10 0 -10.5 Q8 -10 7.5 -3 L6.8 4 3 7 -3 7 -6.8 4Z', green, 1.25);
          tint('M1 -9 Q7 -8 6.8 3 L2.5 6.5 0 6.5Z', '#1e543044');
          // Red battle headband with knot
          path('M-8 -6.2 Q0 -7.5 8 -6.2 L7.8 -3.2 Q0 -4.2 -7.8 -3.2Z', crimson, 0.95);
          line('M-6.5 -5 Q0 -6 6.5 -5', '#ff9b76', 0.8);
          // Fierce furrowed brow & blazing orange-red eyes
          line('M-5.5 -2.2 L-1.2 -0.6 M5.5 -2.2 L1.2 -0.6', ink, 1.15);
          path('M-5 -1.3 L-1.5 -0.2 -4.2 1.1Z M5 -1.3 L1.5 -0.2 4.2 1.1Z', '#ff5826', 0.55);
          // Snarling mouth & curved white orc tusks
          path('M-4.8 3.2 Q0 1.8 4.8 3.2 Q3 5.2 -3 5.2Z', '#2b1318', 0.7);
          path('M-5.5 4.8 Q-6 0.5 -3.6 -0.2 Q-2.8 2.8 -2.8 5.2Z', bone, 0.85);
          path('M5.5 4.8 Q6 0.5 3.6 -0.2 Q2.8 2.8 2.8 5.2Z', bone, 0.85);
        });
      } else if (id === 'orc_tc') {
        pair(26, 28, 1.5, () => path('M-3 14 L-2.5 -10 2.5 -10 3 14Z', wood, 1.2));
        at(50, 88, 2.85, 0, () => {
          path('M-17 8 L-14 -9 14 -9 17 8Z', taurenFur, 1.35);
          plate(-13, -6, 1.0, -0.3, true, wood);
          plate(13, -6, 1.0, 0.3, true, wood);
        });
        at(50, 55, 2.75, 0, () => {
          pair(8.5, -5, 1.12, () => {
            path('M0 2 Q-11 -3 -12 -14 Q-6 -7 2 -3Z', bone, 1.25);
            path('M-3.5 -3 L0 -4 1 0 -2 1Z', gold, 0.85);
          });
          path('M-8 -4 Q-9 -11 0 -11 Q9 -11 8 -4 L6 5 0 7.5 -6 5Z', taurenFur, 1.3);
          path('M-5.5 1.5 L5.5 1.5 4.2 6.5 -4.2 6.5Z', '#4d2b22', 0.95);
          oval(0, 6.8, 2.7, 2.2, null, 1.5, '#ffdf5e');
          line('M-6 -6 L-2.5 -3.5 M6 -6 L2.5 -3.5', white, 1.2);
          oval(-3.2, -3.5, 1.15, 1.15, '#ffaa2b');
          oval(3.2, -3.5, 1.15, 1.15, '#ffaa2b');
        });
      } else if (id === 'orc_farseer') {
        // Crackling lightning staff on right
        at(81, 44, 1.95, 0, () => {
          line('M0 24 L0 -2', '#b56e35', 2.4);
          glow(0, -6, 9, ice);
          oval(0, -6, 4.2, 4.2, frostGrad, 1.0, '#184478');
          arc(-8, -9, 1.2, 0.25, ice);
        });
        // Wolf-pelt shoulders
        at(47, 86, 2.75, 0, () => {
          path('M-16 8 L-14 -9 14 -9 16 8Z', wolfWhite, 1.3);
          path('M-7 -8 L7 -8 5 8 -5 8Z', crimson, 1.0);
          line('M-12 -6 L-9 2 M12 -6 L9 2', '#9ab4cc', 1.1);
        });
        // Sculpted Orc Shaman Face under Detailed Frostwolf-Head Cowl
        at(46, 56, 2.8, 0, () => {
          // Furry wolf cowl cheek tufts framing face
          path('M-11 2 L-12 -5 -8 -11 0 -14 8 -11 12 -5 11 2 7 6 6 -4 -6 -4 -7 6Z', wolfWhite, 1.25);
          // Pointed wolf ears on top of hood
          path('M-9 -9 L-10 -17 -4 -12Z M9 -9 L10 -17 4 -12Z', wolfWhite, 1.15);
          tint('M-8.5 -10 L-9 -15 -5 -12Z M8.5 -10 L9 -15 5 -12Z', '#b8cde0');
          // Sculpted green orc face in shadow under hood
          path('M-6.2 -3 Q-6.5 -7.5 0 -7.5 Q6.5 -7.5 6.2 -3 L5.2 4.5 0 6.8 -5.2 4.5Z', green, 1.15);
          tint('M-6 -4 Q0 -2 6 -4 L6 -7 -6 -7Z', '#10291c88');
          // Wolf snout overhang & glowing ice-blue wolf eyes on brow
          path('M-7 -5 Q0 -11 7 -5 L4 -3.5 0 -5.5 -4 -3.5Z', wolfWhite, 1.1);
          oval(-3.6, -8.5, 1.1, 0.9, ice);
          oval(3.6, -8.5, 1.1, 0.9, ice);
          // Shaman glowing icy eyes & white tusks
          oval(-2.3, -1.2, 1.1, 1.0, ice);
          oval(2.3, -1.2, 1.1, 1.0, ice);
          glow(-2.3, -1.2, 2.6, ice); glow(2.3, -1.2, 2.6, ice);
          path('M-4.6 4.8 L-3.4 1.2 -1.9 4.8Z M4.6 4.8 L3.4 1.2 1.9 4.8Z', bone, 0.85);
        });
      } else if (id === 'ne_dh') {
        // Twin glowing green Warglaives cleanly framed inside border
        warglaive(21, 56, 1.95, -0.28, false);
        warglaive(79, 56, 1.95, 0.28, false);
        at(50, 86, 2.75, 0, () => {
          path('M-15 8 L-11 -9 11 -9 15 8Z', elf, 1.25);
          line('M-7 -6 L-3 -2 -6 4 M7 -6 L3 -2 6 4 M0 -6 L0 5', fel, 1.45);
        });
        at(50, 52, 2.85, 0, () => {
          // Sharp long Night Elf ears
          path('M-6 -2 L-13 -6 -6.5 1.5Z M6 -2 L13 -6 6.5 1.5Z', elf, 0.95);
          // Spiky swept-back dark hair
          path('M-7.5 -4 L-10 -9 -5 -10 0 -13.5 5 -10 10 -9 7.5 -4 9.5 2 6 -1 -6 -1 -9.5 2Z', '#191426', 1.15);
          // Chiseled Night Elf face & sharp jaw
          path('M-6 -3 Q-6.2 -8.5 0 -9 Q6.2 -8.5 6 -3 L4.8 4 0 6.8 -4.8 4Z', elf, 1.2);
          tint('M1 -8 Q5.5 -7 4.8 3.5 L0 6.5Z', '#4d287844');
          // Iconic Black Blindfold with trailing ribbons & blazing fel eye-glow
          path('M-6.8 -4.2 L6.8 -4.2 6.2 -0.6 -6.2 -0.6Z', '#15111f', 0.95);
          path('M-6.5 -2.4 Q-11 0 -13 5 Q-9 3 -6 -0.8Z', '#221a30', 0.85);
          line('M-4.6 -2.4 L-1.4 -2.4 M1.4 -2.4 L4.6 -2.4', fel, 1.45);
          glow(-3, -2.4, 3.6, fel); glow(3, -2.4, 3.6, fel);
          line('M-2 3.2 L0 3.8 2 3.2', '#4a246e', 0.85);
        });
      } else if (id === 'ne_potm') {
        // Silver Crescent Bow & Starlight Arrow cleanly framed on right
        at(79, 48, 1.85, -0.15, () => {
          path('M-2 -18 C8 -12 10 12 -2 18 C4 10 4 -10 -2 -18Z', silver, 1.2);
          line('M-1 -16 L-1 16', ice, 0.85);
          glow(4, 0, 8, ice);
          glint(4, 0, 3.0);
        });
        at(45, 86, 2.7, 0, () => {
          path('M-15 8 L-12 -9 12 -9 15 8Z', blue, 1.25);
          path('M-10 -8 L10 -8 7 2 -7 2Z', silver, 0.95);
          gem(0, -3, 0.85, ice);
        });
        at(45, 53, 2.85, 0, () => {
          path('M-5.5 -2 L-11.5 -5.5 -6 1Z M5.5 -2 L11.5 -5.5 6 1Z', elf, 0.9);
          // Layered flowing silver-white hair
          path('M-7.5 -3 Q-9.5 -11 0 -11.5 Q9.5 -11 7.5 -3 L10 7 6 4 4 9 -4 9 -6 4 -10 7Z', '#e8f0ff', 1.1);
          path('M-5.6 -2 Q-5.8 -7.8 0 -8.2 Q5.8 -7.8 5.6 -2 L4.2 4.5 0 6.5 -4.2 4.5Z', elf, 1.15);
          // Luminous moonlit eyes & serene expression
          oval(-2.1, -2.2, 1.05, 1.0, ice);
          oval(2.1, -2.2, 1.05, 1.0, ice);
          glow(-2.1, -2.2, 2.2, ice); glow(2.1, -2.2, 2.2, ice);
          line('M-1.6 3.2 Q0 4.0 1.6 3.2', '#6a3b96', 0.85);
          // Ornate Silver Crescent Moon Tiara
          path('M-6.5 -5.5 L-3 -8 0 -12 3 -8 6.5 -5.5 4 -4 0 -7.2 -4 -4Z', silver, 0.95);
          gem(0, -8.8, 0.9, ice);
        });
      } else if (id === 'ne_kotg') {
        at(82, 46, 1.9, 0, () => {
          line('M0 24 L0 -2', '#b87639', 2.4);
          glow(0, -6, 9, '#54f06b');
          oval(0, -6, 4.6, 4.6, felGrad, 1.0, '#154d2b');
          glint(-1.5, -7.5, 2.6);
        });
        at(47, 88, 2.65, 0, () => {
          path('M-15 8 L-12 -9 12 -9 15 8Z', elf, 1.25);
          foliage(-11, -6, 0.95, -0.3, leaves);
          foliage(11, -6, 0.95, 0.3, leaves);
        });
        at(47, 60, 2.7, 0, () => {
          // Tall branching antlers framed cleanly inside top border
          pair(5, -7, 1.15, () => {
            line('M0 1 L-5 -7 -10 -10 M-4 -5 L-1 -12 M-6 -8 L-11 -6', ink, 2.6);
            line('M0 1 L-5 -7 -10 -10 M-4 -5 L-1 -12 M-6 -8 L-11 -6', '#e3b366', 1.35);
            oval(-10, -10, 2.0, 1.3, '#5ee862', 0.5, '#194a28');
            oval(-1, -12, 1.8, 1.2, '#a8ff6b', 0.5, '#194a28');
          });
          path('M-6 -2 Q-6.5 -8.5 0 -8.5 Q6.5 -8.5 6 -2 L5 4 -5 4Z', elf, 1.15);
          path('M-5.5 0.5 Q-5.5 8 0 11 Q5.5 8 5.5 0.5Z', leaves, 1.0);
          oval(-2.1, -2.5, 1.0, 1.05, mint);
          oval(2.1, -2.5, 1.0, 1.05, mint);
        });
      } else if (id === 'ud_dk') {
        // Iconic Frostmourne with skull crossguard gleaming on right
        at(80, 48, 1.85, 0.18, () => {
          glow(0, -6, 10, '#38c8ff');
          path('M-3.2 14 L-3.8 -12 -2 -15 -3 -18 0 -24 3 -18 2 -15 3.8 -12 3.2 14Z', frostGrad, 1.2, '#13274a');
          line('M0 10 L0 -21', white, 1.3);
          path('M-7 10 L-5 6 0 9 5 6 7 10 0 13Z', silver, 1.0);
          skull(0, 9.5, 0.45, ice);
        });
        at(45, 86, 2.8, 0, () => {
          path('M-16 8 L-13 -9 13 -9 16 8Z', darkArmor, 1.35);
          plate(-13, -6, 1.0, -0.3, true, obsidian);
          plate(13, -6, 1.0, 0.3, true, obsidian);
        });
        at(45, 53, 2.95, 0, () => {
          // High spiked dread collar
          path('M-9.5 2 L-11.5 -7 -5 -2.5 5 -2.5 11.5 -7 9.5 2Z', obsidian, 1.15);
          // Swept white fallen-prince hair
          path('M-8 -3 Q-9 -11.5 0 -12 Q9 -11.5 8 -3 L10 5 6 1 -6 1 -10 5Z', '#e8f3ff', 1.1);
          // Chiseled pale face with cold frown & blazing frost eyes
          path('M-6.2 -2 Q-6.4 -8 0 -8.5 Q6.4 -8 6.2 -2 L4.8 4.8 0 6.8 -4.8 4.8Z', paleSkin, 1.2);
          line('M-4.6 -3.8 L-1.2 -2.6 M4.6 -3.8 L1.2 -2.6', '#3a4a66', 1.0);
          oval(-2.3, -2.0, 1.25, 1.05, ice);
          oval(2.3, -2.0, 1.25, 1.05, ice);
          glow(-2.3, -2.0, 3.2, ice); glow(2.3, -2.0, 3.2, ice);
          line('M-2.2 3.5 Q0 2.5 2.2 3.5', '#3e4d66', 0.9);
        });
      } else if (id === 'ud_lich') {
        glow(50, 48, 30, '#4ee2ff');
        at(50, 86, 2.8, 0, () => {
          path('M-15 8 L-12 -9 12 -9 15 8Z', purple, 1.3);
          plate(-12, -6, 0.95, -0.3, true, obsidian);
          plate(12, -6, 0.95, 0.3, true, obsidian);
        });
        for (let i = -2; i <= 2; i++) {
          oval(50 + i * 14, 78 + Math.abs(i) * 2.5, 5.5, 3.4, null, 2.4, '#8ee8ff', i * 0.25);
        }
        at(50, 56, 2.95, 0, () => {
          path('M-8.5 -5 L-11 -15 -5 -10 0 -18 5 -10 11 -15 8.5 -5Z', frostGrad, 1.2, '#172b52');
          line('M0 -16.5 L0 -6 M-8.5 -12 L-5 -7 M8.5 -12 L5 -7', white, 1.05);
          skull(0, -1, 1.25, ice);
          glow(-3, -2.5, 3.5, ice); glow(3, -2.5, 3.5, ice);
        });
      } else if (id === 'ud_dreadlord') {
        // Unfurled ribbed crimson-black bat wings
        pair(18, 48, 1.5, () => {
          path('M18 10 Q4 -16 -12 -10 Q-7 2 -11 14 Q0 8 8 16Z', darkArmor, 1.35);
          path('M16 9 Q4 -12 -9 -8 Q-5 2 -8 11 Q0 6 7 13Z', crimsonArmor, 0.8);
          line('M16 8 Q4 -12 -10 -8 M10 4 L-7 6', '#ff6370', 1.1);
        });
        at(50, 86, 2.8, 0, () => {
          path('M-16 8 L-13 -9 13 -9 16 8Z', darkArmor, 1.35);
          path('M-12 -8 L-14 -18 -5 -11 5 -11 14 -18 12 -8Z', crimsonArmor, 1.15);
          gem(0, -3, 0.9, fel);
        });
        at(50, 54, 2.95, 0, () => {
          // Dramatic swept-back striated demon horns
          pair(5.5, -6, 1.15, () => {
            path('M0 1 Q-8 -7 -6 -15 Q-1 -8 5 -2Z', obsidian, 1.2);
            line('M-5 -12 Q-2 -7 3 -3', '#b399d4', 0.8);
          });
          // Pointed demonic ears
          path('M-6 -1 L-10 -4 -6 2Z M6 -1 L10 -4 6 2Z', paleSkin, 0.9);
          // Menacing sculpted vampiric face with furrowed brow & fanged smirk
          path('M-6.4 -2 Q-6.8 -8.5 0 -9.2 Q6.8 -8.5 6.4 -2 L5 4.8 0 7.2 -5 4.8Z', paleSkin, 1.2);
          tint('M1.5 -8.5 Q6 -7 4.8 4 L0 6.8Z', '#5a6b8055');
          line('M-5 -4.0 L-1.0 -2.0 M5 -4.0 L1.0 -2.0', '#2b121c', 1.25);
          oval(-2.5, -2.2, 1.3, 1.0, fel);
          oval(2.5, -2.2, 1.3, 1.0, fel);
          glow(-2.5, -2.2, 3.4, fel); glow(2.5, -2.2, 3.4, fel);
          // Sinister fanged grin
          path('M-3.5 2.4 Q0 4.6 3.5 2.4 Q0 3.6 -3.5 2.4Z', '#2b121c', 0.8);
          path('M-2.6 2.8 L-2.1 4.4 -1.5 3.0Z M2.6 2.8 L2.1 4.4 1.5 3.0Z', white, 0.45);
        });
      }
    }

    const heroDrawers = {
      human_archmage: heroArchmage,
      human_mk: heroMountainKing,
      human_paladin: heroPaladin,
      orc_blademaster: heroBlademaster,
      orc_tc: heroTaurenChieftain,
      orc_farseer: heroFarSeer,
      ne_dh: heroDemonHunter,
      ne_potm: heroPriestessOfTheMoon,
      ne_kotg: heroKeeperOfTheGrove,
      ud_dk: heroDeathKnight,
      ud_lich: heroLich,
      ud_dreadlord: heroDreadlord
    };

    function setupTheme(team, raceHint) {
      isEnemy = team === 'enemy' || team === 'red' || team === 1 || team === '1';
      cloth = isEnemy ? red : blue;
      highCloth = isEnemy ? highRed : highBlue;
      light = isEnemy ? '#ff7161' : '#6ddcff';
      dark = isEnemy ? '#991533' : '#153b9c';
      trim = isEnemy ? '#edae41' : '#ffdf62';
      gold = isEnemy ? bronze : brass;
      magic = raceHint === 'undead' ? mint : raceHint === 'nightelf' ? ice : isEnemy ? '#ff9b46' : '#71eaff';
    }

    function drawAltarImpl(raceId, o) {
      const r = Number(o.r) || 34;
      const sc = Math.max(0.74, r / 30);
      const state = o.state || 'active';
      time = Number(o.t ?? o.time) || 0;
      pulse = sin(time * 4.0);
      setupTheme(o.team || 'player', raceId);

      c.save();
      try {
        c.lineCap = c.lineJoin = 'round';
        c.translate(Number(o.x) || 0, Number(o.y) || 0);
        c.scale(sc, sc);
        if (state === 'foundation') {
          drawAltarFoundation(raceId);
        } else if (state === 'ruin') {
          drawAltarRuin(raceId);
        } else if (state === 'cooldown') {
          drawAltarCooldown(raceId, o.cooldownRatio ?? 0.5);
        } else {
          if (raceId === 'human') drawAltarHuman();
          else if (raceId === 'orc') drawAltarOrc();
          else if (raceId === 'nightelf') drawAltarNightElf();
          else drawAltarUndead();
        }
      } finally {
        c.restore();
      }
    }

    function drawHeroImpl(heroId, o) {
      const r = Number(o.r) || 34;
      const baseScale = Math.max(0.74, r / 30);
      const heroScale = baseScale * 1.38;
      const raceHint = heroId.startsWith('ud') ? 'undead' : heroId.startsWith('ne') ? 'nightelf' : heroId.startsWith('orc') ? 'orc' : 'human';
      setupTheme(o.team || 'player', raceHint);

      time = Number(o.phase ?? o.t ?? o.time) || 0;
      pulse = sin(time * 4.1);
      phase = Math.min(1, Math.max(0, Number(o.atkAnim ?? o.attackAnim) || 0));
      hit = phase === 1 ? 0 : sin(phase * Math.PI);
      cast = Math.min(1, Math.max(0, Number(o.castAnim) || 0));
      level = Math.max(1, Math.min(10, Math.round(o.level) || 1));
      buffForm = o.buffForm || null;

      const face = o.facing ?? (isEnemy ? -1 : 1);
      const left = face === 'left' || face === -1 || (typeof face === 'number' && face < 0);
      const bob = heroId === 'ud_lich' ? 0 : 0.65 * pulse;
      const lunge = hit * 2.2;

      c.save();
      try {
        c.lineCap = c.lineJoin = 'round';
        c.translate(Number(o.x) || 0, Number(o.y) || 0);
        c.scale(left ? -heroScale : heroScale, heroScale);
        heroAura(level, isEnemy, cast, buffForm);
        c.translate(lunge, bob - cast * 0.8);
        c.rotate(hit * 0.08);
        const fn = heroDrawers[heroId] || heroPaladin;
        fn();
      } finally {
        c.restore();
      }
    }

    function drawHeroPortraitImpl(heroId, size) {
      const sz = Math.max(16, Number(size) || 96);
      const raceHint = heroId.startsWith('ud') ? 'undead' : heroId.startsWith('ne') ? 'nightelf' : heroId.startsWith('orc') ? 'orc' : 'human';
      c.save();
      try {
        c.lineCap = c.lineJoin = 'round';
        c.beginPath();
        c.rect(0, 0, sz, sz);
        c.clip();
        c.scale(sz / 100, sz / 100);
        const { frameCol, rimCol } = drawPortraitBg(raceHint);
        portraitBust(heroId);
        drawPortraitFrame(frameCol, rimCol);
      } finally {
        c.restore();
      }
    }

    return { drawAltarImpl, drawHeroImpl, drawHeroPortraitImpl };
  }

  function getPainter(ctx) {
    let p = painters.get(ctx);
    if (!p) { p = painter(ctx); painters.set(ctx, p); }
    return p;
  }

  function resolveRace(input, opts) {
    const cand = typeof input === 'string' ? input : (input && (input.raceId || input.race)) || (opts && (opts.raceId || opts.race));
    return raceIds.includes(cand) ? cand : 'human';
  }

  function resolveHero(input, opts) {
    const cand = typeof input === 'string' ? input : (input && (input.heroId || input.id || input.sprite)) || (opts && (opts.heroId || opts.id));
    return heroIds.includes(cand) ? cand : 'human_paladin';
  }

  const api = {
    version: '1.0.0',
    raceIds: Object.freeze(raceIds),
    heroIds: Object.freeze(heroIds),
    drawAltar(ctx, raceId, opts) {
      const o = opts || (typeof raceId === 'object' ? raceId : {}) || {};
      getPainter(ctx).drawAltarImpl(resolveRace(raceId, o), o);
    },
    drawHero(ctx, heroId, opts) {
      const o = opts || (typeof heroId === 'object' ? heroId : {}) || {};
      getPainter(ctx).drawHeroImpl(resolveHero(heroId, o), o);
    },
    drawHeroPortrait(ctx, heroId, size) {
      getPainter(ctx).drawHeroPortraitImpl(resolveHero(heroId, null), size);
    }
  };

  global.HEX_HERO_MODELS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
