(function (global) {
  'use strict';

  // Local artwork faces right. The renderer owns tile position, hop arc and badges.
  const ink = '#1a1412', white = '#fffbe4', mint = '#73ffcc', ice = '#93faff';
  const sin = Math.sin, cos = Math.cos, tau = 2 * Math.PI;
  const paths = new Map();
  const unitIds = [
    'human_mine', 'human_footman', 'human_rifleman', 'human_tower', 'human_mortar', 'human_gryphon',
    'orc_mine', 'orc_grunt', 'orc_raider', 'orc_headhunter', 'orc_totem', 'orc_catapult',
    'ne_mine', 'ne_treant', 'ne_archer', 'ne_huntress', 'ne_ancient', 'ne_glaive',
    'ud_mine', 'ud_ghoul', 'ud_fiend', 'ud_ziggurat', 'ud_abom', 'ud_meatwagon', 'ud_skeleton'
  ];
  const citadelIds = ['human', 'orc', 'nightelf', 'undead'];
  const painters = new WeakMap();

  function painter(c) {
    // Paths are static, including articulated parts. Only their transforms change.
    function path(data, fill, w = 1.25, edge = ink) {
      let p = paths.get(data);
      if (!p) { p = new Path2D(data); paths.set(data, p); }
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (w) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(p); }
    }
    function tint(data, color) { path(data, color, 0); }
    function line(data, color = ink, w = 0.8) { path(data, null, w, color); }
    function oval(x, y, rx, ry, fill, w = 0, edge = ink, angle = 0) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, angle, 0, tau);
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
    const silver = grad(-6, 6, '#ffffff', '#b2d5ef', '#58759c', '#27324d');
    const iron = grad(-6, 5, '#8495af', '#444658', '#212035');
    const brass = grad(-6, 5, '#fff9b5', '#ffcf4b', '#c26919', '#692e1e');
    const wood = grad(-7, 6, '#f6af58', '#a4562c', '#522128');
    const bone = grad(-5, 6, '#ffffeb', '#ecdcad', '#84624e');
    const purple = grad(-8, 5, '#af93ff', '#6336a5', '#251848');
    const obsidian = grad(-10, 7, '#736490', '#352951', '#151627');
    const green = grad(-6, 5, '#c5f054', '#68ae35', '#216139');
    const dead = grad(-7, 6, '#dcf0af', '#8fb895', '#466165');
    const skin = grad(-5, 4, '#ffdb93', '#ef9257', '#ac462c');
    const elf = grad(-6, 4, '#f3c5ff', '#b17ee4', '#663b95');
    const blue = grad(-9, 6, '#78e2ff', '#136af2', '#112370');
    const red = grad(-9, 6, '#ff9b76', '#ed2339', '#770d33');
    const crimson = grad(-23, -9, '#ff7350', '#d72131', '#85152f', '#52142a');
    const highBlue = grad(-19, -5, '#75deff', '#1673eb', '#183880');
    const highRed = grad(-19, -5, '#ff8b5e', '#ed2935', '#800d34');
    const stoneWall = grad(1, 18, '#ece8d6', '#b7becc', '#697688');
    const bronze = grad(-6, 6, '#ffe98a', '#d69232', '#723016');
    let cloth, highCloth, light, dark, gold, trim, magic, time, hit, phase, veteran, elite, rank, pulse;

    function glow(x, y, r, color) {
      oval(x, y, r, r, color + '26');
      oval(x, y, r * .66, r * .66, color + '42');
      oval(x, y, r * .32, r * .32, color + '83');
    }
    function glint(x, y, r, color = white) {
      at(x, y, r, 0, () => tint('M0 -1 Q0 0 .8 0 Q0 0 0 1 Q0 0 -.8 0 Q0 0 0 -1', color));
    }
    function charge(x, y, color = magic, power = hit) {
      const k = (elite ? .78 : veteran ? .36 : 0) + power;
      if (!k) return;
      glow(x, y, 4.7 * k, color);
      glint(x, y, 2.6 * k);
    }
    function gem(x, y, s, color = magic) {
      at(x, y, s, 0, () => {
        path('M0 -3 L2.3 0 0 3 -2.3 0Z', gold, .65);
        tint('M0 -2 L1.45 0 0 2 -1.45 0Z', color);
        tint('M0 -2 L0 0 -1.45 0Z', white);
      });
    }
    function arc(x, y, k, a, color = ice) {
      at(x, y, k, a, () => {
        const bolt = 'M0 0 L4 -3 3.5 -.6 8 -2 6 0 12 -1';
        line(bolt, color + '66', 2.6); line(bolt, color, 1.25); line(bolt, '#fff', .48);
      });
    }
    function fire(x, y, s, color = '#ff691d') {
      at(x, y, s, .08 * pulse, () => {
        glow(0, -3, 6, color);
        path('M-3 0 Q-5 -2 -2 -6 L-2 -3 Q1 -6 0 -10 Q4 -7 3 -4 L4 -5 Q5 1 0 1Z', color, .65, '#762327');
        tint('M-2 0 Q-3 -2 1 -6 Q1 -3 2 -4 Q4 1 0 1Z', '#ffda37');
        tint('M-1 0 L.5 -3 1.5 0Z', white);
      }, s * (1 + .1 * sin(time * 12)));
    }
    function flash(x, y, s, a) {
      if (hit < .05) return;
      at(x, y, s * hit, a, () => {
        glow(2, 0, 7, '#ffb315');
        path('M0 -1 L4 -5 3 -2 10 -2 7 0 12 2 5 2 6 5 0 1Z', '#ffbd20', .7, '#e75317');
        tint('M0 -1 L4 -2 3 -.5 8 1 0 1Z', white);
      });
    }
    function flag(x, y, s, h = 10) {
      at(x, y, s, 0, () => {
        c.fillStyle = ink; c.fillRect(-.8, -1, 1.7, h + 1);
        c.fillStyle = '#efad4d'; c.fillRect(-.4, 0, .55, h);
        at(0, 0, 1, .07 * pulse, () => {
          path('M0 0 C-4 -3 -7 2 -12 0 L-9 3 -11 6 Q-7 7 -5 5 Q-3 4 0 5Z', cloth, 1);
          line('M-1 .2 Q-3 -1 -6 1 L-6 4', light);
          if (veteran) line('M-1 4 Q-3 3 -6 5 L-9 5.6', trim);
        });
        oval(0, -1, 1.25, 1.25, trim, .7);
      });
    }
    function cape(x, y, s, angle = 0) {
      at(x, y, s, angle, () => {
        path('M3 -1 Q-7 -4 -10 5 Q-13 12 -19 12 C-14 18 -6 13 0 16 L4 5Z', cloth);
        tint('M0 0 Q-7 1 -8 7 L-15 13 Q-10 13 -6 10 L-6 14 0 13', dark);
        line('M-2 0 Q-8 0 -10 7', light, 1.2);
        if (veteran) line('M-16 12.7 Q-13 15 -8 13 L-7 12 -6 13 0 14', trim, 1.1);
      });
    }
    function fist(x, y, s, color = wood) {
      at(x, y, s, 0, () => {
        path('M-3 -1 L-1 -3 2 -2.7 Q4 -1 2 2 L-1 2.6 -3 1Z', color, 1);
        line('M-1 -2 L-1 -.5 M1 -2 L1 -.6 M-3 0 L0 0', '#341c25', .6);
        line('M-2 -1.7 L-1 -2 1 -2', '#fff4bf99');
      });
    }
    function shoe(x, y, s, angle = 0, color = iron) {
      at(x, y, s, angle, () => {
        path('M-3 -5 L2 -5 2 -2 Q6 -1 5 1 Q1 3 -3 2Z', color);
        line('M-2 1 L2 .8 4 0', '#171526', 1);
        line('M-2 -4 L1 -4 M2 -1 L3 -.6', veteran ? trim : '#d9cdaf');
      });
    }
    function plate(x, y, s, a, spiked = false) {
      at(x, y, s * (veteran ? 1.18 : 1), a, () => {
        if (spiked || elite) {
          path('M-4 0 L-9 -7 -2 -3 -2 -9 2 -3 6 -5 4 1Z', elite ? gold : bone, 1);
        }
        path('M-6 2 Q-6 -5 0 -5 Q5 -5 6 1 L1 4Z', veteran ? gold : iron);
        path('M-5 0 Q-4 -4 0 -4 Q4 -4 5 0 L1 2Z', spiked ? iron : cloth, .7);
        line('M-4 -1 Q-3 -4 1 -3.5', spiked ? '#b1b9cd' : light, .9);
        oval(-3.8, .3, .52, .52, trim);
        oval(3.7, .3, .52, .52, trim);
        if (veteran) gem(1, 0, .78);
      });
    }
    function plume(x, y, s, a = 0, color = cloth) {
      at(x, y, s, a, () => {
        path('M1 1 C0 -5 -7 -7 -13 -2 Q-10 -2 -8 0 L-11 1 Q-5 4 -3 1 L0 3Z', color, 1);
        line('M0 0 Q-4 -5 -10 -2', '#ffffff86', .9);
        if (elite) {
          path('M-1 -1 Q-3 -8 -11 -7 Q-10 -4 -7 -4 L-8 -3 Q-4 -4 -1 0', gold, .7);
          line('M-2 -2 L-8 -6', white);
        }
      });
    }

    // Kingdom infantry and powder weapons.
    function footman() {
      cape(-4, -14, .84, .32);
      shoe(4, 5, 1.1, -.16); shoe(-5, 7, 1, .16, iron);
      path('M-7 -10 L4 -11 8 1 1 5 -8 2Z', cloth);
      path('M-6 -8 L6 -9 5 -2 0 1 -5 -2Z', silver);
      line('M-4 0 L1 2 6 0', trim, 1.6);
      plate(7, -7, .81, .14);
      at(10 - hit, -3, 1 - hit * .24, .24 + hit * 1.4, () => {
        path('M-1 3 L-1 -4 1 -4 1 4Z', wood);
        path('M-2.3 -4 L-2.1 -15 0 -20 2.3 -15 2.3 -4Z', silver);
        tint('M-1.8 -4 L-1.5 -15 0 -19 0 -4Z', '#f2ffff');
        line('M0 -5 L0 -15', veteran ? magic : '#7a92ad', .75);
        path('M-5 -5 L0 -4 5 -5 4 -2 0 -1 -4 -2Z', gold, .95);
        gem(0, -3, .71); charge(0, -15, ice, hit * .45);
      });
      fist(10 - hit, -3, 1, silver);
      at(0, -13, 1, -.1, () => {
        plume(-1, -6, .92);
        path('M-7 2 Q-9 -7 -1 -8 Q6 -9 8 -2 L7 5 3 8 -5 6Z', silver, 1.45);
        tint('M-6 1 L-2 -1 0 6 -5 5Z', '#425578');
        path('M-4 -1 L8 -2 7 3 3 5 -2 3Z', '#191627', .7);
        tint('M-2 0 L2 1 1 2 -1 2Z M5 .5 L7 -.7 6.5 1 5 2Z', ice);
        path('M-7 -1 Q-2 -3 1 -3 L0 -7 3 -7 4 -3 8 -3 9 -1 5 -.4 4 5 2 4 1 0 -7 1Z', veteran ? gold : silver, .8);
        line('M-5 -4 Q-4 -6 -2 -6 M-5 2 L-4 4', '#fff');
        if (elite) gem(2, -3, .8);
      });
      plate(-7, -6, .96, -.32);
      at(-9 + 1.7 * hit, 0, 1, -.16 - hit * .2, () => {
        path('M-7 -7 L0 -9 7 -7 7 4 0 9 -7 5Z', gold, 1.5);
        path('M-5.5 -6 L0 -7.5 5.5 -6 5.4 3 0 7 -5.6 4Z', cloth, .8);
        tint('M0 -7 L5 -5.5 5 3 0 6Z', '#0b12394d');
        path('M-4 -4 L-2 -3 0 -5 2 -3 4 -4 3 -1 4 1 2 1 2 3 0 5 -2 3 -2 1 -4 1 -3 -1Z', gold, .6);
        tint('M-2.5 -2 L-.4 -1 -1 0Z M2.5 -2 L.4 -1 1 0Z M-1 1 L1 1 0 2Z', ink);
        tint('M-1.5 -.4 L0 -1 1.5 -.4 1 1 0 .5 -1 1Z M-1 2 L0 2.4 1 2 0 3Z', '#fff69a');
        line('M-6 -5 L-6 3 M-4 -7 L0 -8 3 -7', white, .7);
      });
    }
    function dwarf(x, y, s, helmet = false) {
      at(x, y, s, -.08, () => {
        path('M-7 -1 Q-5 -7 4 -5 Q9 -4 7 3 L6 9 4 7 2 12 -1 10 -3 12 -6 7 -8 8Z',
          grad(0, 11, '#ffbb45', '#be481f', '#651e21'));
        line('M-5 3 Q-5 6 -3 8 M0 5 L0 9 M5 4 L4 6', '#ffab43', 1);
        path('M-7 -1 Q-7 -7 0 -7 Q6 -8 7 -1 L5 3 -3 3Z', skin, .9);
        path('M-8 -1 Q-9 -10 -1 -10 Q6 -11 7 -3 L9 -2 8 0 Q1 -2 -8 1Z', helmet ? iron : cloth);
        line('M-6 -5 Q-4 -9 0 -8 M-7 -2 L6 -4', helmet ? '#c0d3df' : light, 1.1);
        for (const i of [-2, 4]) {
          oval(i, -2.6, 3, 2.8, gold, 1);
          oval(i, -2.6, 2, 1.9, '#1d3f59', .4);
          oval(i - .6, -3.2, .8, .65, ice);
          oval(i + .5, .9, .73, 1.1, ink);
        }
        path('M1 2 Q-4 1 -7 5 Q-3 6 1 4 Q5 6 8 4 Q5 1 1 2Z', '#ffb24e', .8);
        oval(1.6, 2, 2.2, 1.65, '#ff9767', .7);
        if (elite) gem(-.2, -7, .86);
      });
    }
    function rifleman() {
      shoe(-9, 6, .98); shoe(2, 6, 1.1);
      path('M-14 2 Q-16 -9 -6 -12 Q2 -12 6 2 L-1 6 -12 5Z', cloth);
      cape(-6, -7, .6, .06);
      dwarf(-6, -9.2, .92);
      path('M-12 -6 Q-11 -1 -8 0 L-8 -2 -6 1 -4 -4 -5 -5Z', '#c35a21', .7);
      line('M-11 -5 L-9 -2 M-7 -4 L-6 -2', '#ffbb57');
      plate(-12, -4, .82, -.5);
      path('M-10 -6 Q-9 -4 -6 -5 L-4 -2 -5 2 -7 0 -8 2 -10 -1Z', '#ce5e21', .68);
      line('M-9 -4 L-8 -1 M-7 -4 L-6 -1', '#ffb53e', .95);
      at(-3 - hit * 2, .5, 1, -.25 - hit * .18, () => {
        path('M-9 -2 L1 -2 15 -1 15 1 5 2 Q2 5 -2 2 L-8 4Z', wood);
        path('M2 -4 L22 -4 22 -.5 2 -.5Z', iron, 1.05);
        line('M3 -3 L21 -3', '#d2edff', 1);
        path('M0 -2 L-1 -6 1 -6 3 -4 2 -1 M6 -4 L8 -4 8 0 6 0Z M20 -5 L24 -5 24 .5 20 .5Z', gold, .9);
        oval(24, -2.2, .95, 2.6, ink, .7, trim);
        line('M3 1 Q3 5 6 2', trim);
        fist(-3, .5, .91, skin); fist(11, 1, .93, skin);
        charge(21, -3, '#ffb536', 0); flash(24, -2, .78, 0);
      });
    }
    function wheel(x, y, s, rim = iron, spike = false) {
      at(x, y, s * .87, -.21, () => {
        if (spike) for (let i = 0; i < 8; i++) at(0, 0, 1, i * tau / 8, () => path('M-1 -5 L0 -8 1 -5Z', bone, .75));
        oval(0, 0, 6, 6, rim, 1.35); oval(0, 0, 4.4, 4.4, '#36202b', .7, veteran ? trim : '#c3834b');
        line('M0 -4 L0 4 M-3.5 -2 L3.5 2 M-3.5 2 L3.5 -2', '#ca8044', 1.3);
        oval(0, 0, 2.1, 2.1, gold, .85); oval(-.5, -.5, .7, .7, white);
        line('M-5 -2 Q-4 -5 -1 -5.4', '#ffffffae', .68);
      }, s);
    }
    function mortar() {
      wheel(11, 1, .85);
      path('M-16 -1 L-14 -11 -6 -11 1 -4 14 -5 15 1 -10 5Z', cloth);
      dwarf(-12, -9, .65); dwarf(1, -13, .66, true);
      at(1 - 2 * hit, -2 + hit, 1, -.78 - hit * .18, () => {
        path('M-4 -6 Q-10 0 -4 6 L14 7 14 -7Z', grad(-7, 7, '#ed9a2a', '#fff29e', '#d38125', '#62272a'));
        path('M-3 -6 L0 -6 0 6 -3 6Z M9 -7 L12 -7 12 7 9 7Z', iron, .85);
        line('M1 -4 L8 -4', white, 1.3);
        oval(14, 0, 4.6, 7.6, gold, 1.3);
        oval(14.7, 0, 3, 5.6, '#281422', 1, '#8a401a');
        gem(4, 0, 1, dark); charge(14, 0, '#ff9229', hit * .4); flash(16, 0, 1, 0);
      });
      path('M-13 0 L-6 -2 6 -1 13 -3 14 2 3 5 -13 4Z', wood);
      line('M-9 1 L2 2 11 0', '#ffc77c');
      wheel(-9, 4, .87); wheel(6, 3, 1.12, veteran ? gold : iron);
      fist(-11, -3, .75, skin);
      if (elite) gem(-2, 2, 1.05, light);
    }

    function gryphon() {
      const flap = sin(time * 8) * .35;
      function wing() {
        path('M0 2 C-8 1 -14 -2 -18 -16 Q-11 -11 -6 -12 Q0 -11 2 -3Z', silver);
        path('M1 0 Q-6 5 -15 -3 L-10 -3 Q-16 -5 -18 -10 L-12 -8 Q-17 -12 -18 -16 Q-8 -9 -1 -10Z', bone);
        tint('M-15 -13 Q-9 -9 -3 -10 L-1 -6 Q-10 -8 -15 -13 M-14 -7 L-4 -4 -7 -4Z', white);
        path('M2 1 Q-4 1 -9 -5 L-5 -4 -9 -9 Q-3 -12 2 -7Z', cloth, .95);
        line('M-8 -8 Q-3 -10 0 -6', trim, 1.15);
      }
      at(2, -10, -.94, -flap, wing, 1.07);
      path('M-7 -8 Q-14 -5 -19 -9 Q-17 -3 -12 -3 L-17 0 Q-10 2 -5 -3Z', wood);
      path('M-12 -6 Q-12 -14 1 -13 L10 -11 9 -3 -2 0 -6 -1 -11 3 -14 1 -10 -3Z', wood);
      if (elite) plume(-3, -25, .81);
      dwarf(-2, -19, .67); plate(-5, -13, .65, -.4);
      at(4, -16, .85, .42 + hit, () => {
        path('M-1 2 L-1 -13 1 -13 1 2Z', wood);
        path('M-6 -15 L5 -15 6 -9 -6 -9Z', silver);
        path('M-6 -16 L-4 -16 -4 -8 -6 -8Z M4 -16 L6 -16 6 -8 4 -8Z', gold, .85);
        gem(0, -12, 1); arc(4, -12, .66 + hit * .55, .28 + .25 * pulse);
        glow(0, -12, 4 + hit * 4, '#40baff');
      });
      fist(5, -16, .72);
      at(-4, -7, .95, flap, wing, 1.12);
      path('M2 -6 L4 -16 9 -14 16 -15 14 -12 18 -10 14 -6 11 -2 10 -4 6 -1 6 -4 2 -3Z', bone);
      tint('M4 -14 L10 -12 14 -13 12 -10 9 -9 6 -6 7 -10Z', white);
      path('M13 -10 Q22 -11 19 -4 Q17 -8 13 -6 L11 -8Z', '#ffbd28', 1);
      line('M8 -12 L13 -10', ink, 1.38);
      oval(11, -9.8, 1.3, 1.25, '#ffbf2b', .54);
      oval(11.4, -9.9, .71, .93, ink); oval(11, -10.2, .35, .35, white);
      line('M6 -7 L5 -5 8 -6 M-9 -5 L-5 -3', '#9c6337');
      path('M5 -3 L9 -4 10 0 14 0 15 3 12 2 11 4 9 2 6 2Z', gold, .95);
      gem(4, -6, .86);
    }

    // Clan masks, heavy shoulders, split blades and cavalry.
    function orcHead(x, y, s, troll = false) {
      at(x, y, s, -.1, () => {
        const face = troll ? grad(-5, 5, '#8fffe5', '#29b4be', '#15507a') : green;
        path('M-5 -2 L-10 -4 Q-9 1 -5 2 L-4 5 Q1 8 6 5 L7 2 6 0 7 -3 Q5 -8 -2 -6 L-5 -5Z', face);
        tint('M-8 -3 L-5 -1 -5 1Z M-3 -4 Q1 -6 5 -4 L1 -3Z', '#ecffab80');
        path('M-3 2 Q2 0 7 2 L6 6 Q1 8 -3 5Z', face, .8);
        line('M-3 -2.5 L1 -1 M4 -1 L6 -2.5 M-2 3 Q2 4 6 3', ink, 1.15);
        tint('M-2.8 -1.45 L.6 -.4 -1 .4 -2.4 .1Z M4 -.4 L6 -1.5 5.5 .1 4.5 .5Z', '#ffed82');
        path(troll ? 'M-1 4 Q-6 2 -5 -4 Q-3 1 0 2Z M5 4 Q10 2 9 -4 L4 2Z' :
          'M-1 4 Q-4 4 -4 -.6 L.1 3Z M4 3 L7 -.7 Q8 3 5 4Z', '#fffad2', .54);
        if (veteran) {
          path('M-6 -5 Q-1 -8 6 -5 L7 -3 -6 -3Z', cloth, .8);
          gem(2, -4, .8);
        }
      });
    }
    function grunt() {
      shoe(-7, 6, 1.12, .2); shoe(5, 6, 1.17, -.17);
      path('M-10 -10 L7 -12 11 -3 6 1 6 4 -1 3 -5 6 -10 1Z', green);
      path('M-8 -11 L7 -3 6 1 -9 -7Z', wood);
      path('M-9 -2 L7 -1 6 4 0 6 -9 3Z', cloth);
      line('M-8 -.5 L6 .5', trim, 1.3);
      plate(6, -10, .95, .29, true);
      orcHead(-1.8, -12, 1.08);
      if (elite) plume(-2, -17, .86);
      plate(-10, -8, 1.14, -.44, true);
      path('M-13 -6 Q-16 1 -8 1 L-4 -3 -8 -7Z', green);
      at(1, .5, 1 - hit * .08, .78 + hit * .72, () => {
        path('M-1.2 9 L-1.2 -22 1.2 -22 1.2 9Z', wood);
        path('M-2 -21 L2 -21 Q4 -20 7 -24 Q11 -17 7 -10 Q3 -15 1 -14 L-5 -12 -7 -19Z', iron);
        path('M2 -20 L7 -24 Q10 -17 7 -11 L2 -15Z M-2 -20 L-7 -21 -6 -13 -2 -15Z', crimson, 1);
        line('M7 -23 Q9 -17 7 -12 M-6 -20 L-5.5 -14', '#ffcb96', 1.05);
        gem(0, -17, 1.28, '#ff4829'); charge(6, -17, '#ff5027');
        fist(0, -7, 1.05, green); fist(0, 4, 1.14, green);
      });
    }
    function wolf() {
      path('M-8 -3 Q-17 0 -22 -10 L-18 -8 -18 -12 Q-12 -11 -8 -3Z', iron);
      path('M-15 5 L-12 0 Q-15 -6 -10 -9 L5 -9 11 -12 13 -2 8 1 11 5 15 6 14 8 7 8 2 1 -6 2 -9 5 -6 7 -6 9 -16 8Z', iron);
      path('M-11 -6 L-6 -10 3 -10 6 -1 -2 3 -9 0Z', cloth);
      line('M-9 -1 L-2 2 5 -1', trim, 1.2);
      path('M6 -8 L5 -15 11 -11 16 -14 16 -8 21 -4 18 0 13 1 9 5 9 2 4 3 6 -2 2 -1Z', iron);
      tint('M6 0 L11 -4 15 -3 19 -4 17 0 13 0 10 3 11 0Z', '#b3bcc1');
      path('M10 -8 L15 -6 11 -5Z', '#ff9c17', .8);
      path('M18 -5 L22 -5 20 -2 18 -3Z M14 -2 L17 -2 16 2Z', bone, .8);
      line('M7 -12 L10 -9 M6 -6 L8 -7', '#abb4c5');
    }
    function raider() {
      wolf();
      path('M-7 -10 L-6 -15 4 -15 6 -9 0 -6 -1 -2 -6 -4Z', cloth);
      shoe(-3, -3, .75); orcHead(-2, -16, .74); plate(-7, -11, .75, -.6, true);
      at(5, -12, 1, .38 + 1.03 * hit, () => {
        path('M-1 3 L-2 -3 Q3 -6 4 -15 Q8 -6 1 -2 L1 3Z', silver);
        line('M4 -12 Q5 -7 1 -4', white, 1.2);
        line('M-3 -3 L3 -2', trim, 1.7); charge(4, -10);
      });
      fist(5, -12, .83, green);
      at(-12, -6, .93, -.32, () => {
        oval(0, 0, 5, 6, '#67442b99', 1.8);
        oval(0, 0, 5, 6, null, 1, '#f4b45b');
        line('M-4 -3 L3 4 M-2 -5 L5 1 M-5 1 L-1 5 M-4 3 L3 -4 M-2 5 L5 -1 M-5 -1 L-1 -5', '#f4b45b', .78);
      });
    }
    function hunter() {
      const teal = grad(-8, 7, '#71fadc', '#249da9', '#225370');
      path('M-7 -1 L-12 6 -9 8 -14 8 -16 6 -11 -3 -6 -5 -7 -12 0 -14 1 -5 8 -3 6 5 10 7 4 8 3 1 -3 -1Z', teal);
      path('M-9 -6 L1 -7 4 -2 0 3 -3 0 -8 2Z', cloth);
      line('M-8 -5 L2 -4', trim, 1.4);
      path('M0 -12 L6 -9 12 -11 14 -8 7 -5 0 -7Z', teal);
      fist(12, -10, .76, teal);
      path('M-6 -19 Q-15 -22 -12 -28 L-8 -25 -8 -30 -3 -26 0 -29 2 -21Z', grad(-30, -21, '#ff7a2d', '#f12332', '#a70d31'));
      line('M-8 -23 L-6 -22 M-5 -26 L-3 -22 M-1 -25 L0 -22', '#ff9d52');
      orcHead(-2, -16, .87, true); plate(-7, -11, .72, -.28);
      line('M-12 3 L-9 4 M4 3 L6 3 M3 5 L6 5', trim, 1.1);
      line('M-9 -3 L-11 1 M-5 -3 L-2 -4', '#a5ffe3');
      at(-9 + 5 * hit, -7 - 2 * hit, .98, -.17 + hit * .23, () => {
        line('M-10 0 L23 0', ink, 2.7); line('M-10 0 L23 0', '#da8950', 1.2);
        path('M19 0 L24 -3 31 0 24 3Z', silver);
        tint('M22 0 L29 0 24 -2Z', white);
        path('M21 -1 L18 -3 19 0 15 3 21 2Z', cloth, .8);
        charge(26, 0); fist(0, 0, .92, teal);
      });
    }
    function tusk() {
      path('M-3 0 Q-10 -7 -7 -16 Q-5 -7 3 -5 L3 0Z', bone);
      tint('M-7 -13 Q-6 -5 -1 -3 L-4 -4Z', white);
      path('M-4 -4 L2 -6 4 -2 -2 0Z', gold, .85);
    }
    function totem() {
      oval(0, 6, 14, 4.3, iron, 1.3);
      path('M-9 6 L-7 -21 7 -21 9 6 Q1 10 -9 6Z', wood);
      pair(6, 2, .89, () => {
        path('M0 -21 Q-9 -19 -12 -10 L-8 -12 -11 -5 -5 -9 -7 -2 0 -7Z', cloth);
        line('M-9 -9 L-2 -15 M-6 -6 L-1 -10', light);
      });
      path('M-8 -5 L8 -5 8 2 0 6 -8 2Z', cloth);
      line('M-8 1 L0 5 8 1', trim, 1.1);
      pair(6, -17, .96, tusk);
      path('M-10 -22 L-3 -21 0 -24 3 -21 10 -22 9 -12 5 -12 4 -6 0 -3 -5 -6 -6 -12 -10 -12Z', wood);
      path('M-9 -19 L0 -16 9 -19 6 -13 0 -11 -7 -13Z', ink);
      tint('M-7 -17 L-2 -15 -5 -14Z M7 -17 L2 -15 5 -14Z', ice);
      path('M-4 -11 L0 -14 4 -11 0 -7Z M-7 -11 L-4 -10 -6 -4Z M7 -11 L4 -10 6 -4Z', bone, .83);
      gem(0, -20, 1); gem(0, 0, 1.15);
      if (veteran) line('M-10 -20 L0 -17 10 -20 M-8 -5 L0 -2 8 -5', trim, 1.17);
      if (elite) skull(0, -23, .67);
      glow(0, -27, 5 + 3 * hit, ice);
      arc(-9, -26, 1.52, .12 * pulse);
      arc(-6, -29, .95, -.28 * pulse);
      if (hit) arc(0, -26, 1.9 * hit, .5);
    }
    function catapult() {
      wheel(-10, -2, .88); wheel(10, -2, .85);
      flag(-10, -13, .73, 15);
      at(-2 * hit, -8, 1, hit * 1.31, () => {
        path('M-14 -9 L11 5 9 9 -16 -6Z', wood);
        line('M-13 -7 L9 6', '#f7b65c');
        path('M6 3 L13 5 12 11 5 9Z M-20 -11 L-8 -6 -11 -4 -17 -5Z', iron);
        // The arm returns empty after release. The game owns the travelling shot.
        const release = phase > 0 && phase < .59 ? (.59 - phase) * 42 : 0;
        if (release < 10) at(-14 + hit * 3 + release * .3, -11 - hit - release, 1, -hit, () => {
          fire(0, -1, 1.16);
          path('M-5 0 L-3 -4 2 -5 5 -2 4 3 -2 4Z', iron, 1);
          line('M-3 -3 L1 -1 -1 0 2 3 M1 -1 L4 -2', '#ff8a19', 1.1);
          charge(-2, -3, '#ff8320', .3);
        });
      });
      path('M-11 1 L-3 -10 3 -10 12 1 7 2 0 -6 -6 2Z', wood);
      path('M-17 -3 L0 -1 16 -5 16 1 0 6 -17 3Z', cloth);
      line('M-15 -1 L0 1 15 -3', trim);
      wheel(-10, 4, .97, iron, veteran); wheel(9, 3, 1.07, iron, true);
      oval(0, -8, 3.5, 3.5, iron, 1); gem(0, -8, .92);
    }

    // Moonwood. Individual leaf sprays overlap the forked trunks.
    const leaves = grad(-7, 5, '#e0ff74', '#4dc45a', '#136454', '#123d44');
    const lilac = grad(-7, 5, '#f7dfff', '#b487ff', '#5536a1', '#272263');
    function foliage(x, y, s, a, color = leaves) {
      at(x, y, s, a, () => {
        path('M-10 1 Q-8 -4 -5 -4 L-6 -6 -1 -5 2 -8 5 -4 Q9 -4 10 1 L7 0 8 4 4 3 2 6 -1 3 -6 5 -5 2Z', color, 1);
        tint('M-9 0 L-4 -3 -4 -1 1 -4 -1 0 4 -2 2 2 -1 1 -5 3 -4 0Z', '#ffffff42');
        line('M-5 -3 L-3 -4 0 -3 2 -6 4 -4 M5 -2 L7 -1', '#ffffd682', .85);
      });
    }
    function moon(x, y, s) {
      at(x, y, s, -.24, () => {
        path('M3 -6 C-6 -3 -2 6 6 2 C3 10 -7 7 -7 0 Q-7 -6 3 -6Z', bone, .94);
        line('M-5 2 Q-7 -2 -1 -5', white, 1.2);
      });
    }
    function rootHand(x, y, s, a) {
      at(x, y, s, a, () => {
        path('M-4 -5 L0 -4 5 -6 4 -2 6 0 4 4 1 6 -4 4 -6 0Z', wood);
        line('M-4 -2 L-3 2 -1 3 M-1 -2 L0 3 M2 -3 L3 1', '#ffbf68', .93);
        if (veteran) path('M-5 -4 L0 -3 5 -5 5 -2 0 0 -5 -1Z', gold, .75);
        charge(2, 1, mint, hit * .6);
      });
    }
    function trunk(s, y, color) {
      at(0, y, s, 0, () => {
        path('M-9 -11 L-5 -5 -1 -10 3 -6 9 -11 7 -2 6 4 10 9 3 7 1 10 -1 6 -4 9 -4 6 -10 8 -7 2Z', wood);
        tint('M-7 -5 L-4 -2 0 -1 6 -4 4 0 1 2 -3 1 -6 0Z', '#251729');
        line('M-6 1 L-7 5 M-4 2 L-3 5 M-1 3 L1 7 M5 1 L4 5 M-6 -5 L0 -2 6 -5', '#f6ae58', .9);
        tint('M-5 -2 L-1 -.5 Q-4 1 -5 -2 M5 -2 L1 -.5 Q4 1 5 -2', color);
        glow(0, -1, 4, color);
      });
    }
    function treant() {
      path('M-12 7 L-9 -4 8 -4 13 8 8 7 5 9 3 3 -3 3 -6 10 -9 8 -14 9Z', wood);
      trunk(1.06, -6, mint);
      path('M-9 -4 L-1 0 9 -4 7 1 -1 4 -8 0Z', cloth);
      gem(0, 1, .92);
      rootHand(-12, 0, 1.12, .3);
      rootHand(12 + 2 * hit, -3 - 4 * hit, 1.05, -.3 + hit);
      foliage(-8, -13, .84, -.4); foliage(8, -14, .8, .35);
      foliage(0, -15, 1.03, 0);
      if (elite) moon(0, -17, .86);
    }
    function boulder() {
      path('M-6 1 L-4 -5 1 -7 6 -3 7 2 2 6 -4 5Z', lilac);
      tint('M-4 -4 L1 -6 4 -3 0 -2 -3 1Z', '#dedfff');
      line('M-4 1 L0 -2 4 1 1 4 -1 2 1 1', ice, 1);
      glow(0, 0, 6 + hit * 2, '#b682ff');
    }
    function ancient() {
      path('M-17 7 L-11 3 -9 -9 -15 -20 -7 -15 -2 -26 5 -16 14 -19 9 -6 9 1 15 8 9 6 6 9 2 4 1 9 -4 6 -9 10 -8 6Z', wood);
      at(5, -7, 1, hit * .38, () => {
        path('M-2 0 Q11 -2 8 -10 L5 -15 10 -13 12 -17 16 -15 Q16 -2 9 1 L0 5Z', wood);
        at(10, -15, .96, -hit, boulder);
        charge(10, -15, ice);
      });
      trunk(1.16, -10, ice);
      rootHand(-13, -4, 1, .18);
      path('M-8 -5 L0 -2 8 -6 6 0 0 6 -7 0Z', cloth);
      gem(0, 0, 1.1);
      foliage(-11, -20, .89, -.59, lilac); foliage(4, -21, .77, .1, lilac);
      foliage(-4, -25, 1.25, -.16, lilac); moon(-3, -26, 1);
    }
    function elfHead(x, y, s, hood) {
      at(x, y, s, -.1, () => {
        path('M-5 -5 Q-8 -3 -10 2 L-15 4 Q-12 6 -8 5 L-11 8 Q-6 8 -3 5 L4 7 6 1Z', silver);
        path('M-7 -1 Q-8 -8 0 -9 Q7 -8 7 -1 L5 4 1 6 -4 4Z', elf);
        path('M-7 3 L-9 -2 Q-7 -11 2 -10 L9 -4 6 -2 4 -4 Q0 0 -4 0 L-4 5Z', hood ? cloth : silver);
        line('M-6 -4 Q-2 -9 2 -8 L6 -5', hood ? light : '#fff', 1.05);
        path('M-4 -1 Q-6 4 -10 7 Q-4 7 -2 2 L-2 -1Z', silver, .66);
        line('M-5 1 L-7 5 M-3 -1 L1 -2', '#fff');
        path('M-4 0 L-13 -4 Q-10 1 -4 2Z', elf, .85);
        line('M-2 0 L1 1 M4 1 L6 0', '#2b173f', 1.45);
        line('M-1 1 L1 1.5 M4 1.6 L5 1', ice, .9);
        line('M1 4 L3 3.5', '#733c73');
        if (veteran) gem(2, -5, .94);
        if (elite) moon(-4, -6, .6);
      });
    }
    function archer() {
      cape(-3, -9, .86, .19);
      path('M-5 -2 L3 -2 6 5 9 7 3 8 0 2 -6 8 -12 8 -8 4Z', purple);
      path('M-6 -10 L1 -12 5 -8 3 -5 6 1 -1 0 -8 3 -6 -5Z', cloth);
      line('M-5 -4 L3 -3 M-7 1 L0 -1 5 0', trim, 1.14);
      elfHead(-3, -12, .86, true);
      path('M2 -10 L11 -8 11 -5 1 -6Z', elf);
      plate(-7, -6, .65, -.5);
      const pull = phase > .4 ? hit : hit * .16;
      at(11, -6, .94, -.16, () => {
        path('M-3 -13 Q3 -11 3 -5 L6 0 3 5 Q3 10 -3 14 Q0 8 0 4 L2 0 0 -4 Q0 -10 -3 -13Z', silver, .95);
        line('M-2 -12 Q3 -8 2 -5 L5 0 2 5 Q2 10 -2 13', ice, .88);
        c.beginPath(); c.moveTo(-3, -13); c.lineTo(-12 - pull * 6, 0); c.lineTo(-3, 14);
        c.lineWidth = .72; c.strokeStyle = '#e4fffc'; c.stroke();
        at(-pull * 6, 0, 1, 0, () => {
          line('M-14 0 L8 0', ink, 1.8); line('M-14 0 L8 0', white);
          path('M6 -2 L12 0 6 2Z', ice, .73);
          fist(-12, 0, .75, elf); charge(9, 0, ice);
        });
        fist(0, 0, .75, elf);
      });
    }
    function disc(x, y, s, angle) {
      at(x, y, s, angle, () => {
        for (let i = 0; i < 3; i++) at(0, 0, 1, i * tau / 3, () => {
          path('M-1 1 Q-8 -4 1 -10 Q-1 -5 2 -2 L1 1Z', silver, .98);
          line('M-3 -3 Q-3 -6 0 -8', white, .94);
          tint('M-1 -2 L-2 -5 1 -1Z', ice);
        });
        oval(0, 0, 2.9, 2.9, gold, .8); gem(0, 0, .85, '#9b46ff');
        charge(0, 0, ice);
      });
    }
    function huntress() {
      line('M-10 -3 C-24 -1 -22 -14 -17 -11 C-13 -8 -23 -6 -19 -4', ink, 3);
      line('M-13 -3 Q-21 -3 -20 -9', '#69578c', 1);
      path('M-15 5 Q-16 -6 -11 -7 Q-6 -9 4 -6 L12 -7 13 -1 11 3 17 6 16 8 11 8 5 1 Q1 3 -5 0 L-9 5 -5 7 -6 9 -13 8 -10 3Z', obsidian);
      line('M-14 1 Q-13 -6 -9 -6 M7 0 L12 6 15 6', '#8975ae', 1);
      path('M8 -3 L8 -11 13 -8 18 -10 18 -5 21 -2 18 1 14 2Z', obsidian);
      tint('M11 -6 L15 -4 12 -4Z M16 -4 L18 -6 18 -4Z', '#e4ff58');
      path('M14 -2 L15 1 17 -2Z', bone, .65);
      cape(-1, -12, .65, .51);
      path('M-8 -7 L-5 -14 1 -13 6 -6 1 0 -6 -2Z', cloth);
      line('M-7 -5 L1 -1 5 -5', trim, 1.1);
      elfHead(-3, -13.5, .77, false); shoe(-4, -1, .78);
      line('M-3 -8 L2 -6 1 -3 M8 -4 L11 0', trim, 1.05);
      gem(2, -5, .75);
      path('M2 -12 L9 -14 10 -11 3 -9Z', elf);
      disc(10 + 5 * hit, -13, .96, .32 + hit * 4);
    }
    function glaive() {
      wheel(9, -2, .78, gold);
      path('M-19 -14 Q-12 -9 5 -9 L17 -3 4 4 -15 1Z', wood);
      path('M-17 -11 L15 -6 12 -2 -13 -5Z', cloth);
      line('M-14 -8 L10 -4', trim, 1.3);
      path('M-8 -16 Q10 -15 15 -8 Q22 0 1 7 Q11 0 9 -6 Q7 -11 -8 -16Z', silver);
      line('M-2 -14 Q12 -11 13 -5 Q15 0 7 3', ice, 1.2);
      line('M-6 -16 L-14 -6 1 7', '#f7e5ff');
      wheel(-10, 3, 1.09, gold); wheel(7, 4, .8, gold);
      disc(2 + hit * 8, -11, 1.43, time * 2 + hit * 4);
    }

    // Necropolis. Cold reflected light against warm bone.
    function skull(x, y, s, a = 0) {
      at(x, y, s, a, () => {
        path('M-6 1 Q-8 -7 0 -7 Q7 -7 6 0 L6 3 4 3 3 6 -2 6 -3 4 -5 4Z', bone);
        tint('M-5 -2 Q-4 -7 2 -6 L-1 -5 -2 -3Z', white);
        path('M-4 -1 L0 .4 Q-2 4 -4 1Z M2 0 L5 -1 Q6 2 3 2Z M1 2 L2 3 0 3Z', '#22152a', .68);
        oval(-1.9, .9, .84, .65, mint); oval(4, .6, .72, .62, mint);
        line('M-1 4 L-1 5.8 M1 4 L1 6 M3 4 L3 5 M2 -6 L1 -4 3 -3', '#694d4c', .66);
      });
    }
    function ghoul() {
      path('M-16 6 L-12 0 Q-17 -9 -6 -12 Q4 -16 11 -8 L8 0 -1 0 -6 4 -3 7 -9 7 -9 4 -12 8Z', dead);
      line('M-12 -3 L-9 -6 -6 -4 M-11 0 L-8 -2', '#4d5147', 1.1);
      for (let i = 0; i < 5; i++) at(-12 + 3.25 * i, -6 - 5 * sin(i * .57), .88, i * .3, () =>
        path('M-2 1 L-3 -4 1 -2 2 1Z', bone, .8));
      path('M-7 -8 L-3 -12 5 -10 2 -3 -4 -2 -9 1Z', cloth);
      function claw() {
        path('M-6 -4 Q-2 -6 2 -1 L7 -2 8 1 1 4 -7 1Z', dead);
        path('M6 -2 Q11 -4 15 -2 L8 0 Q14 -1 16 1 L8 2 Q13 2 14 5 L5 3Z', red, .92);
        line('M7 -1 L12 -2 M7 1 L13 1 M7 2 L11 3', '#ff986d', .6);
        charge(12, 1, '#ff3939');
      }
      at(7, -4, .83, -.24 - hit * .6, claw);
      at(7, -6, .92, .14, () => {
        path('M-6 2 Q-8 -6 -1 -7 Q6 -7 6 -1 L8 0 6 5 2 6 -2 4Z', dead);
        path('M-2 -2 L2 -1 1 1 -1 1Z M3 2 L8 0 6 4 0 3Z', ink, .65);
        tint('M1 2 L3 4 4 2 5 4 7 1Z', white);
        oval(0, -.35, 1, .7, '#ff4226');
      });
      plate(-5, -5, .72, -.48, true);
      at(-1 + 6 * hit, 3 - 4 * hit, 1, .29 - hit * .43, claw);
    }
    function fiend() {
      function leg() {
        path('M0 0 L7 -8 12 -7 16 6 10 -3 8 -3 3 3Z', obsidian, 1);
        line('M4 -3 L8 -7 11 -6', veteran ? trim : '#9786cf');
      }
      for (let i = 0; i < 3; i++) {
        const k = .83 + i * .07;
        at(-6 + i * 4, -4 + 3 * i, -k, .14 - i * .14, leg, k);
        at(2 + i * 2, -4 + 3 * i, k, -.22 + i * .16, leg);
      }
      path('M-14 -5 Q-12 -16 -2 -13 Q9 -12 6 -2 L1 3 -9 2Z', purple);
      path('M-11 -7 Q-9 -14 -3 -12 Q2 -11 1 -6 L-4 -3 -9 -3Z', '#11af87', .95);
      tint('M-9 -8 Q-7 -12 -3 -11 L-1 -8 -5 -5Z', mint);
      glow(-5, -8, 5.5, mint); oval(-7, -9, 1.6, .83, white);
      path('M-13 -6 L-5 -2 4 -7 6 -3 -4 2 -11 0Z', cloth);
      gem(-5, -1, .85);
      at(8 + hit * 2, -3, 1, .08, () => {
        path('M-7 0 Q-6 -7 1 -6 L7 -2 6 2 1 5 -5 4Z', obsidian);
        path('M-2 2 L1 2 3 7 -1 5Z M4 1 L6 1 7 5 4 4Z', bone, .85);
        for (let i = -1; i <= 2; i++) oval(i * 2.35, i % 2 ? -1.8 : -.4, 1, 1.2, mint, .6);
        charge(5, 2, mint);
      });
    }
    function abom() {
      for (let i = 0; i < 4; i++) glow(-12 + 7 * i, 3 - 3 * sin(time * 3 + i), 6, '#7bfa39');
      shoe(-7, 7, 1.13); shoe(6, 6, 1.1);
      path('M-12 2 C-18 -9 -8 -16 2 -15 Q12 -16 13 -5 Q17 6 4 7 Q-7 9 -12 2Z',
        grad(-14, 6, '#e4f4af', '#a3bd74', '#59816a'));
      path('M-12 -3 Q-1 5 12 1 L10 6 3 8 -6 6 -10 8Z', cloth);
      line('M-11 -2 Q1 6 12 2', trim, 1.12);
      line('M-7 -11 Q-4 -3 9 -1 M-6 -6 L-3 -9 M-3 -4 L0 -7 M0 -2 L2 -5 M4 -1 L5 -4 M7 0 L8 -3', '#552837', 1.05);
      path('M-6 -12 Q-6 -20 1 -20 Q9 -20 7 -12 L8 -10 2 -8 -4 -9Z', dead);
      path('M-2 -15 L2 -14 0 -13Z M4 -14 L6 -16 6 -14Z M-2 -12 L7 -12 4 -9 -1 -10Z', ink, .7);
      tint('M0 -12 L1 -10 2 -12 3 -10 5 -12Z', white);
      plate(-11, -9, .83, -.42, true);
      fist(-14, -3, 1.3, dead);
      for (let i = 0; i < 4; i++) oval(-15 - sin(i), -3 + i * 2, 1, 1.5, null, 1, '#34303a', i % 2 ? .8 : -.4);
      path('M-15 2 Q-16 9 -19 5 L-17 5 -20 1 Q-25 10 -16 9 L-13 6 -13 2Z', silver, 1);
      at(13 - hit, -5, 1 - .29 * hit, .13 + 1.36 * hit, () => {
        path('M-1 5 L-1 -13 1 -13 1 5Z', wood);
        path('M-2 -15 L6 -17 8 -5 0 -6 -2 -8Z', silver);
        tint('M3 -15 L6 -16 7 -6 5 -7 4 -11 3 -9Z', '#b9242a');
        line('M-1 -14 L5 -16', white); charge(5, -12, '#ff5535');
      });
      fist(13, -5, 1.27, dead);
    }
    function wagon() {
      wheel(-11, -1, .82); wheel(11, -3, .84);
      path('M-18 -13 L-11 -8 8 -12 16 -16 15 -1 -12 4Z', obsidian);
      skull(-10, -10, .72, -.45); skull(-3, -14, .74, .13); skull(1, -8, .77, .5);
      at(10 + hit * 3, -9 - hit * 7, 1, .22 + hit * 1.6, () => {
        path('M-5 -6 Q-7 0 -5 6 L5 6 Q7 0 5 -6Z', purple);
        line('M-5 -2 L5 -2 M-5 3 L5 3', '#a89eb5', 1.7);
        oval(0, -6, 5.5, 2.3, '#adff38', 1);
        tint('M-3 -6 L-1 -6 -2 0Z M1 -6 L3 -6 2 -2Z', '#b4ff48');
        for (let i = 0; i < 3; i++) oval(i * 3 - 3, -9 - 2 * sin(time * 4 + i * 3), 1.1, 1.25, '#b6fa33', .5);
        charge(0, -6, mint, .58);
      });
      path('M-18 -9 L-3 -4 17 -8 15 1 -1 5 -16 1Z', cloth);
      path('M-17 -8 L-20 -15 -13 -7 -7 -5 -9 -11 -3 -4 4 -5 5 -11 8 -6 15 -8 19 -14 17 -5 -1 -1Z', iron);
      wheel(-11, 3, .96, purple, true); wheel(10, 3, .99, purple, true);
      skull(-1, 0, .55);
    }
    function skeleton() {
      line('M-8 8 L-4 2 1 -1 6 1 7 7 M-6 -6 L11 -4 M0 -9 L0 0', ink, 4);
      line('M-8 8 L-4 2 1 -1 6 1 7 7 M-6 -6 L11 -4 M0 -9 L0 0', bone, 2);
      shoe(-7, 7, .72, -.2, bone); shoe(7, 7, .68, -.1, bone);
      for (let i = 0; i < 3; i++) at(0, i * 2 - 7, 1 - i * .08, 0, () => {
        line('M-4 0 Q0 3 4 0', ink, 2.65); line('M-4 0 Q0 3 4 0', bone, 1.56);
      });
      at(10 - hit, -3, 1 - .16 * hit, .47 + 1.18 * hit, () => {
        path('M0 -17 L2 -14 2 -11 0 -10 2 -9 2 -3 -2 -3 -2 -8 -1 -9 -2 -11Z', silver);
        tint('M-1 -12 L0 -14 0 -6 1 -5 -1 -4Z', '#aa4926');
        line('M-4 -3 L4 -3', '#a75a32', 2);
        fist(0, 0, .77, bone); charge(0, -12);
      });
      skull(0, -12, 1.02);
      path('M-6 -16 Q1 -20 6 -16 L6 -14 Q1 -16 -6 -13 L-11 -10 -9 -14Z', cloth);
      if (elite) plume(-2, -17, .72);
      plate(-5, -6, .59, -.56);
      at(-9, 0, 1, -.24, () => {
        path('M-5 -5 Q0 -10 6 -5 L3 -1 7 0 Q7 8 -1 7 L-2 5 -4 6 Q-9 2 -5 -5Z', cloth, 1.5);
        line('M-5 -3 Q-1 -8 4 -5 L2 -1 5 1 Q4 6 0 6 M-6 0 L-4 3', veteran ? trim : '#c58e62', 1.26);
        gem(-1, 0, 1.2, mint);
      });
    }

    // Worksites and towers.
    function ore(x, y, s) {
      at(x, y, s, -.14, () => {
        path('M-7 2 L-6 -2 -3 -3 -1 -6 3 -5 4 -2 7 -1 7 3 0 5Z', brass);
        tint('M-6 0 L-4 -2 -2 -1 -3 1Z M-2 -3 L0 -5 3 -4 0 -2Z M1 1 L4 -1 6 0 3 2Z', '#fffb94');
        line('M-2 3 L-2 0 1 -1 3 3 M0 -2 L3 -4', '#aa5421', .7);
        glint(0, -4, 1.6 + .5 * pulse);
      });
    }
    function worker(orc) {
      at(12, 0, 1, 0, () => {
        shoe(-3, 7, .59); shoe(2, 6, .6);
        path('M-5 4 Q-6 -6 0 -6 Q5 -5 5 4 L2 6Z', cloth);
        if (orc) orcHead(0, -6, .73);
        else {
          path('M-5 -7 L4 -8 4 -3 0 -1 -4 -3Z', skin);
          path('M-6 -7 Q-6 -13 0 -13 Q5 -13 5 -8 L6 -7 0 -6 -7 -6Z', gold);
          line('M0 -12 L1 -8 M-4 -8 L3 -8', white);
          oval(-2, -4.8, .65, 1, ink); oval(1, -4.8, .6, .9, ink);
        }
        at(-4, 1, 1, -.41 - .7 * sin(time * 4) - hit * .42, () => {
          line('M0 2 L0 -12', ink, 2.6); line('M0 2 L0 -12', '#e89947', 1.21);
          path('M-6 -8 Q-2 -15 6 -11 L7 -9 Q0 -12 -6 -8Z', silver, .95);
          fist(0, 0, .73, orc ? green : skin);
        });
      });
    }
    function pit() {
      path('M-18 6 L-16 -7 -10 -14 2 -16 11 -10 15 5 3 8Z', iron);
      tint('M-15 -7 L-10 -13 0 -15 -6 -8Z M1 -14 L9 -9 3 -8Z', '#8ba0b2');
      path('M-13 5 L-11 -7 -5 -11 2 -7 4 5Z', '#221322');
      glow(-5, 0, 5, '#ffa01c');
    }
    function humanMine() {
      pit(); flag(2, -14.3, .77, 11);
      path('M-16 4 L-14 -11 5 -10 7 4 3 4 1 -7 -10 -7 -12 5Z', wood);
      line('M-13 -8 L-14 3 M-12 -10 L4 -9 M3 -7 L5 2', '#fdba69');
      if (veteran) path('M-17 -9 L-6 -16 6 -10 6 -8 -6 -12 -17 -7Z', gold);
      if (elite) { gem(-6, -13, 1.14, ice); charge(-6, -13, ice); }
      ore(-8, 0, .97);
      path('M-17 0 L-5 2 1 0 -1 6 -6 8 -16 6Z', cloth);
      line('M-16 1 L-5 3 0 1 M-6 3 L-6 7', trim, 1);
      wheel(-13, 7, .43); wheel(-4, 7, .44);
      worker(false);
    }
    function orcMine() {
      pit();
      path('M-16 -4 L-20 -17 -13 -12 -11 -20 -7 -16 1 -22 3 -15 11 -18 9 -8Z', bone);
      path('M-18 -5 L-10 -16 0 -18 10 -6 4 -5 -4 -8 -11 -4Z', crimson);
      line('M-16 -7 L-9 -14 -1 -16 7 -7', '#ffaf55');
      path('M-11 -14 L-4 -16 1 -11 -3 -5 -11 -9Z', highCloth);
      if (veteran) skull(-5, -11, .58);
      if (elite) { pair(11, -8, .48, tusk); charge(-5, -11, '#ff9b29'); }
      ore(-11, 3, 1.04); ore(-2, 5, .78); worker(true);
    }
    function wisp(x, y, s, color = ice) {
      at(x, y, s, .3 * pulse, () => {
        glow(0, 0, 6, color);
        tint('M-2 1 Q-4 -2 1 -6 L0 -3 3 -4 2 1 0 3Z', color);
        oval(0, 0, 1.55, 1.85, white);
      });
    }
    function neMine() {
      path('M-20 6 Q-13 2 -14 -10 L-7 -14 -9 -19 1 -14 8 -19 7 -11 Q16 -10 13 1 L19 7 9 5 6 7 Q5 -5 0 -6 Q-8 -7 -7 5 L-15 8Z', wood);
      path('M-9 6 Q-9 -10 1 -8 Q8 -7 8 6Z', '#251c32');
      line('M-18 4 Q-11 3 -10 -7 Q-9 -11 -3 -10 M16 5 Q10 4 10 -5 L7 -9', mint, 1.05);
      foliage(-6, -12, .93, -.35); foliage(7, -12, .76, .24);
      path('M-5 -14 L5 -14 4 -9 0 -6 -5 -10Z', cloth);
      if (veteran) {
        line('M-11 -11 Q-2 -19 10 -12', trim, 1.28);
        pair(10, -9, .81, () => gem(0, 0, 1.05, mint));
      }
      moon(0, -12, elite ? .93 : .58); ore(-1, 3, 1.14);
      for (let i = 0; i < 3; i++) {
        const angle = time * 1.48 + i * tau / 3;
        wisp(16 * cos(angle), -7 + 10 * sin(angle), .89, ice);
      }
    }
    function rune() {
      line('M0 -3 L2 0 0 3 -2 0Z M0 0 L0 -4', mint, .86);
    }
    function udMine() {
      path('M-19 4 L-18 -17 -13 -10 -7 -19 1 -11 6 -17 9 4 -4 9Z', obsidian);
      path('M-17 3 L-12 -9 -6 -13 4 -8 8 3 -3 8Z', purple);
      oval(-6, 0, 8, 4.8, ink, 1, mint); ore(-6, 2, .85);
      at(-7, -9, .95, 0, rune); at(-16, -6, .73, .1, rune);
      if (veteran) line('M-15 0 L-11 -8 -6 -12 1 -8', trim, .94);
      if (elite) { skull(-6, -11, .67); glow(-6, -9, 4, mint); }
      at(11, -3, 1, 0, () => {
        path('M-7 10 L-4 0 -7 -4 -4 -10 4 -15 5 -9 7 -4 4 0 9 10 3 8 1 12 -2 9Z', purple);
        path('M-5 -4 Q-3 -11 1 -9 L4 -4 0 -1Z', ink, .65, veteran ? trim : '#c99bf4');
        line('M-3 -6 L-2 -5 M0 -5 L1 -6', mint, 1.25);
        path('M-4 0 L0 2 5 -1 3 3 1 9 -1 6Z', cloth, .86);
        wisp(-7, 0, .7 + hit * .45, mint);
      });
    }
    function crystal(x, y, s, color = mint) {
      at(x, y + pulse, s, 0, () => {
        glow(0, 0, 9 + hit * 3, color);
        path('M0 -9 L5 -2 3 5 0 9 -4 4 -5 -2Z', '#287887');
        tint('M0 -8 L4 -2 0 6 -4 -2Z', color);
        tint('M0 -8 L0 1 -4 -2Z', '#e8ffff');
        line('M-4 -2 L-2 4 0 7 M1 -6 L4 -2', white);
        charge(1, -1, color, hit * .6);
      });
    }
    function ziggurat() {
      path('M-18 3 L-5 -13 4 -15 18 3 -2 10Z', obsidian);
      tint('M-17 3 L-5 -12 -2 9Z', '#69527d');
      path('M-16 1 L-3 5 15 0 12 -4 -3 0 -13 -3Z', cloth);
      line('M-18 3 L-2 10 17 3 M-11 -6 L-3 -3 10 -7', veteran ? trim : '#ac93d8', 1.18);
      pair(9, -6, .8, () => path('M0 2 L-5 -12 4 -2Z', silver));
      at(-2, 3, 1.05, 0, rune);
      if (elite) pair(11, -10, .61, () => crystal(0, 0, 1, mint));
      crystal(0, -19, 1, ice);
      if (hit) arc(2, -19, 1.54 * hit, .29);
    }
    function steeple(x, y, s, roof, stone = true) {
      at(x, y, s, 0, () => {
        path('M-6 1 L6 1 7 16 0 19 -7 16Z', stone ? stoneWall : wood);
        tint('M0 4 L6 2 6 16 0 18Z', '#23325688');
        line('M-6 12 L0 14 6 12 M-6 15 L0 17 6 15 M-4 13 L-4 15 M2 14 L2 16', '#30314d', .72);
        path('M-7 2 L-8 -2 8 -2 7 2 0 5Z', stoneWall);
        path('M-8 -2 L0 -15 8 -2 0 1Z', roof === cloth ? highCloth : grad(-15, 1, '#fff497', '#ffc234', '#b4560f'));
        tint('M0 -14 L0 0 -6 -2Z', '#ffffff38');
        line('M-2 -10 L0 -9 2 -10 M0 -14 L0 -1', '#fff5bfac', .8);
        line('M-7 -2 L0 0 7 -2 M-4 -6 L0 -5 4 -6', trim, .85);
        path('M-5 9 L-5 6 -3 5 -2 7 -2 10Z M2 10 L2 6 4 5 5 6 5 9Z', '#241e33', .75);
        if (veteran) line('M-3.5 7 L-3.5 9 M3.5 7 L3.5 9', '#ffe278', .9);
      });
    }
    function tower() {
      oval(0, 6, 16, 5.5, '#ffc73932', 1.46, '#ffde5c');
      for (let i = 0; i < 6; i++) glint(16 * cos(time + i * tau / 6), 6 + 5.4 * sin(time + i * tau / 6), 1.9);
      flag(0, -32, 1.06, 11);
      steeple(0, -14, 1.22, gold);
      path('M-11 -15 L0 -12 11 -15 10 -10 0 -6 -10 -10Z', cloth);
      path('M-6 -9 L0 -7 6 -9 5 0 0 4 -5 0Z', cloth);
      if (veteran) {
        line('M-10 -13 L0 -10 10 -13 M-5 -2 L0 2 5 -2', trim, 1.2);
        pair(8, -13, .91, () => path('M0 0 L-4 -6 -1 -4 1 -6 3 -1Z', gold, .92));
      }
      if (elite) { glint(0, -24, 4); glow(0, -24, 5, '#ffe764'); }
      gem(0, -5, 1.36, white); charge(0, -5, '#ffec61');
      if (hit) arc(1, -16, hit * 1.6, -.32, '#ffe165');
    }

    // Citadels are built from the back wall towards the gate.
    function door(x, y, s, arch, color) {
      at(x, y, s, 0, () => {
        path('M-8 1 L-8 -7 Q-8 -12 0 -15 Q8 -12 8 -7 L8 1Z', arch);
        path('M-5.5 1 L-5.5 -7 Q-5 -10 0 -12 Q5 -10 5.5 -7 L5.5 1Z', '#211729');
        line('M-4 -1 L-4 -7 0 -10 4 -7 4 -1 M-2 -8 L-2 -4 M0 -9 L0 -5 M2 -8 L2 -4', color, .94);
        path('M-8 0 L8 0 11 3 -10 3Z', iron, .95);
        line('M-8 1 L8 1', '#abb5c2');
        gem(0, -13, 1.16, color); charge(0, -12, color);
      });
    }
    function keep() {
      if (elite) {
        tint('M-7 -40 L6 -40 13 3 -12 3Z', '#ffdd6542');
        line('M0 -39 L0 -11 M-5 -35 L-5 -10 M5 -35 L5 -10', '#fff3a89c', 1.7);
        glint(0, -35, 5);
        pair(16, -21, .87, () => flag(0, 0, 1, 17));
      }
      if (!veteran) {
        flag(-7, -24, .9, 13);
        steeple(-9, -10, 1.01, cloth, false);
        path('M-9 6 L-9 -10 7 -16 18 -9 18 5 5 9Z', wood);
        line('M-5 -8 L-5 6 M12 -9 L13 6 M-5 -1 L14 -3', '#ffd58b', 1.36);
        path('M-12 -8 L-2 -20 11 -20 21 -9 6 -6Z', highCloth);
        tint('M-1 -19 L10 -19 18 -10 6 -8Z', '#08144250');
        line('M-11 -9 L6 -7 20 -9 M-2 -19 L6 -7', trim, 1.32);
        door(5, 6, .92, silver, '#ffcf57');
        return;
      }
      if (!elite) flag(0, -32, .94);
      steeple(0, -15, 1.21, elite ? gold : cloth);
      path('M-19 -7 L0 -15 19 -7 18 6 0 10 -18 6Z', silver);
      path('M-18 -8 L0 -19 18 -8 0 -4Z', highCloth);
      line('M-12 -10 L0 -15 12 -10 M-6 -9 L0 -12 6 -9', trim, .82);
      pair(15, -8, .97, () => steeple(0, 0, 1, cloth));
      pair(13, -5, .82, () => {
        path('M-4 0 L4 2 4 10 0 13 -4 9Z', cloth);
        line('M-3 8 L0 11 3 9', trim);
      });
      if (elite) {
        path('M-10 -10 L0 -23 10 -10 7 -6 -7 -6Z', gold);
        oval(0, -13, 4.5, 4.5, '#984720', 1, trim);
        line('M-3 -13 L3 -13 M0 -16 L0 -10', '#fff8a6', 1.6);
        glow(0, -13, 6, '#ffc635');
      }
      door(0, 8, 1.1, elite ? gold : bone, '#ffcf55');
    }
    function stronghold() {
      if (veteran) {
        pair(13, -8, 1, () => {
          path('M-7 9 L-6 -9 0 -22 6 -9 7 9Z', iron);
          path('M-8 -6 L-10 -15 -5 -12 0 -25 5 -12 9 -14 7 -5Z', crimson);
          line('M-6 -7 L6 -7 M0 -21 L-3 -12', '#ffac5d', 1.15);
          path('M-5 -5 L4 -5 2 4 -3 6Z', cloth);
        });
      } else flag(-7, -23, 1, 13);
      path('M-18 5 L-15 -11 15 -11 18 5 0 10Z', wood);
      line('M-14 -6 L-15 5 M-11 -6 L-12 4 M14 -6 L15 5 M11 -6 L12 4', '#f6ad54', 1.2);
      path('M-19 -8 L-10 -16 -6 -22 6 -22 11 -16 20 -8 0 -5Z', crimson);
      tint('M-17 -9 L-9 -15 -5 -21 0 -21 -3 -11Z', '#ffa75177');
      path('M-18 -9 L0 -12 18 -9 16 -5 0 -3 -16 -5Z', cloth);
      line('M-16 -8 L0 -11 16 -8', trim, 1.18);
      pair(10, 0, elite ? 1.47 : .91, tusk);
      door(0, 7, .92, iron, '#ffa838');
      skull(0, -12, .81);
      pair(17, 5, 1, () => {
        if (elite) fire(0, -5, 1.03);
        path('M-5 -5 L5 -5 4 2 0 4 -4 2Z', veteran ? iron : wood);
        line('M-4 -4 L-2 1 0 -4 2 1 4 -4', trim);
        oval(0, -5, 5.2, 2.1, elite ? '#ffac2d' : bone, 1);
      });
      if (veteran) flag(0, -27, .95);
      if (elite) {
        line('M-7 -18 L0 -20 7 -18 M-11 -15 L0 -17 11 -15', trim, 1);
        glow(0, -3, 6, '#ffa023');
      }
    }
    function worldTree() {
      if (elite) {
        oval(0, 5, 24, 9, '#75eaff62', 1.56, ice);
        oval(0, 5, 20, 6, '#50b8da', 1.12, white);
        for (let i = 0; i < 8; i++) glint(21 * cos(time + i * tau / 8), 5 + 8 * sin(time + i * tau / 8), 2.5, white);
      }
      const s = .67 + rank * .11;
      at(0, 0, s, 0, () => {
        pair(5, -7, 1, () => {
          at(0, 0, 1, -.87 * hit, () => {
            path('M2 6 Q-12 4 -15 -7 L-18 -13 -13 -11 -12 -17 -8 -9 -7 -12 Q-8 -4 3 -3Z', wood);
            line('M-12 -9 Q-11 -3 -4 -1', '#f0aa53', 1.15);
            if (veteran) {
              line('M-13 -8 L-13 -2', trim, 1);
              gem(-13, 0, 1.52, ice); glow(-13, 0, 5, ice);
            }
          });
        });
        path('M-23 7 Q-6 3 -10 -12 L-17 -21 -5 -15 -1 -26 6 -15 16 -21 Q5 -9 11 0 L22 7 14 6 10 10 4 6 0 12 -5 7 -16 10 -12 6Z', wood);
        line('M-17 6 Q-3 2 -6 -10 M16 6 Q5 3 7 -6', '#ffbf60', 1.4);
        trunk(1.3, -7, mint);
        path('M-10 -3 L0 1 10 -3 6 4 0 8 -7 4Z', cloth);
        gem(0, 3, 1.35, ice);
        const leaf = elite ? lilac : leaves;
        if (veteran) {
          foliage(-15, -19, 1.06, -.47, leaf);
          foliage(15, -19, 1.06, .47, leaf);
          foliage(1, -28, 1.34, 0, leaf);
        }
        foliage(-8, -17, 1.04, -.3, leaf); foliage(8, -17, 1.02, .3, leaf);
        foliage(0, -21, 1.31, -.06, leaf);
        if (elite) glow(0, -23, 11, ice);
        moon(0, -22, 1.16);
        if (!veteran) foliage(2, -30, .6, -.25);
      });
    }
    function necropolis() {
      if (veteran) {
        pair(14, 1, 1, () => {
          path('M-8 3 L-6 -13 -2 -27 3 -18 8 -17 7 5Z', obsidian);
          path('M-6 -13 L-2 -27 3 -12 -2 -8Z', elite ? silver : purple);
          tint('M-2 -25 L-2 -10 2 -13Z', '#263258');
          path('M-7 -8 L-3 -5 5 -8 3 -3 -2 1 -6 -3Z', cloth);
          if (elite) wisp(-6, -12 + pulse, .9, mint);
        });
      }
      path('M-15 6 L-12 -9 0 -24 12 -9 15 7 0 11Z', obsidian);
      path('M-15 -4 L-9 -12 0 -14 9 -12 15 -4 0 1Z', cloth);
      line('M-14 -4 L0 1 14 -4 M-10 -10 L0 -8 10 -10', elite ? ice : light, 1.22);
      pair(10, 7, veteran ? 1.03 : .81, () => {
        path('M-3 1 L-8 -13 -1 -9 -1 -17 4 -6 3 3Z', bone);
        path('M-5 1 L-4 -6 1 -3 4 -7 5 1 0 4Z', purple);
        at(0, -1, .78, 0, rune);
      });
      if (elite) {
        path('M-9 -11 L-12 -32 -6 -26 0 -39 6 -26 12 -32 9 -11Z', obsidian);
        line('M-10 -29 L-7 -18 0 -35 7 -18 10 -29', ice, 1.26);
      }
      door(0, 7, .95, obsidian, mint);
      skull(0, -8, .68);
      crystal(0, veteran ? -23 : -19, elite ? 1.19 : .81, elite ? ice : mint);
    }


    // ---- Star tier upgrade (non-citadel units only): ★2 veteran / ★3 elite ----
    // Drawn in model space; the whole unit (base + body) is scaled about the feet in draw().
    const starCat = {
      human_footman: 'melee', orc_grunt: 'melee', orc_raider: 'melee', ne_treant: 'melee',
      ud_ghoul: 'melee', ud_abom: 'melee', ud_skeleton: 'melee',
      human_rifleman: 'ranged', human_gryphon: 'ranged', orc_headhunter: 'ranged',
      ne_archer: 'ranged', ne_huntress: 'ranged', ud_fiend: 'ranged',
      human_tower: 'tower', orc_totem: 'tower', ne_ancient: 'tower', ud_ziggurat: 'tower',
      human_mortar: 'siege', orc_catapult: 'siege', ne_glaive: 'siege', ud_meatwagon: 'siege',
      human_mine: 'mine', orc_mine: 'mine', ne_mine: 'mine', ud_mine: 'mine'
    };
    // Anchor points in model coordinates: head top, weapon, shoulders.
    const starAnchor = {
      human_footman: { head: [0, -22.5], weapon: [9.5, -19], sh: [[7.5, -9.5], [-7.5, -8.5]] },
      orc_grunt: { head: [-2, -19.5], weapon: [-4, -23], sh: [[7, -12], [-11, -10.5]] },
      orc_raider: { head: [-2, -22], weapon: [8, -23], sh: [[-7.5, -13]] },
      ne_treant: { head: [0, -21.5], weapon: [13, -6], sh: [[-12, -3], [12, -6]] },
      ud_ghoul: { head: [3, -14], weapon: [17, -4], sh: [[-6, -7]] },
      ud_abom: { head: [1, -20.5], weapon: [15, -19], sh: [[-11.5, -11]] },
      ud_skeleton: { head: [0, -18.5], weapon: [12, -17], sh: [[-5.5, -8]] },
      human_rifleman: { head: [-6, -19.5], weapon: [21, -3.5], sh: [[-12, -6]] },
      human_gryphon: { head: [-2, -26], weapon: [4, -28], sh: [[-5, -14]] },
      orc_headhunter: { head: [-3, -29.5], weapon: [24, -9], sh: [[-7, -12]] },
      ne_archer: { head: [-3, -20], weapon: [14, -6], sh: [[-7, -7]] },
      ne_huntress: { head: [-3, -20.5], weapon: [10, -13], sh: [[-6, -8]] },
      ud_fiend: { head: [8, -9.5], weapon: [-5, -12], sh: [[-12, -6]] },
      human_tower: { head: [0, -35], belt: -9 },
      orc_totem: { head: [0, -26], belt: -8 },
      ne_ancient: { head: [-3, -33], belt: -6 },
      ud_ziggurat: { head: [0, -28], belt: -1 },
      human_mortar: { head: [-13, -4], weapon: [12, -13], rear: [-15, -3] },
      orc_catapult: { head: [14, -2], weapon: [-15, -13], rear: [-15, -4] },
      ne_glaive: { head: [15, -4], weapon: [2, -11], rear: [-16, -6] },
      ud_meatwagon: { head: [15, -4], weapon: [10, -17], rear: [-16, -4] },
      human_mine: { head: [-6, -17], ore: [-8, -1] },
      orc_mine: { head: [-5, -20], ore: [-10, 2] },
      ne_mine: { head: [0, -19], ore: [-1, 2] },
      ud_mine: { head: [-6, -16], ore: [-6, 1] }
    };
    const SILVER = '#eef6ff', SILVER_EDGE = '#5d7396', PALE_GOLD = '#ffe9a0';

    function starDiamond(x, y, s, fill, edge = ink) {
      at(x, y, s, 0, () => {
        path('M0 -2.6 L1.9 0 0 2.6 -1.9 0Z', fill, .7, edge);
        tint('M0 -1.5 L.8 -.2 0 .4 -.8 -.2Z', white);
      });
    }
    function starSpark(x, y, s, color = white) {
      at(x, y, s, .18 * pulse, () => {
        tint('M0 -1.7 L.42 -.42 1.7 0 .42 .42 0 1.7 -.42 .42 -1.7 0 -.42 -.42Z', color);
      });
    }
    function starGlow(x, y, r, color, a = 1) {
      oval(x, y, r, r, color + '22');
      oval(x, y, r * .68, r * .68, color + '3c');
      oval(x, y, r * .36, r * .36, color + (a > .8 ? '80' : '66'));
    }
    // Small upright feather with ink outline, rooted at (x, y).
    // Upright plume rooted at (x, y): silver with gold quill for ★2, gold for ★3 accents.
    function starFeather(x, y, s, color, tilt = -.25) {
      at(x, y, s, tilt, () => {
        path('M0 0 C-3.4 -3.2 -3.6 -9 0 -13.5 C3.6 -9 3.4 -3.2 0 0Z', color, 1.05);
        path('M-1.1 0 L-1.1 2.2 1.1 2.2 1.1 0Z', brass, .6);
        line('M0 -1 L0 -12', color === SILVER ? '#8fa6c4' : '#fff6c8', .75);
        line('M-.2 -4.2 L-2 -6 M.2 -7 L2 -8.8', '#ffffffb8', .6);
      });
    }

    // Gold-edged team war banner on a pole, rooted at (x, y).
    // Gold-edged team war banner on a pole, rooted at (x, y); cloth flies to the back (left).
    function starBanner(x, y, s, tilt = 0) {
      at(x, y, s, tilt, () => {
        line('M0 1 L0 -21', ink, 2.6);
        line('M0 1 L0 -21', '#c98a3a', 1.3);
        path('M-1.7 -21 L0 -24.2 1.7 -21 0 -19.4Z', brass, .7);
        at(0, -20.4, 1, .09 * pulse, () => {
          path('M.4 0 C-4 -3 -9 1.6 -16 -.6 L-12.6 3.8 -15 8.4 Q-9.4 9.6 -6.4 7.2 Q-3.4 5.8 .4 7.2Z', brass, 1.15);
          path('M-.6 1 C-4.2 -1.3 -8.2 1.8 -13.6 .6 L-11.2 3.7 -12.9 7 Q-8.6 7.9 -6.2 6.1 Q-3.6 5 -.6 6Z', cloth, .55);
          line('M-1.6 1.8 Q-4.4 .7 -8.2 2.2', light, .9);
          path('M-6.5 3.2 L-5 4.6 -6.5 6 -8 4.6Z', PALE_GOLD, .45);
        });
      });
    }

    function starCrown(x, y, s) {
      at(x, y, s, 0, () => {
        path('M-6.2 1.4 L-6.8 -4.6 -3.2 -1.8 0 -7.4 3.2 -1.8 6.8 -4.6 6.2 1.4Z', brass, 1.15);
        tint('M-4.6 -.2 L-4.8 -3 -2.6 -1.2 0 -5.2 2.6 -1.2 4.8 -3 4.6 -.2Z', '#fff4b4');
        path('M-6.4 1.2 L6.4 1.2 6 3.2 -6 3.2Z', gold, .8);
        gem(0, 1.9, .62, magic);
        oval(-6.6, -4.8, .9, .9, PALE_GOLD, .5);
        oval(6.6, -4.8, .9, .9, PALE_GOLD, .5);
        oval(0, -7.6, .95, .95, PALE_GOLD, .5);
      });
    }
    function starShoulderRim(x, y, s, strong) {
      at(x, y, s, 0, () => {
        line('M-6.2 -1.2 Q-5.6 -6.2 0 -6.4 Q5.4 -6.2 6.2 -1.4', '#2c3a55', strong ? 3.1 : 2.9);
        line('M-6.2 -1.2 Q-5.6 -6.2 0 -6.4 Q5.4 -6.2 6.2 -1.4', strong ? '#ffd24a' : SILVER, strong ? 1.9 : 1.7);
        line('M-4.6 -3.4 Q-2.6 -5.4 .6 -5.3', white, .7);
      });
    }

    function starBase(big) {
      if (big || rank < 2) return;
      const y = 7.2;
      if (rank === 2) {
        // Clearly visible silver + pale-gold double veteran ring with side diamonds.
        oval(0, y, 18.8, 6.6, '#dfeeff30');
        oval(0, y, 18.8, 6.6, null, 2.3, '#3d4d6b');
        oval(0, y, 18.8, 6.6, null, 1.6, '#f4f9ff');
        oval(0, y, 16.8, 5.7, null, 1.5, '#ffe08a');
        for (const sx of [-1, 1]) starDiamond(sx * 18.8, y, 1.25, '#f4f9ff', '#2c3a55');
        for (const sx of [-1, 1]) starDiamond(sx * 9.6, y + 5.75, .8, PALE_GOLD, '#7a4a10');
      } else {
        const beat = .5 + .5 * pulse;
        // Translucent gold diffusion band (stacked translucent ellipses, no shadowBlur).
        oval(0, y, 22.6 + beat * .8, 8.4 + beat * .35, '#ffc83a22');
        oval(0, y, 20.8, 7.6, '#ffd24a36');
        oval(0, y, 19.4, 6.9, '#ffe27a44');
        // Bright gold outer ring with dark rim and pale inner line.
        oval(0, y, 19.6, 7.0, null, 3.4 + beat * .7, '#6b3a06');
        oval(0, y, 19.6, 7.0, null, 2.3 + beat * .6, '#ffc21f');
        oval(0, y, 19.6, 7.0, null, .8, '#fff7cc');
        oval(0, y, 17.2, 5.9, null, 1.2, '#ffe58a');
        for (let i = 0; i < 4; i++) {
          const th = time * 1.05 + i * tau / 4 + .4;
          const tw = 1.05 + .32 * (.5 + .5 * sin(time * 5.2 + i * 1.7));
          starDiamond(20.4 * cos(th), y + 7.3 * sin(th), tw, '#ffd02a', '#6b3a06');
        }
      }
    }

    function starBack(id) {
      if (rank < 2) return;
      const cat = starCat[id], a = starAnchor[id];
      if (!a) return;
      if (cat === 'melee' && rank === 2) {
        // Veteran back pennant: small silver-edged team flag behind the shoulder.
        const px = id === 'orc_raider' ? -10 : id === 'ud_ghoul' ? -12 : -9;
        at(px, id === 'orc_raider' ? -6 : -2, .62, -.18, () => {
          line('M0 1 L0 -17', ink, 2.4); line('M0 1 L0 -17', '#b9c8dc', 1.2);
          path('M.3 -16.5 C-3 -18 -7 -15 -12 -16.5 L-9.5 -13.5 -11.5 -10.5 Q-6.5 -9.5 -4.5 -11.5 Q-2 -12.5 .3 -11.5Z', SILVER, 1);
          path('M-.4 -15.6 C-3 -16.6 -6.4 -14.4 -10.2 -15.4 L-8.6 -13.4 -9.8 -11.6 Q-6 -11 -4.4 -12.4 Q-2.4 -13.2 -.4 -12.6Z', cloth, .5);
        });
      }
      if (cat === 'melee' && elite) {
        const bx = id === 'orc_raider' ? -8 : id === 'ud_ghoul' ? -8.5 : id === 'ud_abom' ? -9.5 : -7.5;
        const by = id === 'orc_raider' ? -5 : id === 'ne_treant' ? -3 : 0;
        starBanner(bx, by, 1.02, -.04);
        starBanner(bx - 3.2, by + 1.2, .84, -.14);
      }
      if (cat === 'ranged' && rank === 2) {
        const gx = id === 'human_gryphon' ? -6 : -8;
        starFeather(gx, id === 'ud_fiend' ? -8 : -6, .7, SILVER, -2.2);
      }
      if (cat === 'ranged' && elite) {
        // Energy cape glow behind the body.
        const gx = id === 'human_gryphon' ? -6 : id === 'ud_fiend' ? -6 : -8;
        const gy = id === 'human_gryphon' ? -12 : id === 'ud_fiend' ? -6 : -7;
        starGlow(gx, gy, 11 + pulse, '#ffd24a', .7);
        oval(gx, gy, 8.5, 7, '#ffe58a30');
      }
      if (cat === 'siege' && elite) {
        starBanner(a.rear[0] + 4.5, a.rear[1], .9, -.05);
      }
    }

    function starFront(id) {
      if (rank < 2) return;
      const cat = starCat[id], a = starAnchor[id];
      if (!a) return;
      const [hx, hy] = a.head;
      if (cat === 'melee' || cat === 'ranged') {
        for (const [sx, sy] of a.sh || []) starShoulderRim(sx, sy, cat === 'melee' ? 1.15 : .95, elite);
        const [wx, wy] = a.weapon;
        if (rank === 2) {
          // Veteran: pale gold weapon shimmer + small silver feather / crest.
          starGlow(wx, wy, 5.2, '#ffe9a0', .6);
          starSpark(wx, wy, 1.9 + .3 * pulse, '#fff8d8');
          if (id === 'ud_fiend') { starDiamond(hx, hy - 1.5, 1.15, SILVER, '#3d4d6b'); starFeather(-9, -12, .8, SILVER, -.35); }
          else if (id === 'orc_headhunter') starFeather(hx - 5, hy + 5, .95, SILVER, -.75);
          else if (id === 'ud_ghoul') starFeather(-4, -13.5, .95, SILVER, -.45);
          else starFeather(hx - 3.4, hy + 1.2, 1.0, SILVER, -.3);
        } else {
          // Elite: strong charged weapon orb + star glints, gold crest on the head.
          const col = magic;
          starGlow(wx, wy, 7.5 + 1.2 * pulse, col, 1);
          oval(wx, wy, 2.6, 2.6, col + 'aa');
          oval(wx, wy, 1.4, 1.4, white);
          starSpark(wx + 3.2, wy - 3.2, 1.5 + .3 * pulse, '#fffbe4');
          starSpark(wx - 3.4, wy + 2.6, 1.05, PALE_GOLD);
          if (id === 'ud_fiend') {
            starCrown(hx - 1, hy - 1.5, .78);
            starGlow(-5, -9, 8 + pulse, mint, 1);
          } else if (id === 'orc_headhunter') {
            starCrown(hx + 1, hy + 1.5, .8);
          } else if (id === 'human_gryphon') {
            starCrown(hx, hy - 1, .86);
          } else {
            starCrown(hx, hy - .5, .9);
          }
        }
      } else if (cat === 'tower') {
        const by = a.belt;
        if (rank === 2) {
          // Silver rune belt across the tower body + small twin pennants / crystal glints.
          line('M-9 ' + (by - 1.2) + ' L0 ' + (by + 2.2) + ' L9 ' + (by - 1.2), SILVER, 1.7);
          line('M-9 ' + (by + .6) + ' L0 ' + (by + 4) + ' L9 ' + (by + .6), PALE_GOLD, 1.05);
          for (const sx of [-1, 0, 1]) starDiamond(sx * 5.5, by + (sx ? .2 : 3.1), .62, SILVER, '#3d4d6b');
          if (id === 'human_tower') { starFeather(-7, -26, .85, SILVER, -.35); starFeather(7, -26, .85, SILVER, .35); }
          else if (id === 'orc_totem') { starFeather(-11, -19, .9, SILVER, -.6); starFeather(11, -19, .9, SILVER, .6); }
          else if (id === 'ne_ancient') { starFeather(-12, -19, .9, SILVER, -.55); starFeather(9, -20, .9, SILVER, .5); }
          else { starFeather(-10, -8, .85, SILVER, -.5); starFeather(10, -8, .85, SILVER, .5); }
        } else {
          const beat = .5 + .5 * pulse;
          // Pulsing rune band.
          line('M-10 ' + (by - 1.2) + ' L0 ' + (by + 2.4) + ' L10 ' + (by - 1.2), '#ffc21f', 2.2 + beat * .6);
          line('M-10 ' + (by - 1.2) + ' L0 ' + (by + 2.4) + ' L10 ' + (by - 1.2), '#fff7cc', .8);
          for (const sx of [-1, 0, 1]) starDiamond(sx * 6, by + (sx ? .2 : 3.3), .72 + .12 * beat, '#ffd02a', '#7a3e08');
          // Floating high-energy core above the top with a golden crown beneath it.
          const fy = hy + (id === 'human_tower' || id === 'ne_ancient' ? 1.5 : -1) + pulse * .6;
          starCrown(hx, hy + 3.2, 1.0);
          starGlow(hx, fy, 8 + beat * 1.5, magic, 1);
          at(hx, fy, 1, .3 * pulse, () => {
            path('M0 -4.4 L3.2 0 0 4.4 -3.2 0Z', magic, .9);
            tint('M0 -3 L1.8 0 0 0 -1.8 0Z', white);
          });
          starSpark(hx + 5.5, fy - 2.5, 1.3 + .3 * beat, white);
          starSpark(hx - 5.5, fy + 2, 1.1, PALE_GOLD);
        }
      } else if (cat === 'siege') {
        const [wx, wy] = a.weapon;
        if (rank === 2) {
          // Gold rivet rim on the chassis + preheat glow at the muzzle / payload.
          line('M-14 1 L-2 4.2 14 .4', PALE_GOLD, 1.35);
          for (const [rx, ry] of [[-12, 1.6], [-6, 3.4], [1, 3.8], [8, 2.6], [13, .8]]) oval(rx, ry, .85, .85, PALE_GOLD, .5, '#7a4a10');
          starGlow(wx, wy, 4.6, '#ffe9a0', .6);
          starSpark(wx, wy, 1.3 + .25 * pulse, '#fff8d8');
        } else {
          const beat = .5 + .5 * pulse;
          // Golden armoured front shield.
          const [fx, fy] = a.head;
          at(fx, fy, 1, 0, () => {
            path('M-5 -5 L5 -5.6 5.4 2.6 0 6.4 -5.4 2.2Z', brass, 1.2);
            path('M-3.4 -3.4 L3.4 -3.8 3.6 1.8 0 4.4 -3.6 1.6Z', cloth, .7);
            gem(0, -.2, .8, magic);
          });
          // Strong energy overflow at muzzle / payload.
          starGlow(wx, wy, 8.5 + beat * 1.6, id === 'ud_meatwagon' ? mint : '#ffb02a', 1);
          oval(wx, wy, 2.8, 2.8, '#fff1b0aa');
          starSpark(wx + 3.6, wy - 3.4, 1.6 + .3 * beat, white);
          starSpark(wx - 3.8, wy - 2.2, 1.1, PALE_GOLD);
          for (const [rx, ry] of [[-12, 1.6], [-6, 3.4], [1, 3.8], [8, 2.6], [13, .8]]) oval(rx, ry, .95, .95, '#ffd02a', .55, '#7a4a10');
        }
      } else if (cat === 'mine') {
        const [ox, oy] = a.ore;
        if (rank === 2) {
          ore(ox - 5.5, oy + 2.2, .95);
          ore(ox + 5.2, oy + 2.6, .88);
          starFeather(hx - 3, hy + 1, .8, SILVER, -.4);
          starSpark(ox - 7, oy - 5, 1.5 + .3 * pulse, SILVER);
          starSpark(ox + 6.5, oy - 3.5, 1.25 + .25 * pulse, PALE_GOLD);
          starSpark(hx, hy - 2, 1.2, SILVER);
        } else {
          const beat = .5 + .5 * pulse;
          starGlow(ox, oy + 1, 11 + beat * 1.5, '#ffc83a', 1);
          ore(ox - 7, oy + 2.4, 1.02);
          ore(ox + 6.4, oy + 2.8, .96);
          ore(ox, oy - 1.5, 1.2);
          starCrown(hx, hy - 1, .9);
          for (let i = 0; i < 4; i++) {
            const k = (time * .55 + i * .25) % 1;
            const px = ox - 6 + i * 4.2 + sin(time * 2 + i) * 1.2;
            const py = oy - 2 - k * 15;
            oval(px, py, 1.25 * (1 - k * .5), 1.25 * (1 - k * .5), i % 2 ? '#fff4b4' : '#ffd02a', .45, '#8a4b10');
          }
          starSpark(ox + 8, oy - 6, 1.5 + .3 * beat, white);
        }
      }
    }

    function base(big, flying) {
      const r = big ? 23 : 15, y = big ? 7 : 7.2, h = big ? 7.8 : 4.9;
      oval(0, y + 1, r - 1, h, '#17112653');
      oval(0, y, r, h, dark + '80', 2.65, '#171323ab');
      oval(0, y, r, h, null, 1.8, light);
      oval(0, y, r - .65, h - .54, null, 1.12, cloth);
      oval(0, y, flying ? 9 + pulse : r - 3, h - 1.3, '#120f234f');
      if (veteran) oval(0, y, r + 1.65, h + 1, null, 1.06, trim);
      if (elite) {
        oval(0, y, r + 2, h + 1.4, magic + '22', 2 + pulse * .45, magic + '60');
        for (let i = 0; i < 8; i++) {
          const theta = time * .77 + i * tau / 8;
          at((r + 1.6) * cos(theta), y + (h + 1) * sin(theta), .57, .15, () => {
            line('M-2 -1 L0 1 2 -1 M0 1 L0 3', magic, 1.6);
          });
        }
      }
    }
    const models = {
      human_mine: humanMine, human_footman: footman, human_rifleman: rifleman,
      human_tower: tower, human_mortar: mortar, human_gryphon: gryphon,
      orc_mine: orcMine, orc_grunt: grunt, orc_raider: raider,
      orc_headhunter: hunter, orc_totem: totem, orc_catapult: catapult,
      ne_mine: neMine, ne_treant: treant, ne_archer: archer,
      ne_huntress: huntress, ne_ancient: ancient, ne_glaive: glaive,
      ud_mine: udMine, ud_ghoul: ghoul, ud_fiend: fiend, ud_ziggurat: ziggurat,
      ud_abom: abom, ud_meatwagon: wagon, ud_skeleton: skeleton,
      human: keep, orc: stronghold, nightelf: worldTree, undead: necropolis
    };
    const staticPoses = new Set(['human_footman', 'human_rifleman', 'human_mortar',
      'orc_grunt', 'orc_raider', 'orc_headhunter', 'ne_treant', 'ne_archer',
      'ne_huntress', 'ne_ancient', 'ud_ghoul', 'ud_fiend', 'ud_skeleton']);
    const melee = new Set(['human_footman', 'orc_grunt', 'orc_raider', 'ne_treant',
      'ud_ghoul', 'ud_abom', 'ud_skeleton']);
    const fixed = new Set(['human_tower', 'orc_totem', 'ud_ziggurat',
      'human_mine', 'orc_mine', 'ne_mine', 'ud_mine']);
    // Per destination, bounded to 13 models x 2 teams x 3 ranks. For phone-size
    // idle draws only; large previews and all moving parts use the paths directly.
    const stamps = new Map();
    function body(id, enemy) {
      if (phase || !staticPoses.has(id) || typeof OffscreenCanvas === 'undefined' ||
          !c.getTransform || Math.abs(c.getTransform().a) > 3) {
        models[id]();
        return;
      }
      const key = id + rank + enemy;
      let stamp = stamps.get(key);
      if (!stamp) {
        stamp = new OffscreenCanvas(168, 156);
        const pen = stamp.getContext('2d');
        pen.setTransform(3, 0, 0, 3, 84, 114);
        pen.lineJoin = pen.lineCap = 'round';
        const dest = c;
        c = pen;
        try { models[id](); } finally { c = dest; }
        stamps.set(key, stamp);
      }
      c.drawImage(stamp, -28, -38, 56, 52);
    }
    return function draw(id, u, o, big) {
      const team = o.team ?? u.team;
      const enemy = team === 'enemy' || team === 'red' || team === 1 || team === '1';
      cloth = enemy ? red : blue;
      highCloth = enemy ? highRed : highBlue;
      light = enemy ? '#ff7161' : '#6ddcff';
      dark = enemy ? '#991533' : '#153b9c';
      trim = enemy ? '#edae41' : '#ffdf62';
      gold = enemy ? bronze : brass;
      magic = id.startsWith('ud') || id === 'undead' ? mint :
        id.startsWith('ne') || id === 'nightelf' ? ice : enemy ? '#ff9b46' : '#71eaff';
      time = Number(o.time ?? o.t ?? u.time ?? u.t) || 0;
      pulse = sin(time * 4.1);
      phase = Math.min(1, Math.max(0, Number(o.atkAnim ?? o.attackAnim ?? u.atkAnim ?? u.attackAnim) || 0));
      hit = phase === 1 ? 0 : sin(phase * Math.PI);
      rank = Math.max(1, Math.min(3, Math.round(o.star ?? u.star) || 1));
      veteran = rank >= 2; elite = rank === 3;
      const flying = id === 'human_gryphon';
      const anchored = big || fixed.has(id);
      const moving = !anchored && (o.isMoving ?? u.isMoving ?? (u.moveProgress < 1));
      const stride = moving ? sin(time * 10) : 0;
      const face = o.facing ?? (o.facingAngle != null ? Math.sign(cos(o.facingAngle)) :
        u.facing ?? (u.facingAngle != null ? Math.sign(cos(u.facingAngle)) : enemy ? -1 : 1));
      const left = !big && (face === 'left' || face === -1 || (typeof face === 'number' && cos(face) < 0));
      const sc = Number(o.scale ?? u.scale) || 1;
      const bob = Number(o.bob ?? u.bob ?? (anchored ? 0 : flying ? 1.8 * pulse : .51 * pulse)) || 0;
      const lunge = melee.has(id) ? hit : 0;
      c.save();
      try {
        c.lineCap = c.lineJoin = 'round';
        c.translate(Number(o.x ?? u.x) || 0, Number(o.y ?? u.y) || 0);
        c.scale(left ? -sc : sc, sc);
        if (!big && rank >= 2) {
          // Star tier body scale about the ground point (0, 7.2) so shadow and base stay planted.
          const starScale = rank === 3 ? 1.16 : 1.08;
          c.translate(0, 7.2); c.scale(starScale, starScale); c.translate(0, -7.2);
        }
        base(big, flying);
        starBase(big);
        c.translate(lunge * 2.1, bob - (u.moveProgress < 1 ? 0 : 1.9 * Math.abs(stride)) + lunge * .7);
        c.rotate(stride * .086 + lunge * .099);
        if (!anchored) c.scale(1, 1 - Math.max(-2, Math.min(2, bob)) * .014);
        if (!big) starBack(id);
        body(id, enemy);
        if (!big) starFront(id);
      } finally { c.restore(); }
    };
  }

  function render(ctx, subject, opts, big) {
    const u = typeof subject === 'string' ? {} : subject || {};
    const o = opts || {};
    const ids = big ? citadelIds : unitIds;
    const candidates = big ? [o.raceId, o.race, subject, u.raceId, u.race, u.sprite, u.id] :
      [o.sprite, o.typeId, o.id, subject, u.sprite, u.typeId, u.id];
    const id = candidates.find(v => ids.includes(v)) || (big ? 'human' : 'human_footman');
    let draw = painters.get(ctx);
    if (!draw) { draw = painter(ctx); painters.set(ctx, draw); }
    draw(id, u, o, big);
  }
  const api = {
    drawUnit(ctx, unit, opts) { render(ctx, unit, opts, false); },
    drawCitadel(ctx, citadel, opts) { render(ctx, citadel, opts, true); },
    unitIds: Object.freeze(unitIds), citadelIds: Object.freeze(citadelIds), version: '2.0.0'
  };
  global.HEX_UNIT_MODELS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
