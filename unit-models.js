(function (global) {
  'use strict';

  // =====================================================================
  // 艾泽拉斯·六边战 · 2D 卡通斜视角兵种 / 主城模型库
  // 纯 Canvas 2D 矢量绘制，零外部依赖，不使用 shadowBlur。
  // 坐标系：与 renderer.js 的 drawRaceUnitSprite / drawCitadelSprite 一致，
  // 在当前 ctx 原点 (0,0) 绘制；y 向下为正，脚底约 y=+8。
  // =====================================================================

  const INK = '#1a1412';
  const TAU = Math.PI * 2;

  // ---------------------------------------------------------------- utils
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(o, keys, dflt) {
    if (!o) return dflt;
    for (let i = 0; i < keys.length; i++) {
      const v = o[keys[i]];
      if (v !== undefined && v !== null) return v;
    }
    return dflt;
  }

  function teamPal(team) {
    const enemy = team === 'enemy' || team === 'red' || team === 1 || team === '1';
    return enemy
      ? { enemy: true, main: '#dc2626', light: '#f87171', dark: '#7f1d1d', trim: '#d4a017', trimLight: '#fcd34d', cloth: '#b91c1c' }
      : { enemy: false, main: '#2563eb', light: '#60a5fa', dark: '#1e3a8a', trim: '#facc15', trimLight: '#fef08a', cloth: '#1d4ed8' };
  }

  function begin(ctx) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
  }

  function paint(ctx, fill, stroke, lw) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== false && stroke !== null) {
      ctx.strokeStyle = stroke || INK;
      ctx.lineWidth = lw == null ? 1.6 : lw;
      ctx.stroke();
    }
  }

  function ell(ctx, x, y, rx, ry, fill, stroke, lw, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
    paint(ctx, fill, stroke, lw);
  }
  function circ(ctx, x, y, r, fill, stroke, lw) { ell(ctx, x, y, r, r, fill, stroke, lw); }

  function rr(ctx, x, y, w, h, r, fill, stroke, lw) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    paint(ctx, fill, stroke, lw);
  }

  function poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    paint(ctx, fill, stroke, lw);
  }

  function shape(ctx, build, fill, stroke, lw) {
    ctx.beginPath();
    build(ctx);
    paint(ctx, fill, stroke, lw);
  }

  function line(ctx, x1, y1, x2, y2, color, lw) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color || INK;
    ctx.lineWidth = lw == null ? 1.6 : lw;
    ctx.stroke();
  }

  function curve(ctx, x1, y1, cx, cy, x2, y2, color, lw) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.strokeStyle = color || INK;
    ctx.lineWidth = lw == null ? 1.6 : lw;
    ctx.stroke();
  }

  // soft glow made of translucent discs (no shadowBlur)
  function glow(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.28 : alpha;
    circ(ctx, x, y, r, color, false);
    ctx.globalAlpha = (alpha == null ? 0.28 : alpha) * 1.4;
    circ(ctx, x, y, r * 0.55, color, false);
    ctx.restore();
  }

  function star4(ctx, x, y, r, fill, stroke) {
    const k = r * 0.32;
    poly(ctx, [[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], fill, stroke, 0.9);
  }

  function star5(ctx, x, y, r, fill, stroke) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rr2 = i % 2 === 0 ? r : r * 0.45;
      pts.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2]);
    }
    poly(ctx, pts, fill, stroke, 0.9);
  }

  // crescent moon, opening to the right
  function crescent(ctx, x, y, r, fill, stroke) {
    shape(ctx, (c) => {
      c.arc(x, y, r, Math.PI * 0.42, Math.PI * 1.58, false);
      c.arc(x + r * 0.42, y, r * 0.78, Math.PI * 1.5, Math.PI * 0.5, true);
      c.closePath();
    }, fill, stroke, 1.2);
  }

  function shadow(ctx, x, y, rx, ry, a) {
    ctx.save();
    ctx.globalAlpha = a == null ? 0.28 : a;
    ell(ctx, x, y, rx, ry, '#1a1412', false);
    ctx.restore();
  }

  // ------------------------------------------------ star base / aura
  function drawStarBase(ctx, star, P, time, big) {
    const rx = big ? 23 : 15.5;
    const ry = big ? 8.6 : 5.8;
    const y = big ? 11 : 8.6;
    if (star >= 3) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.6);
      ctx.save();
      ctx.globalAlpha = 0.22 + pulse * 0.12;
      ell(ctx, 0, y, rx + 5, ry + 2.6, '#fde047', false);
      ctx.restore();
      ell(ctx, 0, y, rx + 3.2, ry + 1.8, 'rgba(250,204,21,0.20)', '#f59e0b', 2.2);
      ell(ctx, 0, y, rx + 0.6, ry + 0.4, null, P.light, 1.5);
      // orbiting star motes on the ground ring
      for (let i = 0; i < 4; i++) {
        const a = time * 1.5 + i * Math.PI / 2;
        const sx = Math.cos(a) * (rx + 3.4);
        const sy = y + Math.sin(a) * (ry + 1.9);
        if (Math.sin(a) < -0.2) continue; // hide motes passing behind
        star4(ctx, sx, sy, 2.1 + pulse * 0.5, '#fff7c2', '#b45309');
      }
    } else if (star === 2) {
      ell(ctx, 0, y, rx + 1.6, ry + 1.0, 'rgba(250,204,21,0.14)', '#facc15', 2.0);
      ell(ctx, 0, y, rx - 1.4, ry - 0.8, null, P.main, 1.3);
    } else {
      ell(ctx, 0, y, rx, ry, null, P.enemy ? 'rgba(248,113,113,0.85)' : 'rgba(96,165,250,0.9)', 1.5);
    }
  }

  function drawStarCrown(ctx, star, time, y, big) {
    if (star < 3) return;
    const bob = Math.sin(time * 3.2) * 1.1;
    const cy = y + bob;
    const w = big ? 1.15 : 1;
    // floating halo ring
    ctx.save();
    ctx.globalAlpha = 0.85;
    ell(ctx, 0, cy + 3.2 * w, 7.5 * w, 2.3 * w, null, '#fde047', 1.4);
    ctx.restore();
    poly(ctx, [
      [-6 * w, cy + 2.5 * w], [-7 * w, cy - 2.6 * w], [-3 * w, cy + 0.2 * w],
      [0, cy - 4.2 * w], [3 * w, cy + 0.2 * w], [7 * w, cy - 2.6 * w], [6 * w, cy + 2.5 * w]
    ], '#facc15', INK, 1.2);
    circ(ctx, 0, cy - 0.2 * w, 1.1 * w, '#ef4444', false);
    // side rune sparks
    const a = time * 2.2;
    star4(ctx, Math.cos(a) * 11 * w, cy + 1 + Math.sin(a) * 2, 1.8, '#fef9c3', false);
    star4(ctx, Math.cos(a + Math.PI) * 11 * w, cy + 1 + Math.sin(a + Math.PI) * 2, 1.8, '#fef9c3', false);
  }

  function drawStar2Glint(ctx, star, time, x, y) {
    if (star !== 2) return;
    const p = 0.6 + 0.4 * Math.sin(time * 5);
    ctx.save();
    ctx.globalAlpha = p;
    star4(ctx, x, y, 2.2, '#fef08a', false);
    ctx.restore();
  }

  // ------------------------------------------------ shared character bits
  function cape(ctx, P, x, top, w, h, sway) {
    sway = sway || 0;
    shape(ctx, (c) => {
      c.moveTo(x - w * 0.45, top);
      c.quadraticCurveTo(x - w * 0.9 + sway, top + h * 0.6, x - w + sway * 1.4, top + h);
      c.lineTo(x + w * 0.75 + sway * 1.2, top + h - 1);
      c.quadraticCurveTo(x + w * 0.7, top + h * 0.5, x + w * 0.4, top);
      c.closePath();
    }, P.cloth, INK, 1.5);
    // fold highlight
    curve(ctx, x - w * 0.35, top + 2, x - w * 0.55 + sway, top + h * 0.55, x - w * 0.6 + sway, top + h - 2, P.light, 1.1);
  }

  function eyes(ctx, x, y, gap, r, iris) {
    circ(ctx, x - gap, y, r, '#fffdf7', INK, 0.9);
    circ(ctx, x + gap, y, r, '#fffdf7', INK, 0.9);
    circ(ctx, x - gap + 0.4, y + 0.2, r * 0.5, iris || INK, false);
    circ(ctx, x + gap + 0.4, y + 0.2, r * 0.5, iris || INK, false);
  }

  function glowEyes(ctx, x, y, gap, r, color) {
    glow(ctx, x - gap, y, r * 2.1, color, 0.35);
    glow(ctx, x + gap, y, r * 2.1, color, 0.35);
    ell(ctx, x - gap, y, r * 1.2, r * 0.8, color, INK, 0.8);
    ell(ctx, x + gap, y, r * 1.2, r * 0.8, color, INK, 0.8);
  }

  function boots(ctx, x1, x2, y, color, w) {
    w = w || 4.2;
    rr(ctx, x1 - w / 2, y - 3, w, 4.2, 1.4, color, INK, 1.3);
    rr(ctx, x2 - w / 2, y - 3, w + 0.6, 4.2, 1.4, color, INK, 1.3);
  }

  function wheel(ctx, x, y, r, rim, hub) {
    circ(ctx, x, y, r, rim || '#78350f', INK, 1.5);
    circ(ctx, x, y, r * 0.62, '#a16207', INK, 1.0);
    line(ctx, x - r * 0.55, y, x + r * 0.55, y, INK, 0.9);
    line(ctx, x, y - r * 0.55, x, y + r * 0.55, INK, 0.9);
    circ(ctx, x, y, r * 0.22, hub || '#e7e5e4', INK, 0.9);
  }

  function goldOre(ctx, x, y, s) {
    poly(ctx, [[x - 3 * s, y + 1 * s], [x - 1.6 * s, y - 2.6 * s], [x + 1.8 * s, y - 3 * s], [x + 3.2 * s, y], [x + 1.4 * s, y + 2.2 * s], [x - 1.8 * s, y + 2 * s]], '#facc15', '#92400e', 1.0);
    poly(ctx, [[x - 1.2 * s, y - 1.8 * s], [x + 1.2 * s, y - 2.2 * s], [x + 0.4 * s, y - 0.4 * s]], '#fef9c3', false);
  }

  function flag(ctx, x, y, dir, P, time, len, col) {
    const wave = Math.sin(time * 5.2 + x) * 1.6;
    line(ctx, x, y, x, y - 12, '#78350f', 1.5);
    shape(ctx, (c) => {
      c.moveTo(x, y - 12);
      c.quadraticCurveTo(x + dir * len * 0.5, y - 12.5 + wave, x + dir * len, y - 10 + wave * 0.6);
      c.lineTo(x + dir * len * 0.85, y - 7.6 + wave * 0.4);
      c.quadraticCurveTo(x + dir * len * 0.4, y - 8.4 + wave * 0.5, x, y - 7);
      c.closePath();
    }, col || P.main, INK, 1.2);
  }

  function muzzleFlash(ctx, x, y, s, swing) {
    if (swing <= 0.15) return;
    ctx.save();
    ctx.globalAlpha = clamp(swing * 1.3, 0, 1);
    glow(ctx, x, y, 7 * s, '#fde047', 0.45);
    star4(ctx, x, y, 6.5 * s, '#fef08a', '#f97316');
    star4(ctx, x + 3 * s, y - 1, 3.2 * s, '#fff7ed', false);
    ctx.restore();
  }

  // pickaxe swing helper: returns angle
  function pickSwing(t, atk) {
    return Math.sin(t * 5.5) * 0.55 - 0.35 - atk * 0.6;
  }

  function drawPick(ctx, x, y, ang, len) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    line(ctx, 0, 0, 0, -len, '#78350f', 2.0);
    shape(ctx, (c) => {
      c.moveTo(-5.2, -len + 1.2);
      c.quadraticCurveTo(0, -len - 2.6, 5.2, -len + 1.2);
      c.lineTo(4.2, -len + 2.6);
      c.quadraticCurveTo(0, -len - 0.2, -4.2, -len + 2.6);
      c.closePath();
    }, '#cbd5e1', INK, 1.1);
    ctx.restore();
  }

  // =====================================================================
  // CITADELS — 4 races × ★1 / ★2 / ★3
  // =====================================================================

  function stoneBlock(ctx, x, y, w, h, base, hi) {
    rr(ctx, x, y, w, h, 2, base, INK, 1.6);
    ctx.save();
    ctx.fillStyle = hi;
    ctx.fillRect(x + 1.6, y + 1.4, w - 3.2, Math.min(3, h * 0.28));
    ctx.restore();
    // brick seams
    ctx.save();
    ctx.strokeStyle = 'rgba(26,20,18,0.28)';
    ctx.lineWidth = 0.8;
    for (let yy = y + 5.5; yy < y + h - 1.5; yy += 4.2) {
      ctx.beginPath(); ctx.moveTo(x + 1.5, yy); ctx.lineTo(x + w - 1.5, yy); ctx.stroke();
    }
    ctx.restore();
  }

  function crenels(ctx, x, y, w, n, color) {
    const step = w / n;
    for (let i = 0; i < n; i++) {
      if (i % 2 === 1) continue;
      rr(ctx, x + i * step, y, step * 0.92, 4.2, 0.6, color, INK, 1.2);
    }
  }

  function coneRoof(ctx, cx, baseY, halfW, h, color, hi) {
    poly(ctx, [[cx - halfW, baseY], [cx, baseY - h], [cx + halfW, baseY]], color, INK, 1.5);
    shape(ctx, (c) => {
      c.moveTo(cx - halfW * 0.45, baseY - 1);
      c.lineTo(cx - 0.6, baseY - h + 2);
      c.lineTo(cx + halfW * 0.05, baseY - 1);
      c.closePath();
    }, hi, false);
  }

  function archDoor(ctx, cx, bottom, w, h, fill) {
    shape(ctx, (c) => {
      c.moveTo(cx - w / 2, bottom);
      c.lineTo(cx - w / 2, bottom - h + w / 2);
      c.arc(cx, bottom - h + w / 2, w / 2, Math.PI, 0);
      c.lineTo(cx + w / 2, bottom);
      c.closePath();
    }, fill, INK, 1.4);
  }

  function lionCrest(ctx, x, y, r) {
    circ(ctx, x, y, r, '#facc15', INK, 1.2);
    // mane
    circ(ctx, x, y, r * 0.62, '#f59e0b', false);
    circ(ctx, x, y + r * 0.05, r * 0.42, '#fde68a', INK, 0.8);
    circ(ctx, x - r * 0.16, y - r * 0.05, r * 0.08, INK, false);
    circ(ctx, x + r * 0.16, y - r * 0.05, r * 0.08, INK, false);
  }

  function holyBeam(ctx, x, top, bottom, time) {
    const p = 0.16 + 0.06 * Math.sin(time * 2.4);
    ctx.save();
    ctx.globalAlpha = p;
    poly(ctx, [[x - 3, top], [x + 3, top], [x + 11, bottom], [x - 11, bottom]], '#fef9c3', false);
    ctx.globalAlpha = p * 1.6;
    poly(ctx, [[x - 1.4, top], [x + 1.4, top], [x + 5, bottom], [x - 5, bottom]], '#fffbeb', false);
    ctx.restore();
  }

  function drawHumanCitadel(ctx, star, P, time, atk) {
    if (star <= 1) {
      // ★1 城镇大厅：石砌木梁箭楼
      stoneBlock(ctx, -15, -8, 30, 18, '#cbd5e1', '#f1f5f9');
      // timber beams
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-15, -3, 30, 2.2);
      ctx.fillRect(-8, -8, 2.2, 18);
      ctx.fillRect(6, -8, 2.2, 18);
      line(ctx, -15, -8, 15, -8, INK, 1.4);
      // wooden watch loft
      rr(ctx, -10, -18, 20, 10, 1.5, '#b45309', INK, 1.5);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-8.5, -16.5, 17, 2);
      // plank roof
      poly(ctx, [[-13, -18], [0, -27], [13, -18]], '#78350f', INK, 1.5);
      line(ctx, -8, -20.5, 8, -20.5, '#a16207', 1);
      // arrow slit
      rr(ctx, -1.4, -16, 2.8, 5, 1, '#1c1917', INK, 0.9);
      archDoor(ctx, 0, 10, 8, 11, '#451a03');
      flag(ctx, 0, -26, 1, P, time, 9);
      // small side palisade hint
      rr(ctx, -19, 2, 4, 8, 1, '#a8a29e', INK, 1.2);
      rr(ctx, 15, 2, 4, 8, 1, '#a8a29e', INK, 1.2);
    } else if (star === 2) {
      // ★2 主城要塞：蓝顶金徽双塔
      stoneBlock(ctx, -14, -12, 28, 22, '#cbd5e1', '#f8fafc');
      crenels(ctx, -14, -16, 28, 7, '#e2e8f0');
      for (const sx of [-22, 13]) {
        stoneBlock(ctx, sx, -20, 9.5, 30, '#e2e8f0', '#f8fafc');
        coneRoof(ctx, sx + 4.75, -20, 6.6, 12, P.main, P.light);
        rr(ctx, sx + 3.2, -12, 3, 5, 1, '#1e293b', INK, 0.9);
        flag(ctx, sx + 4.75, -31, sx < 0 ? -1 : 1, P, time, 7, P.trim);
      }
      // central blue roof
      coneRoof(ctx, 0, -16, 8, 9, P.main, P.light);
      lionCrest(ctx, 0, -8, 4.2);
      archDoor(ctx, 0, 10, 9, 12, '#451a03');
      line(ctx, -2.2, 9, -2.2, 1, '#78350f', 0.8);
      line(ctx, 2.2, 9, 2.2, 1, '#78350f', 0.8);
    } else {
      // ★3 暴风城堡：圣光金顶大教堂 + 双翼旌旗 + 圣光柱
      holyBeam(ctx, 0, -48, -34, time);
      // wide cathedral nave, gold gable rather than twin blue towers
      stoneBlock(ctx, -18, -10, 36, 20, '#f8fafc', '#ffffff');
      // side chapels with gold roofs
      stoneBlock(ctx, -27, -2, 10, 12, '#e2e8f0', '#f8fafc');
      stoneBlock(ctx, 17, -2, 10, 12, '#e2e8f0', '#f8fafc');
      poly(ctx, [[-28, -2], [-22, -10], [-16, -2]], '#facc15', INK, 1.4);
      poly(ctx, [[16, -2], [22, -10], [28, -2]], '#facc15', INK, 1.4);
      // pointed gothic facade
      poly(ctx, [[-13, -10], [0, -24], [13, -10]], '#f1f5f9', INK, 1.6);
      // stained glass lancets
      archDoor(ctx, -7, -8, 4.2, 8, '#38bdf8');
      archDoor(ctx, 7, -8, 4.2, 8, '#f472b6');
      // cathedral body upper
      rr(ctx, -9, -30, 18, 8, 1.5, '#fffbeb', INK, 1.5);
      // rose window
      circ(ctx, 0, -16.5, 4.6, '#fde68a', '#b45309', 1.3);
      line(ctx, 0, -23.5, 0, -15.5, '#b45309', 0.9);
      line(ctx, -4, -19.5, 4, -19.5, '#b45309', 0.9);
      // golden dome
      shape(ctx, (c) => {
        c.moveTo(-11, -30);
        c.quadraticCurveTo(-12, -44, 0, -46);
        c.quadraticCurveTo(12, -44, 11, -30);
        c.closePath();
      }, '#facc15', INK, 1.6);
      shape(ctx, (c) => {
        c.moveTo(-6, -31);
        c.quadraticCurveTo(-6, -41, -1.5, -43);
        c.quadraticCurveTo(-3, -36, -2.5, -31);
        c.closePath();
      }, '#fef08a', false);
      line(ctx, 0, -46, 0, -51, '#b45309', 1.4);
      poly(ctx, [[0, -52], [3.4, -49.6], [0, -47.2], [-3.4, -49.6]], '#fde047', INK, 0.9);
      // twin wing banners
      flag(ctx, -20.5, -13, -1, P, time, 9);
      flag(ctx, 20.5, -13, 1, P, time, 9);
      lionCrest(ctx, 0, -8.5, 4.4);
      archDoor(ctx, 0, 10, 10, 13, '#451a03');
      // gold trim at base
      rr(ctx, -16, 7.5, 32, 2.4, 1, '#facc15', INK, 1.0);
    }
    if (atk > 0.2) muzzleFlash(ctx, 12, -18, 0.7, atk);
  }

  function spikes(ctx, pts, color) {
    for (const [x, y, h, lean] of pts) {
      poly(ctx, [[x - 2.4, y], [x + (lean || 0), y - h], [x + 2.4, y]], color || '#e7e5e4', INK, 1.1);
    }
  }

  function brazier(ctx, x, y, time, s) {
    s = s || 1;
    const f = Math.sin(time * 9) * 1.4;
    const f2 = Math.sin(time * 13 + 1) * 1.1;
    poly(ctx, [[x - 4.5 * s, y], [x - 3 * s, y + 3.5 * s], [x + 3 * s, y + 3.5 * s], [x + 4.5 * s, y]], '#44403c', INK, 1.2);
    glow(ctx, x, y - 4 * s, 8 * s, '#fb923c', 0.35);
    shape(ctx, (c) => {
      c.moveTo(x - 4 * s, y);
      c.quadraticCurveTo(x - 3 * s, y - 6 * s + f, x - 0.5 * s, y - 9 * s - f);
      c.quadraticCurveTo(x + 1 * s, y - 5 * s, x + 4 * s, y);
      c.closePath();
    }, '#f97316', false);
    shape(ctx, (c) => {
      c.moveTo(x - 2 * s, y);
      c.quadraticCurveTo(x - 1 * s, y - 4 * s, x + 0.4 * s, y - 6.5 * s + f2);
      c.quadraticCurveTo(x + 1.6 * s, y - 3 * s, x + 2 * s, y);
      c.closePath();
    }, '#fde047', false);
  }

  function tusk(ctx, dir, x0, y0, x1, y1, thick) {
    shape(ctx, (c) => {
      c.moveTo(dir * x0, y0);
      c.quadraticCurveTo(dir * (x0 + thick + 6), (y0 + y1) / 2, dir * x1, y1);
      c.quadraticCurveTo(dir * (x0 + thick * 0.4), (y0 + y1) / 2 + 3, dir * (x0 - thick * 0.6), y0 - 1);
      c.closePath();
    }, '#fef3c7', INK, 1.4);
  }

  function drawOrcCitadel(ctx, star, P, time, atk) {
    if (star <= 1) {
      // ★1 大厅：木刺战鼓部落营地
      // palisade
      for (let i = 0; i < 7; i++) {
        const x = -18 + i * 5.4;
        poly(ctx, [[x, 9], [x, -6], [x + 2.3, -10], [x + 4.6, -6], [x + 4.6, 9]], '#a16207', INK, 1.2);
      }
      // hide tent
      poly(ctx, [[-12, 8], [-8, -14], [8, -14], [12, 8]], '#b91c1c', INK, 1.6);
      poly(ctx, [[-8, -14], [0, -22], [8, -14]], '#7f1d1d', INK, 1.5);
      // tent stripes team
      poly(ctx, [[-6, -2], [6, -2], [7, 2], [-7, 2]], P.main, false);
      archDoor(ctx, 0, 8, 8, 10, '#292524');
      // war drum
      ell(ctx, 13, 4, 5.2, 4.2, '#92400e', INK, 1.3);
      ell(ctx, 13, 2.2, 5.2, 2.2, '#fde68a', INK, 1.1);
      line(ctx, 10, 0, 15.5, -5, '#78350f', 1.3);
      spikes(ctx, [[-16, -6, 6, -2], [16, -6, 6, 2]], '#f5f5f4');
      flag(ctx, -2, -20, 1, P, time, 8);
    } else if (star === 2) {
      // ★2 部落要塞：黑铁尖刺红顶尖塔
      poly(ctx, [[-16, 10], [-13, -16], [0, -24], [13, -16], [16, 10]], '#44403c', INK, 1.7);
      poly(ctx, [[-13, -16], [0, -24], [0, 10], [-16, 10]], '#57534e', false);
      // red roof band
      poly(ctx, [[-14, -14], [0, -23], [14, -14], [11, -10], [0, -17], [-11, -10]], '#b91c1c', INK, 1.4);
      rr(ctx, -12, -8, 24, 4, 1, P.main, INK, 1.1);
      // iron spikes
      spikes(ctx, [[-12, -15, 8, -3], [0, -24, 9, 0], [12, -15, 8, 3], [-17, 0, 7, -4], [17, 0, 7, 4]], '#d6d3d1');
      // side iron towers
      rr(ctx, -23, -8, 7, 18, 1.5, '#292524', INK, 1.5);
      rr(ctx, 16, -8, 7, 18, 1.5, '#292524', INK, 1.5);
      spikes(ctx, [[-19.5, -8, 7, 0], [19.5, -8, 7, 0]], '#a8a29e');
      archDoor(ctx, 0, 10, 10, 12, '#1c1917');
      line(ctx, -3, 8, -3, 0, '#78716c', 0.9);
      line(ctx, 0, 9, 0, -1, '#78716c', 0.9);
      line(ctx, 3, 8, 3, 0, '#78716c', 0.9);
      flag(ctx, 0, -31, 1, P, time, 8);
    } else {
      // ★3 奥格堡垒：熔岩火盆酋长大厅 + 巨型兽角门楼
      tusk(ctx, -1, 12, 10, 20, -26, 5);
      tusk(ctx, 1, 12, 10, 20, -26, 5);
      // hall
      poly(ctx, [[-17, 10], [-15, -14], [0, -22], [15, -14], [17, 10]], '#7f1d1d', INK, 1.7);
      poly(ctx, [[-15, -14], [0, -22], [0, -6], [-16, -2]], '#991b1b', false);
      // iron plates
      rr(ctx, -13, -10, 26, 6, 1.5, '#44403c', INK, 1.3);
      rr(ctx, -12, -6, 24, 3, 1, P.main, false);
      spikes(ctx, [[-11, -14, 7, -2], [11, -14, 7, 2], [-18, -2, 6, -3], [18, -2, 6, 3]], '#d6d3d1');
      // lava cracks
      curve(ctx, -10, 6, -6, 2, -8, -2, '#fb923c', 1.3);
      curve(ctx, 9, 7, 6, 3, 10, -1, '#f97316', 1.3);
      // chieftain gate with horn lintel
      archDoor(ctx, 0, 10, 12, 14, '#1c1917');
      shape(ctx, (c) => {
        c.moveTo(-9, -3);
        c.quadraticCurveTo(0, -8, 9, -3);
        c.lineTo(8, -0.5);
        c.quadraticCurveTo(0, -4.5, -8, -0.5);
        c.closePath();
      }, '#fef3c7', INK, 1.2);
      // lava brazier on roof
      brazier(ctx, 0, -24, time, 1.15);
      // side braziers
      brazier(ctx, -20, -2, time + 1, 0.7);
      brazier(ctx, 20, -2, time + 2, 0.7);
      flag(ctx, -6, -22, -1, P, time, 7);
    }
    if (atk > 0.25) {
      ctx.save();
      ctx.globalAlpha = atk;
      line(ctx, 6, -6, 16, -12 - atk * 4, '#fdba74', 1.6);
      ctx.restore();
    }
  }

  function canopyBlob(ctx, x, y, r, color) {
    circ(ctx, x, y, r, color, INK, 1.5);
    ctx.save();
    ctx.globalAlpha = 0.45;
    circ(ctx, x - r * 0.3, y - r * 0.32, r * 0.38, '#ffffff', false);
    ctx.restore();
  }

  function lantern(ctx, x, y, time, color) {
    const sway = Math.sin(time * 2.4 + x) * 0.8;
    line(ctx, x, y - 5, x + sway, y - 1, '#78350f', 0.9);
    glow(ctx, x + sway, y + 1.5, 5, color, 0.4);
    rr(ctx, x - 2.2 + sway, y - 1, 4.4, 5.5, 1.4, color, INK, 1.0);
    circ(ctx, x + sway, y + 1.6, 1.1, '#fffbeb', false);
  }

  function drawNightElfCitadel(ctx, star, P, time, atk) {
    const sway = Math.sin(time * 1.8) * 0.8;
    if (star <= 1) {
      // ★1 生命之树：嫩芽月光幼树
      // roots
      curve(ctx, -2, 6, -8, 9, -13, 10, '#6b4226', 2.2);
      curve(ctx, 2, 6, 8, 9, 13, 10, '#6b4226', 2.2);
      shape(ctx, (c) => {
        c.moveTo(-6, 10);
        c.quadraticCurveTo(-4, -2, -4 + sway, -12);
        c.lineTo(4 + sway, -12);
        c.quadraticCurveTo(4, -2, 6, 10);
        c.closePath();
      }, '#8b5a2b', INK, 1.6);
      // sprout leaves
      shape(ctx, (c) => {
        c.moveTo(sway, -12);
        c.quadraticCurveTo(-10 + sway, -16, -8 + sway, -24);
        c.quadraticCurveTo(-1 + sway, -20, sway, -13);
        c.closePath();
      }, '#4ade80', INK, 1.4);
      shape(ctx, (c) => {
        c.moveTo(sway, -12);
        c.quadraticCurveTo(10 + sway, -16, 9 + sway, -25);
        c.quadraticCurveTo(2 + sway, -20, sway, -13);
        c.closePath();
      }, '#22c55e', INK, 1.4);
      canopyBlob(ctx, sway, -16, 6.5, '#86efac');
      crescent(ctx, sway, -17, 3.2, '#fef08a', '#a16207');
      glowEyes(ctx, sway, -4, 2.2, 1.1, '#67e8f9');
      // team ribbon
      rr(ctx, -5, 2, 10, 2.4, 1, P.main, INK, 0.9);
    } else if (star === 2) {
      // ★2 远古之树：繁茂银紫树冠 + 发光符文灯笼
      curve(ctx, -3, 6, -10, 10, -16, 11, '#6b4226', 2.6);
      curve(ctx, 3, 6, 10, 10, 16, 11, '#6b4226', 2.6);
      shape(ctx, (c) => {
        c.moveTo(-9, 11);
        c.quadraticCurveTo(-6, -2, -6 + sway, -16);
        c.lineTo(6 + sway, -16);
        c.quadraticCurveTo(6, -2, 9, 11);
        c.closePath();
      }, '#7c4a24', INK, 1.7);
      archDoor(ctx, 0, 11, 7, 9, '#3f2a1a');
      glowEyes(ctx, 0, -6, 2.6, 1.3, '#67e8f9');
      canopyBlob(ctx, -10 + sway, -15, 7.2, '#16a34a');
      canopyBlob(ctx, 10 + sway, -15, 7.2, '#22c55e');
      canopyBlob(ctx, -5 + sway, -21, 7.4, '#a78bfa');
      canopyBlob(ctx, 6 + sway, -21, 7, '#c4b5fd');
      canopyBlob(ctx, sway, -17, 8, '#4ade80');
      canopyBlob(ctx, -1 + sway, -25, 5.4, '#ede9fe');
      lantern(ctx, -14, -8, time, '#fde68a');
      lantern(ctx, 14, -8, time + 1, '#a5f3fc');
      rr(ctx, -6, 1, 12, 2.6, 1, P.main, INK, 0.9);
    } else {
      // ★3 永恒之树：璀璨远古大树 + 星辉月井光环
      // moonwell ring
      ctx.save();
      ctx.globalAlpha = 0.55;
      ell(ctx, 0, 11, 24, 7.5, 'rgba(165,243,252,0.35)', '#67e8f9', 1.6);
      ctx.restore();
      ell(ctx, 0, 11, 19, 5.6, 'rgba(224,242,254,0.35)', '#a5f3fc', 1.1);
      curve(ctx, -4, 7, -14, 11, -22, 12, '#6b4226', 3);
      curve(ctx, 4, 7, 14, 11, 22, 12, '#6b4226', 3);
      curve(ctx, -2, 8, -6, 12, -10, 13, '#7c4a24', 2.2);
      shape(ctx, (c) => {
        c.moveTo(-11, 12);
        c.quadraticCurveTo(-7, -4, -7 + sway, -20);
        c.lineTo(7 + sway, -20);
        c.quadraticCurveTo(7, -4, 11, 12);
        c.closePath();
      }, '#6b4226', INK, 1.8);
      // face hollow
      ell(ctx, 0, -4, 4.6, 5.6, '#164e63', INK, 1.2);
      glowEyes(ctx, 0, -5, 2.2, 1.2, '#a5f3fc');
      archDoor(ctx, 0, 12, 8, 9, '#292018');
      canopyBlob(ctx, -15 + sway, -18, 10.5, '#6d28d9');
      canopyBlob(ctx, 15 + sway, -18, 10.5, '#7c3aed');
      canopyBlob(ctx, -8 + sway, -28, 11, '#8b5cf6');
      canopyBlob(ctx, 9 + sway, -28, 10.5, '#a78bfa');
      canopyBlob(ctx, sway, -22, 12, '#7e22ce');
      canopyBlob(ctx, -3 + sway, -34, 8.5, '#ede9fe');
      canopyBlob(ctx, 6 + sway, -33, 7, '#c4b5fd');
      crescent(ctx, sway, -34, 4.2, '#fef08a', '#a16207');
      lantern(ctx, -17, -8, time, '#fde68a');
      lantern(ctx, 17, -8, time + 1.4, '#a5f3fc');
      // star sparkles in canopy
      star4(ctx, -10 + sway, -26, 1.8, '#fef9c3', false);
      star4(ctx, 11 + sway, -24, 1.6, '#fef9c3', false);
      rr(ctx, -7, 2, 14, 2.6, 1, P.main, INK, 0.9);
      // orbiting wisp
      const wx = Math.cos(time * 2.2) * 22;
      const wy = -16 + Math.sin(time * 2.2) * 6;
      glow(ctx, wx, wy, 5, '#e0f2fe', 0.5);
      circ(ctx, wx, wy, 2.4, '#f0f9ff', '#38bdf8', 0.9);
    }
    // attack: branch / root arm swings
    if (atk > 0.02) {
      const sw = Math.sin(atk * Math.PI);
      ctx.save();
      ctx.translate(8, -8);
      ctx.rotate(-0.9 + sw * 1.5);
      shape(ctx, (c) => {
        c.moveTo(0, -2.2);
        c.quadraticCurveTo(8, -4, 14, -1);
        c.quadraticCurveTo(8, 3, 0, 2.2);
        c.closePath();
      }, '#7c4a24', INK, 1.3);
      circ(ctx, 15, -0.5, 3.2, '#a78bfa', '#6d28d9', 1.1);
      ctx.restore();
    }
  }

  function crystal(ctx, x, y, s, fill, hi) {
    poly(ctx, [[x, y - 7 * s], [x + 4 * s, y - 1 * s], [x + 2.4 * s, y + 6 * s], [x - 2.4 * s, y + 6 * s], [x - 4 * s, y - 1 * s]], fill, INK, 1.3);
    poly(ctx, [[x, y - 7 * s], [x - 4 * s, y - 1 * s], [x - 2.4 * s, y + 6 * s], [x - 0.6 * s, y]], hi, false);
  }

  function wispFlame(ctx, x, y, time, color) {
    const f = Math.sin(time * 6 + x) * 1.2;
    glow(ctx, x, y, 5.5, color, 0.4);
    shape(ctx, (c) => {
      c.moveTo(x - 2.4, y + 2);
      c.quadraticCurveTo(x - 2.6, y - 3, x + f * 0.4, y - 6 - f);
      c.quadraticCurveTo(x + 2.6, y - 2, x + 2.2, y + 2);
      c.closePath();
    }, color, INK, 0.9);
    circ(ctx, x, y + 0.4, 1.1, '#ecfccb', false);
  }

  function drawUndeadCitadel(ctx, star, P, time, atk) {
    const bob = Math.sin(time * 2.4) * 1.2;
    if (star <= 1) {
      // ★1 通灵塔城：黑曜石低矮通灵小塔
      poly(ctx, [[-16, 8], [-12, -2], [12, -2], [16, 8], [0, 12]], '#312e81', INK, 1.6);
      poly(ctx, [[-12, -2], [0, -16], [12, -2], [0, 2]], '#1e1b4b', INK, 1.6);
      poly(ctx, [[0, -16], [-12, -2], [0, 2]], '#3730a3', false);
      rr(ctx, -4, 2, 8, 7, 1, '#0f0a1e', INK, 1.2);
      // small green rune
      line(ctx, -5, -4, 0, -2.5, '#4ade80', 1.4);
      line(ctx, 0, -2.5, 5, -4, '#4ade80', 1.4);
      crystal(ctx, 0, -18, 0.7, '#4ade80', '#bbf7d0');
      rr(ctx, -8, 5, 16, 2.2, 1, P.main, false);
    } else if (star === 2) {
      // ★2 亡者大厅：悬浮幽绿能量水晶 + 环绕骨刺
      shadow(ctx, 0, 12, 16, 5, 0.3);
      ctx.save();
      ctx.translate(0, bob - 2);
      for (const ox of [-18, 18]) {
        poly(ctx, [[ox, -14], [ox - 3.2, -4], [ox, 4], [ox + 3.2, -4]], '#e7e5e4', INK, 1.3);
        line(ctx, ox, -12, ox, 2, '#a8a29e', 0.8);
      }
      poly(ctx, [[0, -22], [15, 2], [0, 8], [-15, 2]], '#1e1b4b', INK, 1.7);
      poly(ctx, [[0, -22], [-15, 2], [0, 8]], '#312e81', INK, 1.4);
      line(ctx, -9, -4, 0, -1.5, '#4ade80', 1.6);
      line(ctx, 0, -1.5, 9, -4, '#4ade80', 1.6);
      line(ctx, -6, -11, 0, -9, '#86efac', 1.4);
      line(ctx, 0, -9, 6, -11, '#86efac', 1.4);
      glow(ctx, 0, -28, 9, '#4ade80', 0.4);
      crystal(ctx, 0, -28 - bob * 0.4, 1.05, '#4ade80', '#dcfce7');
      rr(ctx, -7, 3, 14, 2.2, 1, P.main, false);
      ctx.restore();
    } else {
      // ★3 黑色城堡：大坟场冰霜黑曜尖塔 + 环绕鬼火与亡灵符文
      // graveyard stones
      rr(ctx, -24, 4, 6, 8, 2, '#78716c', INK, 1.2);
      rr(ctx, 18, 5, 6, 7, 2, '#a8a29e', INK, 1.2);
      line(ctx, -21, 6, -21, 10, '#44403c', 0.9);
      line(ctx, -23, 8, -19, 8, '#44403c', 0.9);
      ctx.save();
      ctx.translate(0, bob - 1);
      // side frost spires
      poly(ctx, [[-18, 6], [-15, -18], [-12, 6]], '#1e1b4b', INK, 1.4);
      poly(ctx, [[18, 6], [15, -18], [12, 6]], '#1e1b4b', INK, 1.4);
      poly(ctx, [[-15, -18], [-17, -12], [-13.4, -12]], '#bae6fd', INK, 0.9);
      poly(ctx, [[15, -18], [13.4, -12], [17, -12]], '#bae6fd', INK, 0.9);
      // main spire
      poly(ctx, [[0, -36], [14, 4], [0, 10], [-14, 4]], '#0f0a2e', INK, 1.8);
      poly(ctx, [[0, -36], [-14, 4], [0, 10]], '#1e1b4b', INK, 1.4);
      // frost cap
      poly(ctx, [[0, -36], [5, -26], [0, -23], [-5, -26]], '#e0f2fe', INK, 1.1);
      // ice runes
      line(ctx, -8, -8, 0, -5, '#7dd3fc', 1.7);
      line(ctx, 0, -5, 8, -8, '#7dd3fc', 1.7);
      line(ctx, -6, -16, 0, -14, '#4ade80', 1.5);
      line(ctx, 0, -14, 6, -16, '#4ade80', 1.5);
      archDoor(ctx, 0, 8, 7, 9, '#052e16');
      glow(ctx, 0, -40, 8, '#67e8f9', 0.35);
      crystal(ctx, 0, -40, 0.85, '#67e8f9', '#f0f9ff');
      rr(ctx, -8, 4, 16, 2.2, 1, P.main, false);
      ctx.restore();
      // orbiting ghost flames
      for (let i = 0; i < 3; i++) {
        const a = time * 1.7 + i * TAU / 3;
        const gx = Math.cos(a) * 22;
        const gy = -6 + Math.sin(a) * 7;
        wispFlame(ctx, gx, gy, time + i, i === 1 ? '#86efac' : '#4ade80');
      }
      // floating rune
      const rx = Math.cos(time * 1.3) * 10;
      star4(ctx, rx, -20 + Math.sin(time * 2) * 1.5, 2.2, '#bbf7d0', false);
    }
    if (atk > 0.2) {
      ctx.save();
      ctx.globalAlpha = atk;
      line(ctx, 0, -20, 18, -26, '#67e8f9', 1.6);
      ctx.restore();
    }
  }

  const CITADELS = {
    human: drawHumanCitadel,
    orc: drawOrcCitadel,
    nightelf: drawNightElfCitadel,
    undead: drawUndeadCitadel
  };


  // =====================================================================
  // HUMAN
  // =====================================================================

  function drawHumanMine(ctx, P, time, atk, star) {
    // rock mound
    shape(ctx, (c) => {
      c.moveTo(-18, 8);
      c.quadraticCurveTo(-17, -10, -4, -14);
      c.quadraticCurveTo(8, -16, 14, -6);
      c.lineTo(16, 8);
      c.closePath();
    }, '#78716c', INK, 1.6);
    shape(ctx, (c) => {
      c.moveTo(-14, 2);
      c.quadraticCurveTo(-12, -9, -3, -11);
      c.quadraticCurveTo(-8, -4, -10, 4);
      c.closePath();
    }, '#a8a29e', false);
    // tunnel
    archDoor(ctx, -3, 8, 13, 14, '#1c1917');
    glow(ctx, -3, 2, 5, '#facc15', 0.35);
    goldOre(ctx, -4, 3, 0.8);
    // timber frame
    rr(ctx, -12, -6, 3.2, 14, 0.6, '#92400e', INK, 1.2);
    rr(ctx, 3.2, -6, 3.2, 14, 0.6, '#92400e', INK, 1.2);
    rr(ctx, -13.5, -9, 21, 3.6, 0.8, '#b45309', INK, 1.3);
    // gold sign
    rr(ctx, -8, -13.5, 10, 4.2, 1, '#facc15', INK, 1.0);
    // ore cart
    rr(ctx, -16, 3, 11, 6, 1.4, '#78350f', INK, 1.3);
    goldOre(ctx, -13, 2.2, 0.75);
    goldOre(ctx, -8.5, 1.6, 0.85);
    circ(ctx, -13.5, 9, 1.8, '#44403c', INK, 1.0);
    circ(ctx, -8, 9, 1.8, '#44403c', INK, 1.0);
    // peasant
    rr(ctx, 8, -2, 8, 9, 2.4, P.main, INK, 1.4);
    circ(ctx, 12, -6.2, 4.2, '#fed7aa', INK, 1.4);
    circ(ctx, 10.6, -6.4, 0.7, INK, false);
    circ(ctx, 13.4, -6.4, 0.7, INK, false);
    // straw hat
    ell(ctx, 12, -9, 5.4, 1.8, '#fde68a', INK, 1.1);
    shape(ctx, (c) => { c.moveTo(8.6, -9.2); c.quadraticCurveTo(12, -14.5, 15.4, -9.2); c.closePath(); }, '#facc15', INK, 1.1);
    boots(ctx, 10, 14.2, 9.2, '#78350f', 3.4);
    drawPick(ctx, 9, -1, pickSwing(time, atk) - 0.4, 11);
    drawStar2Glint(ctx, star, time, -10, -12);
  }

  function drawFootman(ctx, P, time, atk, star) {
    const sw = atk;
    cape(ctx, P, -1, -8, 9, 15, Math.sin(time * 3) * 0.8);
    boots(ctx, -3.4, 3.6, 9, '#44403c', 4.4);
    // body armor
    rr(ctx, -7, -6, 14, 13, 3.5, '#cbd5e1', INK, 1.6);
    rr(ctx, -3.2, -5, 6.4, 11, 1.5, P.main, INK, 1.0);
    // gold belt
    rr(ctx, -6.5, 3.2, 13, 2.2, 0.6, '#facc15', INK, 0.9);
    // shoulders
    ell(ctx, -7.2, -5, 3.6, 2.6, star >= 2 ? '#facc15' : '#94a3b8', INK, 1.2);
    ell(ctx, 7.2, -5, 3.6, 2.6, star >= 2 ? '#facc15' : '#94a3b8', INK, 1.2);
    // head + helm
    circ(ctx, 0, -11.5, 6.3, '#e2e8f0', INK, 1.6);
    rr(ctx, -5.2, -12.6, 10.4, 2.4, 0.8, '#0f172a', false);
    circ(ctx, -2.2, -11.5, 0.8, '#fde68a', false);
    circ(ctx, 2.2, -11.5, 0.8, '#fde68a', false);
    // nose guard
    line(ctx, 0, -12.4, 0, -8.2, '#94a3b8', 1.2);
    // plume
    shape(ctx, (c) => {
      c.moveTo(-1, -17);
      c.quadraticCurveTo(2, -25, 8, -20);
      c.quadraticCurveTo(4, -18.5, 1.5, -16.6);
      c.closePath();
    }, P.light, INK, 1.3);
    // square lion shield
    ctx.save();
    ctx.translate(-9.5 - sw * 2.2, 0.5);
    rr(ctx, -5.2, -7, 10.4, 13, 1.6, P.main, INK, 1.5);
    rr(ctx, -4, -5.8, 8, 10.4, 1.2, P.dark, false);
    lionCrest(ctx, 0, -0.6, 3.3);
    if (star >= 2) rr(ctx, -5.2, -7, 10.4, 13, 1.6, null, '#facc15', 1.1);
    ctx.restore();
    // sword
    ctx.save();
    ctx.translate(8, -1);
    ctx.rotate(-0.55 - sw * 1.15);
    rr(ctx, -1.3, -16, 2.6, 15, 0.6, star >= 3 ? '#fef9c3' : '#e2e8f0', INK, 1.2);
    poly(ctx, [[-1.3, -16], [0, -19], [1.3, -16]], '#f8fafc', INK, 1.0);
    line(ctx, -3.4, -1.2, 3.4, -1.2, '#facc15', 2.0);
    rr(ctx, -1, 0, 2, 4, 0.6, '#78350f', INK, 0.9);
    if (star >= 3) glow(ctx, 0, -10, 6, '#fde047', 0.35);
    ctx.restore();
  }

  function drawRifleman(ctx, P, time, atk, star) {
    // stout dwarf
    boots(ctx, -4, 4.5, 9, '#44403c', 5);
    // body
    ell(ctx, 0, 1, 9, 7.5, '#a16207', INK, 1.6);
    rr(ctx, -6, -3, 12, 8, 2.5, P.main, INK, 1.2);
    // belt buckle
    rr(ctx, -2, 2.5, 4, 2.4, 0.6, '#facc15', INK, 0.8);
    // head
    circ(ctx, -0.5, -8, 6.4, '#fdba74', INK, 1.5);
    // big brown beard
    shape(ctx, (c) => {
      c.moveTo(-6.2, -8);
      c.quadraticCurveTo(-7.5, 1, -1, 4.5);
      c.quadraticCurveTo(6.5, 2, 5.6, -7.5);
      c.quadraticCurveTo(2, -4.5, -0.5, -5);
      c.quadraticCurveTo(-3, -4.2, -6.2, -8);
      c.closePath();
    }, '#78350f', INK, 1.4);
    curve(ctx, -3.5, -3, -2, 1, -1.5, 3, '#92400e', 0.9);
    curve(ctx, 2.5, -3, 2, 1, 1.2, 3.2, '#92400e', 0.9);
    // eyes
    circ(ctx, -2.6, -9.2, 0.9, INK, false);
    circ(ctx, 1.8, -9.2, 0.9, INK, false);
    // hood
    shape(ctx, (c) => {
      c.moveTo(-6.6, -9);
      c.quadraticCurveTo(-6, -16.5, 0, -16.8);
      c.quadraticCurveTo(6.5, -16, 6.2, -8.5);
      c.quadraticCurveTo(3, -12, -0.5, -12.2);
      c.quadraticCurveTo(-4, -12, -6.6, -9);
      c.closePath();
    }, P.dark, INK, 1.4);
    // goggles on hood
    circ(ctx, -2.4, -13.2, 2.1, '#fde68a', INK, 1.0);
    circ(ctx, 2.2, -13.2, 2.1, '#bae6fd', INK, 1.0);
    line(ctx, -0.3, -13.2, 0.2, -13.2, INK, 1.0);
    // rifle
    ctx.save();
    ctx.translate(2, -2);
    ctx.rotate(-0.18 - atk * 0.12);
    rr(ctx, -2, -1.6, 8, 3.4, 1, '#78350f', INK, 1.2);
    rr(ctx, 5, -1.3, 16, 2.5, 0.8, '#57534e', INK, 1.2);
    rr(ctx, 18, -1.8, 3.2, 3.4, 0.6, '#a8a29e', INK, 1.0);
    // flintlock
    circ(ctx, 4, 1.6, 1.5, '#facc15', INK, 0.8);
    if (star >= 3) glow(ctx, 20, 0, 5, '#fde047', 0.3);
    muzzleFlash(ctx, 23, -0.2, 1, atk);
    ctx.restore();
  }

  function drawHumanTower(ctx, P, time, atk, star) {
    // holy circle on ground
    ctx.save();
    ctx.globalAlpha = 0.75;
    ell(ctx, 0, 8.5, 16, 5.4, 'rgba(250,204,21,0.18)', '#facc15', 1.4);
    ctx.restore();
    const runeA = time * 0.8;
    for (let i = 0; i < 4; i++) {
      const a = runeA + i * Math.PI / 2;
      star4(ctx, Math.cos(a) * 14, 8.5 + Math.sin(a) * 4.4, 1.5, '#fef08a', false);
    }
    // stone base, oblique: front + right side
    poly(ctx, [[-11, 8], [-11, -8], [8, -8], [8, 8]], '#cbd5e1', INK, 1.6);
    poly(ctx, [[8, -8], [13, -11], [13, 5], [8, 8]], '#94a3b8', INK, 1.5);
    // top slab
    poly(ctx, [[-11, -8], [-6, -11], [13, -11], [8, -8]], '#e2e8f0', INK, 1.4);
    // door
    archDoor(ctx, -2, 8, 6, 8, '#44403c');
    // upper watch room
    rr(ctx, -9, -20, 18, 11, 1.5, '#e2e8f0', INK, 1.6);
    poly(ctx, [[9, -20], [13, -22.5], [13, -12], [9, -9]], '#cbd5e1', INK, 1.3);
    // arrow slit with arrow
    rr(ctx, -2, -18, 4, 6.5, 1, '#1c1917', INK, 1.0);
    if (atk > 0.1) {
      line(ctx, 0, -15, 8 + atk * 8, -18 - atk * 2, '#fde68a', 1.4);
    }
    // gold roof
    poly(ctx, [[-12, -20], [0, -31], [12, -20]], '#facc15', INK, 1.6);
    poly(ctx, [[0, -31], [12, -20], [15, -22.5], [3, -32.5]], '#f59e0b', INK, 1.3);
    shape(ctx, (c) => { c.moveTo(-7, -21); c.lineTo(-1, -28); c.lineTo(1, -21); c.closePath(); }, '#fef08a', false);
    line(ctx, 0, -31, 0, -35, '#b45309', 1.3);
    flag(ctx, 0, -34, 1, P, time, 7);
    // team band
    rr(ctx, -9, -12, 18, 2.4, 0.6, P.main, INK, 0.9);
    drawStar2Glint(ctx, star, time, 8, -24);
  }

  function drawMortar(ctx, P, time, atk, star) {
    // carriage
    rr(ctx, -16, 1, 26, 6, 1.5, '#92400e', INK, 1.5);
    wheel(ctx, -10, 7, 5.2, '#78350f', '#facc15');
    wheel(ctx, 6, 7, 5.2, '#78350f', '#facc15');
    // brass mortar tube, angled up-right
    ctx.save();
    ctx.translate(-4, 0);
    ctx.rotate(-0.95 - atk * 0.18);
    rr(ctx, -4.5, -16, 9, 17, 2.2, '#d97706', INK, 1.6);
    rr(ctx, -3, -15, 3, 14, 1, '#fbbf24', false);
    ell(ctx, 0, -16, 5.2, 2.4, '#78350f', INK, 1.3);
    ell(ctx, 0, -16, 3.2, 1.3, '#1c1917', false);
    // bands
    rr(ctx, -4.8, -10, 9.6, 2, 0.5, '#facc15', INK, 0.9);
    rr(ctx, -4.8, -4, 9.6, 2, 0.5, '#facc15', INK, 0.9);
    if (atk > 0.2) {
      ctx.save();
      ctx.globalAlpha = atk;
      glow(ctx, 0, -20, 7, '#fb923c', 0.5);
      star4(ctx, 0, -21, 5, '#fde047', '#ea580c');
      ctx.restore();
    }
    ctx.restore();
    // dwarf gunner behind
    ell(ctx, 12, 1, 5.5, 5, P.main, INK, 1.3);
    circ(ctx, 12.5, -5.5, 4.3, '#fdba74', INK, 1.3);
    shape(ctx, (c) => {
      c.moveTo(8.6, -5);
      c.quadraticCurveTo(9, 3, 12.5, 4);
      c.quadraticCurveTo(16.5, 3, 16.4, -5);
      c.quadraticCurveTo(12.5, -2.5, 8.6, -5);
      c.closePath();
    }, '#78350f', INK, 1.2);
    // helmet
    shape(ctx, (c) => { c.arc(12.5, -7, 4.4, Math.PI, 0); c.closePath(); }, '#a8a29e', INK, 1.2);
    // loader dwarf with shell
    ell(ctx, -15, 2, 4.6, 4.4, '#b45309', INK, 1.2);
    circ(ctx, -15.5, -3.6, 3.6, '#fdba74', INK, 1.2);
    shape(ctx, (c) => { c.arc(15.5 * -1, -5, 3.6, Math.PI, 0); }, '#facc15', INK, 1.0);
    circ(ctx, -11.5, 0.5, 2.6, '#44403c', INK, 1.1);
    circ(ctx, -11.5, 0.5, 1.1, '#f97316', false);
    // team pennant
    flag(ctx, -16, -6, -1, P, time, 6);
    drawStar2Glint(ctx, star, time, 2, -18);
  }

  function gryphonWing(ctx, dir, flap, color, hi) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.rotate(-0.15 - flap * 0.55);
    shape(ctx, (c) => {
      c.moveTo(4, -2);
      c.quadraticCurveTo(12, -14 - flap * 4, 22, -10 - flap * 6);
      c.quadraticCurveTo(18, -4, 20, 1 - flap * 2);
      c.quadraticCurveTo(16, -1, 15, 3);
      c.quadraticCurveTo(11, 0, 9, 4);
      c.quadraticCurveTo(6, 1, 4, 2);
      c.closePath();
    }, color, INK, 1.5);
    curve(ctx, 8, -3, 14, -8 - flap * 3, 19, -7 - flap * 4, hi, 1.1);
    ctx.restore();
  }

  function drawGryphon(ctx, P, time, atk, star) {
    const hover = Math.sin(time * 3.2) * 1.6;
    const flap = Math.sin(time * 8);
    shadow(ctx, 0, 11, 13, 4.2, 0.22);
    ctx.save();
    ctx.translate(0, -6 + hover);
    // far wing
    gryphonWing(ctx, -1, flap, '#e7e5e4', '#ffffff');
    // tail
    shape(ctx, (c) => {
      c.moveTo(-8, 2);
      c.quadraticCurveTo(-16, 4, -18, -2);
      c.quadraticCurveTo(-14, 0, -8, -1);
      c.closePath();
    }, '#d6a15c', INK, 1.3);
    // body
    ell(ctx, -1, 1, 11, 6.5, '#e8c48a', INK, 1.6);
    ell(ctx, -2, 3, 7, 3.2, '#f5e6c8', false);
    // hind legs
    rr(ctx, -6, 5, 3, 4, 1, '#d6a15c', INK, 1.0);
    rr(ctx, 1, 5.5, 3, 3.6, 1, '#d6a15c', INK, 1.0);
    // lion chest
    ell(ctx, 6, 1, 5, 5, '#f3d7a1', INK, 1.3);
    // head eagle
    circ(ctx, 10, -5, 5.2, '#f8fafc', INK, 1.5);
    // beak
    poly(ctx, [[14, -6], [19.5, -4.2], [14, -2.4]], '#f59e0b', INK, 1.2);
    circ(ctx, 11.2, -6, 1.1, '#1d4ed8', false);
    // crest
    shape(ctx, (c) => { c.moveTo(8, -9); c.lineTo(6, -14); c.lineTo(10, -10); c.lineTo(11, -14.5); c.lineTo(12.5, -9); c.closePath(); }, '#fde68a', INK, 1.0);
    // near wing
    gryphonWing(ctx, 1, flap, '#f8fafc', '#ffffff');
    // saddle blanket team
    rr(ctx, -5, -3, 9, 4, 1.2, P.main, INK, 1.1);
    // rider dwarf
    rr(ctx, -4, -12, 7.5, 8, 2, P.main, INK, 1.3);
    circ(ctx, -0.2, -15, 4, '#fdba74', INK, 1.3);
    shape(ctx, (c) => {
      c.moveTo(-3.8, -15);
      c.quadraticCurveTo(-3, -10, -0.2, -9.2);
      c.quadraticCurveTo(3.2, -10, 3.4, -15);
      c.closePath();
    }, '#92400e', INK, 1.1);
    shape(ctx, (c) => { c.arc(-0.2, -16.2, 4.1, Math.PI, 0); c.closePath(); }, '#cbd5e1', INK, 1.1);
    // hammer raised
    ctx.save();
    ctx.translate(3, -13);
    ctx.rotate(-0.9 - atk * 0.8);
    line(ctx, 0, 2, 0, -12, '#78350f', 2.0);
    rr(ctx, -4.2, -16, 8.4, 5.2, 1, star >= 2 ? '#facc15' : '#94a3b8', INK, 1.2);
    rr(ctx, -2.6, -15, 2, 3.2, 0.4, '#e2e8f0', false);
    // blue arcs
    if (atk > 0.05 || star >= 3) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(4, -15);
      ctx.lineTo(7, -18);
      ctx.lineTo(5.5, -19);
      ctx.lineTo(9, -22);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(-7, -17);
      ctx.lineTo(-5.5, -18.5);
      ctx.lineTo(-8, -21);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // =====================================================================
  // ORC
  // =====================================================================

  function drawOrcMine(ctx, P, time, atk, star) {
    // rock
    shape(ctx, (c) => {
      c.moveTo(-17, 8);
      c.lineTo(-15, -6);
      c.lineTo(-6, -12);
      c.lineTo(6, -11);
      c.lineTo(13, -4);
      c.lineTo(15, 8);
      c.closePath();
    }, '#57534e', INK, 1.6);
    archDoor(ctx, -2, 8, 12, 12, '#1c1917');
    goldOre(ctx, -3, 3, 0.85);
    goldOre(ctx, 1, 4.5, 0.6);
    // red hide canopy
    shape(ctx, (c) => {
      c.moveTo(-16, -4);
      c.lineTo(-10, -16);
      c.lineTo(8, -17);
      c.lineTo(14, -5);
      c.quadraticCurveTo(6, -8, 0, -6);
      c.quadraticCurveTo(-8, -8, -16, -4);
      c.closePath();
    }, '#b91c1c', INK, 1.5);
    poly(ctx, [[-10, -16], [-6, -20], [-4, -15]], '#f5f5f4', INK, 1.0);
    poly(ctx, [[6, -17], [9, -21], [10, -15.5]], '#f5f5f4', INK, 1.0);
    // spikes on poles
    line(ctx, -14, 6, -13, -8, '#78350f', 2);
    line(ctx, 10, 6, 11, -8, '#78350f', 2);
    // gold pile
    goldOre(ctx, -14, 6, 0.9);
    goldOre(ctx, -11, 7, 0.7);
    // peon
    rr(ctx, 8, -1, 8, 8.5, 2, '#4d7c0f', INK, 1.3);
    rr(ctx, 8.5, -0.5, 7, 3, 1, P.main, false);
    circ(ctx, 12, -5, 4.3, '#65a30d', INK, 1.3);
    poly(ctx, [[9.4, -3.6], [8.2, -1.2], [10.6, -3]], '#fef3c7', INK, 0.8);
    poly(ctx, [[14.4, -3.6], [15.6, -1.2], [13.2, -3]], '#fef3c7', INK, 0.8);
    circ(ctx, 10.6, -6, 0.7, INK, false);
    circ(ctx, 13.4, -6, 0.7, INK, false);
    drawPick(ctx, 8.5, 0, pickSwing(time, atk) + 0.2, 10);
    drawStar2Glint(ctx, star, time, 0, -18);
  }

  function drawGrunt(ctx, P, time, atk, star) {
    boots(ctx, -4.5, 4.5, 9.2, '#44403c', 5.2);
    // bulky body
    rr(ctx, -9, -6, 18, 14, 4, '#4d7c0f', INK, 1.7);
    // chest strap
    line(ctx, -7, -4, 6, 6, '#78350f', 2.2);
    rr(ctx, -4, 2, 8, 3, 1, P.main, INK, 1.0);
    // spiked shoulders
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ell(ctx, 9, -5, 5, 3.6, '#292524', INK, 1.4);
      poly(ctx, [[7, -7], [9.5, -13], [11, -6.5]], '#d6d3d1', INK, 1.1);
      poly(ctx, [[10.5, -6], [14, -10], [12.5, -4]], '#a8a29e', INK, 1.0);
      ctx.restore();
    }
    // head
    ell(ctx, 0, -11, 7, 6.2, '#65a30d', INK, 1.6);
    // brow
    line(ctx, -4.5, -13, -1.5, -12, INK, 1.2);
    line(ctx, 4.5, -13, 1.5, -12, INK, 1.2);
    circ(ctx, -2.8, -11.4, 1.1, '#fef08a', false);
    circ(ctx, 2.8, -11.4, 1.1, '#fef08a', false);
    circ(ctx, -2.6, -11.3, 0.5, INK, false);
    circ(ctx, 3.0, -11.3, 0.5, INK, false);
    // tusks
    poly(ctx, [[-4.2, -8], [-5.6, -3.2], [-2.4, -7.2]], '#fef3c7', INK, 1.0);
    poly(ctx, [[4.2, -8], [5.6, -3.2], [2.4, -7.2]], '#fef3c7', INK, 1.0);
    // topknot
    shape(ctx, (c) => { c.moveTo(-2, -16); c.quadraticCurveTo(0, -21, 3, -16.5); c.closePath(); }, '#1c1917', INK, 1.0);
    // two-handed crimson axe
    ctx.save();
    ctx.translate(9, 0);
    ctx.rotate(-0.35 - atk * 1.25);
    line(ctx, 0, 8, 0, -16, '#78350f', 2.3);
    shape(ctx, (c) => {
      c.moveTo(0, -16);
      c.quadraticCurveTo(9, -18, 10, -10);
      c.quadraticCurveTo(6, -9, 0, -8);
      c.closePath();
    }, '#dc2626', INK, 1.3);
    shape(ctx, (c) => {
      c.moveTo(0, -16);
      c.quadraticCurveTo(-8, -18, -9, -10);
      c.quadraticCurveTo(-5, -9, 0, -8);
      c.closePath();
    }, '#b91c1c', INK, 1.3);
    if (star >= 3) glow(ctx, 0, -13, 7, '#fca5a5', 0.35);
    ctx.restore();
  }

  function drawRaider(ctx, P, time, atk, star) {
    const run = Math.sin(time * 7) * 1.2;
    // wolf body
    ell(ctx, -1, 2 + run * 0.2, 13, 6, '#44403c', INK, 1.6);
    ell(ctx, -2, 4, 8, 3, '#57534e', false);
    // legs
    rr(ctx, -10, 5, 3, 5 + run * 0.4, 1, '#292524', INK, 1.1);
    rr(ctx, -4, 6, 3, 4.4 - run * 0.3, 1, '#292524', INK, 1.1);
    rr(ctx, 3, 5.5, 3, 4.6 + run * 0.3, 1, '#292524', INK, 1.1);
    rr(ctx, 8, 5, 3, 5 - run * 0.3, 1, '#1c1917', INK, 1.1);
    // tail
    shape(ctx, (c) => {
      c.moveTo(-12, 0);
      c.quadraticCurveTo(-20, -2 + run, -18, -8);
      c.quadraticCurveTo(-15, -3, -11, -1);
      c.closePath();
    }, '#292524', INK, 1.3);
    // wolf head
    ell(ctx, 12, -2, 6.2, 4.6, '#3f3f46', INK, 1.5);
    // snout open
    shape(ctx, (c) => {
      c.moveTo(15, -3);
      c.lineTo(21, -1.5 + atk * 1.2);
      c.lineTo(15.5, 1.5);
      c.closePath();
    }, '#27272a', INK, 1.2);
    poly(ctx, [[16.5, -1], [18.2, 1.6], [17.2, -0.2]], '#fef3c7', false);
    poly(ctx, [[18.4, -1.4], [19.6, 0.6], [19, -1]], '#fef3c7', false);
    // ears
    poly(ctx, [[9, -5], [8, -11], [12, -6]], '#292524', INK, 1.1);
    poly(ctx, [[13, -6], [15, -11.5], [16, -5.5]], '#292524', INK, 1.1);
    circ(ctx, 13.5, -3.2, 1.0, '#facc15', false);
    // saddle
    rr(ctx, -6, -3, 10, 4, 1, P.main, INK, 1.1);
    // rider
    rr(ctx, -4, -12, 8, 9, 2, '#4d7c0f', INK, 1.4);
    rr(ctx, -3.5, -8, 7, 2.4, 0.6, P.main, false);
    circ(ctx, 0, -15, 4.6, '#65a30d', INK, 1.4);
    poly(ctx, [[-2.6, -13], [-3.6, -10], [-1.4, -12.4]], '#fef3c7', INK, 0.8);
    poly(ctx, [[2.6, -13], [3.6, -10], [1.4, -12.4]], '#fef3c7', INK, 0.8);
    circ(ctx, -1.6, -15.6, 0.7, INK, false);
    circ(ctx, 1.6, -15.6, 0.7, INK, false);
    // saber
    ctx.save();
    ctx.translate(5, -10);
    ctx.rotate(-0.8 - atk * 1.0);
    shape(ctx, (c) => {
      c.moveTo(0, 0);
      c.quadraticCurveTo(3, -8, 1, -14);
      c.quadraticCurveTo(5, -8, 2.2, 0);
      c.closePath();
    }, '#e2e8f0', INK, 1.1);
    ctx.restore();
    // net
    ctx.save();
    ctx.translate(-8, -9);
    ctx.rotate(0.4 + atk * 0.8);
    circ(ctx, 0, 0, 4.2, 'rgba(217,119,6,0.25)', '#d97706', 1.2);
    line(ctx, -3, -2, 3, 2, '#d97706', 0.8);
    line(ctx, -3, 2, 3, -2, '#d97706', 0.8);
    line(ctx, 0, -4, 0, 4, '#d97706', 0.8);
    ctx.restore();
  }

  function drawHeadhunter(ctx, P, time, atk, star) {
    // long legs
    rr(ctx, -4, 2, 3, 7, 1, '#0f766e', INK, 1.1);
    rr(ctx, 1.5, 2, 3, 7, 1, '#0f766e', INK, 1.1);
    boots(ctx, -2.6, 3, 9.4, '#78350f', 4);
    // slim torso
    rr(ctx, -5, -8, 10, 12, 3, '#14b8a6', INK, 1.5);
    rr(ctx, -4.5, -2, 9, 3, 0.8, P.main, INK, 0.9);
    // arms
    line(ctx, -4, -5, -8, 0, '#0f766e', 2.4);
    // head
    ell(ctx, 0, -13, 5, 5.4, '#2dd4bf', INK, 1.5);
    // long ears
    poly(ctx, [[-4.5, -14], [-10, -17], [-4, -11.5]], '#2dd4bf', INK, 1.1);
    poly(ctx, [[4.5, -14], [10, -17], [4, -11.5]], '#2dd4bf', INK, 1.1);
    circ(ctx, -1.8, -13.4, 0.8, INK, false);
    circ(ctx, 1.8, -13.4, 0.8, INK, false);
    // tusks small
    poly(ctx, [[-2.4, -10], [-3, -7.4], [-1.2, -9.6]], '#fef3c7', INK, 0.8);
    poly(ctx, [[2.4, -10], [3, -7.4], [1.2, -9.6]], '#fef3c7', INK, 0.8);
    // tall red mohawk
    shape(ctx, (c) => {
      c.moveTo(-2.2, -17);
      c.quadraticCurveTo(-3.5, -26, 0, -28);
      c.quadraticCurveTo(4.5, -25, 2.4, -17);
      c.quadraticCurveTo(0, -18.5, -2.2, -17);
      c.closePath();
    }, '#ef4444', INK, 1.3);
    curve(ctx, 0, -18, 0.6, -23, 0.2, -26.5, '#fca5a5', 1.0);
    // spear throw
    ctx.save();
    ctx.translate(4, -6);
    ctx.rotate(-0.5 - atk * 0.7);
    line(ctx, -8, 4, 16, -6, '#a16207', 1.8);
    poly(ctx, [[16, -6], [21, -8.2], [17.2, -3.6]], '#e7e5e4', INK, 1.0);
    // feather
    poly(ctx, [[-6, 3], [-9, 1], [-7, 5]], P.light, INK, 0.8);
    ctx.restore();
  }

  function drawTotem(ctx, P, time, atk, star) {
    // base stones
    ell(ctx, 0, 8, 12, 3.6, '#78716c', INK, 1.3);
    // pole
    rr(ctx, -6, -22, 12, 30, 2, '#92400e', INK, 1.6);
    rr(ctx, -4.4, -20, 2.2, 26, 1, '#b45309', false);
    // carved wolf/bull face
    ell(ctx, 0, -8, 5.2, 4.6, '#a16207', INK, 1.2);
    // horns
    shape(ctx, (c) => { c.moveTo(-4, -11); c.quadraticCurveTo(-11, -14, -9, -8); c.quadraticCurveTo(-6, -9, -4, -8); c.closePath(); }, '#fef3c7', INK, 1.1);
    shape(ctx, (c) => { c.moveTo(4, -11); c.quadraticCurveTo(11, -14, 9, -8); c.quadraticCurveTo(6, -9, 4, -8); c.closePath(); }, '#fef3c7', INK, 1.1);
    glowEyes(ctx, 0, -9, 2.2, 1.0, '#fde047');
    poly(ctx, [[-1.6, -6.5], [0, -4.6], [1.6, -6.5]], '#1c1917', false);
    // lower carving band
    rr(ctx, -6, 0, 12, 3, 0.6, P.main, INK, 1.0);
    // feathers and hide
    shape(ctx, (c) => { c.moveTo(-6, -16); c.quadraticCurveTo(-12, -14, -11, -8); c.quadraticCurveTo(-8, -12, -6, -12); c.closePath(); }, '#f97316', INK, 1.0);
    shape(ctx, (c) => { c.moveTo(6, -16); c.quadraticCurveTo(12, -13, 10.5, -7); c.quadraticCurveTo(8, -11, 6, -12); c.closePath(); }, '#facc15', INK, 1.0);
    ell(ctx, 0, -18, 6.5, 2.2, '#78350f', INK, 1.1);
    // top skull / lightning
    circ(ctx, 0, -24, 4.2, '#e7e5e4', INK, 1.3);
    circ(ctx, -1.5, -24.4, 0.9, INK, false);
    circ(ctx, 1.5, -24.4, 0.9, INK, false);
    const zap = Math.sin(time * 14) * 1.5;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2, -28);
    ctx.lineTo(1 + zap, -32);
    ctx.lineTo(-1, -33);
    ctx.lineTo(2, -38 + zap);
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(3, -27);
    ctx.lineTo(6, -31);
    ctx.lineTo(4.5, -32);
    ctx.lineTo(7.5, -36);
    ctx.stroke();
    glow(ctx, 0, -33, 6, '#fde047', 0.28 + atk * 0.3);
    drawStar2Glint(ctx, star, time, 8, -20);
  }

  function drawCatapult(ctx, P, time, atk, star) {
    // chassis
    rr(ctx, -16, 0, 30, 6.5, 1.5, '#78350f', INK, 1.6);
    rr(ctx, -14, 1.2, 26, 2, 0.6, '#a16207', false);
    wheel(ctx, -10, 7.2, 5.4, '#44403c', '#a8a29e');
    wheel(ctx, 9, 7.2, 5.4, '#44403c', '#a8a29e');
    // iron bands
    rr(ctx, -15, 2.6, 3, 3.4, 0.4, '#57534e', INK, 0.8);
    rr(ctx, 10, 2.6, 3, 3.4, 0.4, '#57534e', INK, 0.8);
    // A frame
    line(ctx, -6, 1, -1, -12, '#92400e', 2.4);
    line(ctx, 6, 1, -1, -12, '#92400e', 2.4);
    // throwing arm
    ctx.save();
    ctx.translate(-1, -11);
    ctx.rotate(-0.85 + atk * 1.35);
    line(ctx, 0, 6, 0, -16, '#a16207', 2.6);
    // basket
    shape(ctx, (c) => {
      c.moveTo(-4.5, -16);
      c.lineTo(4.5, -16);
      c.lineTo(3.2, -20);
      c.lineTo(-3.2, -20);
      c.closePath();
    }, '#78350f', INK, 1.2);
    // burning rock
    circ(ctx, 0, -21.5, 3.4, '#44403c', INK, 1.1);
    glow(ctx, 0, -23, 5, '#f97316', 0.45);
    shape(ctx, (c) => {
      c.moveTo(-2, -23);
      c.quadraticCurveTo(0, -28, 2.2, -23);
      c.closePath();
    }, '#fde047', false);
    // counterweight
    circ(ctx, 0, 7, 3.2, '#57534e', INK, 1.2);
    ctx.restore();
    flag(ctx, -15, -1, -1, P, time, 7);
    drawStar2Glint(ctx, star, time, 12, -6);
  }


  // =====================================================================
  // NIGHT ELF
  // =====================================================================

  function wispOrb(ctx, x, y, time, phase) {
    const yy = y + Math.sin(time * 3 + phase) * 1.6;
    glow(ctx, x, yy, 5, '#a5f3fc', 0.45);
    circ(ctx, x, yy, 2.5, '#ecfeff', '#67e8f9', 0.9);
    circ(ctx, x - 0.6, yy - 0.6, 0.7, '#ffffff', false);
  }

  function drawNeMine(ctx, P, time, atk, star) {
    // living roots
    curve(ctx, -2, 4, -12, 8, -18, 9, '#6b4226', 3);
    curve(ctx, 2, 4, 12, 8, 18, 9, '#6b4226', 3);
    curve(ctx, 0, 6, -4, 10, -8, 11, '#7c4a24', 2);
    // root mound
    shape(ctx, (c) => {
      c.moveTo(-14, 8);
      c.quadraticCurveTo(-16, -6, -4, -12);
      c.quadraticCurveTo(10, -14, 14, -2);
      c.quadraticCurveTo(15, 6, 12, 8);
      c.closePath();
    }, '#7c4a24', INK, 1.6);
    // glowing vines
    curve(ctx, -12, 4, -10, -6, -2, -10, '#4ade80', 1.6);
    curve(ctx, 10, 5, 12, -4, 4, -11, '#86efac', 1.5);
    // gold hollow
    archDoor(ctx, 0, 8, 12, 12, '#1c1917');
    glow(ctx, 0, 2, 6, '#facc15', 0.4);
    goldOre(ctx, -2, 3, 0.9);
    goldOre(ctx, 3, 4, 0.7);
    // moon rune
    crescent(ctx, 0, -8, 3.4, '#fef08a', '#a16207');
    // leaves on top
    ell(ctx, -8, -12, 5, 3, '#22c55e', INK, 1.1, -0.4);
    ell(ctx, 8, -12.5, 5, 3, '#4ade80', INK, 1.1, 0.4);
    // team band
    rr(ctx, -6, 5.5, 12, 2, 0.6, P.main, false);
    // orbiting wisps
    for (let i = 0; i < 3; i++) {
      const a = time * 1.8 + i * TAU / 3;
      wispOrb(ctx, Math.cos(a) * 16, -6 + Math.sin(a) * 6, time, i);
    }
    drawStar2Glint(ctx, star, time, 10, -14);
  }

  function drawTreant(ctx, P, time, atk, star) {
    const sw = atk;
    // root feet
    curve(ctx, -4, 5, -8, 8, -11, 9, '#6b4226', 2.6);
    curve(ctx, 4, 5, 8, 8, 11, 9, '#6b4226', 2.6);
    rr(ctx, -5, 4, 3.4, 5, 1, '#6b4226', INK, 1.1);
    rr(ctx, 2, 4, 3.4, 5, 1, '#6b4226', INK, 1.1);
    // stout bark body
    shape(ctx, (c) => {
      c.moveTo(-10, 6);
      c.quadraticCurveTo(-12, -6, -8, -12);
      c.lineTo(8, -12);
      c.quadraticCurveTo(12, -6, 10, 6);
      c.closePath();
    }, '#8b5a2b', INK, 1.7);
    curve(ctx, -4, -8, -5, -1, -3, 5, '#6b4226', 1.1);
    curve(ctx, 4, -7, 5, 0, 3, 5, '#6b4226', 1.1);
    // team sash
    rr(ctx, -8, 0, 16, 2.6, 0.8, P.main, INK, 0.9);
    // face
    glowEyes(ctx, 0, -6, 3, 1.4, '#4ade80');
    curve(ctx, -2.5, -2, 0, -0.4, 2.5, -2, INK, 1.1);
    // leaf crown
    ell(ctx, -7, -14, 5.5, 3.4, '#22c55e', INK, 1.2, -0.5);
    ell(ctx, 7, -14, 5.5, 3.4, '#16a34a', INK, 1.2, 0.5);
    ell(ctx, 0, -16.5, 6, 4, '#4ade80', INK, 1.2);
    ell(ctx, -1.5, -17.5, 2.2, 1.4, '#bbf7d0', false);
    // root fists
    ctx.save();
    ctx.translate(-11, -2);
    ctx.rotate(-0.3 - sw * 0.9);
    ell(ctx, -2, 2, 4.2, 3.6, '#7c4a24', INK, 1.3);
    curve(ctx, 1, 0, -2, -4, 2, -1, '#6b4226', 1.4);
    ctx.restore();
    ctx.save();
    ctx.translate(11, -1);
    ctx.rotate(0.2 + sw * 1.1);
    ell(ctx, 3, 1, 4.6, 4, '#7c4a24', INK, 1.3);
    ctx.restore();
    drawStar2Glint(ctx, star, time, 9, -16);
  }

  function drawArcher(ctx, P, time, atk, star) {
    cape(ctx, P, -2, -8, 7, 13, Math.sin(time * 3.2) * 0.7);
    boots(ctx, -3, 3.2, 9, '#4c1d95', 3.8);
    // slim body
    rr(ctx, -5, -6, 10, 12, 3, '#7c3aed', INK, 1.5);
    rr(ctx, -4, -1, 8, 2.4, 0.6, P.main, false);
    // head
    circ(ctx, 0.5, -11, 5.2, '#a78bfa', INK, 1.5);
    // long ears
    poly(ctx, [[-4, -12], [-12, -16], [-4.5, -9]], '#a78bfa', INK, 1.1);
    poly(ctx, [[5, -12], [13, -16.5], [5.5, -9]], '#a78bfa', INK, 1.1);
    // silver hair
    shape(ctx, (c) => {
      c.moveTo(-4.5, -13);
      c.quadraticCurveTo(-7, -6, -5, -1);
      c.quadraticCurveTo(-3, -6, -2, -12);
      c.closePath();
    }, '#e2e8f0', INK, 1.0);
    // hood
    shape(ctx, (c) => {
      c.moveTo(-5.4, -12);
      c.quadraticCurveTo(-4, -19, 1, -19.2);
      c.quadraticCurveTo(6.5, -18, 5.6, -11.5);
      c.quadraticCurveTo(2, -15, -1, -14.6);
      c.quadraticCurveTo(-3.5, -14, -5.4, -12);
      c.closePath();
    }, '#5b21b6', INK, 1.3);
    eyes(ctx, 0.6, -11, 1.8, 1.15, '#1e1b4b');
    // moon bow
    ctx.save();
    ctx.translate(8, -4);
    const pull = atk * 3;
    shape(ctx, (c) => {
      c.arc(0, 0, 11, -Math.PI * 0.62, Math.PI * 0.62);
      c.arc(2.2, 0, 8.6, Math.PI * 0.55, -Math.PI * 0.55, true);
      c.closePath();
    }, '#e0f2fe', '#38bdf8', 1.2);
    line(ctx, 0 + Math.cos(-Math.PI * 0.62) * 11, Math.sin(-Math.PI * 0.62) * 11, -3 - pull, 0, '#f8fafc', 0.9);
    line(ctx, -3 - pull, 0, 0 + Math.cos(Math.PI * 0.62) * 11, Math.sin(Math.PI * 0.62) * 11, '#f8fafc', 0.9);
    if (atk > 0.05) line(ctx, -3 - pull, 0, 10, 0, '#fde68a', 1.2);
    glow(ctx, 1, 0, 6, '#bae6fd', 0.22);
    ctx.restore();
    drawStar2Glint(ctx, star, time, -8, -16);
  }

  function drawHuntress(ctx, P, time, atk, star) {
    const gait = Math.sin(time * 6) * 0.8;
    // panther body
    ell(ctx, -1, 2, 13, 5.4, '#1c1917', INK, 1.6);
    ell(ctx, 0, 3.4, 8, 2.4, '#292524', false);
    // legs
    rr(ctx, -10, 5, 2.8, 4.6 + gait * 0.4, 1, '#1c1917', INK, 1.0);
    rr(ctx, -4, 5.5, 2.6, 4.2 - gait * 0.3, 1, '#0c0a09', INK, 1.0);
    rr(ctx, 3, 5.4, 2.6, 4.2 + gait * 0.3, 1, '#1c1917', INK, 1.0);
    rr(ctx, 8, 5, 2.8, 4.6 - gait * 0.3, 1, '#0c0a09', INK, 1.0);
    // tail
    shape(ctx, (c) => {
      c.moveTo(-12, 0);
      c.quadraticCurveTo(-20, -1, -18, -8 + gait);
      c.quadraticCurveTo(-16, -3, -12, -1);
      c.closePath();
    }, '#1c1917', INK, 1.2);
    // head
    ell(ctx, 12, -1, 5.4, 4.2, '#1c1917', INK, 1.4);
    poly(ctx, [[9, -4], [8.5, -9], [12, -5]], '#1c1917', INK, 1.0);
    poly(ctx, [[13.5, -4.5], [16, -9], [16.5, -4]], '#1c1917', INK, 1.0);
    glowEyes(ctx, 13.2, -1.6, 1.7, 0.9, '#facc15');
    poly(ctx, [[16.5, -0.4], [19, 0.4], [16.2, 1.2]], '#44403c', INK, 0.8);
    // saddle
    rr(ctx, -5, -2.5, 9, 3.2, 1, P.main, INK, 1.0);
    // rider
    rr(ctx, -3.5, -12, 7.5, 9, 2, '#7c3aed', INK, 1.3);
    circ(ctx, 0.4, -15, 4.2, '#a78bfa', INK, 1.3);
    poly(ctx, [[-3, -16], [-9, -19], [-3.2, -13.5]], '#a78bfa', INK, 1.0);
    poly(ctx, [[3.6, -16], [9.5, -19.5], [4, -13.5]], '#a78bfa', INK, 1.0);
    shape(ctx, (c) => {
      c.moveTo(-3.6, -16.5);
      c.quadraticCurveTo(-1, -21, 3, -17);
      c.quadraticCurveTo(0, -18.4, -3.6, -16.5);
      c.closePath();
    }, '#e2e8f0', INK, 1.0);
    eyes(ctx, 0.5, -15, 1.5, 0.9, '#1e1b4b');
    // triple moon glaive
    ctx.save();
    ctx.translate(7, -12);
    ctx.rotate(time * (atk > 0.05 ? 8 : 1.6));
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(i * TAU / 3);
      shape(ctx, (c) => {
        c.moveTo(0, -1.2);
        c.quadraticCurveTo(6, -4.5, 9, -1);
        c.quadraticCurveTo(5, -0.2, 0, 1.2);
        c.closePath();
      }, '#e2e8f0', '#64748b', 1.0);
      ctx.restore();
    }
    circ(ctx, 0, 0, 1.6, '#f8fafc', INK, 0.8);
    ctx.restore();
    if (star >= 3) glow(ctx, 7, -12, 8, '#e0f2fe', 0.25);
  }

  function drawAncient(ctx, P, time, atk, star) {
    const sw = Math.sin(atk * Math.PI);
    curve(ctx, -4, 6, -12, 10, -17, 11, '#6b4226', 3);
    curve(ctx, 4, 6, 12, 10, 17, 11, '#6b4226', 3);
    // trunk
    shape(ctx, (c) => {
      c.moveTo(-10, 10);
      c.quadraticCurveTo(-8, -6, -7, -18);
      c.lineTo(7, -18);
      c.quadraticCurveTo(8, -6, 10, 10);
      c.closePath();
    }, '#7c4a24', INK, 1.7);
    // glowing face
    glowEyes(ctx, 0, -8, 2.8, 1.3, '#a5f3fc');
    archDoor(ctx, 0, 10, 7, 8, '#3f2a1a');
    rr(ctx, -7, 0, 14, 2.4, 0.6, P.main, INK, 0.9);
    // canopy purple / silver green
    canopyBlob(ctx, -11, -20, 8.5, '#6d28d9');
    canopyBlob(ctx, 11, -20, 8.5, '#7c3aed');
    canopyBlob(ctx, -4, -27, 8.5, '#a78bfa');
    canopyBlob(ctx, 6, -26, 8, '#86efac');
    canopyBlob(ctx, 0, -22, 9, '#8b5cf6');
    crescent(ctx, 0, -28, 3.2, '#fef08a', '#a16207');
    // throwing arm
    ctx.save();
    ctx.translate(8, -12);
    ctx.rotate(-0.6 + sw * 1.4);
    shape(ctx, (c) => {
      c.moveTo(0, -2.4);
      c.quadraticCurveTo(8, -5, 14, -2);
      c.quadraticCurveTo(9, 3, 0, 2.4);
      c.closePath();
    }, '#7c4a24', INK, 1.3);
    glow(ctx, 16, -2, 6, '#c4b5fd', 0.45);
    circ(ctx, 16, -2, 4, '#a78bfa', '#6d28d9', 1.2);
    circ(ctx, 14.8, -3.2, 1.3, '#ede9fe', false);
    ctx.restore();
    // other arm
    shape(ctx, (c) => {
      c.moveTo(-7, -12);
      c.quadraticCurveTo(-14, -10, -16, -4);
      c.quadraticCurveTo(-12, -8, -7, -8);
      c.closePath();
    }, '#6b4226', INK, 1.2);
  }

  function drawGlaiveThrower(ctx, P, time, atk, star) {
    // elegant wooden chassis
    rr(ctx, -16, 1, 30, 5.5, 2, '#a16207', INK, 1.5);
    rr(ctx, -14, 2, 26, 1.6, 0.5, '#facc15', false);
    wheel(ctx, -10, 7, 4.6, '#b45309', '#fde68a');
    wheel(ctx, 9, 7, 4.6, '#b45309', '#fde68a');
    // gold rims already via hub
    // crescent bow arms
    shape(ctx, (c) => {
      c.moveTo(-2, -2);
      c.quadraticCurveTo(-16, -8, -14, -20);
      c.quadraticCurveTo(-8, -12, -1, -6);
      c.closePath();
    }, '#d6a15c', INK, 1.4);
    shape(ctx, (c) => {
      c.moveTo(4, -2);
      c.quadraticCurveTo(18, -8, 16, -20);
      c.quadraticCurveTo(10, -12, 3, -6);
      c.closePath();
    }, '#e8c48a', INK, 1.4);
    curve(ctx, -13, -18, 0, -14, 15, -18, '#f8fafc', 1.1);
    // giant spinning moon blade
    ctx.save();
    ctx.translate(1, -12);
    ctx.rotate(time * 3.2 + atk * 4);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(i * TAU / 3);
      shape(ctx, (c) => {
        c.moveTo(1, -1.6);
        c.quadraticCurveTo(8, -6, 12, -1.5);
        c.quadraticCurveTo(7, 0.4, 1.5, 1.8);
        c.closePath();
      }, '#f1f5f9', '#64748b', 1.1);
      ctx.restore();
    }
    circ(ctx, 0, 0, 2.4, '#fde68a', INK, 1.0);
    ctx.restore();
    glow(ctx, 1, -12, 9, '#e0f2fe', 0.22);
    flag(ctx, -15, 0, -1, P, time, 6);
    drawStar2Glint(ctx, star, time, 14, -8);
  }

  // =====================================================================
  // UNDEAD
  // =====================================================================

  function drawUdMine(ctx, P, time, atk, star) {
    // corrupted pit
    shape(ctx, (c) => {
      c.moveTo(-17, 8);
      c.quadraticCurveTo(-16, -8, -2, -12);
      c.quadraticCurveTo(12, -12, 16, -2);
      c.lineTo(17, 8);
      c.closePath();
    }, '#3b0764', INK, 1.6);
    ell(ctx, -1, 4, 9, 5, '#1e1b4b', INK, 1.3);
    glow(ctx, -1, 3, 6, '#a855f7', 0.35);
    goldOre(ctx, -3, 3, 0.8);
    goldOre(ctx, 2, 4, 0.65);
    // bone stakes
    poly(ctx, [[-15, 6], [-17, -8], [-13, -6], [-12, 6]], '#e7e5e4', INK, 1.1);
    poly(ctx, [[13, 6], [16, -7], [12, -5]], '#e7e5e4', INK, 1.1);
    // floating runes
    for (let i = 0; i < 3; i++) {
      const a = time * 1.4 + i * 2.1;
      const rx = -6 + i * 6 + Math.sin(a) * 1.5;
      const ry = -16 + Math.cos(a) * 2 - i;
      star4(ctx, rx, ry, 2.3, '#4ade80', '#166534');
    }
    // acolyte
    shape(ctx, (c) => {
      c.moveTo(8, 8);
      c.quadraticCurveTo(7, -4, 12, -8);
      c.quadraticCurveTo(17, -4, 16.5, 8);
      c.closePath();
    }, '#6b21a8', INK, 1.4);
    shape(ctx, (c) => {
      c.moveTo(8.5, -4);
      c.quadraticCurveTo(12, -12, 15.6, -4);
      c.quadraticCurveTo(12, -6, 8.5, -4);
      c.closePath();
    }, '#581c87', INK, 1.2);
    glowEyes(ctx, 12, -5.5, 1.6, 0.8, '#4ade80');
    rr(ctx, 9, 1, 7, 2, 0.5, P.main, false);
    // casting hands
    const cast = Math.sin(time * 4) * 1.2;
    circ(ctx, 7.5, -1 + cast, 1.6, '#c4b5fd', INK, 0.8);
    glow(ctx, 6, -2 + cast, 4, '#a855f7', 0.35 + atk * 0.2);
    drawStar2Glint(ctx, star, time, -12, -10);
  }

  function drawGhoul(ctx, P, time, atk, star) {
    const lunge = atk * 3;
    ctx.save();
    ctx.translate(lunge, atk * 1.2);
    ctx.rotate(0.18 + atk * 0.15);
    // hunched body
    shape(ctx, (c) => {
      c.moveTo(-8, 7);
      c.quadraticCurveTo(-12, -2, -6, -8);
      c.quadraticCurveTo(2, -14, 8, -8);
      c.quadraticCurveTo(10, -2, 6, 7);
      c.closePath();
    }, '#84a37a', INK, 1.6);
    // exposed spine
    for (let i = 0; i < 4; i++) {
      circ(ctx, -6 + i * 0.4, -6 + i * 3.2, 1.3, '#e7e5e4', INK, 0.8);
    }
    // team rag
    rr(ctx, -4, 1, 8, 2.4, 0.6, P.main, INK, 0.8);
    // head low
    ell(ctx, 6, -8, 5, 4.2, '#9caf88', INK, 1.4);
    glowEyes(ctx, 7, -8.6, 1.8, 0.9, '#f87171');
    // jaw
    line(ctx, 5, -5.5, 10, -5, INK, 1.0);
    // legs
    rr(ctx, -6, 5, 3, 4.5, 1, '#6b7f62', INK, 1.0);
    rr(ctx, 1, 5.5, 3, 4, 1, '#6b7f62', INK, 1.0);
    // long crimson claws
    ctx.save();
    ctx.translate(8, -2);
    ctx.rotate(-0.4 - atk * 0.8);
    for (let i = 0; i < 3; i++) {
      shape(ctx, (c) => {
        c.moveTo(0, i * 1.6 - 1);
        c.quadraticCurveTo(7, i * 1.8 - 3, 11, i * 1.5 - 1);
        c.quadraticCurveTo(6, i * 1.6 + 1, 0, i * 1.6 + 0.6);
        c.closePath();
      }, '#ef4444', INK, 0.9);
    }
    ctx.restore();
    ctx.save();
    ctx.translate(-2, 1);
    ctx.rotate(0.6 + atk * 0.5);
    for (let i = 0; i < 3; i++) {
      line(ctx, 0, i * 1.4, 7, i * 1.4 + 2, '#dc2626', 1.3);
    }
    ctx.restore();
    ctx.restore();
  }

  function drawFiend(ctx, P, time, atk, star) {
    const step = Math.sin(time * 6);
    // legs six
    const legs = [
      [-8, -1, -16, 6, step],
      [-4, 1, -12, 9, -step],
      [2, 1, 6, 9, step],
      [6, 0, 14, 7, -step],
      [-6, -3, -15, -2, -step],
      [5, -3, 15, -4, step]
    ];
    for (const [x1, y1, x2, y2, s] of legs) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 4, x2, y2 + s * 0.8);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.strokeStyle = '#581c87';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    // abdomen venom sac
    ell(ctx, -7, -2, 8, 6.2, '#4c1d95', INK, 1.5);
    glow(ctx, -8, -3, 5, '#2dd4bf', 0.4);
    ell(ctx, -8, -3, 4.2, 3.2, '#2dd4bf', '#115e59', 1.0);
    circ(ctx, -9, -4, 1.2, '#ccfbf1', false);
    // cephalothorax
    ell(ctx, 5, 0, 7, 5.2, '#3b0764', INK, 1.5);
    // carapace highlight
    ell(ctx, 4, -2, 3.5, 1.6, '#6b21a8', false);
    // mandibles
    shape(ctx, (c) => { c.moveTo(10, -1); c.quadraticCurveTo(16, -4, 17, 1); c.quadraticCurveTo(13, 0, 10, 1); c.closePath(); }, '#e7e5e4', INK, 1.0);
    shape(ctx, (c) => { c.moveTo(10, 2); c.quadraticCurveTo(16, 5, 15, 7); c.quadraticCurveTo(12, 4, 9.5, 3); c.closePath(); }, '#e7e5e4', INK, 1.0);
    glowEyes(ctx, 8, -1.5, 1.6, 0.8, '#f87171');
    // team mark
    circ(ctx, 3, 1, 1.6, P.main, INK, 0.8);
    if (atk > 0.15) {
      ctx.save();
      ctx.globalAlpha = atk;
      circ(ctx, 18, 2, 2.2, '#2dd4bf', '#115e59', 0.8);
      ctx.restore();
    }
    drawStar2Glint(ctx, star, time, -12, -8);
  }

  function drawZiggurat(ctx, P, time, atk, star) {
    const bob = Math.sin(time * 2.6) * 1.3;
    // stepped obsidian pyramid
    poly(ctx, [[-16, 9], [-12, 3], [12, 3], [16, 9], [0, 12]], '#312e81', INK, 1.5);
    poly(ctx, [[-12, 3], [-8, -4], [8, -4], [12, 3], [0, 6]], '#1e1b4b', INK, 1.5);
    poly(ctx, [[-8, -4], [0, -14], [8, -4], [0, -1]], '#312e81', INK, 1.5);
    poly(ctx, [[0, -14], [-8, -4], [0, -1]], '#4338ca', false);
    // stairs hint
    line(ctx, -3, 9, -2, 4, '#a5b4fc', 0.9);
    line(ctx, 3, 9, 2, 4, '#a5b4fc', 0.9);
    rr(ctx, -6, 6, 12, 2, 0.5, P.main, false);
    // floating crystal
    glow(ctx, 0, -20 + bob, 8, star >= 2 ? '#67e8f9' : '#4ade80', 0.4);
    crystal(ctx, 0, -20 + bob, 1.05, '#67e8f9', '#e0f2fe');
    crystal(ctx, 0, -19.2 + bob, 0.55, '#4ade80', '#bbf7d0');
    if (atk > 0.1) {
      ctx.save();
      ctx.globalAlpha = atk;
      line(ctx, 0, -20 + bob, 16, -24, '#a5f3fc', 1.8);
      line(ctx, 0, -20 + bob, 14, -16, '#67e8f9', 1.2);
      ctx.restore();
    }
    drawStar2Glint(ctx, star, time, 10, -12);
  }

  function drawAbom(ctx, P, time, atk, star) {
    // poison bubbles
    for (let i = 0; i < 3; i++) {
      const by = 4 - ((time * 8 + i * 5) % 16);
      ctx.save();
      ctx.globalAlpha = 0.7;
      circ(ctx, -12 + i * 11, by, 1.6 + (i % 2), 'rgba(132,204,22,0.55)', '#4d7c0f', 0.7);
      ctx.restore();
    }
    boots(ctx, -6, 6, 9.5, '#3f3f46', 6);
    // huge body
    ell(ctx, 0, -1, 13, 11, '#84a34a', INK, 1.8);
    ell(ctx, -3, -4, 6, 4, '#a3b86c', false);
    // stitches
    ctx.strokeStyle = '#3f2a1a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-2, -10);
    ctx.quadraticCurveTo(1, -2, -1, 7);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const yy = -8 + i * 3.2;
      line(ctx, -3.4, yy, 1.6, yy + 0.6, '#3f2a1a', 0.9);
    }
    // belly patch
    ell(ctx, 5, 2, 4, 3.2, '#a16207', INK, 1.0);
    // team strap
    rr(ctx, -8, -2, 6, 2.4, 0.6, P.main, INK, 0.8);
    // head small
    ell(ctx, 1, -13, 5.5, 4.6, '#94a34a', INK, 1.4);
    glowEyes(ctx, 1.5, -13.5, 2, 0.9, '#fef08a');
    line(ctx, -1, -10.5, 4, -10.2, INK, 1.0);
    // hook left
    ctx.save();
    ctx.translate(-12, -2);
    ctx.rotate(0.3 + atk * 0.9);
    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 4);
    ctx.stroke();
    shape(ctx, (c) => {
      c.moveTo(0, 4);
      c.quadraticCurveTo(-1, 10, -6, 9);
      c.quadraticCurveTo(-8, 6, -5, 5);
    }, null, '#d6d3d1', 1.8);
    ctx.restore();
    // cleaver right
    ctx.save();
    ctx.translate(12, -4);
    ctx.rotate(-0.5 - atk * 1.1);
    line(ctx, 0, 4, 0, -4, '#78350f', 2);
    shape(ctx, (c) => {
      c.moveTo(-1, -4);
      c.lineTo(-2, -14);
      c.lineTo(7, -13);
      c.lineTo(6, -4);
      c.closePath();
    }, '#d6d3d1', INK, 1.2);
    line(ctx, 1, -12, 5, -8, '#ef4444', 1.2);
    ctx.restore();
  }

  function drawMeatWagon(ctx, P, time, atk, star) {
    // spiked wheels
    wheel(ctx, -10, 7, 5.2, '#3b0764', '#a8a29e');
    wheel(ctx, 9, 7, 5.2, '#3b0764', '#a8a29e');
    for (const wx of [-10, 9]) {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + 0.4;
        poly(ctx, [
          [wx + Math.cos(a - 0.25) * 4.6, 7 + Math.sin(a - 0.25) * 4.6],
          [wx + Math.cos(a) * 7.2, 7 + Math.sin(a) * 7.2],
          [wx + Math.cos(a + 0.25) * 4.6, 7 + Math.sin(a + 0.25) * 4.6]
        ], '#d6d3d1', INK, 0.8);
      }
    }
    // cart body
    rr(ctx, -16, -6, 30, 12, 2, '#4c1d95', INK, 1.6);
    rr(ctx, -14, -4.5, 26, 2.2, 0.6, P.main, false);
    // iron rim
    rr(ctx, -16, -7.5, 30, 2.4, 0.6, '#44403c', INK, 1.1);
    // skulls piled
    circ(ctx, -8, -9, 3.4, '#f5f5f4', INK, 1.1);
    circ(ctx, -9, -9.4, 0.7, INK, false);
    circ(ctx, -6.8, -9.4, 0.7, INK, false);
    circ(ctx, -2, -10, 3.6, '#e7e5e4', INK, 1.1);
    circ(ctx, -3.1, -10.4, 0.75, INK, false);
    circ(ctx, -0.8, -10.4, 0.75, INK, false);
    circ(ctx, 4, -8.6, 3.1, '#f5f5f4', INK, 1.1);
    circ(ctx, 3.1, -9, 0.65, INK, false);
    circ(ctx, 5, -9, 0.65, INK, false);
    // bones
    line(ctx, -12, -6, -6, -8, '#e7e5e4', 1.4);
    // plague barrel
    rr(ctx, 8, -14, 8, 9, 1.6, '#3f6212', INK, 1.3);
    ell(ctx, 12, -14, 4, 1.6, '#84cc16', INK, 1.0);
    const bub = (time * 6) % 4;
    circ(ctx, 11, -16 - bub, 1.3, '#a3e635', '#3f6212', 0.7);
    circ(ctx, 13.4, -15 - ((bub + 2) % 4), 1.0, '#bef264', false);
    if (atk > 0.2) glow(ctx, 12, -16, 6, '#84cc16', 0.4);
    // spikes on front
    poly(ctx, [[14, 0], [20, -2], [14, -4]], '#a8a29e', INK, 1.0);
  }

  function drawSkeleton(ctx, P, time, atk, star) {
    // legs bones
    // ribs
    rr(ctx, -5.5, -6, 11, 10, 2, '#f8fafc', INK, 1.4);
    for (let i = 0; i < 3; i++) {
      curve(ctx, -4, -4 + i * 2.6, 0, -2.6 + i * 2.6, 4, -4 + i * 2.6, '#78716c', 0.9);
    }
    line(ctx, 0, -5.5, 0, 3, '#a8a29e', 1.1);
    // team sash
    rr(ctx, -5, 1.5, 10, 2, 0.5, P.main, INK, 0.8);
    // skull
    circ(ctx, 0, -11, 5.6, '#f8fafc', INK, 1.5);
    ell(ctx, -2, -11.4, 1.6, 1.8, '#1c1917', false);
    ell(ctx, 2.1, -11.4, 1.6, 1.8, '#1c1917', false);
    poly(ctx, [[-0.8, -9.4], [0, -8.2], [0.8, -9.4]], '#1c1917', false);
    line(ctx, -2.4, -7.2, 2.4, -7.2, INK, 0.9);
    line(ctx, -1, -7.8, -1, -6.6, INK, 0.7);
    line(ctx, 1, -7.8, 1, -6.6, INK, 0.7);
    // rusty sword
    ctx.save();
    ctx.translate(7, -2);
    ctx.rotate(-0.4 - atk * 1.1);
    poly(ctx, [[-1.2, 0], [-1.4, -12], [0.2, -14.5], [1.3, -11], [0.6, -8], [1.4, -6], [1.1, 0]], '#a8a29e', INK, 1.1);
    line(ctx, -0.2, -10, 0.4, -4, '#b45309', 0.8);
    line(ctx, -3, 0, 3, 0, '#78350f', 1.6);
    ctx.restore();
    // broken round shield
    ctx.save();
    ctx.translate(-8, 0);
    shape(ctx, (c) => {
      c.arc(0, 0, 5.4, 0.4, Math.PI * 1.7);
      c.lineTo(-1, -1);
      c.closePath();
    }, P.main, INK, 1.3);
    circ(ctx, 0, 0, 1.6, '#a8a29e', INK, 0.8);
    ctx.restore();
    // feet drawn after torso so they stay attached
    line(ctx, -2.6, 3.2, -2.8, 6.4, '#e7e5e4', 2.1);
    line(ctx, 2.6, 3.2, 2.8, 6.4, '#e7e5e4', 2.1);
    rr(ctx, -4.6, 5.8, 3.8, 2.1, 0.7, '#f5f5f4', INK, 0.9);
    rr(ctx, 1.2, 5.8, 4.0, 2.1, 0.7, '#f5f5f4', INK, 0.9);
  }

  const UNITS = {
    human_mine: drawHumanMine,
    human_footman: drawFootman,
    human_rifleman: drawRifleman,
    human_tower: drawHumanTower,
    human_mortar: drawMortar,
    human_gryphon: drawGryphon,
    orc_mine: drawOrcMine,
    orc_grunt: drawGrunt,
    orc_raider: drawRaider,
    orc_headhunter: drawHeadhunter,
    orc_totem: drawTotem,
    orc_catapult: drawCatapult,
    ne_mine: drawNeMine,
    ne_treant: drawTreant,
    ne_archer: drawArcher,
    ne_huntress: drawHuntress,
    ne_ancient: drawAncient,
    ne_glaive: drawGlaiveThrower,
    ud_mine: drawUdMine,
    ud_ghoul: drawGhoul,
    ud_fiend: drawFiend,
    ud_ziggurat: drawZiggurat,
    ud_abom: drawAbom,
    ud_meatwagon: drawMeatWagon,
    ud_skeleton: drawSkeleton
  };


  // =====================================================================
  // PUBLIC API
  // =====================================================================

  function normStar(v) {
    const n = Math.round(Number(v) || 1);
    return clamp(n, 1, 3);
  }

  function normAtk(v) {
    let a = Number(v);
    if (!isFinite(a) || a <= 0) return 0;
    if (a > 1) a = 1;
    return Math.sin(a * Math.PI);
  }

  function facingSign(f) {
    if (f === undefined || f === null) return 1;
    if (f === 'left' || f === -1) return -1;
    if (typeof f === 'number') {
      if (f === 1) return 1;
      // treat as facingAngle in radians
      return Math.cos(f) < 0 ? -1 : 1;
    }
    return 1;
  }

  function applyPlacement(ctx, opts) {
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const sc = opts.scale == null ? 1 : Number(opts.scale) || 1;
    if (x || y) ctx.translate(x, y);
    if (sc !== 1) ctx.scale(sc, sc);
  }

  function drawUnit(ctx, unit, opts) {
    opts = opts || {};
    const obj = unit && typeof unit === 'object' ? unit : null;
    let sprite = typeof unit === 'string' ? unit : pick(opts, ['sprite', 'id', 'typeId'], null);
    if (!sprite && obj) sprite = pick(obj, ['sprite', 'id', 'typeId'], null);
    if (!sprite) sprite = 'human_footman';
    const team = pick(opts, ['team'], pick(obj, ['team'], 'player'));
    const star = normStar(pick(opts, ['star'], pick(obj, ['star'], 1)));
    const time = Number(pick(opts, ['time', 't'], pick(obj, ['time'], 0))) || 0;
    const atkRaw = pick(opts, ['atkAnim', 'attackAnim'], pick(obj, ['atkAnim', 'attackAnim'], 0));
    const atk = normAtk(atkRaw);
    const face = facingSign(pick(opts, ['facing', 'facingAngle'], pick(obj, ['facing', 'facingAngle'], null)));
    const moving = !!(opts.isMoving || (obj && obj.moveProgress !== undefined && obj.moveProgress < 1));
    const P = teamPal(team);
    const fn = UNITS[sprite] || UNITS.human_footman;
    const flying = sprite === 'human_gryphon';

    ctx.save();
    applyPlacement(ctx, opts);
    begin(ctx);
    if (face < 0) ctx.scale(-1, 1);

    let bobY = 0;
    if (opts.bob != null && isFinite(Number(opts.bob))) bobY = Number(opts.bob);
    else if (sprite.indexOf('mine') < 0 && !flying) bobY = Math.sin(time * 3.6) * 0.7;
    if (moving) bobY -= Math.abs(Math.sin(time * 9)) * 2.2;

    if (!flying) drawStarBase(ctx, star, P, time, false);
    else if (star >= 2) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      drawStarBase(ctx, star, P, time, false);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(0, bobY);
    // breathing
    const breath = 1 + Math.sin(time * 3.6) * 0.015;
    ctx.scale(1, breath);
    fn(ctx, P, time, atk, star);
    ctx.restore();

    const crownY = flying ? -42 : (sprite === 'ne_ancient' || sprite === 'orc_totem' || sprite === 'human_tower' ? -42 : (sprite === 'orc_headhunter' ? -36 : -32));
    drawStarCrown(ctx, star, time, crownY, false);
    ctx.restore();
  }

  function drawCitadel(ctx, citadel, opts) {
    opts = opts || {};
    const obj = citadel && typeof citadel === 'object' ? citadel : null;
    let raceId = typeof citadel === 'string' ? citadel : pick(opts, ['raceId', 'race'], null);
    if (!raceId && obj) raceId = pick(obj, ['raceId', 'race', 'sprite'], 'human');
    if (!CITADELS[raceId]) raceId = 'human';
    const team = pick(opts, ['team'], pick(obj, ['team'], 'player'));
    const star = normStar(pick(opts, ['star'], pick(obj, ['star'], 1)));
    const time = Number(pick(opts, ['time', 't'], pick(obj, ['time'], 0))) || 0;
    const atk = normAtk(pick(opts, ['atkAnim', 'attackAnim'], pick(obj, ['atkAnim', 'attackAnim'], 0)));
    const P = teamPal(team);

    ctx.save();
    applyPlacement(ctx, opts);
    begin(ctx);
    drawStarBase(ctx, star, P, time, true);
    CITADELS[raceId](ctx, star, P, time, atk);
    // crown sits above the tallest tier; star 3 models already reach high, so lift it
    const crownY = star >= 3 ? -60 : -44;
    drawStarCrown(ctx, star, time, crownY, true);
    ctx.restore();
  }

  const api = {
    drawUnit: drawUnit,
    drawCitadel: drawCitadel,
    unitIds: Object.keys(UNITS),
    citadelIds: Object.keys(CITADELS),
    version: '1.0.0'
  };

  global.HEX_UNIT_MODELS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
