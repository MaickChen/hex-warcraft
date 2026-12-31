(function (global) {
  'use strict';

  const ISO_Y = 0.80;
  const INK = '#1b1f2a';

  function hexPoints(cx, cy, r, isoY) {
    const iso = isoY || ISO_Y;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 180) * (60 * i - 30);
      pts.push({
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle) * iso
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
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawBackground(ctx, w, h, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#102749');
    grad.addColorStop(0.5, '#193b63');
    grad.addColorStop(1, '#0e223d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = 'rgba(130, 195, 255, 0.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const y = ((i * 110 + time * 10) % (h + 80)) - 40;
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += 48) {
        const wy = y + Math.sin(x * 0.02 + time * 1.1 + i) * 5;
        if (x === -20) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 30, w * 0.5, h * 0.45, Math.max(w, h) * 0.6);
    glow.addColorStop(0, 'rgba(90, 190, 255, 0.12)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function drawDemonHorns(ctx, cx, topY, s) {
    ctx.save();
    ctx.fillStyle = '#3f0f15';
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 5 * s, topY + 2 * s);
    ctx.quadraticCurveTo(cx - 10 * s, topY - 6 * s, cx - 4 * s, topY - 10 * s);
    ctx.quadraticCurveTo(cx - 3 * s, topY - 3 * s, cx - 1 * s, topY + 1 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 5 * s, topY + 2 * s);
    ctx.quadraticCurveTo(cx + 10 * s, topY - 6 * s, cx + 4 * s, topY - 10 * s);
    ctx.quadraticCurveTo(cx + 3 * s, topY - 3 * s, cx + 1 * s, topY + 1 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCostBadge(ctx, cx, cy, cost, affordable, r, isFrontline) {
    ctx.save();
    if (cost === '满员') {
      const bw = Math.max(30, r * 1.15), bh = Math.max(15, r * 0.53);
      drawRoundRect(ctx, cx - bw / 2, cy - bh / 2, bw, bh, bh / 2);
      ctx.fillStyle = 'rgba(30, 36, 48, 0.65)';
      ctx.fill();
      ctx.fillStyle = '#d6dbe5';
      ctx.font = '800 ' + Math.max(9, Math.round(r * 0.36)) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('满员', cx, cy + 0.5);
      ctx.restore();
      return;
    }
    const bw = Math.max(40, r * 1.42);
    const bh = Math.max(18, r * 0.60);
    const bx = cx - bw / 2;
    const by = cy - bh / 2;
    ctx.globalAlpha = affordable ? 0.98 : 0.62;

    drawRoundRect(ctx, bx, by, bw, bh, bh / 2);
    if (isFrontline) {
      ctx.fillStyle = affordable ? '#431407' : '#312328';
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = affordable ? '#fb923c' : '#9f7a7a';
      ctx.stroke();
    } else {
      ctx.fillStyle = affordable ? '#172947' : '#2b3648';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = affordable ? '#ffe066' : '#8fa2bf';
      ctx.stroke();
    }

    const cr = bh * 0.35;
    ctx.beginPath();
    ctx.arc(bx + cr + 3, cy, cr, 0, Math.PI * 2);
    if (isFrontline) {
      ctx.fillStyle = affordable ? '#f97316' : '#94a3b8';
      ctx.fill();
      ctx.fillStyle = '#fff7ed';
      ctx.font = '900 ' + Math.round(bh * 0.52) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚔', bx + cr + 3, cy + 0.5);
    } else {
      ctx.fillStyle = affordable ? '#ffcb2b' : '#94a3b8';
      ctx.fill();
      ctx.fillStyle = '#2b1900';
      ctx.font = '900 ' + Math.round(bh * 0.56) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', bx + cr + 3, cy + 0.5);
    }

    ctx.fillStyle = affordable ? (isFrontline ? '#ffedd5' : '#fff7c2') : '#cbd5e1';
    ctx.font = '900 ' + Math.round(bh * 0.60) + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(cost), bx + cr * 2 + 5.5, cy + 0.5);
    ctx.restore();
  }


  function drawBoardShoreline(ctx, state, isoY) {
    const r = state.hexR;
    const depth = r * 0.30;
    ctx.save();

    // Soft coastal foam/shallow-water halo around the entire chamfered board silhouette
    ctx.fillStyle = 'rgba(110, 215, 255, 0.20)';
    for (const t of state.tiles) {
      const pts = hexPoints(t.x, t.y + depth * 0.45, r * 1.16, isoY);
      tracePoly(ctx, pts);
      ctx.fill();
    }

    // Deep drop shadow below the extruded board
    ctx.fillStyle = 'rgba(6, 16, 32, 0.42)';
    for (const t of state.tiles) {
      const pts = hexPoints(t.x, t.y + depth * 1.45, r * 1.02, isoY);
      tracePoly(ctx, pts);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStylizedPine(ctx, x, y, sc) {
    // Soft ground shadow
    ctx.fillStyle = 'rgba(8, 32, 18, 0.30)';
    ctx.beginPath();
    ctx.ellipse(x + 1.2 * sc, y + 4.5 * sc, 5.8 * sc, 2.8 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(x - 1.3 * sc, y + 1.5 * sc, 2.6 * sc, 4.2 * sc);

    // 3 layered Warcraft cartoon pine boughs with sunlit left face
    for (let k = 0; k < 3; k++) {
      const yy = y - k * 3.6 * sc;
      const ww = (6.6 - k * 1.35) * sc;
      const hh = (6.4 - k * 0.5) * sc;
      ctx.beginPath();
      ctx.moveTo(x, yy - hh);
      ctx.lineTo(x + ww, yy + 1.8 * sc);
      ctx.lineTo(x - ww, yy + 1.8 * sc);
      ctx.closePath();
      ctx.fillStyle = k === 2 ? '#228b45' : '#166534';
      ctx.fill();
      ctx.strokeStyle = '#0b3b1e';
      ctx.lineWidth = 1.05;
      ctx.stroke();

      // Sunlit left facet highlight
      ctx.beginPath();
      ctx.moveTo(x, yy - hh + 0.8 * sc);
      ctx.lineTo(x - ww * 0.72, yy + 1.2 * sc);
      ctx.lineTo(x - ww * 0.08, yy + 1.0 * sc);
      ctx.closePath();
      ctx.fillStyle = 'rgba(134, 239, 172, 0.36)';
      ctx.fill();
    }
  }

  function drawMossyRock(ctx, x, y, sc) {
    ctx.fillStyle = 'rgba(10, 24, 20, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2.6 * sc, 6.2 * sc, 3.0 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x - 5.5 * sc, y + 2.2 * sc);
    ctx.lineTo(x - 3.6 * sc, y - 3.2 * sc);
    ctx.lineTo(x + 1.4 * sc, y - 4.0 * sc);
    ctx.lineTo(x + 5.6 * sc, y + 0.6 * sc);
    ctx.lineTo(x + 3.2 * sc, y + 3.2 * sc);
    ctx.closePath();
    ctx.fillStyle = '#64748b';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Sunlit top facet
    ctx.beginPath();
    ctx.moveTo(x - 3.4 * sc, y - 3.0 * sc);
    ctx.lineTo(x + 1.3 * sc, y - 3.8 * sc);
    ctx.lineTo(x + 2.2 * sc, y - 0.5 * sc);
    ctx.lineTo(x - 2.4 * sc, y - 0.2 * sc);
    ctx.closePath();
    ctx.fillStyle = '#94a3b8';
    ctx.fill();
  }

  function drawJungleHighlands(ctx, state, isoY, time) {
    const islands = state.obstacleIslands || [];
    if (islands.length === 0) return;

    const r = state.hexR;
    const depth = r * 0.34;
    const lift = r * 0.16; // raised highland plateau feel
    const tileMap = state.tileMap;

    // Axial directions matching hexPoints (i=0 at -30 deg = NE corner):
    // edge 0->1 (E): (+1, 0), edge 1->2 (SE): (0, +1), edge 2->3 (SW): (-1, +1),
    // edge 3->4 (W): (-1, 0), edge 4->5 (NW): (0, -1), edge 5->0 (NE): (+1, -1)
    const edgeDirs = [
      [1, 0],
      [0, 1],
      [-1, 1],
      [-1, 0],
      [0, -1],
      [1, -1]
    ];

    const isObs = (q, qr) => {
      const nb = tileMap.get(q + ',' + qr);
      return !!(nb && nb.obstacle);
    };

    ctx.save();

    for (let idx = 0; idx < islands.length; idx++) {
      const comp = islands[idx];
      if (!comp || comp.length === 0) continue;

      // Pass 1: Continuous 3D rocky cliff faces on exposed southern/outer edges
      for (const t of comp) {
        const pts = hexPoints(t.x, t.y - lift, r * 1.01, isoY);
        const botY = depth + lift;
        // South-facing edges are 1->2 (SE) and 2->3 (SW)
        for (const ei of [1, 2]) {
          const d = edgeDirs[ei];
          if (isObs(t.q + d[0], t.r + d[1])) continue;
          const p0 = pts[ei];
          const p1 = pts[(ei + 1) % 6];
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p1.x, p1.y + botY);
          ctx.lineTo(p0.x, p0.y + botY);
          ctx.closePath();
          const cg = ctx.createLinearGradient(0, p0.y, 0, p0.y + botY);
          cg.addColorStop(0, ei === 0 ? '#5b6778' : '#4a5568');
          cg.addColorStop(1, '#263242');
          ctx.fillStyle = cg;
          ctx.fill();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
          ctx.lineWidth = 1.25;
          ctx.stroke();

          // Subtle vertical cliff strata line
          const mx = (p0.x + p1.x) * 0.5;
          const my = (p0.y + p1.y) * 0.5;
          ctx.beginPath();
          ctx.moveTo(mx, my + 1.5);
          ctx.lineTo(mx, my + botY - 1.5);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Pass 2: Seamless merged highland grass plateau (slightly overlapping hexes eliminate internal seams)
      let minY = Infinity, maxY = -Infinity;
      for (const t of comp) {
        if (t.y < minY) minY = t.y;
        if (t.y > maxY) maxY = t.y;
      }
      const plateauGrad = ctx.createLinearGradient(0, minY - r, 0, maxY + r);
      plateauGrad.addColorStop(0, '#59a657');
      plateauGrad.addColorStop(0.5, '#3e8448');
      plateauGrad.addColorStop(1, '#2a623c');

      ctx.fillStyle = plateauGrad;
      for (const t of comp) {
        const pts = hexPoints(t.x, t.y - lift, r * 1.035, isoY);
        tracePoly(ctx, pts);
        ctx.fill();
      }

      // Soft inner sunlit meadow patches
      ctx.fillStyle = 'rgba(167, 243, 150, 0.16)';
      for (const t of comp) {
        const interiorCount = edgeDirs.reduce((acc, d) => acc + (isObs(t.q + d[0], t.r + d[1]) ? 1 : 0), 0);
        if (interiorCount >= 3) {
          ctx.beginPath();
          ctx.ellipse(t.x, t.y - lift - r * 0.08, r * 0.62, r * 0.48 * isoY, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Outer mossy cliff-rim contour stroke (only on boundary edges of the island)
      ctx.lineCap = 'round';
      for (const t of comp) {
        const pts = hexPoints(t.x, t.y - lift, r * 0.99, isoY);
        for (let ei = 0; ei < 6; ei++) {
          const d = edgeDirs[ei];
          if (isObs(t.q + d[0], t.r + d[1])) continue;
          const p0 = pts[ei];
          const p1 = pts[(ei + 1) % 6];
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = (ei === 4 || ei === 5) ? 'rgba(187, 247, 178, 0.68)' : 'rgba(17, 48, 30, 0.62)';
          ctx.lineWidth = (ei === 4 || ei === 5) ? 2.1 : 1.7;
          ctx.stroke();
        }
      }

      // Pass 3: Winding turquoise-blue mountain creek weaving through the interior of each island
      // Compute ordered spine points by grouping island tiles by row and averaging x
      const rowGroups = new Map();
      for (const t of comp) {
        if (!rowGroups.has(t.row)) rowGroups.set(t.row, []);
        rowGroups.get(t.row).push(t);
      }
      const sortedRows = Array.from(rowGroups.keys()).sort((a, b) => a - b);
      let creekSpine = [];
      if (sortedRows.length >= 4) {
        // Trim first and last row so the stream stays cleanly inside the highland plateau
        const innerRows = sortedRows.slice(1, sortedRows.length - 1);
        const spine = innerRows.map((rw, k) => {
          const arr = rowGroups.get(rw);
          const avgX = arr.reduce((s, u) => s + u.x, 0) / arr.length;
          const avgY = arr.reduce((s, u) => s + u.y, 0) / arr.length - lift;
          const sway = Math.sin(k * 1.15 + idx * 2.4) * r * 0.22;
          return { x: avgX + sway, y: avgY };
        });

        const traceSpine = () => {
          ctx.beginPath();
          ctx.moveTo(spine[0].x, spine[0].y);
          for (let i = 1; i < spine.length - 1; i++) {
            const mx = (spine[i].x + spine[i + 1].x) * 0.5;
            const my = (spine[i].y + spine[i + 1].y) * 0.5;
            ctx.quadraticCurveTo(spine[i].x, spine[i].y, mx, my);
          }
          const last = spine[spine.length - 1];
          ctx.lineTo(last.x, last.y);
        };

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Warm sandy bank
        traceSpine();
        ctx.strokeStyle = 'rgba(196, 172, 126, 0.55)';
        ctx.lineWidth = r * 0.54;
        ctx.stroke();

        // Deep turquoise channel
        traceSpine();
        ctx.strokeStyle = '#0e8ab4';
        ctx.lineWidth = r * 0.38;
        ctx.stroke();

        // Bright aqua water center
        traceSpine();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = r * 0.24;
        ctx.stroke();

        // Animated water shimmer dashes
        ctx.save();
        traceSpine();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
        ctx.lineWidth = Math.max(1.4, r * 0.09);
        ctx.setLineDash([r * 0.28, r * 0.42]);
        ctx.lineDashOffset = -(time * 14 + idx * 20);
        ctx.stroke();
        ctx.restore();
        creekSpine = spine;
      }

      // Pass 4: Clustered stylized pines & mossy rocks strictly recessed inside the highland
      // Pull every prop away from adjacent playable lane hexes so nothing obscures playable tiles.
      const props = [];
      for (const t of comp) {
        let pushX = 0;
        let pushY = 0;
        let obsNbs = 0;
        for (const d of edgeDirs) {
          const nb = tileMap.get((t.q + d[0]) + ',' + (t.r + d[1]));
          if (nb && nb.obstacle) {
            obsNbs++;
            pushX += (nb.x - t.x);
            pushY += (nb.y - t.y);
          }
        }
        const plen = Math.hypot(pushX, pushY) || 1;
        // Recessed anchor pulled toward interior obstacle neighbors
        const pull = obsNbs >= 4 ? 0.06 : 0.26;
        const ax = t.x + (pushX / plen) * r * pull;
        const ay = t.y - lift + (pushY / plen) * r * pull;

        const h = ((t.col * 37 + t.row * 73) % 100) / 100;
        const baseScale = Math.max(0.68, r / 26);

        if (obsNbs >= 4) {
          // Dense interior cluster: 2 pines offset slightly away from stream center
          const side = h > 0.5 ? 1 : -1;
          props.push({ kind: 'pine', x: ax + side * r * 0.26, y: ay - r * 0.06, sc: baseScale * (0.95 + h * 0.22) });
          if (h > 0.35) {
            props.push({ kind: 'rock', x: ax - side * r * 0.22, y: ay + r * 0.14, sc: baseScale * 0.85 });
          }
        } else if (h > 0.28) {
          // Border highland tile: single compact pine or mossy boulder pulled inward
          props.push({
            kind: h > 0.72 ? 'rock' : 'pine',
            x: ax,
            y: ay + r * 0.04,
            sc: baseScale * (0.76 + (h % 0.2) * 0.9)
          });
        }
      }

      const nearCreek = (px, py) => {
        for (let i = 0; i < creekSpine.length; i++) {
          if (Math.hypot(px - creekSpine[i].x, py - creekSpine[i].y) < r * 0.42) return true;
        }
        return false;
      };
      props.sort((a, b) => a.y - b.y);
      for (const p of props) {
        if (nearCreek(p.x, p.y)) continue;
        if (p.kind === 'pine') drawStylizedPine(ctx, p.x, p.y, p.sc);
        else drawMossyRock(ctx, p.x, p.y, p.sc);
      }
    }

    ctx.restore();
  }

  function drawChest(ctx, tile, r, time, isDouble) {
    if (!tile.chest) return;
    const claimed = tile.chestClaimed && tile.chestClaimed.player && tile.owner === 'player';
    const cx = tile.x;
    const cy = tile.y - 2;
    const bob = Math.sin(time * 3 + tile.col) * 1.2;
    const sc = Math.max(0.82, Math.min(1.15, r / 23)) * (isDouble && !claimed ? 1.16 : 1);
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(sc, sc);
    if (!claimed) {
      const glowR = isDouble ? 19 : 14;
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, glowR);
      glow.addColorStop(0, isDouble ? 'rgba(254, 240, 138, 0.85)' : 'rgba(253, 224, 71, 0.55)');
      glow.addColorStop(0.55, isDouble ? 'rgba(250, 204, 21, 0.45)' : 'rgba(253, 224, 71, 0.15)');
      glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.fill();
      if (isDouble) {
        for (let k = 0; k < 4; k++) {
          const a = time * 2.6 + (k * Math.PI) / 2;
          const sx = Math.cos(a) * 12;
          const sy = Math.sin(a) * 7.5;
          ctx.fillStyle = k % 2 === 0 ? '#fffbeb' : '#fde047';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.fillStyle = claimed ? '#a16207' : (isDouble ? '#fbbf24' : '#f59e0b');
    ctx.strokeStyle = isDouble && !claimed ? '#fef08a' : '#1b1f2a';
    ctx.lineWidth = isDouble && !claimed ? 1.7 : 1.4;
    drawRoundRect(ctx, -8.5, -5.5, 17, 11.5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(-8.5, -1.6, 17, 2.4);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0.2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (isDouble && !claimed) {
      drawRoundRect(ctx, -13, -16, 26, 10, 4);
      ctx.fillStyle = 'rgba(120, 53, 15, 0.92)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 7.8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('60🪙', 0, -10.8);
    }
    ctx.restore();
  }

  function drawHexTile(ctx, tile, r, time, isAffordable, blindCost, ownerRaceId, isFrontline, isoY) {
    if (tile.obstacle) return; // Rendered cohesively by drawJungleHighlands
    const iso = isoY || ISO_Y;
    const flipLift = tile.flipAnim > 0 ? Math.sin(tile.flipAnim * Math.PI) * 11 : 0;
    const scale = tile.flipAnim > 0 ? 1 + Math.sin(tile.flipAnim * Math.PI) * 0.12 : 1;
    const cx = tile.x;
    const cy = tile.y - flipLift;
    const rr = r * 0.96 * scale;
    const depth = r * 0.30;
    const pts = hexPoints(cx, cy, rr, iso);

    ctx.save();
    let topLight, topDark, sideColor, rimColor;
    const isBlight = ownerRaceId === 'undead' && (tile.owner === 'player' || tile.owner === 'enemy');
    if (isBlight && tile.owner === 'player') {
      topLight = '#7c3aed';
      topDark = '#4c1d95';
      sideColor = '#2e1065';
      rimColor = '#a7f3d0';
    } else if (isBlight && tile.owner === 'enemy') {
      topLight = '#86198f';
      topDark = '#4a044e';
      sideColor = '#2e0533';
      rimColor = '#f472b6';
    } else if (tile.owner === 'player') {
      topLight = '#4da6ff';
      topDark = '#2368d4';
      sideColor = '#17428f';
      rimColor = '#9bd4ff';
    } else if (tile.owner === 'enemy') {
      topLight = '#e8685c';
      topDark = '#ad342c';
      sideColor = '#6f1b17';
      rimColor = '#ffaaa0';
    } else if (tile.lane === 'top' || tile.lane === 'bot') {
      // Warm light-golden sandy dirt road
      topLight = '#f1d287';
      topDark = '#d19f52';
      sideColor = '#93672e';
      rimColor = '#fbf0cc';
    } else if (tile.lane === 'mid') {
      // Light off-white / cream cobblestone mid lane
      topLight = '#f0eadc';
      topDark = '#cfc5af';
      sideColor = '#8a7f6a';
      rimColor = '#fbf8f0';
    } else {
      topLight = '#9ad36a';
      topDark = '#5eae45';
      sideColor = '#347d2a';
      rimColor = '#d7f5b0';
    }

    const botPts = pts.map((p) => ({ x: p.x, y: p.y + depth }));
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.lineTo(pts[3].x, pts[3].y);
    ctx.lineTo(botPts[3].x, botPts[3].y);
    ctx.lineTo(botPts[2].x, botPts[2].y);
    ctx.lineTo(botPts[1].x, botPts[1].y);
    ctx.lineTo(botPts[0].x, botPts[0].y);
    ctx.closePath();
    ctx.fillStyle = sideColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(8, 15, 28, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    tracePoly(ctx, pts);
    const tg = ctx.createLinearGradient(cx, cy - rr * iso, cx, cy + rr * iso);
    tg.addColorStop(0, topLight);
    tg.addColorStop(1, topDark);
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.lineWidth = 1.65;
    ctx.strokeStyle = rimColor;
    ctx.stroke();

    const innerPts = hexPoints(cx, cy, rr * 0.84, iso);
    tracePoly(ctx, innerPts);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (tile.owner === 'neutral') {
      if (tile.lane === 'mid') {
        // Subtle cobblestone paving joints
        ctx.strokeStyle = 'rgba(130, 118, 96, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - rr * 0.36, cy - rr * 0.06 * iso);
        ctx.lineTo(cx + rr * 0.36, cy - rr * 0.06 * iso);
        ctx.moveTo(cx - rr * 0.04, cy - rr * 0.42 * iso);
        ctx.lineTo(cx - rr * 0.04, cy - rr * 0.06 * iso);
        ctx.moveTo(cx + rr * 0.12, cy - rr * 0.06 * iso);
        ctx.lineTo(cx + rr * 0.12, cy + rr * 0.36 * iso);
        ctx.stroke();
      } else {
        // Subtle warm sand pebbles
        ctx.fillStyle = 'rgba(255, 250, 220, 0.32)';
        ctx.beginPath();
        ctx.arc(cx - rr * 0.26, cy - rr * 0.12 * iso, 1.9, 0, Math.PI * 2);
        ctx.arc(cx + rr * 0.22, cy + rr * 0.14 * iso, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (isBlight) {
      ctx.save();
      const bp = 0.22 + 0.14 * Math.sin(time * 3.2 + tile.q * 1.1 + tile.r * 0.8);
      ctx.strokeStyle = 'rgba(74, 222, 128, ' + bp.toFixed(2) + ')';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, rr * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(74, 222, 128, ' + (bp + 0.12).toFixed(2) + ')';
      const mx = cx + Math.cos(time * 1.6 + tile.q) * rr * 0.34;
      const my = cy + Math.sin(time * 1.9 + tile.r) * rr * 0.20;
      ctx.beginPath();
      ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (tile.owner === 'enemy') {
      drawDemonHorns(ctx, cx, cy - rr * iso * 0.74, Math.max(0.70, r / 30));
    }

    if (tile.owner === 'player' && !tile.unit && isAffordable) {
      const pulse = 0.45 + 0.4 * Math.sin(time * 5 + tile.q * 0.7 + tile.r * 0.9);
      tracePoly(ctx, innerPts);
      ctx.strokeStyle = isFrontline
        ? 'rgba(251, 146, 60, ' + pulse.toFixed(2) + ')'
        : 'rgba(255, 232, 110, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = isFrontline ? 2.6 : 2.2;
      ctx.stroke();
    }

    if (tile.owner === 'player' && !tile.unit && blindCost === '满员') {
      tracePoly(ctx, pts);
      ctx.fillStyle = 'rgba(20, 28, 43, 0.30)';
      ctx.fill();
    }

    if (tile.owner === 'player' && !tile.unit && blindCost != null) {
      drawCostBadge(ctx, cx, cy + 1, blindCost, isAffordable, r, isFrontline);
    }
    ctx.restore();
  }

  // ==================== REDESIGNED 4 CITADELS ====================
  function drawCitadelSprite(ctx, raceId, team, time, star) {
    const st = star || 1;
    const main = team === 'player' ? '#2563eb' : '#dc2626';
    const mainLight = team === 'player' ? '#60a5fa' : '#f87171';
    const gold = '#facc15';
    const bob = Math.sin(time * 2.6) * 1.4;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Tier ★2 / ★3 radiant base aura
    if (st >= 2) {
      ctx.save();
      const pulse = 0.45 + 0.25 * Math.sin(time * 4.5);
      ctx.beginPath();
      ctx.ellipse(0, 8, st === 3 ? 25 : 21, st === 3 ? 11 : 9, 0, 0, Math.PI * 2);
      ctx.strokeStyle = st === 3 ? ('rgba(250, 204, 21, ' + (pulse + 0.2).toFixed(2) + ')') : ('rgba(147, 197, 253, ' + pulse.toFixed(2) + ')');
      ctx.lineWidth = st === 3 ? 3 : 2;
      ctx.stroke();
      ctx.fillStyle = st === 3 ? 'rgba(250, 204, 21, 0.14)' : 'rgba(147, 197, 253, 0.10)';
      ctx.fill();
      ctx.restore();
    }

    if (raceId === 'human') {
      // Stormwind Keep: crenellated stone fortress, twin blue-roofed watchtowers, arched gate & fluttering pennant
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      // Central keep wall
      drawRoundRect(ctx, -16, -11, 32, 20, 3);
      ctx.fill();
      ctx.stroke();
      // Stone highlight band
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(-14, -9, 28, 4);
      // Crenellations along top wall
      ctx.fillStyle = '#cbd5e1';
      for (let bx = -13; bx <= 9; bx += 7) {
        ctx.fillRect(bx, -15, 4.5, 4.5);
        ctx.strokeRect(bx, -15, 4.5, 4.5);
      }
      // Twin side towers
      for (const sx of [-19, 10]) {
        drawRoundRect(ctx, sx, -19, 9, 28, 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.stroke();
        // Conical roof
        ctx.beginPath();
        ctx.moveTo(sx - 2, -19);
        ctx.lineTo(sx + 4.5, -30);
        ctx.lineTo(sx + 11, -19);
        ctx.closePath();
        ctx.fillStyle = main;
        ctx.fill();
        ctx.stroke();
        // Roof highlight
        ctx.beginPath();
        ctx.moveTo(sx + 4.5, -28);
        ctx.lineTo(sx + 1.5, -20);
        ctx.strokeStyle = mainLight;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
      }
      // Central spire + fluttering pennant
      drawRoundRect(ctx, -6, -24, 12, 13, 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -24);
      ctx.lineTo(0, -34);
      ctx.lineTo(8, -24);
      ctx.closePath();
      ctx.fillStyle = main;
      ctx.fill();
      ctx.stroke();
      // Pennant
      const wave = Math.sin(time * 5.5) * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(0, -41);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -41);
      ctx.quadraticCurveTo(5, -40 + wave, 11, -38.5 + wave * 0.6);
      ctx.lineTo(0, -36);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.stroke();
      // Arched oak/iron gate
      ctx.beginPath();
      ctx.moveTo(-5.5, 9);
      ctx.lineTo(-5.5, -1);
      ctx.arc(0, -1, 5.5, Math.PI, 0);
      ctx.lineTo(5.5, 9);
      ctx.closePath();
      ctx.fillStyle = '#451a03';
      ctx.fill();
      ctx.stroke();
      // Golden Lion Crest above gate
      ctx.beginPath();
      ctx.arc(0, -11, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.stroke();
    } else if (raceId === 'orc') {
      // Orgrimmar Spiked Fortress: red-iron plated bunker, huge bone tusks, blazing brazier & iron spikes
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      // Huge curved bone tusks framing fortress
      ctx.fillStyle = '#fef3c7';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 13, 8);
        ctx.quadraticCurveTo(dir * 25, -4, dir * 19, -22);
        ctx.quadraticCurveTo(dir * 16, -8, dir * 9, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Heavy iron-red citadel body
      ctx.beginPath();
      ctx.moveTo(-17, 9);
      ctx.lineTo(-14, -14);
      ctx.lineTo(0, -24);
      ctx.lineTo(14, -14);
      ctx.lineTo(17, 9);
      ctx.closePath();
      ctx.fillStyle = '#7f1d1d';
      ctx.fill();
      ctx.stroke();
      // Dark steel armor plates
      ctx.fillStyle = '#475569';
      drawRoundRect(ctx, -13, -12, 26, 9, 2);
      ctx.fill();
      ctx.stroke();
      // Roof spikes
      ctx.fillStyle = '#94a3b8';
      for (const [sx, sy] of [[-11, -15], [0, -25], [11, -15]]) {
        ctx.beginPath();
        ctx.moveTo(sx - 3, sy + 3);
        ctx.lineTo(sx, sy - 8);
        ctx.lineTo(sx + 3, sy + 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Blazing Horde Brazier on top
      const f = Math.sin(time * 9) * 1.5;
      ctx.beginPath();
      ctx.arc(0, -18, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-3.5, -18);
      ctx.quadraticCurveTo(0, -28 + f, 3.5, -18);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      // Iron portcullis gate
      drawRoundRect(ctx, -6.5, -2, 13, 11, 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.stroke();
      // Team war banner stripe
      ctx.fillStyle = main;
      ctx.fillRect(-10, -10, 20, 3);

    } else if (raceId === 'nightelf') {
      // World Tree of Life: gnarled trunk, glowing cyan arcane roots, lush emerald-violet canopy & orbiting wisps
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      // Glowing cyan arcane roots at base
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2.4;
      for (const rx of [-12, -5, 5, 12]) {
        ctx.beginPath();
        ctx.moveTo(rx * 0.4, 4);
        ctx.quadraticCurveTo(rx, 9, rx * 1.35, 10);
        ctx.stroke();
      }
      // Gnarled ancient trunk
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-11, 10);
      ctx.quadraticCurveTo(-7, -3, -8, -14);
      ctx.lineTo(8, -14);
      ctx.quadraticCurveTo(7, -3, 11, 10);
      ctx.closePath();
      ctx.fillStyle = '#6b4226';
      ctx.fill();
      ctx.stroke();
      // Glowing arcane hollow / face
      ctx.beginPath();
      ctx.ellipse(0, -1, 4.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#22d3ee';
      ctx.fill();
      ctx.stroke();
      // Lush layered canopy (violet-emerald)
      const puffs = [
        [-13, -15, 10, '#16a34a'],
        [13, -15, 10, '#16a34a'],
        [-6, -24, 11, '#22c55e'],
        [7, -23, 10.5, '#7e22ce'],
        [0, -17, 12, main === '#2563eb' ? '#10b981' : '#a21caf']
      ];
      for (const [px, py, pr, col] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.stroke();
      }
      // Moon crest on crown
      ctx.beginPath();
      ctx.arc(0, -24, 4.5, 0.3, Math.PI * 1.7);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      // Orbiting wisp
      const wx = Math.cos(time * 2.5) * 19;
      const wy = -16 + Math.sin(time * 2.5) * 6;
      ctx.beginPath();
      ctx.arc(wx, wy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fill();

    } else {
      // Undead Floating Necropolis: hovering obsidian pyramid, green soul-fire vortex, orbiting obelisks
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      // Swirling green soul-fire under necropolis
      ctx.save();
      ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 8, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.translate(0, bob - 3);
      // Floating corner obelisks
      for (const ox of [-18, 18]) {
        ctx.beginPath();
        ctx.moveTo(ox, -16 - bob * 0.6);
        ctx.lineTo(ox - 3.5, -5 - bob * 0.6);
        ctx.lineTo(ox, 2 - bob * 0.6);
        ctx.lineTo(ox + 3.5, -5 - bob * 0.6);
        ctx.closePath();
        ctx.fillStyle = '#312e81';
        ctx.fill();
        ctx.stroke();
      }
      // Main obsidian pyramid
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(17, 5);
      ctx.lineTo(0, 9);
      ctx.lineTo(-17, 5);
      ctx.closePath();
      ctx.fillStyle = '#1e1b4b';
      ctx.fill();
      ctx.stroke();
      // Facet highlight
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(0, 9);
      ctx.lineTo(-17, 5);
      ctx.closePath();
      ctx.fillStyle = '#312e81';
      ctx.fill();
      ctx.stroke();
      // Glowing green rune stripes
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, -3);
      ctx.lineTo(0, 0);
      ctx.lineTo(11, -3);
      ctx.moveTo(-7, -12);
      ctx.lineTo(0, -10);
      ctx.lineTo(7, -12);
      ctx.stroke();
      // Apex soul crystal
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(4.5, -31);
      ctx.lineTo(0, -25);
      ctx.lineTo(-4.5, -31);
      ctx.closePath();
      ctx.fillStyle = '#4ade80';
      ctx.fill();
      ctx.stroke();
    }

    // Tier ★2 / ★3 Citadel Architectural Upgrades (extra banners, spires, & golden crown halo!)
    if (st >= 2) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      for (const bx of [-21, 21]) {
        ctx.beginPath();
        ctx.moveTo(bx, 4);
        ctx.lineTo(bx, -16);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx, -16);
        ctx.lineTo(bx + (bx < 0 ? -6 : 6), -13);
        ctx.lineTo(bx, -9);
        ctx.closePath();
        ctx.fillStyle = st === 3 ? '#facc15' : mainLight;
        ctx.fill();
        ctx.stroke();
      }
    }
    if (st >= 3) {
      // Grand glowing golden crown halo above Citadel
      ctx.save();
      const gy = -39 + Math.sin(time * 4) * 1.6;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7, gy + 4);
      ctx.lineTo(-8, gy - 3);
      ctx.lineTo(-3, gy + 1);
      ctx.lineTo(0, gy - 5);
      ctx.lineTo(3, gy + 1);
      ctx.lineTo(8, gy - 3);
      ctx.lineTo(7, gy + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // ==================== REDESIGNED 24 UNITS + SKELETON ====================
  function drawRaceUnitSprite(ctx, sprite, team, t, atkAnim) {
    const teamCol = team === 'player' ? '#2563eb' : '#dc2626';
    const teamLight = team === 'player' ? '#60a5fa' : '#f87171';
    const swing = atkAnim > 0 ? Math.sin(atkAnim * Math.PI) : 0;
    const idle = Math.sin(t * 4.2);

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;

    switch (sprite) {
      // ---------- HUMAN ----------
      case 'human_mine': {
        // Timber mine entrance with glowing gold ore cart & animated miner swinging pickaxe
        // Rock mound
        ctx.beginPath();
        ctx.arc(-2, -1, 13, Math.PI, 0);
        ctx.lineTo(11, 7);
        ctx.lineTo(-15, 7);
        ctx.closePath();
        ctx.fillStyle = '#64748b';
        ctx.fill();
        ctx.stroke();
        // Dark tunnel arch
        ctx.beginPath();
        ctx.arc(-3, 2, 7.5, Math.PI, 0);
        ctx.lineTo(4.5, 7);
        ctx.lineTo(-10.5, 7);
        ctx.closePath();
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        // Timber arch beams
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-12, -5, 3, 12);
        ctx.strokeRect(-12, -5, 3, 12);
        ctx.fillRect(3, -5, 3, 12);
        ctx.strokeRect(3, -5, 3, 12);
        ctx.fillRect(-13, -8, 20, 3.5);
        ctx.strokeRect(-13, -8, 20, 3.5);
        // Glowing gold ore cart
        drawRoundRect(ctx, -9, 1, 12, 6.5, 2);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-5, 0.5, 3.3, 0, Math.PI * 2);
        ctx.arc(-1, 0, 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Animated miner swinging pickaxe on right
        const pickRot = Math.sin(t * 6.5) * 0.65 - 0.3;
        ctx.fillStyle = teamCol;
        drawRoundRect(ctx, 6, -3, 7, 9, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(9.5, -6.5, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = '#fed7aa';
        ctx.fill();
        ctx.stroke();
        // Miner helmet
        ctx.beginPath();
        ctx.arc(9.5, -8, 4, Math.PI, 0);
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.stroke();
        // Pickaxe
        ctx.save();
        ctx.translate(7, -2);
        ctx.rotate(pickRot);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-7, -8);
        ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-7, -8, 4.2, -0.8, 1.1);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'human_footman': {
        // Plumed silver knight helmet, royal-blue kite shield with gold cross, gleaming broadsword
        // Armored body
        drawRoundRect(ctx, -7.5, -5, 15, 13, 4);
        ctx.fillStyle = '#94a3b8';
        ctx.fill();
        ctx.stroke();
        // Tabard stripe
        ctx.fillStyle = teamCol;
        ctx.fillRect(-3.5, -3, 7, 10);
        // Silver knight helmet
        ctx.beginPath();
        ctx.arc(0, -10.5, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.stroke();
        // Visor slit
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-4, -11.5, 8, 2.2);
        // Plume crest
        ctx.beginPath();
        ctx.moveTo(-1, -16.5);
        ctx.quadraticCurveTo(5, -23, 8, -15);
        ctx.quadraticCurveTo(4, -16, 1, -16);
        ctx.closePath();
        ctx.fillStyle = teamLight;
        ctx.fill();
        ctx.stroke();
        // Royal kite shield with gold cross
        ctx.save();
        ctx.translate(-8.5 - swing * 2.5, 0);
        ctx.beginPath();
        ctx.moveTo(-5, -7);
        ctx.lineTo(5, -7);
        ctx.lineTo(4.5, 2);
        ctx.lineTo(0, 8.5);
        ctx.lineTo(-4.5, 2);
        ctx.closePath();
        ctx.fillStyle = teamCol;
        ctx.fill();
        ctx.stroke();
        // Gold cross on shield
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-1.2, -5.2, 2.4, 10.5);
        ctx.fillRect(-3.5, -2.5, 7, 2.2);
        ctx.restore();
        // Gleaming broadsword
        ctx.save();
        ctx.translate(7.5, -1);
        ctx.rotate(-0.45 + swing * 1.45);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-1.5, 0);
        ctx.lineTo(2, 0);
        ctx.lineTo(1.5, -15);
        ctx.lineTo(0, -18);
        ctx.lineTo(-1.5, -15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gold crossguard
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-4, -1.5, 8, 2.5);
        ctx.strokeRect(-4, -1.5, 8, 2.5);
        ctx.restore();
        break;
      }

      case 'human_rifleman': {
        // Bearded dwarf sharpshooter with brown cape, brass-trimmed blunderbuss rifle & muzzle flash
        // Brown cape behind
        ctx.beginPath();
        ctx.moveTo(-8, -6);
        ctx.lineTo(-11, 8);
        ctx.lineTo(7, 8);
        ctx.lineTo(6, -6);
        ctx.closePath();
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.stroke();
        // Tunic
        drawRoundRect(ctx, -6.5, -4, 13, 11, 3.5);
        ctx.fillStyle = teamCol;
        ctx.fill();
        ctx.stroke();
        // Dwarf head + huge bushy beard
        ctx.beginPath();
        ctx.arc(0, -9.5, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fed7aa';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5.5, -8.5);
        ctx.quadraticCurveTo(0, 1, 5.5, -8.5);
        ctx.quadraticCurveTo(0, -6.5, -5.5, -8.5);
        ctx.closePath();
        ctx.fillStyle = '#b45309';
        ctx.fill();
        ctx.stroke();
        // Fur-rimmed sharpshooter hood/helm
        ctx.beginPath();
        ctx.arc(0, -11.5, 5.8, Math.PI, 0);
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.stroke();
        // Brass-trimmed blunderbuss rifle
        ctx.save();
        ctx.translate(1, -2 - swing * 1.2);
        ctx.rotate(-0.18 - swing * 0.16);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-3, -1, 11, 3.5);
        ctx.strokeRect(-3, -1, 11, 3.5);
        ctx.fillStyle = '#334155';
        ctx.fillRect(6, -2, 11, 3.2);
        ctx.strokeRect(6, -2, 11, 3.2);
        // Brass flared muzzle
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(15, -2.5);
        ctx.lineTo(19, -4);
        ctx.lineTo(19, 2.8);
        ctx.lineTo(15, 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Muzzle flash on attack
        if (swing > 0.2) {
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.arc(21, -0.6, 5.2 * swing, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(21, -0.6, 2.8 * swing, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }

      case 'human_tower': {
        // Battlement stone watchtower with blue/red conical roof, arrow slits & fluttering pennant
        drawRoundRect(ctx, -9.5, -13, 19, 21, 2.5);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
        ctx.stroke();
        // Stone blocks lines
        ctx.strokeStyle = 'rgba(51,65,85,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-9, -4); ctx.lineTo(9, -4);
        ctx.moveTo(-9, 2); ctx.lineTo(9, 2);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        // Battlements
        drawRoundRect(ctx, -11.5, -17, 23, 5, 1.5);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.stroke();
        // Arrow slits
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-5, -9, 2.5, 6);
        ctx.fillRect(2.5, -9, 2.5, 6);
        // Conical roof
        ctx.beginPath();
        ctx.moveTo(-12.5, -17);
        ctx.lineTo(0, -30);
        ctx.lineTo(12.5, -17);
        ctx.closePath();
        ctx.fillStyle = teamCol;
        ctx.fill();
        ctx.stroke();
        // Gold roof trim
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-11, -17); ctx.lineTo(11, -17);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        // Fluttering pennant
        const wv = Math.sin(t * 6) * 2;
        ctx.beginPath();
        ctx.moveTo(0, -30); ctx.lineTo(0, -36);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -36);
        ctx.quadraticCurveTo(5, -35 + wv, 9.5, -33.5 + wv * 0.6);
        ctx.lineTo(0, -31.5);
        ctx.closePath();
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'human_mortar': {
        // Wheeled brass mortar cannon + helmeted dwarf loader with fuse spark
        // Dwarf loader behind
        ctx.fillStyle = teamCol;
        drawRoundRect(ctx, -13, -6, 9, 11, 3);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-8.5, -10, 4.4, 0, Math.PI * 2);
        ctx.fillStyle = '#fed7aa';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-8.5, -11.5, 4.6, Math.PI, 0);
        ctx.fillStyle = '#94a3b8';
        ctx.fill();
        ctx.stroke();
        // Timber carriage
        drawRoundRect(ctx, -6, -1, 16, 6, 2);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.stroke();
        // Brass mortar barrel angled upward
        ctx.save();
        ctx.translate(2, -1);
        ctx.rotate(-0.55 - swing * 0.25);
        drawRoundRect(ctx, -5, -6, 17, 10, 3);
        ctx.fillStyle = '#d97706';
        ctx.fill();
        ctx.stroke();
        // Barrel brass ring + mouth
        ctx.fillStyle = '#facc15';
        ctx.fillRect(8, -6.5, 4, 11);
        ctx.strokeRect(8, -6.5, 4, 11);
        ctx.restore();
        // Spoked wooden wheel
        ctx.beginPath();
        ctx.arc(1, 5.5, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#451a03';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(1, 5.5, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#facc15';
        ctx.fill();
        // Sparking fuse
        const sp = 0.7 + 0.3 * Math.sin(t * 16);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-2, -6, 3 * sp, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'human_gryphon': {
        // Winged golden-brown gryphon with flapping wings + dwarf rider wielding glowing Storm Hammer
        const flap = Math.sin(t * 7.5) * 6;
        ctx.translate(0, -4 + Math.sin(t * 4) * 2);
        // Back wing
        ctx.beginPath();
        ctx.moveTo(-2, -4);
        ctx.quadraticCurveTo(-15, -18 + flap, -19, -4 + flap * 0.6);
        ctx.quadraticCurveTo(-11, -2, -2, 0);
        ctx.closePath();
        ctx.fillStyle = '#b45309';
        ctx.fill();
        ctx.stroke();
        // Gryphon body
        ctx.beginPath();
        ctx.ellipse(0, 1, 10, 6.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#d97706';
        ctx.fill();
        ctx.stroke();
        // Eagle head & sharp golden beak
        ctx.beginPath();
        ctx.arc(9, -3, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(13, -4);
        ctx.lineTo(18, -1.5);
        ctx.lineTo(12.5, 0.5);
        ctx.closePath();
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.stroke();
        // Front wing
        ctx.beginPath();
        ctx.moveTo(1, -3);
        ctx.quadraticCurveTo(10, -21 - flap, 18, -8 - flap * 0.6);
        ctx.quadraticCurveTo(8, -4, 1, 1);
        ctx.closePath();
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.stroke();
        // Dwarf rider
        ctx.fillStyle = teamCol;
        drawRoundRect(ctx, -4, -10, 8, 8, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -13, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = '#fed7aa';
        ctx.fill();
        ctx.stroke();
        // Glowing Storm Hammer
        ctx.save();
        ctx.translate(4, -10);
        ctx.rotate(-0.4 + swing * 1.6);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 2); ctx.lineTo(5, -9);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        drawRoundRect(ctx, 1, -13, 9, 5.5, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      // ---------- ORC ----------
      case 'orc_mine': {
        // Spiked red-iron Horde mine with glowing gold nuggets & green peon swinging pickaxe
        ctx.beginPath();
        ctx.moveTo(-14, 7);
        ctx.lineTo(-12, -7);
        ctx.lineTo(-2, -13);
        ctx.lineTo(8, -7);
        ctx.lineTo(9, 7);
        ctx.closePath();
        ctx.fillStyle = '#7f1d1d';
        ctx.fill();
        ctx.stroke();
        // Iron spikes on roof
        ctx.fillStyle = '#94a3b8';
        for (const [sx, sy] of [[-9, -8], [-2, -13], [5, -8]]) {
          ctx.beginPath();
          ctx.moveTo(sx - 2, sy + 1);
          ctx.lineTo(sx, sy - 5.5);
          ctx.lineTo(sx + 2, sy + 1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        // Dark cave mouth + glowing gold nuggets
        ctx.beginPath();
        ctx.arc(-2, 3, 6.5, Math.PI, 0);
        ctx.lineTo(4.5, 7);
        ctx.lineTo(-8.5, 7);
        ctx.closePath();
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-5, 5, 3, 0, Math.PI * 2);
        ctx.arc(0, 4.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Green peon swinging pickaxe
        const pr = Math.sin(t * 7) * 0.7 - 0.25;
        ctx.fillStyle = '#16a34a';
        drawRoundRect(ctx, 6, -3, 7.5, 9, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(9.8, -6.8, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(7, -2);
        ctx.rotate(pr);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-7, -8);
        ctx.stroke();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-7, -8, 4, -0.7, 1.1);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'orc_grunt': {
        // Broad-shouldered green orc with horned iron helm, spiked red pauldrons & huge double-bladed battleaxe
        // Broad torso
        drawRoundRect(ctx, -9.5, -6, 19, 14, 5);
        ctx.fillStyle = '#16a34a';
        ctx.fill();
        ctx.stroke();
        // Leather harness
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-7, -5); ctx.lineTo(7, 7);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        // Spiked red/team pauldrons
        for (const px of [-10, 10]) {
          ctx.beginPath();
          ctx.arc(px, -3.5, 4.8, 0, Math.PI * 2);
          ctx.fillStyle = teamCol === '#2563eb' ? '#b91c1c' : '#991b1b';
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.moveTo(px - 1.5, -7);
          ctx.lineTo(px + (px < 0 ? -3 : 3), -11.5);
          ctx.lineTo(px + 1.5, -7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        // Orc head & tusks
        ctx.beginPath();
        ctx.arc(0, -10.5, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.stroke();
        // Tusks
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-3.5, -8.5, 2, 3);
        ctx.fillRect(1.5, -8.5, 2, 3);
        // Horned iron helm
        ctx.beginPath();
        ctx.arc(0, -12, 6.4, Math.PI, 0);
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dir * 5.5, -13);
          ctx.quadraticCurveTo(dir * 11, -16, dir * 8.5, -21);
          ctx.quadraticCurveTo(dir * 7, -16, dir * 4, -15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        // Huge double-bladed battleaxe
        ctx.save();
        ctx.translate(9, -1);
        ctx.rotate(-0.4 + swing * 1.75);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, 6); ctx.lineTo(0, -16);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.quadraticCurveTo(9, -18, 9, -8);
        ctx.quadraticCurveTo(4, -7, 0, -9);
        ctx.quadraticCurveTo(-4, -7, -9, -8);
        ctx.quadraticCurveTo(-9, -18, 0, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'orc_headhunter': {
        // Tall teal-skinned troll with red mohawk crest & long throwing spear
        // Lean body
        drawRoundRect(ctx, -6, -6, 12, 14, 4);
        ctx.fillStyle = '#0d9488';
        ctx.fill();
        ctx.stroke();
        // Tribal sash
        ctx.fillStyle = teamCol;
        ctx.fillRect(-6, 1, 12, 3.5);
        // Troll head
        ctx.beginPath();
        ctx.arc(0, -11, 5.4, 0, Math.PI * 2);
        ctx.fillStyle = '#14b8a6';
        ctx.fill();
        ctx.stroke();
        // Tall red mohawk crest
        ctx.beginPath();
        ctx.moveTo(-2, -16);
        ctx.lineTo(-4, -24);
        ctx.lineTo(1, -21);
        ctx.lineTo(4, -24);
        ctx.lineTo(3, -15.5);
        ctx.closePath();
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.stroke();
        // Tusks
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-3.5, -9, 1.8, 3);
        ctx.fillRect(1.8, -9, 1.8, 3);
        // Long throwing spear
        ctx.save();
        ctx.translate(6, -3);
        ctx.rotate(-0.55 - swing * 0.65);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, 6); ctx.lineTo(14, -10);
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(14, -10);
        ctx.lineTo(19, -13.5);
        ctx.lineTo(15, -6.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'orc_raider': {
        // Armored orc riding snarling grey-brown Dire Wolf (ears, snout, tail & running legs) with curved blade
        const leg = Math.sin(t * 9) * 3.5;
        // Wolf tail
        ctx.beginPath();
        ctx.moveTo(-11, 1);
        ctx.quadraticCurveTo(-18, -3 + idle, -16, 4);
        ctx.strokeStyle = '#57534e';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        // Running wolf legs
        ctx.strokeStyle = '#44403c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-7, 4); ctx.lineTo(-9 - leg, 11);
        ctx.moveTo(-2, 5); ctx.lineTo(-1 + leg, 11);
        ctx.moveTo(5, 5); ctx.lineTo(7 - leg, 11);
        ctx.moveTo(9, 4); ctx.lineTo(12 + leg, 10);
        ctx.stroke();
        // Wolf body
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.ellipse(0, 2.5, 12.5, 6.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#78716c';
        ctx.fill();
        ctx.stroke();
        // Snarling wolf head, ears & snout
        ctx.beginPath();
        ctx.arc(11.5, -1, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#a8a29e';
        ctx.fill();
        ctx.stroke();
        // Pointed wolf ears
        ctx.beginPath();
        ctx.moveTo(8, -5); ctx.lineTo(7, -11); ctx.lineTo(11, -5.5);
        ctx.moveTo(12, -5.5); ctx.lineTo(14, -10.5); ctx.lineTo(15, -4);
        ctx.fillStyle = '#57534e';
        ctx.fill();
        ctx.stroke();
        // Snout & glowing eye
        ctx.fillStyle = '#57534e';
        drawRoundRect(ctx, 14, -2, 5.5, 3.6, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(13, -2, 1.3, 0, Math.PI * 2);
        ctx.fill();
        // Armored orc rider
        drawRoundRect(ctx, -6, -11, 11, 10, 3);
        ctx.fillStyle = teamCol;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-0.5, -14.5, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.stroke();
        // Curved scimitar blade
        ctx.save();
        ctx.translate(4, -9);
        ctx.rotate(-0.4 + swing * 1.55);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(8, -7, 4, -15);
        ctx.quadraticCurveTo(2, -7, -2, -1);
        ctx.closePath();
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'orc_totem': {
        // Carved wooden tribal totem pole with glowing blue-cyan lightning runes & floating storm orb at top
        drawRoundRect(ctx, -7, -20, 14, 28, 3);
        ctx.fillStyle = '#92400e';
        ctx.fill();
        ctx.stroke();
        // Carved wings / side horns
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dir * 7, -14);
          ctx.lineTo(dir * 14, -18);
          ctx.lineTo(dir * 12, -9);
          ctx.lineTo(dir * 7, -9);
          ctx.closePath();
          ctx.fillStyle = '#b45309';
          ctx.fill();
          ctx.stroke();
        }
        // Tribal mask eyes & cyan lightning runes
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-4.5, -15, 3, 2.5);
        ctx.fillRect(1.5, -15, 3, 2.5);
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-3, -8); ctx.lineTo(2, -5); ctx.lineTo(-2, -1); ctx.lineTo(3, 3);
        ctx.stroke();
        // Floating crackling storm orb at apex
        const oy = -26 + Math.sin(t * 5.5) * 2;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, oy, 6.2 + swing * 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, oy, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        break;
      }

      case 'orc_catapult': {
        // Heavy spiked wooden Horde catapult with glowing flaming boulder in throwing arm
        drawRoundRect(ctx, -13, -3, 26, 9, 2.5);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.stroke();
        // Front iron spikes
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(13, -2); ctx.lineTo(18, 0); ctx.lineTo(13, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Frame struts
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-5, -12, 4, 10);
        ctx.strokeRect(-5, -12, 4, 10);
        // Throwing arm
        ctx.save();
        ctx.translate(-3, -3);
        ctx.rotate(-0.85 + swing * 1.4);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-2, -17, 4, 18);
        ctx.strokeRect(-2, -17, 4, 18);
        // Glowing flaming boulder in cup
        ctx.beginPath();
        ctx.arc(0, -18, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ea580c';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -19, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#fef08a';
        ctx.fill();
        ctx.restore();
        // Heavy iron-rimmed wheels
        for (const wx of [-8, 8]) {
          ctx.beginPath();
          ctx.arc(wx, 6, 4.8, 0, Math.PI * 2);
          ctx.fillStyle = '#334155';
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(wx, 6, 2, 0, Math.PI * 2);
          ctx.fillStyle = '#f97316';
          ctx.fill();
        }
        break;
      }

      // ---------- NIGHT ELF ----------
      case 'ne_mine': {
        // Glowing cyan-violet Wisp orbiting a mossy Moonwell / gold-vein tree stump with sparkles
        // Tree stump + mossy rim
        ctx.beginPath();
        ctx.moveTo(-11, 7);
        ctx.lineTo(-9, -4);
        ctx.lineTo(9, -4);
        ctx.lineTo(11, 7);
        ctx.closePath();
        ctx.fillStyle = '#6b4226';
        ctx.fill();
        ctx.stroke();
        // Glowing moonwell pool + gold vein on top
        ctx.beginPath();
        ctx.ellipse(0, -4, 9.5, 4.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-3, -3.5, 2.3, 0, Math.PI * 2);
        ctx.arc(3, -4.5, 2, 0, Math.PI * 2);
        ctx.fill();
        // Orbiting glowing cyan-violet Wisp
        const wx = Math.cos(t * 3.8) * 11;
        const wy = -12 + Math.sin(t * 3.8) * 4.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(wx, wy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(wx, wy, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ne_treant': {
        // Tall ancient bark golem with leafy emerald canopy, glowing amber eyes & root feet
        // Root feet
        ctx.fillStyle = '#5c3a21';
        drawRoundRect(ctx, -10, 4, 7, 5, 2); ctx.fill(); ctx.stroke();
        drawRoundRect(ctx, 3, 4, 7, 5, 2); ctx.fill(); ctx.stroke();
        // Bark body
        drawRoundRect(ctx, -8.5, -10, 17, 16, 4.5);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.stroke();
        // Heavy branch arm
        ctx.save();
        ctx.translate(8, -5);
        ctx.rotate(-0.2 + swing * 1.1);
        drawRoundRect(ctx, -2, -2, 8, 12, 3);
        ctx.fillStyle = '#6b4226';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Leafy emerald canopy
        for (const [cx, cy, cr, col] of [[-7, -14, 7, '#15803d'], [7, -14, 7, '#15803d'], [0, -18, 8.5, '#22c55e']]) {
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.stroke();
        }
        // Glowing amber eyes
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(-3.2, -5.5, 2, 0, Math.PI * 2);
        ctx.arc(3.2, -5.5, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'ne_archer': {
        // Agile elf with long pointed ears, violet cloak, silver circlet & crescent recurve bow
        // Violet cloak
        ctx.beginPath();
        ctx.moveTo(-6, -6);
        ctx.lineTo(-9, 8);
        ctx.lineTo(6, 8);
        ctx.lineTo(5, -6);
        ctx.closePath();
        ctx.fillStyle = '#7e22ce';
        ctx.fill();
        ctx.stroke();
        // Armor tunic
        drawRoundRect(ctx, -5.5, -5, 11, 12, 3.5);
        ctx.fillStyle = teamCol === '#2563eb' ? '#a855f7' : '#be185d';
        ctx.fill();
        ctx.stroke();
        // Elf head + long pointed ears
        ctx.fillStyle = '#e9d5ff';
        ctx.beginPath();
        ctx.moveTo(-5, -11); ctx.lineTo(-11, -13); ctx.lineTo(-4.5, -9);
        ctx.moveTo(5, -11); ctx.lineTo(11, -13); ctx.lineTo(4.5, -9);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -10.5, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#f3e8ff';
        ctx.fill();
        ctx.stroke();
        // Silver circlet
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, -11.5, 5.2, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        // Crescent recurve bow
        ctx.save();
        ctx.translate(6, -3);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, -1.15, 1.15);
        ctx.stroke();
        // Bowstring + glowing moon arrow
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(3.8, -8.6);
        ctx.lineTo(0 - swing * 3, 0);
        ctx.lineTo(3.8, 8.6);
        ctx.stroke();
        ctx.strokeStyle = '#f0abfc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-1 - swing * 3, 0);
        ctx.lineTo(12, 0);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ne_huntress': {
        // Armored elf riding sleek dark-violet Nightsaber panther with glowing eyes, oversized Moon Glaive & owl shield
        const stride = Math.sin(t * 8.5) * 3.5;
        // Panther tail
        ctx.strokeStyle = '#3b0764';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-11, 1);
        ctx.quadraticCurveTo(-18, -5 + idle, -15, -9);
        ctx.stroke();
        // Panther running legs
        ctx.strokeStyle = '#4c1d95';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-7, 4); ctx.lineTo(-9 - stride, 10.5);
        ctx.moveTo(6, 4); ctx.lineTo(9 + stride, 10.5);
        ctx.stroke();
        // Sleek Nightsaber body
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 2.5, 12, 5.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#581c87';
        ctx.fill();
        ctx.stroke();
        // Panther head & glowing cyan eyes
        ctx.beginPath();
        ctx.arc(11, -0.5, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = '#6b21a8';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(13, -1.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
        // Elf rider
        drawRoundRect(ctx, -5, -11, 9.5, 10, 3);
        ctx.fillStyle = '#c084fc';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-0.5, -14.5, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f3e8ff';
        ctx.fill();
        ctx.stroke();
        // Owl-crest silver shield
        ctx.beginPath();
        ctx.arc(-7.5, -6, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(-7.5, -6, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Oversized crescent Moon Glaive
        ctx.save();
        ctx.translate(8, -9);
        ctx.rotate(t * 2.5 + swing * 2.4);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(0, 0, 7.5, -0.8, 2.3);
        ctx.stroke();
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, -0.6, 2.1);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ne_ancient': {
        // Walking Protector Tree with purple-emerald crown, glowing arcane face & animated stepping roots
        const step = Math.sin(t * 5) * 2.5;
        // Animated stepping roots
        ctx.fillStyle = '#5c3a21';
        drawRoundRect(ctx, -11, 3 + step * 0.5, 6, 7, 2); ctx.fill(); ctx.stroke();
        drawRoundRect(ctx, -3, 4 - step * 0.5, 6, 7, 2); ctx.fill(); ctx.stroke();
        drawRoundRect(ctx, 5, 3 + step * 0.5, 6, 7, 2); ctx.fill(); ctx.stroke();
        // Thick trunk tower
        drawRoundRect(ctx, -9.5, -14, 19, 20, 4);
        ctx.fillStyle = '#6b4226';
        ctx.fill();
        ctx.stroke();
        // Purple-emerald leafy crown
        for (const [cx, cy, cr, col] of [[-10, -18, 8.5, '#16a34a'], [10, -18, 8.5, '#7e22ce'], [0, -23, 10, '#22c55e']]) {
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.stroke();
        }
        // Glowing arcane eyes & mouth
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-4, -8, 2.2, 0, Math.PI * 2);
        ctx.arc(4, -8, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(-3, -3, 6, 2.5);
        break;
      }

      case 'ne_glaive': {
        // Ornate silver-and-violet ballista chariot loaded with a giant triple-bladed spinning glaive
        drawRoundRect(ctx, -12, -3, 24, 8, 3);
        ctx.fillStyle = '#6b21a8';
        ctx.fill();
        ctx.stroke();
        // Silver trim rails
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-10, -5, 20, 3);
        ctx.strokeRect(-10, -5, 20, 3);
        // Spoked ornate wheels
        for (const wx of [-8, 8]) {
          ctx.beginPath();
          ctx.arc(wx, 5.5, 4.8, 0, Math.PI * 2);
          ctx.fillStyle = '#cbd5e1';
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(wx, 5.5, 2, 0, Math.PI * 2);
          ctx.fillStyle = '#a855f7';
          ctx.fill();
        }
        // Giant triple-bladed spinning glaive loaded on top
        ctx.save();
        ctx.translate(1, -11 - swing * 2);
        ctx.rotate(t * 5 + swing * 4);
        for (let k = 0; k < 3; k++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(8, -5, 11, 2);
          ctx.quadraticCurveTo(5, 3, 0, 0);
          ctx.closePath();
          ctx.fillStyle = '#f8fafc';
          ctx.fill();
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#c084fc';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      // ---------- UNDEAD ----------
      case 'ud_mine': {
        // Haunted purple-stone gold mine with glowing green soul-fire & hooded Acolyte channeling gold
        ctx.beginPath();
        ctx.moveTo(-13, 7);
        ctx.lineTo(-10, -8);
        ctx.lineTo(-1, -13);
        ctx.lineTo(8, -8);
        ctx.lineTo(9, 7);
        ctx.closePath();
        ctx.fillStyle = '#3b0764';
        ctx.fill();
        ctx.stroke();
        // Glowing green soul-fire portal + gold
        ctx.beginPath();
        ctx.arc(-1.5, 1, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-3, 3, 2.5, 0, Math.PI * 2);
        ctx.arc(1, 3.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Hooded Acolyte channeling gold
        ctx.beginPath();
        ctx.moveTo(6, 7);
        ctx.lineTo(8, -6);
        ctx.lineTo(13, -6);
        ctx.lineTo(15, 7);
        ctx.closePath();
        ctx.fillStyle = '#581c87';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(10.5, -9, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#1e1b4b';
        ctx.fill();
        ctx.stroke();
        // Glowing channeling beam
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, -4);
        ctx.lineTo(0, 0 + Math.sin(t * 8) * 2);
        ctx.stroke();
        break;
      }

      case 'ud_ghoul': {
        // Hunched pale-green feral ghoul with glowing red eyes, hunched spine & jagged slashing claws
        // Hunched spine & back
        ctx.beginPath();
        ctx.ellipse(-1, -1, 9, 7, -0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#4ade80';
        ctx.fill();
        ctx.stroke();
        // Spine ridges
        ctx.fillStyle = '#dcfce7';
        for (const sx of [-6, -2, 2]) {
          ctx.beginPath();
          ctx.moveTo(sx - 1.5, -6);
          ctx.lineTo(sx, -10);
          ctx.lineTo(sx + 1.5, -6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        // Feral head thrust forward
        ctx.beginPath();
        ctx.arc(6.5, -6.5, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#86efac';
        ctx.fill();
        ctx.stroke();
        // Glowing red eyes
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(8.5, -7.5, 1.5, 0, Math.PI * 2);
        ctx.arc(5.5, -7, 1.3, 0, Math.PI * 2);
        ctx.fill();
        // Jagged slashing claws
        ctx.save();
        ctx.translate(8, 0);
        ctx.rotate(-0.2 + swing * 1.3);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(0, -3); ctx.lineTo(9, -6);
        ctx.moveTo(0, 0); ctx.lineTo(10, 0);
        ctx.moveTo(0, 3); ctx.lineTo(8, 5);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ud_fiend': {
        // Six-legged dark-chitin Crypt Fiend spider-mummy with glowing green eyes & armored carapace
        const w = Math.sin(t * 8) * 2.2;
        // 6 spider legs
        ctx.strokeStyle = '#1e1b4b';
        ctx.lineWidth = 2.4;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dir * 6, -1); ctx.lineTo(dir * 14, -5 + w * dir); ctx.lineTo(dir * 16, 4 + w * dir);
          ctx.moveTo(dir * 6, 2); ctx.lineTo(dir * 15, 1 - w * dir); ctx.lineTo(dir * 17, 9 - w * dir);
          ctx.moveTo(dir * 5, 5); ctx.lineTo(dir * 12, 7 + w * dir); ctx.lineTo(dir * 14, 12 + w * dir);
          ctx.stroke();
        }
        // Dark-chitin abdomen
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.ellipse(-2, 2, 9.5, 6.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#312e81';
        ctx.fill();
        ctx.stroke();
        // Bandaged mummy torso + armored carapace
        drawRoundRect(ctx, -5, -10, 10, 10, 3);
        ctx.fillStyle = '#2dd4bf';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -13, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.stroke();
        // Glowing green eyes
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(-2, -13, 1.4, 0, Math.PI * 2);
        ctx.arc(2, -13, 1.4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'ud_ziggurat': {
        // Floating dark-obsidian pyramid Ziggurat with rotating emerald/frost crystal hovering at its apex
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.lineTo(13, 7);
        ctx.lineTo(-13, 7);
        ctx.closePath();
        ctx.fillStyle = '#1e1b4b';
        ctx.fill();
        ctx.stroke();
        // Facet highlight
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.lineTo(0, 7);
        ctx.lineTo(-13, 7);
        ctx.closePath();
        ctx.fillStyle = '#312e81';
        ctx.fill();
        ctx.stroke();
        // Frost rune slits
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-7, 1); ctx.lineTo(7, 1);
        ctx.moveTo(-4, -6); ctx.lineTo(4, -6);
        ctx.stroke();
        // Hovering rotating emerald/frost crystal
        const cy = -25 + Math.sin(t * 4.5) * 2.2;
        const cw = 3.5 + Math.abs(Math.cos(t * 3)) * 2.2;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, cy - 7.5);
        ctx.lineTo(cw, cy);
        ctx.lineTo(0, cy + 7.5);
        ctx.lineTo(-cw, cy);
        ctx.closePath();
        ctx.fillStyle = '#7dd3fc';
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'ud_abom': {
        // Huge stitched-flesh Abomination with exposed belly stitches, iron hook & giant butcher cleaver
        ctx.beginPath();
        ctx.ellipse(0, 0, 12.5, 10.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#84cc16';
        ctx.fill();
        ctx.stroke();
        // Exposed belly stitches
        ctx.strokeStyle = '#4d7c0f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, 1); ctx.lineTo(6, 1);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        for (const sx of [-4, 0, 4]) {
          ctx.beginPath();
          ctx.moveTo(sx, -1.5); ctx.lineTo(sx, 3.5);
          ctx.stroke();
        }
        // Small grim stitched head
        ctx.beginPath();
        ctx.arc(0, -12, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#a3e635';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-2.5, -13, 1.8, 1.8);
        ctx.fillRect(1, -13, 1.8, 1.8);
        // Iron hook on left
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(-13, -3, 4.5, 0.3, Math.PI * 1.6);
        ctx.stroke();
        // Giant butcher cleaver on right
        ctx.save();
        ctx.translate(10, -2);
        ctx.rotate(-0.35 + swing * 1.7);
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        drawRoundRect(ctx, -2, -16, 8, 14, 1.5);
        ctx.fill();
        ctx.stroke();
        // Blood edge tint
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(4.5, -15, 1.5, 12);
        ctx.restore();
        break;
      }

      case 'ud_meatwagon': {
        // Spiked black-wood Meat Wagon with spoked wheels & bubbling green plague cauldron
        drawRoundRect(ctx, -13, -4, 26, 9, 2.5);
        ctx.fillStyle = '#1e1b4b';
        ctx.fill();
        ctx.stroke();
        // Iron rib spikes
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.8;
        for (const sx of [-9, -3, 3, 9]) {
          ctx.beginPath();
          ctx.moveTo(sx, -4); ctx.lineTo(sx, -9);
          ctx.stroke();
        }
        // Bubbling green plague cauldron
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, -6, 7.5, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.stroke();
        // Rising toxic bubbles
        const b1 = (t * 8) % 6;
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.arc(-3, -10 - b1, 2.1, 0, Math.PI * 2);
        ctx.arc(3, -12 - ((b1 + 3) % 6), 1.8, 0, Math.PI * 2);
        ctx.fill();
        // Spoked bone wheels
        for (const wx of [-8, 8]) {
          ctx.beginPath();
          ctx.arc(wx, 6, 4.8, 0, Math.PI * 2);
          ctx.fillStyle = '#475569';
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(wx, 6, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = '#4ade80';
          ctx.fill();
        }
        break;
      }

      case 'ud_skeleton':
      default: {
        // Crisp white skull, ribcage, bone sword & round shield
        // Ribcage torso
        drawRoundRect(ctx, -5, -4, 10, 11, 2.5);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-3.5, -1); ctx.lineTo(3.5, -1);
        ctx.moveTo(-3.5, 2); ctx.lineTo(3.5, 2);
        ctx.moveTo(-3.5, 5); ctx.lineTo(3.5, 5);
        ctx.stroke();
        // Crisp white skull
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, -10, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.stroke();
        // Dark eye sockets
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-2, -10.5, 1.3, 0, Math.PI * 2);
        ctx.arc(2, -10.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
        // Round shield
        ctx.beginPath();
        ctx.arc(-7.5, 0, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-7.5, 0, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fill();
        // Sword
        ctx.save();
        ctx.translate(6.5, -1);
        ctx.rotate(-0.4 + swing * 1.45);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-1.2, -13, 2.4, 13);
        ctx.strokeRect(-1.2, -13, 2.4, 13);
        ctx.restore();
        break;
      }
    }

    ctx.restore();
  }

  // Approximate top of each refined model, used to fit shield effects.
  const MODEL_BODY_TOP = {
    human_mine: -16, human_footman: -24, human_rifleman: -19, human_tower: -34,
    human_mortar: -23, human_gryphon: -32,
    orc_mine: -22, orc_grunt: -21, orc_raider: -24, orc_headhunter: -30,
    orc_totem: -33, orc_catapult: -33,
    ne_mine: -20, ne_treant: -23, ne_archer: -21, ne_huntress: -22,
    ne_ancient: -36, ne_glaive: -25,
    ud_mine: -19, ud_ghoul: -15, ud_fiend: -15, ud_ziggurat: -29,
    ud_abom: -22, ud_meatwagon: -23, ud_skeleton: -20
  };
  const CITADEL_BODY_TOP = {
    human: [-26, -34, -39],
    orc: [-25, -33, -33],
    nightelf: [-26, -34, -39],
    undead: [-27, -31, -39]
  };
  // ===== v14 · 英雄祭坛 & 12 位英雄（优先使用 hero-models.js，缺失时使用内置矢量兜底） =====
  function heroModelsApi() {
    const api = global.HEX_HERO_MODELS;
    return api && typeof api === 'object' ? api : null;
  }

  function safeModelCall(fn, args) {
    try {
      fn.apply(null, args);
      return true;
    } catch (e) {
      return false;
    }
  }

  const ALTAR_THEME = {
    human: { stone: '#cbd5e1', stoneDark: '#64748b', glow: '#60a5fa', accent: '#facc15', rune: '#93c5fd' },
    orc: { stone: '#78716c', stoneDark: '#44403c', glow: '#f97316', accent: '#ef4444', rune: '#fdba74' },
    nightelf: { stone: '#a7b4a0', stoneDark: '#3f6212', glow: '#c084fc', accent: '#e9d5ff', rune: '#d8b4fe' },
    undead: { stone: '#6b7280', stoneDark: '#1f2937', glow: '#a855f7', accent: '#4ade80', rune: '#d8b4fe' }
  };

  function drawFallbackAltar(ctx, raceId, o) {
    const th = ALTAR_THEME[raceId] || ALTAR_THEME.human;
    const r = o.r || 30;
    const k = r / 34;
    const t = o.t || 0;
    const st = o.state || 'foundation';
    const pulse = 0.55 + 0.35 * Math.sin(t * 4.2);
    ctx.save();
    ctx.translate(o.x || 0, o.y || 0);
    ctx.scale(k, k);

    // Ground rune ring
    ctx.beginPath();
    ctx.ellipse(0, 6, 25, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = st === 'ruin' ? 'rgba(30, 30, 30, 0.45)' : 'rgba(15, 23, 42, 0.35)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = st === 'ruin' ? 'rgba(120, 113, 108, 0.8)' : th.glow;
    ctx.globalAlpha = st === 'foundation' ? pulse : 0.9;
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + t * (st === 'foundation' ? 0.6 : 0.15);
      const rx = Math.cos(a) * 22;
      const ry = 6 + Math.sin(a) * 10;
      ctx.fillStyle = st === 'ruin' ? '#78716c' : th.rune;
      ctx.fillRect(rx - 1.4, ry - 1.4, 2.8, 2.8);
    }

    const drawBlock = (x, y, w, h, fill, stroke) => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke || '#1b1f2a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.fill();
      ctx.stroke();
    };

    if (st === 'foundation') {
      // Flat glowing rune base with 4 corner marker stones
      ctx.beginPath();
      ctx.ellipse(0, 4, 19, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = th.stoneDark;
      ctx.fill();
      ctx.strokeStyle = '#1b1f2a';
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 3, 13, 6, 0, 0, Math.PI * 2);
      ctx.strokeStyle = th.rune;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
      [[-17, 2], [17, 2], [-9, 11], [9, 11]].forEach((p) => {
        drawBlock(p[0] - 3, p[1] - 6, 6, 7, th.stone, '#1b1f2a');
      });
      // Rising rune light
      const lg = ctx.createLinearGradient(0, 4, 0, -26);
      lg.addColorStop(0, th.glow);
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.35 + 0.25 * pulse;
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-9, 3);
      ctx.lineTo(9, 3);
      ctx.lineTo(5, -26);
      ctx.lineTo(-5, -26);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
      return;
    }

    if (st === 'ruin') {
      // Broken altar: cracked base + scattered rubble + smoke wisps
      drawBlock(-18, -2, 36, 10, '#57534e', '#1c1917');
      ctx.fillStyle = '#44403c';
      ctx.beginPath();
      ctx.moveTo(-12, -2); ctx.lineTo(-9, -12); ctx.lineTo(-2, -9); ctx.lineTo(1, -14); ctx.lineTo(6, -6); ctx.lineTo(12, -2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1c1917';
      ctx.stroke();
      [[-22, 8, 7], [20, 6, 6], [14, 12, 5], [-14, 13, 4]].forEach((p) => {
        ctx.fillStyle = '#78716c';
        ctx.beginPath();
        ctx.ellipse(p[0], p[1], p[2], p[2] * 0.6, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4, 0); ctx.lineTo(-1, 4); ctx.lineTo(-5, 8);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.5 + i * 0.33) % 1;
        ctx.globalAlpha = 0.35 * (1 - ph);
        ctx.fillStyle = '#a8a29e';
        ctx.beginPath();
        ctx.arc(-4 + i * 5 + Math.sin(t + i) * 2, -12 - ph * 18, 3 + ph * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      return;
    }

    // active / cooldown: stepped altar with twin pillars, race crest and floating crystal
    drawBlock(-21, 0, 42, 9, th.stoneDark, '#1b1f2a');
    drawBlock(-17, -6, 34, 7, th.stone, '#1b1f2a');
    drawBlock(-12, -12, 24, 7, th.stone, '#1b1f2a');
    // pillars
    drawBlock(-20, -26, 6, 21, th.stone, '#1b1f2a');
    drawBlock(14, -26, 6, 21, th.stone, '#1b1f2a');
    drawBlock(-22, -29, 10, 4, th.accent, '#1b1f2a');
    drawBlock(12, -29, 10, 4, th.accent, '#1b1f2a');
    // back arch
    ctx.strokeStyle = th.stone;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, -26, 17, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#1b1f2a';
    ctx.lineWidth = 1;
    // crest on altar face
    ctx.fillStyle = th.accent;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(4, -6);
    ctx.lineTo(0, -2);
    ctx.lineTo(-4, -6);
    ctx.closePath();
    ctx.fill();

    const dim = st === 'cooldown';
    const bob = Math.sin(t * 2.6) * 2;
    const cg = ctx.createRadialGradient(0, -24 + bob, 1, 0, -24 + bob, 16);
    cg.addColorStop(0, dim ? 'rgba(148, 163, 184, 0.55)' : th.glow);
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, -24 + bob, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dim ? '#94a3b8' : th.rune;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -33 + bob);
    ctx.lineTo(6, -24 + bob);
    ctx.lineTo(0, -15 + bob);
    ctx.lineTo(-6, -24 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (dim) {
      // cooldown clock ring
      const ratio = Math.max(0, Math.min(1, o.cooldownRatio || 0));
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -24, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -24, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - ratio));
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAltarSprite(ctx, tile, unit, r, time, state) {
    const api = heroModelsApi();
    let st = unit.altarState || 'foundation';
    const cd = (state && state.altarCooldown) || 0;
    if (st === 'active' && cd > 0 && !(state && state.heroAlive)) st = 'cooldown';
    const opts = {
      x: 0,
      y: 0,
      r,
      state: st,
      team: unit.team || 'player',
      t: time,
      hpRatio: unit.maxHp ? Math.max(0, Math.min(1, unit.hp / unit.maxHp)) : 1,
      cooldownRatio: st === 'cooldown' ? Math.max(0, Math.min(1, cd / 10)) : 0
    };
    if (api && typeof api.drawAltar === 'function' && safeModelCall(api.drawAltar, [ctx, unit.raceId, opts])) return;
    drawFallbackAltar(ctx, unit.raceId, opts);
  }

  const HERO_LOOK = {
    human_archmage: { robe: '#2563eb', trim: '#facc15', skin: '#fcd9b6', hair: '#e5e7eb', weapon: 'staff', wcol: '#93c5fd', hat: 'wizard' },
    human_mk: { robe: '#b45309', trim: '#fde047', skin: '#f5c9a0', hair: '#78350f', weapon: 'hammer', wcol: '#94a3b8', hat: 'helm' },
    human_paladin: { robe: '#e5e7eb', trim: '#facc15', skin: '#fcd9b6', hair: '#f59e0b', weapon: 'hammer', wcol: '#fde68a', hat: 'hood' },
    orc_blademaster: { robe: '#7f1d1d', trim: '#f97316', skin: '#65a30d', hair: '#111827', weapon: 'katana', wcol: '#e5e7eb', hat: 'topknot' },
    orc_tc: { robe: '#78350f', trim: '#ef4444', skin: '#854d0e', hair: '#292524', weapon: 'totem', wcol: '#a8a29e', hat: 'horns' },
    orc_farseer: { robe: '#1e3a8a', trim: '#f8fafc', skin: '#4d7c0f', hair: '#f8fafc', weapon: 'staff', wcol: '#38bdf8', hat: 'wolf' },
    ne_dh: { robe: '#3b0764', trim: '#a855f7', skin: '#c4b5fd', hair: '#1e1b4b', weapon: 'glaive', wcol: '#4ade80', hat: 'blindfold' },
    ne_potm: { robe: '#6d28d9', trim: '#e9d5ff', skin: '#93c5fd', hair: '#1e40af', weapon: 'bow', wcol: '#fde68a', hat: 'tiara' },
    ne_kotg: { robe: '#365314', trim: '#a3e635', skin: '#d6b48a', hair: '#f5f5dc', weapon: 'staff', wcol: '#84cc16', hat: 'antlers' },
    ud_dk: { robe: '#1e1b4b', trim: '#818cf8', skin: '#cbd5e1', hair: '#e0e7ff', weapon: 'sword', wcol: '#67e8f9', hat: 'helm' },
    ud_lich: { robe: '#312e81', trim: '#67e8f9', skin: '#a5f3fc', hair: '#0f172a', weapon: 'staff', wcol: '#a855f7', hat: 'skull' },
    ud_dreadlord: { robe: '#4c1d95', trim: '#c084fc', skin: '#a78bfa', hair: '#1f2937', weapon: 'claw', wcol: '#f0abfc', hat: 'demonhorns' }
  };

  // Draws a hero figure centered at (0,0) feet around y=+10, roughly 34px tall.
  function drawFallbackHeroFigure(ctx, heroId, o) {
    const L = HERO_LOOK[heroId] || HERO_LOOK.human_archmage;
    const t = o.phase || 0;
    const form = o.buffForm || null;
    const face = o.facing != null && Math.cos(o.facing) < 0 ? -1 : 1;
    const atk = o.atkAnim || 0;
    const cast = o.castAnim || 0;
    let robe = L.robe;
    let skin = L.skin;
    if (form === 'avatar') { robe = '#ca8a04'; }
    if (form === 'metamorphosis') { robe = '#581c87'; skin = '#7e22ce'; }
    ctx.save();
    ctx.scale(face, 1);
    const swing = Math.sin(atk * Math.PI) * 0.9;

    if (form === 'metamorphosis') {
      // demon wings
      ctx.fillStyle = '#3b0764';
      ctx.strokeStyle = '#1b1f2a';
      ctx.lineWidth = 1.2;
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sd * 4, -12);
        ctx.quadraticCurveTo(sd * 22, -26 - Math.sin(t * 5) * 2, sd * 26, -8);
        ctx.quadraticCurveTo(sd * 18, -8, sd * 14, -2);
        ctx.quadraticCurveTo(sd * 10, -6, sd * 4, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // legs
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-6, 2, 4.5, 8);
    ctx.fillRect(1.5, 2, 4.5, 8);
    // body / robe
    ctx.fillStyle = robe;
    ctx.strokeStyle = '#1b1f2a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.lineTo(-7, -12);
    ctx.lineTo(7, -12);
    ctx.lineTo(8.5, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = L.trim;
    ctx.fillRect(-8, -1, 16.5, 2.2);
    // shoulders
    ctx.fillStyle = form === 'avatar' ? '#fde047' : L.trim;
    ctx.beginPath();
    ctx.ellipse(-7.5, -11, 4, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(7.5, -11, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // head
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0.5, -17.5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // headgear
    ctx.fillStyle = L.hair;
    ctx.strokeStyle = '#1b1f2a';
    if (L.hat === 'wizard') {
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.moveTo(-8, -20); ctx.lineTo(8, -20); ctx.lineTo(2, -34); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = L.trim; ctx.fillRect(-8, -22, 16, 2);
    } else if (L.hat === 'helm') {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(0.5, -18.5, 6.4, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillRect(-1, -27, 2.2, 6);
    } else if (L.hat === 'hood') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(0.5, -18, 7.2, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.stroke();
    } else if (L.hat === 'topknot') {
      ctx.beginPath(); ctx.arc(0.5, -20, 5.5, Math.PI, 0); ctx.fill();
      ctx.fillRect(-1.5, -29, 3, 7);
    } else if (L.hat === 'horns') {
      ctx.fillStyle = '#f5f5dc';
      ctx.beginPath(); ctx.moveTo(-5, -21); ctx.quadraticCurveTo(-14, -24, -12, -31); ctx.quadraticCurveTo(-8, -26, -3, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -21); ctx.quadraticCurveTo(15, -24, 13, -31); ctx.quadraticCurveTo(9, -26, 4, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (L.hat === 'wolf') {
      ctx.fillStyle = '#e5e7eb';
      ctx.beginPath(); ctx.moveTo(-7, -19); ctx.lineTo(-5, -28); ctx.lineTo(-1, -22); ctx.lineTo(3, -29); ctx.lineTo(7, -19); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (L.hat === 'blindfold') {
      ctx.fillStyle = '#111827';
      ctx.fillRect(-5.5, -19.5, 12, 2.6);
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.arc(0.5, -21, 5.6, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#e9d5ff';
      ctx.beginPath(); ctx.moveTo(-5, -22); ctx.lineTo(-9, -30); ctx.lineTo(-2, -23); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -22); ctx.lineTo(10, -30); ctx.lineTo(3, -23); ctx.closePath(); ctx.fill();
    } else if (L.hat === 'tiara') {
      ctx.beginPath(); ctx.arc(0.5, -19, 6.2, Math.PI, 0); ctx.fill();
      ctx.fillRect(-6.5, -20, 2.5, 9);
      ctx.fillStyle = '#f0abfc';
      ctx.beginPath(); ctx.arc(0.5, -24, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (L.hat === 'antlers') {
      ctx.strokeStyle = '#d6d3d1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-3, -22); ctx.lineTo(-8, -30); ctx.moveTo(-6, -26); ctx.lineTo(-11, -27);
      ctx.moveTo(4, -22); ctx.lineTo(9, -30); ctx.moveTo(7, -26); ctx.lineTo(12, -27);
      ctx.stroke();
      ctx.fillStyle = L.hair;
      ctx.beginPath(); ctx.arc(0.5, -20, 5.6, Math.PI, 0); ctx.fill();
    } else if (L.hat === 'skull') {
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.moveTo(-7, -17); ctx.lineTo(-6, -26); ctx.lineTo(7, -26); ctx.lineTo(8, -17); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (L.hat === 'demonhorns') {
      ctx.fillStyle = '#292524';
      ctx.beginPath(); ctx.moveTo(-5, -21); ctx.quadraticCurveTo(-12, -28, -6, -33); ctx.quadraticCurveTo(-7, -27, -2, -23); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -21); ctx.quadraticCurveTo(13, -28, 7, -33); ctx.quadraticCurveTo(8, -27, 3, -23); ctx.closePath(); ctx.fill();
    }
    // eyes
    ctx.fillStyle = (heroId === 'ud_lich' || heroId === 'ud_dk') ? '#67e8f9' : (heroId === 'ne_dh' ? '#4ade80' : '#0f172a');
    if (L.hat !== 'blindfold' && L.hat !== 'skull') {
      ctx.fillRect(-2.4, -18, 1.6, 1.8);
      ctx.fillRect(2, -18, 1.6, 1.8);
    } else if (L.hat === 'skull') {
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(-2.6, -19, 2, 2);
      ctx.fillRect(1.8, -19, 2, 2);
    }

    // weapon arm
    ctx.save();
    ctx.translate(8, -8);
    ctx.rotate(-0.3 - swing - cast * 0.8);
    ctx.strokeStyle = '#1b1f2a';
    ctx.lineWidth = 1.2;
    if (L.weapon === 'staff') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(2, -20); ctx.stroke();
      ctx.fillStyle = L.wcol;
      ctx.beginPath(); ctx.arc(2, -22, 3.4 + cast * 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (L.weapon === 'hammer' || L.weapon === 'totem') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(2, -14); ctx.stroke();
      ctx.fillStyle = L.wcol;
      ctx.strokeStyle = '#1b1f2a';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-3.5, -21, 11, 8);
      ctx.strokeRect(-3.5, -21, 11, 8);
    } else if (L.weapon === 'bow') {
      ctx.strokeStyle = L.wcol;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(1, -4, 12, -Math.PI / 2.2, Math.PI / 2.2); ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(5, -15); ctx.lineTo(5, 7); ctx.stroke();
    } else if (L.weapon === 'glaive') {
      ctx.strokeStyle = L.wcol;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(2, -4, 9, 0.4, Math.PI * 1.6); ctx.stroke();
    } else if (L.weapon === 'claw') {
      ctx.strokeStyle = L.wcol;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(i * 2, -2); ctx.lineTo(4 + i * 2.4, -10); ctx.stroke();
      }
    } else {
      // sword / katana
      ctx.fillStyle = L.wcol;
      ctx.beginPath();
      ctx.moveTo(0, 2); ctx.lineTo(1.5, -22); ctx.lineTo(4, -24); ctx.lineTo(3.6, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-2, 1, 7, 2);
    }
    ctx.restore();

    if (form === 'bladestorm') {
      ctx.save();
      ctx.rotate(t * 18);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(0, -6, 18, 0, Math.PI * 0.7);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (form === 'avatar') {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -30); ctx.lineTo(-1, -25); ctx.lineTo(-5, -22); ctx.lineTo(0, -17);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHeroSprite(ctx, unit, time) {
    const api = heroModelsApi();
    let form = null;
    if (unit.avatarTimer > 0) form = 'avatar';
    else if (unit.bladestormTimer > 0) form = 'bladestorm';
    else if (unit.metamorphTimer > 0) form = 'metamorphosis';
    const opts = {
      x: 0,
      y: 0,
      r: 30,
      team: unit.team || 'player',
      facing: unit.facingAngle,
      phase: time + (unit.animOffset || 0),
      atkAnim: unit.atkAnim || 0,
      castAnim: unit.castAnim || 0,
      level: unit.heroLevel || 1,
      buffForm: form,
      hpRatio: unit.maxHp ? Math.max(0, Math.min(1, unit.hp / unit.maxHp)) : 1
    };
    if (api && typeof api.drawHero === 'function' && safeModelCall(api.drawHero, [ctx, unit.heroId, opts])) return;
    drawFallbackHeroFigure(ctx, unit.heroId, opts);
  }

  function drawHeroPortraitFallback(ctx, heroId, size) {
    const L = HERO_LOOK[heroId] || HERO_LOOK.human_archmage;
    ctx.save();
    const g = ctx.createRadialGradient(size * 0.5, size * 0.35, size * 0.05, size * 0.5, size * 0.5, size * 0.7);
    g.addColorStop(0, '#1e3a8a');
    g.addColorStop(1, '#0b1224');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.translate(size * 0.5, size * 0.62);
    const sc = size / 46;
    ctx.scale(sc, sc);
    drawFallbackHeroFigure(ctx, heroId, { phase: 0, facing: 0 });
    ctx.restore();
    void L;
  }

  function drawHeroPortraitAny(ctx, heroId, size) {
    const api = heroModelsApi();
    if (api && typeof api.drawHeroPortrait === 'function') {
      ctx.save();
      const ok = safeModelCall(api.drawHeroPortrait, [ctx, heroId, size]);
      ctx.restore();
      if (ok) return;
    }
    drawHeroPortraitFallback(ctx, heroId, size);
  }

  function drawAltarBadges(ctx, unit, tile, r, time, state) {
    const s = Math.max(0.74, r / 30);
    const st = unit.altarState || 'foundation';
    const gold = state ? state.gold : 0;
    let text = '';
    let affordable = true;
    let fill = 'rgba(20, 42, 74, 0.94)';
    if (st === 'foundation') { text = '建祭坛 100金'; affordable = gold >= 100; }
    else if (st === 'ruin') { text = '重建 100金'; affordable = gold >= 100; fill = 'rgba(68, 64, 60, 0.94)'; }
    else {
      const heroAlive = !!(state && state.heroAlive);
      const cd = (state && state.altarCooldown) || 0;
      if (heroAlive) {
        text = ((state && state.altarName) || '英雄祭坛');
      } else if (cd > 0) {
        text = '⏳' + Math.ceil(cd) + '秒 · 30金加速';
        affordable = gold >= 30;
      } else {
        text = '✦ 唤英 80金';
        affordable = gold >= 80;
      }
    }
    ctx.save();
    ctx.font = '900 ' + Math.round(9.5 * s) + 'px sans-serif';
    const w = Math.max(40, ctx.measureText(text).width + 12);
    const h = 13 * s;
    const y = 13 * s;
    drawRoundRect(ctx, -w / 2, y, w, h, 5);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = affordable ? '#ffe066' : '#94a3b8';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = affordable ? '#ffe678' : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, y + h / 2 + 0.5);
    ctx.restore();

    if (st === 'active' && unit.hp < unit.maxHp) {
      const bw = 36;
      const bh = 4.5;
      const by = -40 * s;
      drawRoundRect(ctx, -bw / 2, by, bw, bh, 2);
      ctx.fillStyle = 'rgba(10, 15, 28, 0.78)';
      ctx.fill();
      drawRoundRect(ctx, -bw / 2 + 1, by + 1, (bw - 2) * Math.max(0, unit.hp / unit.maxHp), bh - 2, 2);
      ctx.fillStyle = '#4ef28a';
      ctx.fill();
    }
  }

  function drawHeroBadges(ctx, unit, r) {
    const s = Math.max(0.74, r / 30);
    const lv = unit.heroLevel || 1;
    // Lv badge + hero name above HP bar
    const by = -40 * s;
    const bw = 34;
    const bh = 5;
    const ratio = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
    drawRoundRect(ctx, -bw / 2, by, bw, bh, 2.5);
    ctx.fillStyle = 'rgba(10, 15, 28, 0.82)';
    ctx.fill();
    if (ratio > 0) {
      drawRoundRect(ctx, -bw / 2 + 1, by + 1, (bw - 2) * ratio, bh - 2, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
    }
    if (unit.shield > 0) {
      drawRoundRect(ctx, -bw / 2, by - 3.4, bw * Math.min(1, unit.shield / Math.max(1, unit.maxShield || unit.maxHp * 0.3)), 2.6, 1.3);
      ctx.fillStyle = '#fde047';
      ctx.fill();
    }
    const label = lv + '级';
    ctx.save();
    ctx.font = '900 9px sans-serif';
    const lw = 24;
    const lh = 11;
    const lx = -bw / 2 - lw - 2;
    drawRoundRect(ctx, lx, by - 3, lw, lh, 4);
    ctx.fillStyle = lv >= 5 ? '#b45309' : '#1d4ed8';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#fff7cc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + lw / 2, by - 3 + lh / 2 + 0.5);
    ctx.restore();

    // XP sliver under HP bar
    if (lv < 5 && unit.heroXpNext > 0) {
      const xr = Math.max(0, Math.min(1, (unit.heroXp || 0) / unit.heroXpNext));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
      ctx.fillRect(-bw / 2, by + bh + 0.8, bw, 1.8);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(-bw / 2, by + bh + 0.8, bw * xr, 1.8);
    }
  }

  function drawHeroGroundAura(ctx, unit, s, time) {
    const pulse = 0.6 + 0.3 * Math.sin(time * 5 + (unit.animOffset || 0));
    ctx.save();
    const g = ctx.createRadialGradient(0, 7 * s, 2, 0, 7 * s, 24 * s);
    g.addColorStop(0, 'rgba(96, 165, 250, 0.55)');
    g.addColorStop(0.65, 'rgba(37, 99, 235, 0.28)');
    g.addColorStop(1, 'rgba(30, 64, 175, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 7 * s, 24 * s, 11.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(147, 197, 253, ' + pulse.toFixed(2) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 7 * s, 21 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawHeroCrown(ctx, s, time) {
    ctx.save();
    const bob = Math.sin(time * 3) * 1.2;
    ctx.translate(0, -50 * s + bob);
    ctx.scale(s, s);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, 3);
    ctx.lineTo(-7, -3);
    ctx.lineTo(-3, -0.5);
    ctx.lineTo(0, -5);
    ctx.lineTo(3, -0.5);
    ctx.lineTo(7, -3);
    ctx.lineTo(6, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawUnit(ctx, unit, tile, r, time, showUpgradeHint, upgradeCost, pass) {
    const s = Math.max(0.74, r / 30);
    const pop = unit.spawnAnim > 0 ? 1 + Math.sin(unit.spawnAnim * Math.PI) * 0.25 : 1;
    const bounce = unit.kind === 'mine' ? 0 : Math.sin(time * 3.8 + unit.animOffset) * 1.2;

    let drawX = tile.x;
    let drawY = tile.y;
    let hopArc = 0;
    if (unit.moveProgress !== undefined && unit.moveProgress < 1) {
      const mp = Math.max(0, Math.min(1, unit.moveProgress));
      const ease = 1 - Math.pow(1 - mp, 2);
      drawX = unit.moveFromX + (tile.x - unit.moveFromX) * ease;
      drawY = unit.moveFromY + (tile.y - unit.moveFromY) * ease;
      hopArc = Math.sin(mp * Math.PI) * 9 * s;
    }

    // Keep units anchored accurately to their world hex centers on the pannable large map.

    ctx.save();
    ctx.translate(drawX, drawY - 4 * s + bounce - hopArc);

    if (pass !== 'overlay') {
      // Shadow
      ctx.beginPath();
      ctx.ellipse(0, 10 * s + hopArc * 0.85, (unit.isCitadel ? 20 : 12.5) * s, (unit.isCitadel ? 9 : 6) * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fill();

      // Orc Bloodlust Frenzy red aura
      if (unit.isFrenzy) {
        ctx.save();
        const fp = 0.50 + 0.35 * Math.sin(time * 11 + unit.animOffset);
        ctx.beginPath();
        ctx.ellipse(0, 6 * s, 16 * s, 8.5 * s, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(239, 68, 68, ' + fp.toFixed(2) + ')';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.fillStyle = 'rgba(239, 68, 68, ' + (fp * 0.25).toFixed(2) + ')';
        ctx.fill();
        ctx.restore();
      }

      // The refined models draw their own team-colored base rings.
      if (!window.HEX_UNIT_MODELS) {
        ctx.beginPath();
        ctx.ellipse(0, 8 * s, (unit.isCitadel ? 19 : 12) * s, (unit.isCitadel ? 8.5 : 5.5) * s, 0, 0, Math.PI * 2);
        ctx.strokeStyle = unit.team === 'player' ? 'rgba(130, 215, 255, 0.90)' : 'rgba(255, 115, 115, 0.90)';
        ctx.lineWidth = unit.star >= 2 ? 2.6 : 1.7;
        ctx.stroke();

      }

      // Boss pulsing ground aura ring
      if (unit.isBoss) {
        ctx.save();
        const isLich = unit.bossId === 'lich_king';
        const isP2 = unit.bossPhase >= 2 || unit.bossEnraged;
        const pulse = 0.65 + 0.30 * Math.sin(time * (isP2 ? 9 : 5));
        const rx = (isLich ? 26 : 23) * s;
        const ry = (isLich ? 13 : 11.5) * s;
        const auraGrad = ctx.createRadialGradient(0, 7 * s, 2, 0, 7 * s, rx);
        if (isLich) {
          auraGrad.addColorStop(0, isP2 ? 'rgba(168, 85, 247, 0.55)' : 'rgba(56, 189, 248, 0.52)');
          auraGrad.addColorStop(0.65, 'rgba(30, 64, 175, 0.28)');
          auraGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        } else {
          auraGrad.addColorStop(0, 'rgba(250, 204, 21, 0.50)');
          auraGrad.addColorStop(0.65, 'rgba(220, 38, 38, 0.32)');
          auraGrad.addColorStop(1, 'rgba(127, 29, 29, 0)');
        }
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.ellipse(0, 7 * s, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isLich
          ? (isP2 ? 'rgba(216, 180, 254, ' + pulse.toFixed(2) + ')' : 'rgba(103, 232, 249, ' + pulse.toFixed(2) + ')')
          : 'rgba(250, 204, 21, ' + pulse.toFixed(2) + ')';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      if (unit.isHero) drawHeroGroundAura(ctx, unit, s, time);

      ctx.save();
      const bScale = unit.isBoss ? (unit.bossScale || 1.45) : (unit.isHero ? 1.38 * (unit.metamorphTimer > 0 ? 1.12 : 1) * (unit.avatarTimer > 0 ? 1.15 : 1) : 1);
      ctx.scale(s * pop * bScale, s * pop * bScale);
      if (unit.isAltar) {
        drawAltarSprite(ctx, tile, unit, r, time, unit._renderState || null);
      } else if (unit.isHero) {
        drawHeroSprite(ctx, unit, time + unit.animOffset);
        drawHeroCrown(ctx, 1, time);
      } else if (unit.isCitadel) {
        window.HEX_UNIT_MODELS ? window.HEX_UNIT_MODELS.drawCitadel(ctx, unit, { time, team: unit.team, star: unit.star, atkAnim: unit.atkAnim }) : drawCitadelSprite(ctx, unit.raceId, unit.team, time, unit.star);
      } else {
        window.HEX_UNIT_MODELS ? window.HEX_UNIT_MODELS.drawUnit(ctx, unit, { time: time + unit.animOffset, team: unit.team, star: unit.star, atkAnim: unit.atkAnim }) : drawRaceUnitSprite(ctx, unit.sprite, unit.team, time + unit.animOffset, unit.atkAnim);
      }

      // Lich King custom dark-ice horned crown & Frostmourne blue aura
      if (unit.isBoss && unit.bossId === 'lich_king') {
        ctx.save();
        const icePulse = 0.55 + 0.35 * Math.sin(time * 6.5);
        // Frostmourne blue mist behind blade/hand
        const fg = ctx.createRadialGradient(8, -6, 1, 8, -6, 14);
        fg.addColorStop(0, 'rgba(186, 230, 253, ' + (0.7 * icePulse).toFixed(2) + ')');
        fg.addColorStop(0.55, 'rgba(56, 189, 248, 0.35)');
        fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(8, -6, 14, 0, Math.PI * 2);
        ctx.fill();
        // Horned Ice Crown
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-7.5, -18);
        ctx.lineTo(-9.5, -26);
        ctx.lineTo(-4.5, -21);
        ctx.lineTo(0, -28.5);
        ctx.lineTo(4.5, -21);
        ctx.lineTo(9.5, -26);
        ctx.lineTo(7.5, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Glowing icy eyes under crown
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-2.4, -15.5, 1.35, 0, Math.PI * 2);
        ctx.arc(2.4, -15.5, 1.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Boss Divine Shield golden dome (Paladin Lord)
      if (unit.bossShieldTimer > 0) {
        ctx.save();
        const dp = 0.72 + 0.25 * Math.sin(time * 9);
        ctx.beginPath();
        ctx.ellipse(0, -5, 22, 20, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.26)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, ' + dp.toFixed(2) + ')';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();
      }

      // Boss Frost Armor orbiting ice shards (Lich King P2)
      if (unit.bossFrostArmor) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const a = time * 3.4 + (i * Math.PI) / 2;
          const ox = Math.cos(a) * 16;
          const oy = -6 + Math.sin(a) * 7;
          ctx.fillStyle = '#bae6fd';
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(ox, oy - 3.5);
          ctx.lineTo(ox + 2.4, oy);
          ctx.lineTo(ox, oy + 3.5);
          ctx.lineTo(ox - 2.4, oy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Human Golden Holy Shield bubble
      if (unit.shield > 0) {
        ctx.save();
        const sp = 0.65 + 0.25 * Math.sin(time * 6 + unit.animOffset);
        ctx.beginPath();
        if (window.HEX_UNIT_MODELS) {
          const tier = Math.max(1, Math.min(3, Math.round(Number(unit.star) || 1)));
          const bodyTop = unit.isCitadel
            ? (CITADEL_BODY_TOP[unit.raceId] || CITADEL_BODY_TOP.human)[tier - 1]
            : (MODEL_BODY_TOP[unit.sprite] === undefined ? -23 : MODEL_BODY_TOP[unit.sprite]);
          const cy = (bodyTop + 12) / 2;
          const ry = Math.max(unit.isCitadel ? 21 : 14.5, (12 - bodyTop) / 2 + 2);
          ctx.ellipse(0, cy, unit.isCitadel ? 27 : 19, ry, 0, 0, Math.PI * 2);
        } else {
          ctx.ellipse(0, -3, unit.isCitadel ? 23 : 15.5, unit.isCitadel ? 21 : 14.5, 0, 0, Math.PI * 2);
        }
        ctx.strokeStyle = 'rgba(250, 204, 21, ' + sp.toFixed(2) + ')';
        ctx.lineWidth = unit.isCitadel ? 2.6 : 2.0;
        ctx.stroke();
        ctx.fillStyle = 'rgba(254, 240, 138, ' + (sp * 0.16).toFixed(2) + ')';
        ctx.fill();
        ctx.restore();
      }

      // Ensnare brown net overlay
      if (unit.ensnareTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-11, -7); ctx.lineTo(11, 7);
        ctx.moveTo(-11, 0); ctx.lineTo(11, -2);
        ctx.moveTo(-10, 7); ctx.lineTo(10, -7);
        ctx.moveTo(-5, -9); ctx.lineTo(-4, 9);
        ctx.moveTo(5, -9); ctx.lineTo(4, 9);
        ctx.stroke();
        ctx.restore();
      }

      // Poison green bubbles
      if (unit.poisonTimer > 0) {
        ctx.save();
        ctx.fillStyle = '#4ade80';
        const pb = (time * 10 + unit.animOffset) % 8;
        ctx.beginPath();
        ctx.arc(-6, -4 - pb, 2.2, 0, Math.PI * 2);
        ctx.arc(6, -1 - ((pb + 4) % 8), 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Frozen ice crystal overlay (Lich King Frost Nova)
      if (unit.freezeTimer > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(125, 211, 252, 0.42)';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-12, 8);
        ctx.lineTo(-14, -8);
        ctx.lineTo(-5, -18);
        ctx.lineTo(6, -17);
        ctx.lineTo(14, -7);
        ctx.lineTo(11, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Entangling Roots emerald vines (Ancient Treant King)
      if (unit.rootTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-12, 9);
        ctx.quadraticCurveTo(-5, -2, 10, 4);
        ctx.moveTo(12, 9);
        ctx.quadraticCurveTo(4, -3, -10, 3);
        ctx.moveTo(-8, 10);
        ctx.quadraticCurveTo(0, 1, 8, 10);
        ctx.stroke();
        ctx.restore();
      }

      // Stun orbiting yellow stars (Paladin Lord Consecration Hammer)
      if (unit.stunTimer > 0) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const a = time * 6.5 + (i * Math.PI * 2) / 3;
          const sx = Math.cos(a) * 9;
          const sy = -22 + Math.sin(a) * 3;
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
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
    }

    if (pass === 'model') {
      ctx.restore();
      return;
    }

    if (unit.isAltar) {
      drawAltarBadges(ctx, unit, tile, r, time, unit._renderState || null);
      ctx.restore();
      return;
    }
    if (unit.isHero) {
      drawHeroBadges(ctx, unit, r);
      ctx.restore();
      return;
    }

    const refined = !!window.HEX_UNIT_MODELS;
    const hasBar = unit.isCitadel || unit.hp < unit.maxHp || unit.shield > 0;
    const barH = unit.isCitadel ? (refined ? 5 : 6) : (refined ? 4 : 4.5);
    const hasUpgrade = showUpgradeHint && unit.team === 'player' && unit.star < 3;
    const badgeRowY = (unit.isCitadel ? 16 : 11.5) * s;

    // Star badge
    if (unit.star > 1) {
      const stText = unit.star === 3 ? '★3' : '★2';
      ctx.save();
      // Place the star and upgrade badges side by side when both are visible.
      const paired = refined && hasUpgrade;
      const badgeW = paired ? 17 : 20;
      const badgeH = refined ? 11 : 12.5;
      const badgeX = paired ? 7.5 : (refined ? 5 * s : 4 * s);
      const badgeY = refined ? badgeRowY : 1 * s;
      drawRoundRect(ctx, badgeX, badgeY, badgeW, badgeH, 5);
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
      ctx.fillText(stText, badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5, badgeW - 2);
      ctx.restore();
    }

    // Per-unit upgrade badge
    if (showUpgradeHint && unit.team === 'player' && unit.star < 3) {
      ctx.save();
      const paired = !!window.HEX_UNIT_MODELS && unit.star > 1;
      const upX = paired ? -24.5 : -18;
      const upW = paired ? 31 : 36;
      const upH = refined ? 11 : 13;
      const upY = refined ? badgeRowY : 7 * s;
      drawRoundRect(ctx, upX, upY, upW, upH, 5);
      ctx.fillStyle = 'rgba(20, 42, 74, 0.94)';
      ctx.fill();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.fillStyle = '#ffe678';
      ctx.font = '900 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⬆' + upgradeCost, upX + upW / 2, upY + upH / 2 + 0.5, upW - 4);
      ctx.restore();
    }

    // HP & Shield bar
    if (hasBar || unit.isBoss) {
      const bScaleOverlay = unit.isBoss ? (unit.bossScale || 1.45) : 1;
      const bw = unit.isBoss ? 44 : (unit.isCitadel ? 38 : 26);
      const bh = unit.isBoss ? 6 : barH;
      let by = unit.isCitadel ? -32 * s : -23 * s * bScaleOverlay;
      if (refined) {
        const tier = Math.max(1, Math.min(3, Math.round(Number(unit.star) || 1)));
        let top = unit.isCitadel
          ? (CITADEL_BODY_TOP[unit.raceId] || CITADEL_BODY_TOP.human)[tier - 1]
          : (MODEL_BODY_TOP[unit.sprite] === undefined ? -23 : MODEL_BODY_TOP[unit.sprite]);
        if (window.HEX_UNIT_MODELS.version === '2.0.0') {
          // The new models show upgrades through armor instead of floating crowns.
          if (!unit.isCitadel && tier === 3) {
            const upgradedTop = { human_footman: -25, human_gryphon: -33, orc_grunt: -24, ud_skeleton: -23 };
            top = upgradedTop[unit.sprite] ?? top;
          }
        } else if (tier === 3) {
          const tall = ['human_gryphon', 'ne_ancient', 'orc_totem', 'human_tower'].includes(unit.sprite);
          const crown = unit.isCitadel ? -60 : (tall ? -42 : (unit.sprite === 'orc_headhunter' ? -36 : -32));
          top = Math.min(top, crown - (unit.isCitadel ? 6 : 5.5));
        }
        by = top * s * pop * bScaleOverlay - bh - (unit.isBoss ? 5 : 2);
        const transform = ctx.getTransform ? ctx.getTransform() : null;
        if (transform && transform.d > 0) by = Math.max(by, 6 - transform.f / transform.d);
      }
      if (!unit.isCitadel && unit.star === 3) by -= 4;
      const ratio = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
      drawRoundRect(ctx, -bw / 2, by, bw, bh, 3);
      ctx.fillStyle = 'rgba(10, 15, 28, 0.78)';
      ctx.fill();
      if (ratio > 0) {
        drawRoundRect(ctx, -bw / 2 + 1, by + 1, (bw - 2) * ratio, bh - 2, 2);
        ctx.fillStyle = unit.isBoss ? (unit.bossId === 'lich_king' ? '#38bdf8' : '#f97316') : (unit.team === 'player' ? '#4ef28a' : '#ff5757');
        ctx.fill();
      }
      if (unit.isBoss) {
        ctx.save();
        const tagW = 46;
        const tagH = 12;
        const tagY = by - tagH - 2;
        drawRoundRect(ctx, -tagW / 2, tagY, tagW, tagH, 5);
        ctx.fillStyle = unit.bossId === 'lich_king' ? 'rgba(30, 27, 75, 0.94)' : 'rgba(127, 29, 29, 0.94)';
        ctx.fill();
        ctx.strokeStyle = unit.bossId === 'lich_king' ? '#67e8f9' : '#fde047';
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 8.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('👑 BOSS', 0, tagY + tagH / 2 + 0.5);
        ctx.restore();
      }
      if (unit.shield > 0) {
        const sRatio = Math.max(0.08, Math.min(1, unit.shield / Math.max(1, unit.maxShield || unit.maxHp * 0.25)));
        drawRoundRect(ctx, -bw / 2, by - 3.6, bw * sRatio, 2.8, 1.5);
        ctx.fillStyle = '#fde047';
        ctx.fill();
      }
    }

    if (unit.slowTimer > 0 && !(unit.ensnareTimer > 0)) {
      ctx.beginPath();
      ctx.arc(0, -14 * s, 3.8, 0, Math.PI * 2);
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
    ctx.translate(x, y);
    ctx.rotate(p.spin ? time * 18 : angle);

    switch (p.kind) {
      case 'musket_burst':
      case 'bullet': {
        // Fast gold-white tracer streak
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.7)';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-12, 0); ctx.lineTo(4, 0);
        ctx.stroke();
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-7, 0); ctx.lineTo(5, 0);
        ctx.stroke();
        break;
      }

      case 'shell': {
        // High-arc smoking mortar shell
        ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.beginPath();
        ctx.arc(-8, 1, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'fireboulder': {
        // Flaming pitch boulder with fire tail
        ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
        ctx.beginPath();
        ctx.arc(-7, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(1.5, -1, 3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'arcaneboulder': {
        ctx.fillStyle = 'rgba(74, 222, 128, 0.45)';
        ctx.beginPath();
        ctx.arc(-5, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a855f7';
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'plague': {
        // Plague cauldron barrel dripping green slime
        ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
        ctx.beginPath();
        ctx.arc(-6, 1, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#15803d';
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 1.6;
        drawRoundRect(ctx, -5, -4, 10, 8, 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'glaive':
      case 'big_glaive': {
        // Oversized spinning silver-violet ricochet/piercing Moon Glaive
        const rad = p.kind === 'big_glaive' ? 10.5 : 7.5;
        ctx.strokeStyle = 'rgba(232, 121, 249, 0.5)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2.6;
        for (let k = 0; k < 3; k++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, 1.15);
          ctx.stroke();
        }
        break;
      }

      case 'hammer': {
        // Spinning golden Storm Hammer with blue spark aura
        ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.beginPath();
        ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        drawRoundRect(ctx, -5, -4, 10, 5.5, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-1.5, 1, 3, 5);
        break;
      }

      case 'venom': {
        // Purple-green venom web-dart
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-8, 0); ctx.lineTo(5, 0);
        ctx.stroke();
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(5, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'spear': {
        // Sleek angled piercing spear streak
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-12, 0); ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(11, 0); ctx.lineTo(4, -3.2); ctx.lineTo(4, 3.2);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'moonarrow': {
        // Rapid silver moon-arrow with violet glow trail
        ctx.strokeStyle = 'rgba(216, 180, 254, 0.65)';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(-11, 0); ctx.lineTo(5, 0);
        ctx.stroke();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-7, 0); ctx.lineTo(7, 0);
        ctx.stroke();
        break;
      }

      case 'arrow':
      default: {
        ctx.strokeStyle = p.team === 'player' ? '#93c5fd' : '#fca5a5';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, 0); ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(3.5, -2.5); ctx.lineTo(3.5, 2.5);
        ctx.closePath();
        ctx.fill();
        break;
      }
    }

    ctx.restore();
  }

  // ==================== NEW DISTINCT ATTACK VFX LAYER ====================
  function drawVfx(ctx, vfxList) {
    for (const v of vfxList) {
      const p = 1 - Math.max(0, v.life / v.maxLife); // 0 -> 1
      const alpha = Math.max(0, 1 - p);
      ctx.save();

      if (v.kind === 'slash_arc') {
        ctx.translate(v.x, v.y);
        ctx.rotate(v.angle || 0);
        ctx.globalAlpha = alpha;
        const rad = (v.radius || 18) * (0.8 + p * 0.35);
        const span = v.wide ? 1.35 : 0.95;
        ctx.strokeStyle = v.color || '#fef08a';
        ctx.lineWidth = (v.wide ? 6.5 : 4.5) * (1 - p * 0.4);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, rad, -span, span);
        ctx.stroke();
        // Crisp bright inner edge
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 * (1 - p * 0.4);
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.88, -span * 0.8, span * 0.8);
        ctx.stroke();
      } else if (v.kind === 'dual_claw') {
        ctx.translate(v.x, v.y);
        ctx.rotate(v.angle || 0);
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        for (const [dy, col] of [[-5, '#4ade80'], [0, '#ef4444'], [5, '#4ade80']]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 3.2 * (1 - p * 0.35);
          ctx.beginPath();
          ctx.moveTo(-11, dy - 4);
          ctx.lineTo(11, dy + 4);
          ctx.stroke();
        }
      } else if (v.kind === 'muzzle_flash') {
        ctx.translate(v.x, v.y);
        ctx.globalAlpha = alpha;
        const r = (v.radius || 10) * (0.6 + p * 0.7);
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI / 4) * i;
          const rr = i % 2 === 0 ? r : r * 0.42;
          if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
      } else if (v.kind === 'shockwave') {
        ctx.globalAlpha = alpha * 0.9;
        const rad = (v.maxRadius || 28) * (0.25 + p * 0.85);
        ctx.strokeStyle = v.color || '#4ade80';
        ctx.lineWidth = 4.2 * (1 - p * 0.55);
        ctx.beginPath();
        ctx.ellipse(v.x, v.y, rad, rad * ISO_Y, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = v.fill || 'rgba(74, 222, 128, 0.16)';
        ctx.fill();
      } else if (v.kind === 'chain_bolt') {
        ctx.globalAlpha = alpha;
        const pts = v.points || [];
        if (pts.length >= 2) {
          ctx.strokeStyle = v.color || '#38bdf8';
          ctx.lineWidth = 5 * (1 - p * 0.3);
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2 * (1 - p * 0.3);
          ctx.stroke();
        }
      } else if (v.kind === 'frost_ray') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 6 * (1 - p * 0.35);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(v.sx, v.sy);
        ctx.lineTo(v.tx, v.ty);
        ctx.stroke();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.4 * (1 - p * 0.35);
        ctx.stroke();
        // Frost ring at target
        const fr = 10 + p * 14;
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(v.tx, v.ty + 6, fr, fr * ISO_Y, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (v.kind === 'ensnare_net') {
        ctx.globalAlpha = alpha;
        const cx = v.sx + (v.tx - v.sx) * Math.min(1, p * 1.4);
        const cy = v.sy + (v.ty - v.sy) * Math.min(1, p * 1.4) - Math.sin(Math.min(1, p * 1.4) * Math.PI) * 14;
        ctx.translate(cx, cy);
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.moveTo(-9, -4); ctx.lineTo(9, 4);
        ctx.moveTo(-9, 4); ctx.lineTo(9, -4);
        ctx.moveTo(0, -10); ctx.lineTo(0, 10);
        ctx.stroke();
      }

      if (v.kind === 'boss_whirlwind') {
        const rr = (v.radius || 56) * (0.45 + 0.55 * p);
        ctx.strokeStyle = 'rgba(239, 68, 68, ' + (alpha * 0.92).toFixed(2) + ')';
        ctx.lineWidth = 5 * (1 - p * 0.45);
        for (let k = 0; k < 3; k++) {
          const a0 = p * 8 + (k * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(v.x, v.y, rr * (0.72 + k * 0.12), a0, a0 + 1.55);
          ctx.stroke();
        }
      } else if (v.kind === 'boss_frost_nova') {
        const rr = (v.radius || 64) * (0.25 + 0.85 * p);
        ctx.fillStyle = 'rgba(56, 189, 248, ' + (alpha * 0.28).toFixed(2) + ')';
        ctx.beginPath();
        ctx.ellipse(v.x, v.y, rr, rr * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(224, 242, 254, ' + alpha.toFixed(2) + ')';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      } else if (v.kind === 'boss_hammer') {
        const rr = (v.radius || 54) * (0.3 + 0.75 * p);
        ctx.fillStyle = 'rgba(250, 204, 21, ' + (alpha * 0.30).toFixed(2) + ')';
        ctx.beginPath();
        ctx.ellipse(v.x, v.y, rr, rr * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(254, 240, 138, ' + alpha.toFixed(2) + ')';
        ctx.lineWidth = 3.2;
        ctx.stroke();
      } else if (v.kind === 'boss_tranquility') {
        const rr = (v.radius || 75);
        ctx.strokeStyle = 'rgba(74, 222, 128, ' + (alpha * 0.75).toFixed(2) + ')';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(v.x, v.y, rr * (0.5 + 0.5 * p), rr * 0.8 * (0.5 + 0.5 * p), 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (v.kind === 'hero_levelup') {
        // Golden Warcraft level-up light pillar
        const hgt = 120 * (0.35 + 0.65 * Math.min(1, p * 2.2));
        const w = 15 * (1 - p * 0.35);
        const g = ctx.createLinearGradient(v.x, v.y - hgt, v.x, v.y + 6);
        g.addColorStop(0, 'rgba(254, 249, 195, 0)');
        g.addColorStop(0.45, 'rgba(253, 224, 71, ' + (alpha * 0.75).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(250, 204, 21, ' + Math.min(1, alpha + 0.2).toFixed(2) + ')');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(v.x - w * 0.55, v.y - hgt);
        ctx.lineTo(v.x + w * 0.55, v.y - hgt);
        ctx.lineTo(v.x + w, v.y + 4);
        ctx.lineTo(v.x - w, v.y + 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(254, 240, 138, ' + (alpha * 0.9).toFixed(2) + ')';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(v.x, v.y + 4, 24 * (0.4 + p * 0.9), 11 * (0.4 + p * 0.9), 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (v.kind === 'hero_ring') {
        const rr = (v.radius || 40) * (0.3 + 0.7 * p);
        ctx.strokeStyle = v.color || 'rgba(147, 197, 253, 0.9)';
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(v.x, v.y, rr, rr * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (v.fill) {
          ctx.fillStyle = v.fill;
          ctx.fill();
        }
      } else if (v.kind === 'hero_beam') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = v.color || '#fde047';
        ctx.lineWidth = v.width || 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(v.sx, v.sy);
        ctx.lineTo(v.tx, v.ty);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = (v.width || 4) * 0.4;
        ctx.stroke();
      } else if (v.kind === 'boss_scourge') {
        const w = 18 * (1 - p * 0.3);
        const g = ctx.createLinearGradient(v.x, v.y - 110, v.x, v.y + 8);
        g.addColorStop(0, 'rgba(168, 85, 247, 0)');
        g.addColorStop(0.5, 'rgba(147, 51, 234, ' + (alpha * 0.85).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(56, 189, 248, ' + alpha.toFixed(2) + ')');
        ctx.fillStyle = g;
        ctx.fillRect(v.x - w / 2, v.y - 110, w, 118);
      }
      ctx.restore();
    }
  }

  function drawParticles(ctx, particles) {
    for (const pt of particles) {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      if (pt.ring) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (1.8 - a), 0, Math.PI * 2);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.2 * a;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
        ctx.fillStyle = pt.color;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFloatingTexts(ctx, texts) {
    for (const ft of texts) {
      const a = Math.max(0, Math.min(1, ft.life / ft.maxLife * 1.4));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '900 ' + ft.size + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = 'rgba(10, 14, 24, 0.85)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawPlaguePools(ctx, pools, hexR, time) {
    for (const pl of pools) {
      const alpha = Math.max(0, Math.min(1, pl.timer / 0.8));
      const rr = hexR * 0.86;
      const pts = hexPoints(pl.x, pl.y, rr);
      ctx.save();
      ctx.globalAlpha = alpha * 0.72;
      tracePoly(ctx, pts);
      const pg = ctx.createRadialGradient(pl.x, pl.y, 4, pl.x, pl.y, rr);
      pg.addColorStop(0, 'rgba(134, 239, 172, 0.75)');
      pg.addColorStop(0.65, 'rgba(34, 197, 94, 0.55)');
      pg.addColorStop(1, 'rgba(21, 128, 61, 0.15)');
      if (pl.isNecrotic) {
        const ng = ctx.createRadialGradient(pl.x, pl.y, 4, pl.x, pl.y, rr * 1.45);
        ng.addColorStop(0, 'rgba(192, 132, 252, 0.82)');
        ng.addColorStop(0.55, 'rgba(107, 33, 168, 0.68)');
        ng.addColorStop(1, 'rgba(30, 27, 75, 0.16)');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.ellipse(pl.x, pl.y, rr * 1.45, rr * 1.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(216, 180, 254, 0.82)';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = pg;
        ctx.fill();
      }

      for (let i = 0; i < 4; i++) {
        const phase = (time * 2.2 + i * 1.57 + pl.x * 0.05) % 1;
        const bx = pl.x + Math.cos(i * 1.9 + pl.y) * rr * 0.42;
        const by = pl.y + Math.sin(i * 2.1 + pl.x) * rr * 0.24 - phase * 10;
        ctx.beginPath();
        ctx.arc(bx, by, 2.2 + (1 - phase) * 1.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(187, 247, 208, ' + ((1 - phase) * 0.85).toFixed(2) + ')';
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawBossTelegraphs(ctx, telegraphs, isoY, time) {
    if (!telegraphs || !telegraphs.length) return;
    const iso = isoY || ISO_Y;
    for (const tg of telegraphs) {
      const pct = Math.max(0, Math.min(1, 1 - tg.timer / Math.max(0.05, tg.maxTimer)));
      const rx = tg.radiusPx || 62;
      const ry = rx * iso;
      const col = tg.color || '#ef4444';
      ctx.save();
      // Outer warning zone
      ctx.beginPath();
      ctx.ellipse(tg.x, tg.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = col + '26';
      ctx.fill();
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -time * 28;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.setLineDash([]);

      // Expanding inner charge circle showing exact trigger timing
      ctx.beginPath();
      ctx.ellipse(tg.x, tg.y, rx * pct, ry * pct, 0, 0, Math.PI * 2);
      ctx.fillStyle = col + '52';
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Label above telegraph
      if (tg.label) {
        ctx.font = '900 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(10, 14, 24, 0.90)';
        ctx.strokeText(tg.label, tg.x, tg.y - ry * 0.45);
        ctx.fillStyle = '#fef08a';
        ctx.fillText(tg.label, tg.x, tg.y - ry * 0.45);
      }
      ctx.restore();
    }
  }

  function drawBlizzardZones(ctx, zones, time, isoY) {
    const iso = isoY || ISO_Y;
    for (const bz of zones) {
      const rad = bz.r || 72;
      const fade = Math.max(0, Math.min(1, bz.timer / 0.6));
      ctx.save();
      ctx.globalAlpha = fade;
      const g = ctx.createRadialGradient(bz.x, bz.y, 10, bz.x, bz.y, rad);
      g.addColorStop(0, 'rgba(125, 211, 252, 0.34)');
      g.addColorStop(0.7, 'rgba(56, 189, 248, 0.20)');
      g.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(bz.x, bz.y, rad, rad * iso, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      for (let i = 0; i < 16; i++) {
        const seed = i * 37.3 + bz.x;
        const prog = (time * 3.1 + i * 0.19) % 1;
        const sx = bz.x + Math.cos(seed) * rad * 0.78 - (1 - prog) * 18;
        const sy = bz.y + Math.sin(seed * 1.3) * rad * 0.56 - (1 - prog) * 72;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 5, sy - 11);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawStarfallBeams(ctx, beams, isoY) {
    const iso = isoY || ISO_Y;
    for (const bm of beams) {
      const ratio = Math.max(0, bm.life / bm.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.6);
      const bw = 18 * ratio + 4;
      const bg = ctx.createLinearGradient(bm.x, bm.y - 240, bm.x, bm.y + 10);
      bg.addColorStop(0, 'rgba(192, 132, 252, 0)');
      bg.addColorStop(0.5, 'rgba(216, 180, 254, 0.65)');
      bg.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
      ctx.fillStyle = bg;
      ctx.fillRect(bm.x - bw / 2, bm.y - 240, bw, 246);

      ctx.beginPath();
      ctx.ellipse(bm.x, bm.y, (1 - ratio) * 26 + 8, ((1 - ratio) * 26 + 8) * iso, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 2.5 * ratio;
      ctx.stroke();
      ctx.restore();
    }
  }


  // ==================== OFFSCREEN STATIC TERRAIN CACHE ====================
  let terrainCache = {
    canvas: null,
    key: '',
    originX: 0,
    originY: 0,
    width: 0,
    height: 0,
    riverSpines: []
  };

  function computeRiverSpines(state, isoY) {
    const islands = state.obstacleIslands || [];
    const r = state.hexR;
    const lift = r * 0.16;
    const spines = [];
    for (let idx = 0; idx < islands.length; idx++) {
      const comp = islands[idx];
      if (!comp || comp.length < 4) { spines.push([]); continue; }
      const rowGroups = new Map();
      for (const t of comp) {
        if (!rowGroups.has(t.row)) rowGroups.set(t.row, []);
        rowGroups.get(t.row).push(t);
      }
      const sortedRows = Array.from(rowGroups.keys()).sort((a, b) => a - b);
      if (sortedRows.length < 4) { spines.push([]); continue; }
      const innerRows = sortedRows.slice(1, sortedRows.length - 1);
      const spine = innerRows.map((rw, k) => {
        const arr = rowGroups.get(rw);
        const avgX = arr.reduce((s, u) => s + u.x, 0) / arr.length;
        const avgY = arr.reduce((s, u) => s + u.y, 0) / arr.length - lift;
        const sway = Math.sin(k * 0.95 + idx * 2.4) * r * 0.24;
        return { x: avgX + sway, y: avgY };
      });
      spines.push(spine);
    }
    return spines;
  }

  function ensureTerrainCache(state, isoY) {
    const b = state.boardBounds;
    if (!b || !state.tiles.length) return null;
    const pad = Math.ceil(state.hexR * 1.45);
    const wWorld = b.width + pad * 2;
    const hWorld = b.height + pad * 2;
    const rawDpr = Math.min(window.devicePixelRatio || 1, 2);
    // Cap offscreen canvas to ~2200px max dimension for smooth mobile GPU memory
    const maxScale = Math.min(rawDpr, 2200 / Math.max(wWorld, hWorld));
    const key = [state.tiles.length, state.hexR.toFixed(1), isoY.toFixed(3), Math.round(b.minX), Math.round(b.minY), maxScale.toFixed(2)].join('_');
    if (terrainCache.canvas && terrainCache.key === key) return terrainCache;

    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(wWorld * maxScale));
    c.height = Math.max(1, Math.round(hWorld * maxScale));
    const octx = c.getContext('2d');
    octx.setTransform(maxScale, 0, 0, maxScale, 0, 0);
    const ox = b.minX - pad;
    const oy = b.minY - pad;
    octx.translate(-ox, -oy);

    // 1. Rich coastal shallow turquoise halo, stylized white foam shoreline & deep island cliff drop shadow
    const r = state.hexR;
    const depth = r * 0.34;
    octx.save();
    octx.fillStyle = 'rgba(72, 200, 245, 0.16)';
    for (const t of state.tiles) {
      tracePoly(octx, hexPoints(t.x, t.y + depth * 0.5, r * 1.32, isoY));
      octx.fill();
    }
    octx.fillStyle = 'rgba(186, 242, 255, 0.28)';
    for (const t of state.tiles) {
      tracePoly(octx, hexPoints(t.x, t.y + depth * 0.45, r * 1.15, isoY));
      octx.fill();
    }
    octx.fillStyle = 'rgba(5, 14, 30, 0.46)';
    for (const t of state.tiles) {
      tracePoly(octx, hexPoints(t.x, t.y + depth * 1.55, r * 1.03, isoY));
      octx.fill();
    }
    octx.restore();

    // 2. All playable tiles rendered in neutral base terrain (golden sand, ivory cobblestone, noble base courtyard)
    for (const tile of state.sortedTiles) {
      if (tile.obstacle) continue;
      const neutralTile = Object.assign({}, tile, { owner: 'neutral', flipAnim: 0 });
      drawHexTile(octx, neutralTile, r, 0, false, null, null, false, isoY);
    }

    // 3. Cohesive multi-tiered Warcraft jungle highlands (cliffs + seamless emerald plateau + turquoise river + recessed pines/rocks)
    drawJungleHighlands(octx, state, isoY, 0);

    terrainCache = {
      canvas: c,
      key,
      originX: ox,
      originY: oy,
      width: wWorld,
      height: hWorld,
      riverSpines: computeRiverSpines(state, isoY)
    };
    return terrainCache;
  }

  function drawRiverShimmer(ctx, spines, r, time) {
    if (!spines || spines.length === 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(224, 247, 255, 0.72)';
    ctx.lineWidth = Math.max(1.6, r * 0.085);
    ctx.setLineDash([r * 0.30, r * 0.46]);
    for (let idx = 0; idx < spines.length; idx++) {
      const spine = spines[idx];
      if (!spine || spine.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(spine[0].x, spine[0].y);
      for (let i = 1; i < spine.length - 1; i++) {
        const mx = (spine[i].x + spine[i + 1].x) * 0.5;
        const my = (spine[i].y + spine[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(spine[i].x, spine[i].y, mx, my);
      }
      ctx.lineTo(spine[spine.length - 1].x, spine[spine.length - 1].y);
      ctx.lineDashOffset = -(time * 16 + idx * 24);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMinimap(ctx, state, w, h) {
    const b = state.boardBounds;
    if (!b || !state.tiles.length) return;
    const mmW = w < 410 ? 90 : 98;
    const mmH = w < 410 ? 112 : 122;
    const mx = w - mmW - 10;
    const my = h - mmH - 10;
    const pad = 7;
    const scale = Math.min((mmW - pad * 2) / b.width, (mmH - pad * 2) / b.height);
    const offX = mx + (mmW - b.width * scale) / 2;
    const offY = my + (mmH - b.height * scale) / 2;

    state.minimapRect = { x: mx, y: my, w: mmW, h: mmH, scale, offX, offY };

    ctx.save();
    drawRoundRect(ctx, mx, my, mmW, mmH, 10);
    ctx.fillStyle = usePaintedMap(state) ? woodlandGradient(ctx, my, mmH) : 'rgba(11, 23, 44, 0.84)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255, 213, 107, 0.78)';
    ctx.stroke();

    // Clip inside rounded minimap frame
    drawRoundRect(ctx, mx + 1.5, my + 1.5, mmW - 3, mmH - 3, 8.5);
    ctx.clip();

    const dotR = Math.max(1.8, state.hexR * scale * 0.92);
    const paintedMinimap = usePaintedMap(state);
    if (paintedMinimap) {
      const rect = paintedMapRect(state, state.isoY || ISO_Y);
      const mapX = offX + (rect.x - b.minX) * scale;
      const mapY = offY + (rect.y - b.minY) * scale;
      drawWoodlandExtension(ctx, mx, my, mmW, mmH, mapX, mapY, rect.w / 1200 * 0.82 * scale);
      ctx.drawImage(paintedFeathered || paintedMapImage,
        offX + (rect.x - b.minX) * scale,
        offY + (rect.y - b.minY) * scale,
        rect.w * scale, rect.h * scale);
    }
    for (const t of state.tiles) {
      const tx = offX + (t.x - b.minX) * scale;
      const ty = offY + (t.y - b.minY) * scale;
      if (paintedMinimap && (t.obstacle || (t.owner !== 'player' && t.owner !== 'enemy'))) continue;
      if (t.obstacle) {
        ctx.fillStyle = '#2f7a44';
      } else if (t.owner === 'player') {
        ctx.fillStyle = '#3b82f6';
      } else if (t.owner === 'enemy') {
        ctx.fillStyle = '#ef4444';
      } else if (t.lane === 'mid') {
        ctx.fillStyle = '#ddd4c0';
      } else {
        ctx.fillStyle = '#d4aa5a';
      }
      ctx.fillRect(tx - dotR, ty - dotR * 0.85, dotR * 2, dotR * 1.7);
    }

    // Live unit pips & Citadels
    for (const t of state.tiles) {
      if (!t.unit) continue;
      const tx = offX + (t.x - b.minX) * scale;
      const ty = offY + (t.y - b.minY) * scale;
      ctx.beginPath();
      if (t.unit.isCitadel) {
        ctx.arc(tx, ty, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = t.unit.team === 'player' ? '#93c5fd' : '#fca5a5';
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = '#fde047';
        ctx.stroke();
      } else {
        ctx.arc(tx, ty, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = t.unit.team === 'player' ? '#e0f2fe' : '#fecaca';
        ctx.fill();
      }
    }

    // White camera viewport rectangle showing current visible area
    const cam = state.cam || { zoom: 1, panX: 0, panY: 0 };
    const tlX = (0 - w / 2 - cam.panX) / cam.zoom + w / 2;
    const tlY = (0 - h / 2 - cam.panY) / cam.zoom + h / 2;
    const brX = (w - w / 2 - cam.panX) / cam.zoom + w / 2;
    const brY = (h - h / 2 - cam.panY) / cam.zoom + h / 2;
    const vx = offX + (tlX - b.minX) * scale;
    const vy = offY + (tlY - b.minY) * scale;
    const vw = (brX - tlX) * scale;
    const vh = (brY - tlY) * scale;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(vx, vy, vw, vh);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(vx, vy, vw, vh);

    ctx.restore();
  }


  // ==================== HAND-PAINTED MAP ====================
  // Coordinates are relative to the uncentered 13x22 world grid at hex radius 34.
  const PAINTED_MAP = {
    bgX: -108.6704,
    bgY: -112.5519,
    bgW: 947.1480,
    bgH: 1204.6267
  };
  const paintedMapImage = new Image();
  let paintedMapReady = false;
  let paintedFeathered = null;
  let woodlandTile = null;

  function preparePaintedWoodland(img) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const layer = document.createElement('canvas');
    layer.width = iw;
    layer.height = ih;
    const g = layer.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'destination-in';

    // Feather only the outer forest margins, leaving the battlefield opaque.
    // Fill the whole canvas because destination-in clears pixels outside the fill.
    for (let axis = 0; axis < 2; axis++) {
      const grad = axis === 0
        ? g.createLinearGradient(0, 0, iw, 0)
        : g.createLinearGradient(0, 0, 0, ih);
      const edge = 0.055;
      for (let n = 0; n <= 8; n++) {
        const u = n / 8;
        const alpha = (u * u * (3 - 2 * u)).toFixed(4);
        grad.addColorStop(u * edge, 'rgba(0,0,0,' + alpha + ')');
        if (u < 1) grad.addColorStop(1 - u * edge, 'rgba(0,0,0,' + alpha + ')');
      }
      grad.addColorStop(0.5, 'rgba(0,0,0,1)');
      g.fillStyle = grad;
      g.fillRect(0, 0, iw, ih);
    }

    // Build a repeating woodland texture from forest-only areas of the artwork.
    const size = 512;
    const wood = document.createElement('canvas');
    wood.width = wood.height = size;
    const wg = wood.getContext('2d');
    wg.fillStyle = '#19341e';
    wg.fillRect(0, 0, size, size);

    const sources = [
      [0, 0, 210 / 1200],
      [0, 0, 190 / 1200],
      [0, 10 / 1600, 180 / 1200],
      [10 / 1200, 0, 170 / 1200]
    ];
    const stamps = sources.map(([sx, sy, sw], index) => {
      const stamp = document.createElement('canvas');
      stamp.width = stamp.height = 256;
      const sg = stamp.getContext('2d');
      if (index % 2) {
        sg.translate(256, 0);
        sg.scale(-1, 1);
      }
      sg.drawImage(img, sx * iw, sy * ih, sw * iw, sw * iw, 0, 0, 256, 256);
      sg.setTransform(1, 0, 0, 1, 0, 0);
      sg.globalCompositeOperation = 'destination-in';
      const fade = sg.createRadialGradient(128, 128, 65, 128, 128, 128);
      fade.addColorStop(0, 'rgba(0,0,0,1)');
      fade.addColorStop(1, 'rgba(0,0,0,0)');
      sg.fillStyle = fade;
      sg.fillRect(0, 0, 256, 256);
      return stamp;
    });

    // Base layer and overlapping wrapped stamps keep the repeated texture seamless.
    const base = sources[0];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        wg.save();
        wg.translate(col * 256 + (col ? 256 : 0), row * 256 + (row ? 256 : 0));
        wg.scale(col ? -1 : 1, row ? -1 : 1);
        wg.drawImage(img, base[0] * iw, base[1] * ih, base[2] * iw, base[2] * iw, 0, 0, 256, 256);
        wg.restore();
      }
    }
    const centers = [[128, 128], [384, 128], [0, 256], [256, 256], [128, 384], [384, 384], [0, 0], [256, 0]];
    centers.forEach(([x, y], index) => {
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          wg.drawImage(stamps[(index * 3 + 1) % stamps.length], x + ox * size - 128, y + oy * size - 128);
        }
      }
    });
    wg.fillStyle = 'rgba(18, 39, 23, 0.20)';
    wg.fillRect(0, 0, size, size);
    paintedFeathered = layer;
    woodlandTile = wood;
  }

  paintedMapImage.decoding = 'async';
  paintedMapImage.onload = () => {
    try {
      preparePaintedWoodland(paintedMapImage);
    } catch (err) {
      paintedFeathered = null;
      woodlandTile = null;
    }
    paintedMapReady = true;
  };
  paintedMapImage.onerror = () => {
    paintedMapReady = false;
  };
  paintedMapImage.src = 'assets/map-bg-13x22.webp?v=20261231v13';

  function drawWoodlandExtension(ctx, x, y, w, h, originX, originY, scale) {
    if (!woodlandTile) return;
    const pattern = ctx.createPattern(woodlandTile, 'repeat');
    if (!pattern || !pattern.setTransform || typeof DOMMatrix === 'undefined') return;
    pattern.setTransform(new DOMMatrix([scale, 0, 0, scale, originX, originY]));
    ctx.fillStyle = pattern;
    ctx.fillRect(x, y, w, h);
  }

  function woodlandGradient(ctx, y, h) {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#19341e');
    grad.addColorStop(1, '#122717');
    return grad;
  }

  function usePaintedMap(state) {
    return paintedMapReady && state.tiles && state.tiles.length === 266;
  }

  function paintedMapRect(state, isoY) {
    const t = state.tiles[0];
    const r = state.hexR;
    const k = r / 34;
    const ky = (r * isoY) / (34 * 0.86);
    const dx = Math.sqrt(3) * r;
    const ox = t.x - (t.col * dx + (t.row % 2 ? dx / 2 : 0));
    const oy = t.y - t.row * 1.5 * r * isoY;
    return {
      x: ox + PAINTED_MAP.bgX * k,
      y: oy + PAINTED_MAP.bgY * ky,
      w: PAINTED_MAP.bgW * k,
      h: PAINTED_MAP.bgH * ky
    };
  }

  function drawPaintedTerritory(ctx, state, isoY, time, popFull) {
    const r = state.hexR;
    const index = new Map();
    for (const t of state.tiles) index.set(t.col + ',' + t.row, t);
    const zoom = (state.cam && state.cam.zoom) || 1;
    const lineScale = Math.max(1, 0.78 / zoom);
    const badges = [];

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (const team of ['player', 'enemy']) {
      const blue = team === 'player';
      const owned = state.sortedTiles.filter(t => !t.obstacle && t.owner === team);
      ctx.beginPath();
      for (const t of owned) {
        const pts = hexPoints(t.x, t.y, r, isoY);
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < 6; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.closePath();
      }
      ctx.fillStyle = blue ? 'rgba(28, 126, 255, 0.30)' : 'rgba(232, 46, 62, 0.30)';
      ctx.fill();

      // Subtle internal seams preserve readability without covering the painting.
      ctx.strokeStyle = blue ? 'rgba(150, 215, 255, 0.32)' : 'rgba(255, 177, 165, 0.32)';
      ctx.lineWidth = 0.85 * lineScale;
      ctx.stroke();

      ctx.beginPath();
      let edges = 0;
      for (const t of owned) {
        const odd = t.row % 2 === 1;
        const west = odd ? t.col : t.col - 1;
        const east = odd ? t.col + 1 : t.col;
        const neighbors = [
          [t.col + 1, t.row],
          [east, t.row + 1],
          [west, t.row + 1],
          [t.col - 1, t.row],
          [west, t.row - 1],
          [east, t.row - 1]
        ];
        const pts = hexPoints(t.x, t.y, r, isoY);
        for (let i = 0; i < 6; i++) {
          const n = neighbors[i];
          const nb = index.get(n[0] + ',' + n[1]);
          if (!nb || nb.owner !== team) {
            const a = pts[i], b = pts[(i + 1) % 6];
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            edges++;
          }
        }
      }
      if (edges) {
        ctx.strokeStyle = blue ? 'rgba(35, 155, 255, 0.18)' : 'rgba(255, 60, 65, 0.18)';
        ctx.lineWidth = 10 * lineScale;
        ctx.stroke();
        ctx.strokeStyle = blue ? 'rgba(55, 180, 255, 0.32)' : 'rgba(255, 80, 75, 0.32)';
        ctx.lineWidth = 5.5 * lineScale;
        ctx.stroke();
        ctx.strokeStyle = blue ? '#8de5ff' : '#ff9b87';
        ctx.lineWidth = 2.1 * lineScale;
        ctx.stroke();
      }
    }

    for (const t of state.sortedTiles) {
      if (t.obstacle) continue;
      if (t.flipAnim > 0) {
        tracePoly(ctx, hexPoints(t.x, t.y, r * 0.96, isoY));
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (Math.sin(Math.min(1, t.flipAnim) * Math.PI) * 0.16).toFixed(3) + ')';
        ctx.fill();
      }
      if (t.owner === 'player' && !t.unit) {
        const cost = popFull ? '满员' : state.getTileSummonCost(t);
        const affordable = !popFull && cost != null && state.gold >= cost;
        const front = state.isFrontlineHex(t);
        if (affordable) {
          const pulse = 0.30 + 0.25 * Math.sin(time * 5 + t.q * 0.7 + t.r * 0.9);
          tracePoly(ctx, hexPoints(t.x, t.y, r * 0.80, isoY));
          ctx.strokeStyle = front
            ? 'rgba(255, 173, 75, ' + pulse.toFixed(2) + ')'
            : 'rgba(255, 239, 155, ' + pulse.toFixed(2) + ')';
          ctx.lineWidth = front ? 2 : 1.4;
          ctx.stroke();
        }
        if (cost === '满员') {
          tracePoly(ctx, hexPoints(t.x, t.y, r * 0.96, isoY));
          ctx.fillStyle = 'rgba(20, 28, 43, 0.16)';
          ctx.fill();
        }
        if (cost != null) badges.push({ t, cost, affordable, front });
      }
    }
    ctx.restore();

    for (const t of state.sortedTiles) {
      const isDblChest = !!(state.stageCfg && state.stageCfg.chestGold >= 60);
      if (!t.obstacle && t.chest && !t.unit) drawChest(ctx, t, r, time, isDblChest);
    }
    for (const b of badges) {
      drawCostBadge(ctx, b.t.x, b.t.y + 1, b.cost, b.affordable, r, b.front);
    }
  }

  function renderFrame(ctx, state, w, h) {
    const t = state.elapsed;
    const isoY = state.isoY || ISO_Y;
    const cam = state.cam || { zoom: 1, panX: 0, panY: 0 };

    ctx.save();
    if (state.shake > 0) {
      const sx = (Math.random() - 0.5) * state.shake * 6;
      const sy = (Math.random() - 0.5) * state.shake * 6;
      ctx.translate(sx, sy);
    }

    // Screen-space woodland backdrop
    const painted = usePaintedMap(state);
    if (painted) {
      ctx.fillStyle = woodlandGradient(ctx, 0, h);
      ctx.fillRect(0, 0, w, h);
    } else {
      drawBackground(ctx, w, h, t);
    }

    // World-space camera transform (uniform scale keeps units, buildings, chests, badges, and text 1:1)
    ctx.save();
    ctx.translate(w / 2 + cam.panX, h / 2 + cam.panY);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-w / 2, -h / 2);

    // 1. Blit pre-rendered high-detail static island terrain in a single drawImage call
    const cache = painted ? null : ensureTerrainCache(state, isoY);
    if (painted) {
      const rect = paintedMapRect(state, isoY);
      const viewX = (0 - w / 2 - cam.panX) / cam.zoom + w / 2;
      const viewY = (0 - h / 2 - cam.panY) / cam.zoom + h / 2;
      drawWoodlandExtension(ctx, viewX, viewY, w / cam.zoom, h / cam.zoom,
        rect.x, rect.y, rect.w / 1200 * 0.82);
      ctx.drawImage(paintedFeathered || paintedMapImage, rect.x, rect.y, rect.w, rect.h);
    } else if (cache && cache.canvas) {
      ctx.drawImage(cache.canvas, cache.originX, cache.originY, cache.width, cache.height);
      drawRiverShimmer(ctx, cache.riverSpines, state.hexR, t);
    } else {
      drawBoardShoreline(ctx, state, isoY);
    }

    const emptyBlueCount = state.countEmptyPlayerHexes();
    const playerPopulation = global.__HEX_GAME__ && global.__HEX_GAME__.getPopulation ? global.__HEX_GAME__.getPopulation('player') : null;
    const popFull = !!playerPopulation && playerPopulation.pop >= playerPopulation.cap;
    const canShowUpgrade = popFull || emptyBlueCount <= 5 || state.gold >= 190;

    // 2. Dynamic pass: owned territory tiles, flip animations, cost badges, and chests
    if (painted) drawPaintedTerritory(ctx, state, isoY, t, popFull);
    for (const tile of (painted ? [] : state.sortedTiles)) {
      if (tile.obstacle) continue;
      const needsDynamicTile = !cache || tile.owner !== 'neutral' || tile.flipAnim > 0;
      if (needsDynamicTile) {
        const ownerRaceId = tile.owner === 'player' ? state.playerRaceId : (tile.owner === 'enemy' ? state.enemyRaceId : null);
        const isFront = tile.owner === 'player' && !tile.unit && state.isFrontlineHex(tile);
        const tileCost = (tile.owner === 'player' && !tile.unit) ? (popFull ? '满员' : state.getTileSummonCost(tile)) : null;
        const tileAffordable = !popFull && tileCost != null && state.gold >= tileCost;
        drawHexTile(ctx, tile, state.hexR, t, tileAffordable, tileCost, ownerRaceId, isFront, isoY);
      }
      if (tile.chest && !tile.unit) drawChest(ctx, tile, state.hexR, t, !!(state.stageCfg && state.stageCfg.chestGold >= 60));
    }

    if (!painted && !cache) {
      drawJungleHighlands(ctx, state, isoY, t);
    }

    drawPlaguePools(ctx, state.plaguePools, state.hexR, t);
    drawBossTelegraphs(ctx, state.bossTelegraphs, isoY, t);

    for (const tile of state.sortedTiles) {
      if (tile.unit) {
        if (tile.unit.isAltar) tile.unit._renderState = state;
        const upCost = state.getUnitUpgradeCost(tile.unit);
        const showUp = (tile.unit.isCitadel || canShowUpgrade) && state.gold >= upCost;
        drawUnit(ctx, tile.unit, tile, state.hexR, t, showUp, upCost, window.HEX_UNIT_MODELS ? 'model' : undefined);
      }
    }

    // Draw badges and health bars after all models so neighboring units cannot hide them.
    if (window.HEX_UNIT_MODELS) {
      for (const tile of state.sortedTiles) {
        if (tile.unit) {
          const upCost = state.getUnitUpgradeCost(tile.unit);
          const showUp = (tile.unit.isCitadel || canShowUpgrade) && state.gold >= upCost;
          drawUnit(ctx, tile.unit, tile, state.hexR, t, showUp, upCost, 'overlay');
        }
      }
    }

    for (const p of state.projectiles) {
      drawProjectile(ctx, p, t);
    }

    if (state.vfx && state.vfx.length > 0) {
      drawVfx(ctx, state.vfx);
    }

    drawBlizzardZones(ctx, state.blizzardZones, t, isoY);
    drawStarfallBeams(ctx, state.starfallBeams, isoY);

    drawParticles(ctx, state.particles);
    drawFloatingTexts(ctx, state.floatingTexts);
    ctx.restore(); // end world-space camera transform

    if (state.bloodlustTimer > 0) {
      ctx.save();
      const pulse = 0.08 + 0.05 * Math.sin(t * 9);
      ctx.fillStyle = 'rgba(239, 68, 68, ' + pulse.toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Screen-space interactive minimap
    drawMinimap(ctx, state, w, h);

    ctx.restore();
  }

  global.HEX_RENDERER = {
    ISO_Y,
    renderFrame,
    drawHeroPortrait: drawHeroPortraitAny,
    drawAltarFallback: drawFallbackAltar,
    drawRaceUnitSprite,
    drawCitadelSprite
  };
})(window);
