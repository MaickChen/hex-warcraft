(function (global) {
  'use strict';

  const ISO_Y = 0.74;

  function hexPoints(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      pts.push({
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r * ISO_Y
      });
    }
    return pts;
  }

  function tracePoly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBackground(ctx, w, h, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#5bc8ff');
    grad.addColorStop(0.22, '#8de4ff');
    grad.addColorStop(0.5, '#7ad67e');
    grad.addColorStop(1, '#4ca358');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (let i = 0; i < 3; i++) {
      const cx = ((time * 9 + i * 165) % (w + 140)) - 70;
      const cy = 24 + i * 22;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 42, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 22, cy - 5, 28, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.1, w * 0.5, h * 0.52, w * 0.72);
    rad.addColorStop(0, 'rgba(255, 255, 210, 0.22)');
    rad.addColorStop(1, 'rgba(18, 66, 48, 0.26)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function drawDemonHorns(ctx, cx, topY, s) {
    ctx.save();
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * s * 0.95, topY + s * 0.35);
      ctx.quadraticCurveTo(
        cx + dir * s * 1.45, topY - s * 0.55,
        cx + dir * s * 1.75, topY - s * 0.2
      );
      ctx.quadraticCurveTo(
        cx + dir * s * 1.35, topY + s * 0.2,
        cx + dir * s * 1.25, topY + s * 0.55
      );
      ctx.closePath();
      ctx.fillStyle = '#5c1414';
      ctx.fill();
      ctx.strokeStyle = '#240808';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCostBadge(ctx, cx, cy, cost, affordable, r) {
    ctx.save();
    const bw = Math.max(38, r * 1.34);
    const bh = Math.max(18, r * 0.58);
    const bx = cx - bw / 2;
    const by = cy - bh / 2;
    ctx.globalAlpha = affordable ? 0.96 : 0.6;

    drawRoundRect(ctx, bx, by, bw, bh, bh / 2);
    ctx.fillStyle = affordable ? '#172947' : '#2b3648';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = affordable ? '#ffe066' : '#8fa2bf';
    ctx.stroke();

    const cr = bh * 0.34;
    ctx.beginPath();
    ctx.arc(bx + cr + 3, cy, cr, 0, Math.PI * 2);
    ctx.fillStyle = affordable ? '#ffcb2b' : '#94a3b8';
    ctx.fill();
    ctx.fillStyle = '#2b1900';
    ctx.font = '900 ' + Math.round(bh * 0.56) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', bx + cr + 3, cy + 0.5);

    ctx.fillStyle = affordable ? '#fff7c2' : '#cbd5e1';
    ctx.font = '900 ' + Math.round(bh * 0.62) + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(cost), bx + cr * 2 + 6, cy + 0.5);
    ctx.restore();
  }

  function drawHexTile(ctx, tile, r, time, isAffordable, blindCost, ownerRaceId) {
    const flipLift = tile.flipAnim > 0 ? Math.sin(tile.flipAnim * Math.PI) * 11 : 0;
    const scale = tile.flipAnim > 0 ? 1 + Math.sin(tile.flipAnim * Math.PI) * 0.12 : 1;
    const cx = tile.x;
    const cy = tile.y - flipLift;
    const rr = r * 0.96 * scale;
    const depth = r * 0.34;
    const pts = hexPoints(cx, cy, rr);

    ctx.save();
    ctx.fillStyle = 'rgba(15, 34, 24, 0.22)';
    const shPts = hexPoints(cx, tile.y + depth + 3, rr * 1.01);
    tracePoly(ctx, shPts);
    ctx.fill();
    ctx.restore();

    let topA, topB, sideDark, sideMid, rimCol;
    const isBlight = (tile.owner === 'player' || tile.owner === 'enemy') && ownerRaceId === 'undead';
    if (tile.owner === 'player') {
      if (isBlight) {
        topA = '#7c4dff';
        topB = '#45207d';
        sideMid = '#321561';
        sideDark = '#1f0c40';
        rimCol = '#c4b5fd';
      } else {
        topA = '#58bcff';
        topB = '#2379eb';
        sideMid = '#1b5bb8';
        sideDark = '#123e85';
        rimCol = '#bce4ff';
      }
    } else if (tile.owner === 'enemy') {
      if (isBlight) {
        topA = '#93336b';
        topB = '#51143d';
        sideMid = '#3c0d2d';
        sideDark = '#26071c';
        rimCol = '#f0abfc';
      } else {
        topA = '#eb675c';
        topB = '#bd3532';
        sideMid = '#8c2222';
        sideDark = '#611618';
        rimCol = '#ffb3ab';
      }
    } else {
      topA = '#86e362';
      topB = '#50b53e';
      sideMid = '#38872d';
      sideDark = '#266120';
      rimCol = '#c4f7a8';
    }

    const faces = [
      { a: 0, b: 1, col: sideDark },
      { a: 1, b: 2, col: sideMid },
      { a: 2, b: 3, col: sideDark }
    ];
    for (const f of faces) {
      ctx.beginPath();
      ctx.moveTo(pts[f.a].x, pts[f.a].y);
      ctx.lineTo(pts[f.b].x, pts[f.b].y);
      ctx.lineTo(pts[f.b].x, pts[f.b].y + depth);
      ctx.lineTo(pts[f.a].x, pts[f.a].y + depth);
      ctx.closePath();
      ctx.fillStyle = f.col;
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const grad = ctx.createLinearGradient(cx, cy - rr * ISO_Y, cx, cy + rr * ISO_Y);
    grad.addColorStop(0, topA);
    grad.addColorStop(1, topB);
    tracePoly(ctx, pts);
    ctx.fillStyle = grad;
    ctx.fill();

    const innerPts = hexPoints(cx, cy, rr * 0.87);
    tracePoly(ctx, innerPts);
    ctx.strokeStyle = rimCol;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.globalAlpha = 1;

    tracePoly(ctx, pts);
    ctx.strokeStyle = 'rgba(18, 28, 48, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (tile.owner === 'neutral' && !tile.unit && tile.deco > 0.55) {
      ctx.save();
      ctx.strokeStyle = '#338528';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      const gx = cx + (tile.deco - 0.75) * 14;
      const gy = cy + 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy + 3); ctx.lineTo(gx - 3, gy - 3);
      ctx.moveTo(gx, gy + 3); ctx.lineTo(gx + 1, gy - 4);
      ctx.moveTo(gx, gy + 3); ctx.lineTo(gx + 4, gy - 2);
      ctx.stroke();
      ctx.restore();
    }

    if (isBlight) {
      ctx.save();
      const pulse = 0.28 + 0.18 * Math.sin(time * 2.8 + tile.q * 1.1 + tile.r * 0.7);
      // Dark purple-green rune ring on Blight
      ctx.strokeStyle = tile.owner === 'player'
        ? 'rgba(167, 139, 250, ' + (pulse + 0.18).toFixed(2) + ')'
        : 'rgba(232, 121, 249, ' + (pulse + 0.15).toFixed(2) + ')';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rr * 0.44, rr * 0.44 * ISO_Y, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Eerie Blight mist wisps
      const mx = cx + Math.sin(time * 1.6 + tile.deco * 8) * rr * 0.22;
      const my = cy - 2 - ((time * 8 + tile.deco * 20) % 10) * 0.55;
      ctx.fillStyle = 'rgba(74, 222, 128, ' + (pulse * 0.75).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (tile.owner === 'enemy') {
      drawDemonHorns(ctx, cx, cy - rr * ISO_Y * 0.74, r * 0.25);
    }

    if (tile.owner === 'player' && !tile.unit && isAffordable) {
      const pulse = 0.45 + 0.4 * Math.sin(time * 5 + tile.q * 0.7 + tile.r * 0.9);
      tracePoly(ctx, innerPts);
      ctx.strokeStyle = 'rgba(255, 232, 110, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    if (tile.owner === 'player' && !tile.unit && blindCost != null) {
      drawCostBadge(ctx, cx, cy + 1, blindCost, isAffordable, r);
    }
  }

  function drawCitadelSprite(ctx, raceId, team, time) {
    const main = team === 'player' ? '#3b82f6' : '#dc2626';
    const roof = team === 'player' ? '#1d4ed8' : '#991b1b';
    const stone = raceId === 'undead' ? '#475569' : raceId === 'nightelf' ? '#7c5338' : raceId === 'orc' ? '#8c5a3c' : '#cbd5e1';

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1b1626';

    drawRoundRect(ctx, -16, -12, 32, 20, 4);
    ctx.fillStyle = stone;
    ctx.fill();
    ctx.stroke();

    for (const x of [-15, 7]) {
      drawRoundRect(ctx, x, -20, 8, 22, 2);
      ctx.fillStyle = stone;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x - 1, -20);
      ctx.lineTo(x + 4, -28);
      ctx.lineTo(x + 9, -20);
      ctx.closePath();
      ctx.fillStyle = roof;
      ctx.fill();
      ctx.stroke();
    }

    drawRoundRect(ctx, -6, -24, 12, 24, 2);
    ctx.fillStyle = stone;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-8, -23);
    ctx.lineTo(0, -34);
    ctx.lineTo(8, -23);
    ctx.closePath();
    ctx.fillStyle = main;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 8, 5, Math.PI, 0);
    ctx.lineTo(5, 8);
    ctx.lineTo(-5, 8);
    ctx.closePath();
    ctx.fillStyle = '#33221a';
    ctx.fill();
    ctx.stroke();

    const wave = Math.sin(time * 6) * 2;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, -40);
    ctx.lineTo(9, -38 + wave * 0.4);
    ctx.lineTo(0, -35);
    ctx.fillStyle = '#ffe066';
    ctx.fill();
  }

  function drawRaceUnitSprite(ctx, sprite, team, t, atkAnim) {
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#1b1626';
    const teamCol = team === 'player' ? '#2563eb' : '#dc2626';
    const swing = Math.sin(t * 7) * 0.55;

    switch (sprite) {
      case 'human_mine':
      case 'orc_mine':
      case 'ne_mine':
      case 'ud_mine': {
        const rock = sprite === 'ud_mine' ? '#4c1d95' : sprite === 'ne_mine' ? '#166534' : sprite === 'orc_mine' ? '#78350f' : '#64748b';
        ctx.beginPath();
        ctx.arc(0, 4, 13, Math.PI, 0);
        ctx.lineTo(13, 8);
        ctx.lineTo(-13, 8);
        ctx.closePath();
        ctx.fillStyle = rock;
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 6, 7, Math.PI, 0);
        ctx.fillStyle = '#1e1b2e';
        ctx.fill();

        ctx.fillStyle = '#facc15';
        const ores = [[-4, 5, 3.8], [2, 6, 4.2], [-1, 2, 3.2], [5, 4, 3]];
        for (const o of ores) {
          ctx.beginPath();
          ctx.arc(o[0], o[1], o[2], 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        if (sprite === 'ne_mine') {
          const wx = Math.cos(t * 3.5) * 9;
          const wy = -10 + Math.sin(t * 3.5) * 3;
          ctx.beginPath();
          ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = '#67e8f9';
          ctx.fill();
          ctx.strokeStyle = '#e0f2fe';
          ctx.stroke();
        } else {
          const skin = sprite === 'orc_mine' ? '#4ade80' : sprite === 'ud_mine' ? '#c084fc' : '#fed7aa';
          ctx.beginPath();
          ctx.arc(-9, -4, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = skin;
          ctx.fill();
          ctx.stroke();
          ctx.save();
          ctx.translate(-6, -3);
          ctx.rotate(-0.4 + swing);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(8, -7);
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(5, -9);
          ctx.lineTo(10, -4);
          ctx.strokeStyle = '#cbd5e1';
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'human_footman': {
        drawRoundRect(ctx, -7, -6, 14, 13, 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -11, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-2, -17);
        ctx.quadraticCurveTo(3, -23, 6, -15);
        ctx.fillStyle = teamCol;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-11, -6); ctx.lineTo(-3, -6); ctx.lineTo(-3, 3); ctx.lineTo(-7, 8); ctx.lineTo(-11, 3);
        ctx.closePath();
        ctx.fillStyle = teamCol;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-8.5, -2, 3, 4);
        ctx.save();
        ctx.translate(8, -2);
        ctx.rotate(-0.35 - atkAnim * 1.1);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-1.5, -12, 3, 12);
        ctx.strokeRect(-1.5, -12, 3, 12);
        ctx.restore();
        break;
      }

      case 'human_rifleman': {
        drawRoundRect(ctx, -7, -5, 14, 12, 4);
        ctx.fillStyle = teamCol;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -10, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#fed7aa';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5, -8); ctx.lineTo(0, -1); ctx.lineTo(5, -8);
        ctx.closePath();
        ctx.fillStyle = '#b45309';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.fillRect(-6, -16, 12, 4);
        ctx.strokeRect(-6, -16, 12, 4);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(2, -5, 14, 3.5);
        ctx.strokeRect(2, -5, 14, 3.5);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(14, -5.5, 3, 4.5);
        break;
      }

      case 'human_tower': {
        drawRoundRect(ctx, -9, -15, 18, 23, 3);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-11, -18, 22, 5);
        ctx.strokeRect(-11, -18, 22, 5);
        ctx.beginPath();
        ctx.moveTo(-12, -18); ctx.lineTo(0, -29); ctx.lineTo(12, -18);
        ctx.closePath();
        ctx.fillStyle = teamCol;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-2, -9, 4, 7);
        break;
      }

      case 'human_mortar': {
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(-6, 5, 5, 0, Math.PI * 2);
        ctx.arc(6, 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(-2, 1);
        ctx.rotate(-0.65);
        drawRoundRect(ctx, -4, -6, 18, 9, 3);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.beginPath();
        ctx.arc(-9, -6, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = '#fed7aa';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = teamCol;
        ctx.fillRect(-13, -11, 8, 3.5);
        break;
      }

      case 'human_gryphon': {
        const flap = Math.sin(t * 10) * 5;
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(-4, -8); ctx.lineTo(-17, -16 + flap); ctx.lineTo(-11, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(4, -8); ctx.lineTo(17, -16 + flap); ctx.lineTo(11, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -6, 8, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#d97706';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(6, -12, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fef3c7';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-5, -21, 9, 5);
        ctx.strokeRect(-5, -21, 9, 5);
        break;
      }

      case 'orc_grunt': {
        drawRoundRect(ctx, -9, -7, 18, 14, 5);
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = teamCol;
        ctx.beginPath();
        ctx.arc(-8, -5, 4.5, 0, Math.PI * 2);
        ctx.arc(8, -5, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -12, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.moveTo(-5, -14); ctx.lineTo(-10, -20); ctx.lineTo(-3, -17);
        ctx.moveTo(5, -14); ctx.lineTo(10, -20); ctx.lineTo(3, -17);
        ctx.fill();
        ctx.save();
        ctx.translate(9, -3);
        ctx.rotate(-0.2 - atkAnim * 1.1);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(3, -9, 6, -1.1, 1.1);
        ctx.lineTo(0, -9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'orc_headhunter': {
        drawRoundRect(ctx, -6, -6, 12, 13, 4);
        ctx.fillStyle = '#14b8a6';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -11, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#2dd4bf';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-2, -16); ctx.lineTo(0, -24); ctx.lineTo(4, -15);
        ctx.closePath();
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5, -2); ctx.lineTo(14, -12);
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        break;
      }

      case 'orc_raider': {
        ctx.beginPath();
        ctx.ellipse(0, 1, 12, 6.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#64748b';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(10, -2, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-1, -10, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = teamCol;
        ctx.fillRect(-6, -15, 10, 4);
        break;
      }

      case 'orc_totem': {
        drawRoundRect(ctx, -7, -22, 14, 30, 3);
        ctx.fillStyle = '#b45309';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = teamCol;
        ctx.fillRect(-7, -14, 14, 5);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-4, -19, 3, 3);
        ctx.fillRect(1, -19, 3, 3);
        const glow = 4.5 + Math.sin(t * 9) * 1.4;
        ctx.beginPath();
        ctx.arc(0, -26, glow, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'orc_catapult': {
        drawRoundRect(ctx, -12, -3, 24, 9, 3);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.arc(-7, 6, 4.5, 0, Math.PI * 2);
        ctx.arc(7, 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, -2); ctx.lineTo(7, -16);
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(8, -17, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#f97316';
        ctx.fill();
        ctx.strokeStyle = '#1b1626';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        break;
      }

      case 'ne_treant': {
        drawRoundRect(ctx, -8, -9, 16, 17, 5);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22c55e';
        for (const l of [[-7, -13, 6], [7, -13, 6], [0, -17, 7.5]]) {
          ctx.beginPath();
          ctx.arc(l[0], l[1], l[2], 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#a7f3d0';
        ctx.fillRect(-4, -5, 2.5, 2.5);
        ctx.fillRect(1.5, -5, 2.5, 2.5);
        break;
      }

      case 'ne_archer': {
        drawRoundRect(ctx, -6, -6, 12, 13, 4);
        ctx.fillStyle = '#7e22ce';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -11, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#e9d5ff';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(7, -5, 8, -1.3, 1.3);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        break;
      }

      case 'ne_huntress': {
        drawRoundRect(ctx, -7, -6, 14, 13, 4);
        ctx.fillStyle = '#9333ea';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -12, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(9, -6, 6, 0, Math.PI * 2);
        ctx.strokeStyle = '#f0abfc';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        break;
      }

      case 'ne_ancient': {
        drawRoundRect(ctx, -9, -14, 18, 22, 4);
        ctx.fillStyle = '#713f12';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#a855f7';
        for (const l of [[-8, -17, 6.5], [8, -17, 6.5], [0, -23, 8]]) {
          ctx.beginPath();
          ctx.arc(l[0], l[1], l[2], 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-4, -9, 3, 3);
        ctx.fillRect(1, -9, 3, 3);
        break;
      }

      case 'ne_glaive': {
        drawRoundRect(ctx, -11, -3, 22, 8, 3);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7e22ce';
        ctx.beginPath();
        ctx.arc(-6, 6, 4.2, 0, Math.PI * 2);
        ctx.arc(6, 6, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(2, -10);
        ctx.rotate(t * 5);
        ctx.beginPath();
        ctx.moveTo(-9, 0); ctx.lineTo(0, -4); ctx.lineTo(9, 0); ctx.lineTo(0, 4);
        ctx.closePath();
        ctx.fillStyle = '#e879f9';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ud_ghoul': {
        ctx.beginPath();
        ctx.ellipse(0, -2, 8, 7, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#86efac';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4, -9, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#bbf7d0';
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#1b1626';
        ctx.beginPath();
        ctx.moveTo(8, -4); ctx.lineTo(14, -7);
        ctx.moveTo(8, -1); ctx.lineTo(14, -2);
        ctx.stroke();
        break;
      }

      case 'ud_fiend': {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        for (const dy of [-2, 2, 5]) {
          ctx.beginPath();
          ctx.moveTo(-12, dy + 2); ctx.lineTo(-4, dy - 3);
          ctx.moveTo(12, dy + 2); ctx.lineTo(4, dy - 3);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(0, -2, 8, 6.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0f766e';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -10, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#2dd4bf';
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'ud_ziggurat': {
        ctx.beginPath();
        ctx.moveTo(-13, 8); ctx.lineTo(0, -16); ctx.lineTo(13, 8);
        ctx.closePath();
        ctx.fillStyle = '#334155';
        ctx.fill();
        ctx.stroke();
        const fy = -22 + Math.sin(t * 5) * 2.5;
        ctx.beginPath();
        ctx.moveTo(0, fy - 7); ctx.lineTo(5, fy); ctx.lineTo(0, fy + 7); ctx.lineTo(-5, fy);
        ctx.closePath();
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'ud_abom': {
        ctx.beginPath();
        ctx.ellipse(0, -3, 12, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#84cc16';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, -1); ctx.lineTo(6, -1);
        ctx.strokeStyle = '#3f6212';
        ctx.stroke();
        ctx.strokeStyle = '#1b1626';
        ctx.beginPath();
        ctx.arc(0, -14, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#a3e635';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(9, -15, 5, 11);
        ctx.strokeRect(9, -15, 5, 11);
        break;
      }

      case 'ud_meatwagon': {
        drawRoundRect(ctx, -12, -4, 24, 9, 3);
        ctx.fillStyle = '#334155';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(-7, 6, 4.5, 0, Math.PI * 2);
        ctx.arc(7, 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -11, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'ud_skeleton':
      default: {
        drawRoundRect(ctx, -5, -5, 10, 11, 3);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -10, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-3, -11, 2, 2);
        ctx.fillRect(1, -11, 2, 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(6, -12, 2.5, 11);
        break;
      }
    }
  }

  function drawUnit(ctx, unit, tile, r, time, showUpgradeHint, upgradeCost) {
    const bounce = unit.spawnAnim > 0 ? 1 + Math.sin(unit.spawnAnim * Math.PI) * 0.32 : 1;
    const isMoving = unit.moveProgress !== undefined && unit.moveProgress < 1;
    const bob = unit.kind === 'tower' || unit.isCitadel || unit.kind === 'mine' || isMoving
      ? 0
      : Math.sin(time * 5.2 + unit.animOffset) * 1.8;

    let baseX = tile.x;
    let baseY = tile.y;
    let hopY = 0;
    let shadowScale = 1;
    if (isMoving) {
      const mp = Math.max(0, Math.min(1, unit.moveProgress));
      const ease = mp * mp * (3 - 2 * mp);
      baseX = unit.moveFromX + (tile.x - unit.moveFromX) * ease;
      baseY = unit.moveFromY + (tile.y - unit.moveFromY) * ease;
      const arc = Math.sin(mp * Math.PI);
      hopY = -arc * 11 * (r / 28);
      shadowScale = 1 - arc * 0.22;
    }

    let lx = 0;
    let ly = 0;
    if (unit.atkAnim > 0) {
      const kick = Math.sin(unit.atkAnim * Math.PI) * (unit.kind === 'melee' ? 9 : 4);
      lx = Math.cos(unit.facingAngle) * kick;
      ly = Math.sin(unit.facingAngle) * kick * 0.75;
    }

    const cx = baseX + lx;
    const cy = baseY - 3 + bob + ly + hopY;
    const s = (r / 28) * (unit.isCitadel ? 1.24 : unit.star >= 3 ? 1.12 : unit.star === 2 ? 1.06 : 1.0) * bounce;

    // Ground shadow stays on hex plane while soldier hops
    ctx.save();
    ctx.translate(baseX + lx * 0.5, baseY - 3 + ly * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 8 * s, 14 * s * shadowScale, 7 * s * shadowScale, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10, 18, 30, 0.32)';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(0, 7 * s, 13 * s * shadowScale, 6.2 * s * shadowScale, 0, 0, Math.PI * 2);
    ctx.strokeStyle = unit.team === 'player' ? 'rgba(165, 224, 255, 0.85)' : 'rgba(255, 160, 150, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy);

    ctx.save();
    ctx.scale(s, s);
    // Orc Bloodlust Frenzy glowing red aura behind sprite
    if (unit.isFrenzy) {
      ctx.save();
      const fp = 0.55 + 0.35 * Math.sin(time * 11 + unit.animOffset);
      ctx.beginPath();
      ctx.ellipse(0, 6 * s, 17 * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, ' + (fp * 0.35).toFixed(2) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 92, 51, ' + fp.toFixed(2) + ')';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Rising red frenzy embers
      for (let e = 0; e < 2; e++) {
        const ey = 6 * s - ((time * 26 + e * 11 + unit.animOffset * 5) % (22 * s));
        const ex = Math.sin(time * 6 + e * 3 + unit.animOffset) * 10 * s;
        ctx.fillStyle = 'rgba(252, 165, 165, 0.85)';
        ctx.beginPath();
        ctx.arc(ex, ey, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (unit.isCitadel) {
      drawCitadelSprite(ctx, unit.raceId, unit.team, time);
    } else {
      drawRaceUnitSprite(ctx, unit.sprite, unit.team, time + unit.animOffset, unit.atkAnim);
    }

    // Human Holy Shield golden halo ring over sprite
    if (unit.shield > 0) {
      ctx.save();
      const sp = 0.62 + 0.28 * Math.sin(time * 5.5 + unit.animOffset);
      ctx.beginPath();
      ctx.ellipse(0, -3 * s, (unit.isCitadel ? 23 : 15.5) * s, (unit.isCitadel ? 21 : 14.5) * s, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(250, 204, 21, ' + sp.toFixed(2) + ')';
      ctx.lineWidth = unit.isCitadel ? 2.6 : 2.0;
      ctx.stroke();
      ctx.fillStyle = 'rgba(254, 240, 138, ' + (sp * 0.16).toFixed(2) + ')';
      ctx.fill();
      ctx.restore();
    }

    if (unit.hitFlash > 0) {
      const a = unit.hitFlash * 0.65;
      const g = ctx.createRadialGradient(0, -6, 2, 0, -6, 18);
      g.addColorStop(0, 'rgba(255, 255, 255, ' + a.toFixed(2) + ')');
      g.addColorStop(1, 'rgba(255, 230, 140, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -6, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (!unit.isCitadel && unit.star > 1) {
      const stText = unit.star === 3 ? '★3' : '★2';
      ctx.save();
      drawRoundRect(ctx, 4 * s, 1 * s, 20, 12.5, 6);
      if (unit.team === 'enemy') {
        ctx.fillStyle = unit.star === 3 ? '#9333ea' : '#dc2626';
        ctx.strokeStyle = '#fde047';
      } else {
        ctx.fillStyle = unit.star === 3 ? '#f59e0b' : '#2563eb';
        ctx.strokeStyle = '#fff5b8';
      }
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '900 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stText, 4 * s + 10, 1 * s + 6.8);
      ctx.restore();
    }

    if (showUpgradeHint && unit.team === 'player' && !unit.isCitadel && unit.star < 3) {
      ctx.save();
      drawRoundRect(ctx, -17, 7 * s, 34, 13, 6);
      ctx.fillStyle = 'rgba(20, 42, 74, 0.92)';
      ctx.fill();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#ffe678';
      ctx.font = '900 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⬆' + upgradeCost, 0, 7 * s + 7);
      ctx.restore();
    }

    if (unit.isCitadel || unit.hp < unit.maxHp || unit.shield > 0) {
      const bw = unit.isCitadel ? 38 : 26;
      const bh = unit.isCitadel ? 6 : 4.5;
      const by = unit.isCitadel ? -32 * s : -23 * s;
      const ratio = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
      drawRoundRect(ctx, -bw / 2, by, bw, bh, 3);
      ctx.fillStyle = 'rgba(10, 15, 28, 0.78)';
      ctx.fill();
      if (ratio > 0) {
        drawRoundRect(ctx, -bw / 2 + 1, by + 1, (bw - 2) * ratio, bh - 2, 2);
        ctx.fillStyle = unit.team === 'player' ? '#4ef28a' : '#ff5757';
        ctx.fill();
      }
      if (unit.shield > 0) {
        const sRatio = Math.max(0.08, Math.min(1, unit.shield / Math.max(1, unit.maxShield || unit.maxHp * 0.25)));
        drawRoundRect(ctx, -bw / 2, by - 3.6, bw * sRatio, 2.8, 1.5);
        ctx.fillStyle = '#fde047';
        ctx.fill();
      }
    }

    if (unit.slowTimer > 0) {
      ctx.beginPath();
      ctx.arc(0, -14 * s, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#7dd3fc';
      ctx.fill();
    }

    ctx.restore();
  }

  function drawProjectile(ctx, p, time) {
    const t = p.progress;
    const x = p.sx + (p.tx - p.sx) * t;
    const arc = Math.sin(t * Math.PI) * p.arcHeight;
    const y = p.sy + (p.ty - p.sy) * t - arc;
    const angle = Math.atan2(
      (p.ty - p.sy) - Math.cos(t * Math.PI) * Math.PI * p.arcHeight,
      p.tx - p.sx
    );

    ctx.save();
    if (p.kind === 'lightning') {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.sx, p.sy);
      const midX = (p.sx + p.tx) / 2 + Math.sin(time * 40) * 8;
      const midY = (p.sy + p.ty) / 2 - 12;
      ctx.lineTo(midX, midY);
      ctx.lineTo(p.tx, p.ty);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.translate(x, y);
    ctx.rotate(p.spin ? time * 18 : angle);

    switch (p.kind) {
      case 'bullet':
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        break;

      case 'shell':
      case 'fireboulder':
      case 'arcaneboulder':
      case 'plague': {
        const col = p.kind === 'fireboulder' ? '#f97316'
          : p.kind === 'plague' ? '#4ade80'
          : p.kind === 'arcaneboulder' ? '#c084fc' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = '#1e1b2e';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-2, -2, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#fffbeb';
        ctx.fill();
        break;
      }

      case 'glaive':
      case 'big_glaive': {
        const sz = p.kind === 'big_glaive' ? 9.5 : 6.5;
        ctx.beginPath();
        ctx.moveTo(-sz, 0); ctx.lineTo(0, -sz * 0.45); ctx.lineTo(sz, 0); ctx.lineTo(0, sz * 0.45);
        ctx.closePath();
        ctx.fillStyle = '#f0abfc';
        ctx.fill();
        ctx.strokeStyle = '#4a044e';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        break;
      }

      case 'hammer':
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-5, -4, 10, 8);
        ctx.strokeStyle = '#0c4a6e';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-5, -4, 10, 8);
        break;

      case 'frostbolt':
      case 'venom': {
        const col = p.kind === 'frostbolt' ? '#38bdf8' : '#2dd4bf';
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(-5, -4); ctx.lineTo(-2, 0); ctx.lineTo(-5, 4);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        break;
      }

      case 'slash':
      case 'axe':
      case 'claw':
      case 'leaf':
        ctx.beginPath();
        ctx.arc(0, 0, 7, -0.9, 0.9);
        ctx.strokeStyle = p.kind === 'claw' ? '#4ade80' : p.kind === 'leaf' ? '#86efac' : '#fff7ed';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        break;

      case 'spear':
      case 'moonarrow':
      case 'arrow':
      default:
        ctx.strokeStyle = p.kind === 'moonarrow' ? '#e879f9' : '#fef3c7';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-7, 0); ctx.lineTo(7, 0);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(9, 0); ctx.lineTo(4, -3); ctx.lineTo(4, 3);
        ctx.closePath();
        ctx.fill();
        break;
    }
    ctx.restore();
  }

  function drawParticles(ctx, particles) {
    for (const pt of particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.ring) {
        const rad = pt.size * (1.8 - alpha * 0.8);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFloatingTexts(ctx, texts) {
    for (const ft of texts) {
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 ' + ft.size + 'px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(15, 20, 35, 0.88)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }


  function drawPlaguePools(ctx, pools, hexR, time) {
    if (!pools || pools.length === 0) return;
    for (const pool of pools) {
      const al = Math.min(1, pool.timer / 0.6);
      const rr = hexR * 0.82;
      ctx.save();
      ctx.globalAlpha = al * 0.88;
      // Glowing toxic green ground pool
      const grad = ctx.createRadialGradient(pool.x, pool.y, 2, pool.x, pool.y, rr);
      grad.addColorStop(0, 'rgba(74, 222, 128, 0.68)');
      grad.addColorStop(0.65, 'rgba(22, 163, 74, 0.48)');
      grad.addColorStop(1, 'rgba(21, 128, 61, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, rr, rr * ISO_Y, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dashed poison ring
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, rr * 0.78, rr * 0.78 * ISO_Y, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated rising poison bubbles
      for (let b = 0; b < 4; b++) {
        const phase = (time * 1.9 + b * 0.73 + pool.x * 0.05) % 1;
        const bx = pool.x + Math.cos(b * 2.1 + pool.y) * rr * 0.42;
        const by = pool.y + Math.sin(b * 1.7) * rr * 0.24 - phase * 11;
        const br = 2 + (1 - phase) * 2.4;
        ctx.fillStyle = 'rgba(187, 247, 208, ' + ((1 - phase) * 0.85).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawBlizzardZones(ctx, zones, time) {
    if (!zones || zones.length === 0) return;
    for (const z of zones) {
      const al = Math.min(1, z.timer / 0.5);
      ctx.save();
      ctx.globalAlpha = al;
      // Frosted ground circle
      const grad = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.46)');
      grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.28)');
      grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(z.x, z.y, z.r, z.r * ISO_Y, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(z.x, z.y, z.r * 0.92, z.r * 0.92 * ISO_Y, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Falling diagonal ice shards
      for (let i = 0; i < 16; i++) {
        const prog = (time * 2.4 + i * 0.19) % 1;
        const ang = i * 1.97;
        const dist = ((i * 37) % 100) / 100 * z.r * 0.85;
        const gx = z.x + Math.cos(ang) * dist;
        const gy = z.y + Math.sin(ang) * dist * ISO_Y;
        const sy = gy - (1 - prog) * 140;
        const sx = gx + (1 - prog) * 32;
        ctx.strokeStyle = prog > 0.82 ? '#ffffff' : '#bae6fd';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 6, sy + 18);
        ctx.stroke();
        if (prog > 0.85) {
          ctx.beginPath();
          ctx.arc(gx, gy, (prog - 0.85) * 45, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  function drawStarfallBeams(ctx, beams) {
    if (!beams || beams.length === 0) return;
    for (const b of beams) {
      const ratio = Math.max(0, b.timer / b.maxTimer);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.35);
      // Tall vertical silver-violet starbeam from top of sky
      const bw = 10 + (1 - ratio) * 14;
      const grad = ctx.createLinearGradient(b.x - bw, b.y, b.x + bw, b.y);
      grad.addColorStop(0, 'rgba(192, 132, 252, 0)');
      grad.addColorStop(0.35, 'rgba(216, 180, 254, 0.78)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
      grad.addColorStop(0.65, 'rgba(216, 180, 254, 0.78)');
      grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(b.x - bw, 0, bw * 2, b.y + 8);

      // Impact star ring
      const ringR = 12 + (1 - ratio) * 28;
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, ringR, ringR * ISO_Y, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 4-point star flare
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      const fl = 14 * ratio + 4;
      ctx.moveTo(b.x, b.y - fl);
      ctx.lineTo(b.x + 3.5, b.y - 3.5);
      ctx.lineTo(b.x + fl, b.y);
      ctx.lineTo(b.x + 3.5, b.y + 3.5);
      ctx.lineTo(b.x, b.y + fl);
      ctx.lineTo(b.x - 3.5, b.y + 3.5);
      ctx.lineTo(b.x - fl, b.y);
      ctx.lineTo(b.x - 3.5, b.y - 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function renderFrame(ctx, state, w, h) {
    const t = state.elapsed;
    ctx.save();
    if (state.shake > 0) {
      const sx = (Math.random() - 0.5) * state.shake * 6;
      const sy = (Math.random() - 0.5) * state.shake * 6;
      ctx.translate(sx, sy);
    }

    drawBackground(ctx, w, h, t);

    const blindCost = state.getBlindBoxCost();
    const isAffordable = state.gold >= blindCost;
    const emptyBlueCount = state.countEmptyPlayerHexes();
    const canShowUpgrade = emptyBlueCount <= 4 || state.gold >= 240;

    for (const tile of state.sortedTiles) {
      const ownerRaceId = tile.owner === 'player' ? state.playerRaceId : (tile.owner === 'enemy' ? state.enemyRaceId : null);
      drawHexTile(ctx, tile, state.hexR, t, isAffordable, blindCost, ownerRaceId);
    }

    drawPlaguePools(ctx, state.plaguePools, state.hexR, t);

    for (const tile of state.sortedTiles) {
      if (tile.unit) {
        const upCost = tile.unit.star === 1 ? 120 : 260;
        const showUp = canShowUpgrade && state.gold >= upCost;
        drawUnit(ctx, tile.unit, tile, state.hexR, t, showUp, upCost);
      }
    }

    for (const p of state.projectiles) {
      drawProjectile(ctx, p, t);
    }

    drawBlizzardZones(ctx, state.blizzardZones, t);
    drawStarfallBeams(ctx, state.starfallBeams);

    if (state.bloodlustTimer > 0) {
      ctx.save();
      const pulse = 0.08 + 0.05 * Math.sin(t * 9);
      ctx.fillStyle = 'rgba(239, 68, 68, ' + pulse.toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    drawParticles(ctx, state.particles);
    drawFloatingTexts(ctx, state.floatingTexts);
    ctx.restore();
  }

  global.HEX_RENDERER = {
    ISO_Y,
    renderFrame
  };
})(window);
