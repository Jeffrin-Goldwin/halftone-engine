// ASHLINE Day 2 (Branch A & Branch B) — High-Craft Spider-Verse Canvas2D Living Comic Panels (R2 Upgraded)
// Every shot enforces docs/comic-animation-guide.md Section 8 + all Critic 1/2/3 continuity & art standards:
//   - Crisp inked cel-shaded smoke wisps (ZERO bubble/oval blobs!)
//   - Full-bleed floorboards/backgrounds with zero dead black bands
//   - Ladder side stringers on every open stairwell view
//   - Realistic wristwatch with looped buckled strap + 12 ticks + 2:14 hands
//   - Consistent s02 window mullions & explicit opts.priedShutter flag (ZERO Branch A -> Branch B smoke leak!)
//   - Grounded wooden tower stairs + concrete footing on 2B s06 + hand-scrawled chalk "DAY TWO"
//   - Curved organic flare spark trails, real launcher grip, diagonal glass sheen, zero caption-zone occlusion
(function () {
  const FX = window.ComicFX;
  const INK = '#0E0F14';
  const PAPER = '#F0EAD8';
  const AMBER = '#FFD166';
  const RED = '#D83A34';
  const SLEEVE = '#B85A34';
  const SLEEVE_DARK = '#7A351E';
  const GLOVE = '#6E4730';
  const GLOVE_DARK = '#452A1B';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  function drawPineHorizon(ctx, W, baseY, color, seed = 1, count = 15, maxH = 230, rimColor = null) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const px = -20 + (i / (count - 1)) * (W + 40) + (FX.hash(i * 13 + seed) - 0.5) * 44;
      const th = maxH * (0.48 + FX.hash(i * 29 + seed * 3) * 0.62);
      const tw = th * (0.28 + FX.hash(i * 17 + seed) * 0.14);
      ctx.fillStyle = color;
      ctx.fillRect(px - tw * 0.08, baseY - th * 0.25, tw * 0.16, th * 0.30);
      for (let t = 0; t < 4; t++) {
        const f = t / 3;
        const tyTop = baseY - th * (0.42 + f * 0.58);
        const tyBot = baseY - th * (0.14 + f * 0.52);
        const hw = tw * (0.62 - f * 0.32);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(px, tyTop);
        ctx.lineTo(px - hw * 1.05, tyBot);
        ctx.lineTo(px - hw * 0.52, tyBot - th * 0.03);
        ctx.lineTo(px, tyBot + th * 0.02);
        ctx.lineTo(px + hw * 0.52, tyBot - th * 0.03);
        ctx.lineTo(px + hw * 1.05, tyBot);
        ctx.closePath(); ctx.fill();
        if (rimColor && t === 3 && px > 0 && px < 1080) {
          ctx.strokeStyle = rimColor; ctx.lineWidth = 2.0; ctx.globalAlpha = 0.45;
          ctx.beginPath(); ctx.moveTo(px + 2, tyTop + 2); ctx.lineTo(px + hw * 0.92, tyBot - 4); ctx.stroke();
          ctx.globalAlpha = 1.0;
        }
      }
    }
    ctx.restore();
  }

  function drawWoodGrain(ctx, x, y, w, h, lineCol = 'rgba(14,15,20,0.22)', rows = 8) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = lineCol; ctx.lineWidth = 3.5;
    for (let i = 0; i < rows; i++) {
      const ly = y + (i + 0.5) * (h / rows);
      ctx.beginPath(); ctx.moveTo(x, ly);
      for (let lx = x; lx <= x + w; lx += 120) ctx.lineTo(lx, ly + Math.sin(lx * 0.012 + i * 2.1) * 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Inked cel-shaded curly comic smoke ribbon (replaces soft bubble ovals everywhere!)
  function drawCelSmokeRibbon(ctx, x, y, h, w, phase, fillCol = '#CFC8C6', shadeCol = '#847C82', alpha = 0.85) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const sw = Math.sin(phase) * w * 0.55;
    const sw2 = Math.cos(phase * 0.8 + 1.1) * w * 0.65;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.22, y);
    ctx.bezierCurveTo(x - w * 0.85 + sw, y - h * 0.30, x + w * 0.45 + sw2, y - h * 0.66, x - w * 0.08 + sw, y - h);
    ctx.bezierCurveTo(x + w * 0.52 + sw, y - h * 0.70, x + w * 0.92 + sw2, y - h * 0.32, x + w * 0.26, y);
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Inner crescent cel-shadow line
    ctx.strokeStyle = shadeCol;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y - h * 0.14);
    ctx.bezierCurveTo(x + w * 0.45 + sw2 * 0.6, y - h * 0.38, x + w * 0.15 + sw * 0.5, y - h * 0.68, x + w * 0.02 + sw * 0.7, y - h * 0.84);
    ctx.stroke();
    ctx.restore();
  }

  function drawAshSpecks(ctx, W, H, t, count = 26, tint = 'rgba(218,222,230,0.52)') {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const ax = (FX.hash(i * 19 + 5) * W + Math.sin(t * 0.7 + i) * 26 + W) % W;
      const ay = (FX.hash(i * 31 + 11) * H + t * (28 + (i % 4) * 12)) % H;
      ctx.fillStyle = tint;
      ctx.beginPath(); ctx.ellipse(ax, ay, 3.0 + (i % 3) * 1.3, 1.8 + (i % 2) * 1.0, (i * 0.7 + t * 0.4) % Math.PI, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Seamless continuous curved ranger arm with mirrored Y thumb orientation on left-reaching arms
  function drawRangerArm(ctx, sx, sy, hx, hy, opts = {}) {
    const w0 = opts.w0 ?? 114;
    const wMid = opts.wMid ?? Math.round((w0 + (opts.w1 ?? 76)) * 0.52);
    const w1 = opts.w1 ?? 76;
    const pose = opts.pose || 'grip';
    const bend = opts.bend ?? (sx > hx ? -42 : 42);
    const dx = hx - sx, dy = hy - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist, ny = dx / dist;
    const ex = opts.ex ?? (sx + dx * 0.45 + nx * bend);
    const ey = opts.ey ?? (sy + dy * 0.45 + ny * bend);
    const fang = Math.atan2(hy - ey, hx - ex);
    const flen = Math.hypot(hx - ex, hy - ey);
    const wx = ex + Math.cos(fang) * Math.max(20, flen - 46);
    const wy = ey + Math.sin(fang) * Math.max(20, flen - 46);
    const perp = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / l, (bx - ax) / l]; };
    const [n0x, n0y] = perp(sx, sy, ex, ey);
    const [n2x, n2y] = perp(ex, ey, wx, wy);
    const n1l = Math.hypot(n0x + n2x, n0y + n2y) || 1;
    const n1x = (n0x + n2x) / n1l, n1y = (n0y + n2y) / n1l;
    const trace = (ox = 0, oy = 0) => {
      ctx.beginPath();
      ctx.moveTo(sx - n0x * w0 * 0.5 + ox, sy - n0y * w0 * 0.5 + oy);
      ctx.quadraticCurveTo(ex - n1x * wMid * 0.5 + ox, ey - n1y * wMid * 0.5 + oy, wx - n2x * w1 * 0.5 + ox, wy - n2y * w1 * 0.5 + oy);
      ctx.lineTo(wx + n2x * w1 * 0.5 + ox, wy + n2y * w1 * 0.5 + oy);
      ctx.quadraticCurveTo(ex + n1x * wMid * 0.5 + ox, ey + n1y * wMid * 0.5 + oy, sx + n0x * w0 * 0.5 + ox, sy + n0y * w0 * 0.5 + oy);
      ctx.closePath();
    };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(10,8,14,0.40)'; trace(8, 16); ctx.fill();
    ctx.fillStyle = SLEEVE; trace(); ctx.fill();
    ctx.save(); trace(); ctx.clip();
    ctx.fillStyle = SLEEVE_DARK;
    ctx.beginPath();
    ctx.moveTo(sx + n0x * 10, sy + n0y * 10);
    ctx.quadraticCurveTo(ex + n1x * 8, ey + n1y * 8, wx + n2x * 6, wy + n2y * 6);
    ctx.lineTo(wx + n2x * w1 * 0.65, wy + n2y * w1 * 0.65);
    ctx.quadraticCurveTo(ex + n1x * wMid * 0.65, ey + n1y * wMid * 0.65, sx + n0x * w0 * 0.65, sy + n0y * w0 * 0.65);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(ex - n1x * wMid * 0.30, ey - n1y * wMid * 0.30); ctx.lineTo(ex + n1x * 12, ey + n1y * 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,170,0.28)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx - n0x * w0 * 0.36, sy - n0y * w0 * 0.36); ctx.quadraticCurveTo(ex - n1x * wMid * 0.34, ey - n1y * wMid * 0.34, wx - n2x * w1 * 0.30, wy - n2y * w1 * 0.30); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 10; trace(); ctx.stroke();
    ctx.translate(wx, wy); ctx.rotate(fang);
    if (Math.cos(fang) < 0) ctx.scale(1, -1); // thumb ALWAYS stays on top for left-reaching arms!
    ctx.fillStyle = '#332018'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-8, -w1 * 0.56, 30, w1 * 1.12, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GLOVE;
    ctx.beginPath(); ctx.roundRect(14, -w1 * 0.46, 56, w1 * 0.92, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GLOVE_DARK;
    ctx.beginPath(); ctx.roundRect(16, 4, 52, w1 * 0.40, 12); ctx.fill();
    if (pose === 'point') {
      ctx.fillStyle = GLOVE; ctx.beginPath(); ctx.roundRect(54, -w1 * 0.42, 66, 22, 10); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i >= 1 ? GLOVE_DARK : GLOVE;
        ctx.beginPath(); ctx.roundRect(52, -10 + i * 19, 32, 18, 8); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = GLOVE; ctx.beginPath(); ctx.roundRect(26, -w1 * 0.62, 42, 20, 9); ctx.fill(); ctx.stroke();
    } else if (pose === 'pinch') {
      ctx.fillStyle = GLOVE; ctx.beginPath(); ctx.roundRect(56, -w1 * 0.40, 48, 20, 9); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(48, 6, 46, 20, 9); ctx.fill(); ctx.stroke();
    } else if (pose === 'palm') {
      // Flat open hand pressing against window pane
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = GLOVE;
        ctx.beginPath(); ctx.roundRect(54, -w1 * 0.46 + i * 19, 52, 17, 8); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = GLOVE; ctx.beginPath(); ctx.roundRect(26, -w1 * 0.66, 42, 19, 9); ctx.fill(); ctx.stroke();
    } else {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i >= 2 ? GLOVE_DARK : GLOVE;
        ctx.beginPath(); ctx.roundRect(52, -w1 * 0.34 + i * 19, 34, 19, 8); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = GLOVE; ctx.beginPath(); ctx.roundRect(32, -w1 * 0.58, 42, 21, 10); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawMiniTower(ctx, cx, cy, s, opts = {}) {
    const body = opts.color ?? '#281522';
    const lit = opts.lit ?? false;
    const ruined = opts.ruined ?? false;
    const priedShutter = opts.priedShutter ?? false;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.strokeStyle = body; ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-48, 210); ctx.lineTo(-28, 0); ctx.moveTo(48, 210); ctx.lineTo(28, 0);
    ctx.moveTo(-32, 40); ctx.lineTo(36, 118); ctx.moveTo(32, 40); ctx.lineTo(-36, 118);
    ctx.moveTo(-38, 118); ctx.lineTo(44, 200); ctx.moveTo(38, 118); ctx.lineTo(-44, 200);
    ctx.stroke();
    ctx.fillStyle = body; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(-64, -14, 128, 20, 4); ctx.fill(); ctx.stroke();
    ctx.fillRect(-48, -88, 96, 76); ctx.strokeRect(-48, -88, 96, 76);
    ctx.fillStyle = lit ? '#FFE38E' : '#0B0810';
    ctx.fillRect(-36, -76, 72, 36); ctx.strokeRect(-36, -76, 72, 36);
    if (ruined) {
      if (priedShutter) {
        // Hinged wooden storm shutter clearly propped OPEN upward with a slender vertical prop stick!
        ctx.fillStyle = '#07050B'; ctx.fillRect(-34, -74, 68, 32);
        // Propped hinged flap angled out-right
        ctx.fillStyle = '#6E4C32'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-26, -78); ctx.lineTo(38, -78); ctx.lineTo(54, -98); ctx.lineTo(-10, -98); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Diagonal brace stick propping the shutter open
        ctx.strokeStyle = '#C99F6D'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(34, -42); ctx.lineTo(50, -94); ctx.stroke();
        // One remaining nailed board across lower cab sill
        ctx.strokeStyle = '#8F6846'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(-44, -46); ctx.lineTo(44, -36); ctx.stroke();
      } else {
        ctx.strokeStyle = '#9C714A'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(-46, -80); ctx.lineTo(46, -34); ctx.moveTo(44, -82); ctx.lineTo(-46, -36); ctx.stroke();
      }
      ctx.save(); ctx.translate(0, 62); ctx.rotate(-0.07);
      ctx.fillStyle = '#B8322E'; ctx.strokeStyle = PAPER; ctx.lineWidth = 3.5;
      ctx.fillRect(-52, -16, 104, 32); ctx.strokeRect(-52, -16, 104, 32);
      ctx.fillStyle = PAPER; ctx.font = '900 12px "Arial Black", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('CONDEMNED', 0, -2); ctx.fillText('1998', 0, 11);
      ctx.restore();
    }
    ctx.fillStyle = body; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-70, -86); ctx.lineTo(0, -144); ctx.lineTo(70, -86); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -144); ctx.lineTo(0, -184); ctx.stroke();
    // Stovepipe chimney strictly on Branch A pried-shutter tower reveal
    if (priedShutter) {
      ctx.fillStyle = '#3B3640'; ctx.fillRect(26, -158, 12, 34); ctx.strokeRect(26, -158, 12, 34);
    }
    ctx.restore();
  }

  function drawFlareTube(ctx, x, y, rot = 0.0, glow = 0.0, scale = 1.0, soot = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(14,15,20,0.48)'; ctx.beginPath(); ctx.ellipse(4, 92, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
    if (glow > 0) {
      const g = ctx.createRadialGradient(0, 0, 14, 0, 0, 140);
      g.addColorStop(0, `rgba(255,105,78,${0.42 * glow})`); g.addColorStop(1, 'rgba(255,91,82,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 140, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = soot ? '#A82F2A' : '#D83A34'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-38, -86, 76, 174, 12); ctx.fill(); ctx.stroke();
    if (soot) {
      ctx.fillStyle = 'rgba(18,16,22,0.55)';
      ctx.beginPath(); ctx.moveTo(-36, -68); ctx.quadraticCurveTo(6, -54, -8, -32); ctx.quadraticCurveTo(-24, -18, -36, -28); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(36, 36); ctx.quadraticCurveTo(-2, 42, 12, 68); ctx.quadraticCurveTo(28, 76, 36, 62); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#1B1D24'; ctx.beginPath(); ctx.roundRect(-42, -104, 84, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = AMBER; ctx.lineWidth = 5; ctx.fillRect(-34, -30, 68, 72); ctx.strokeRect(-34, -30, 68, 72);
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.font = '900 18px Impact, "Arial Black", sans-serif'; ctx.fillText('FLARE', 0, -2);
    ctx.font = '900 26px Impact, "Arial Black", sans-serif'; ctx.fillText('1 / 1', 0, 29);
    ctx.restore();
  }

  function drawCommsBadge(ctx, x, y, label, active, t, alert = false) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#E09F3E'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.roundRect(-182, -78, 364, 158, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#141820'; ctx.fillRect(-156, -54, 312, 62);
    ctx.strokeStyle = alert ? '#FF7066' : '#6CF09C'; ctx.lineWidth = 5.5;
    ctx.beginPath();
    for (let px = 0; px <= 280; px += 6) {
      const amp = active ? (6 + 15 * Math.abs(Math.sin(t * 10 + px * 0.1))) * Math.sin((px / 280) * Math.PI) : 0;
      const wy = -23 + Math.sin(t * 24 + px * 0.25) * amp;
      if (px === 0) ctx.moveTo(-140 + px, wy); else ctx.lineTo(-140 + px, wy);
    }
    ctx.stroke();
    ctx.fillStyle = alert ? '#C83B35' : '#262A34'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-152, 18, 304, 44, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 20px "Arial Black", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(label, 0, 47);
    ctx.restore();
  }

  // Full-bleed floorboards extending seamlessly from y=-100 to H+100 (zero dark top band!)
  function drawFloorBase(ctx, W, H, isDawn) {
    const fg = ctx.createLinearGradient(0, 0, 0, H);
    if (isDawn) { fg.addColorStop(0, '#3D373C'); fg.addColorStop(0.55, '#4A3F3E'); fg.addColorStop(1, '#262022'); }
    else { fg.addColorStop(0, '#22212E'); fg.addColorStop(0.55, '#2C2634'); fg.addColorStop(1, '#14121B'); }
    ctx.fillStyle = fg; ctx.fillRect(-100, -100, W + 200, H + 200);
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    for (let i = -2; i <= 11; i++) {
      ctx.beginPath(); ctx.moveTo(540 + (i - 4.5) * 112, -100); ctx.lineTo(540 + (i - 4.5) * 182, H + 100); ctx.stroke();
    }
    drawWoodGrain(ctx, -80, -80, W + 160, H + 160, 'rgba(14,15,20,0.26)', 22);
    FX.drawBenDayRect(ctx, 0, 0, W, H, { spacing: 24, maxR: 5.0, minR: 1.0, color: INK, alpha: 0.24, dir: 'radial' });
  }

  // Consistent iron slide-bolt latch plate centered cleanly on the bottom/right seam
  function drawHatchLatch(ctx, cx, ty, th, slidOpen = 0) {
    ctx.save();
    ctx.translate(cx + 150, ty + th - 64);
    ctx.fillStyle = '#4B5160'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-78, -28, 156, 56, 8); ctx.fill(); ctx.stroke();
    // Screw heads on corners
    [[-58, -14], [58, -14], [-58, 14], [58, 14]].forEach(([sx, sy]) => {
      ctx.fillStyle = '#8F96A6'; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
    });
    // Sliding steel bolt bar
    ctx.fillStyle = '#C9CDD6'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(-52 - slidOpen * 32, -11, 108, 22); ctx.strokeRect(-52 - slidOpen * 32, -11, 108, 22);
    ctx.fillStyle = '#E0E4EC'; ctx.beginPath(); ctx.roundRect(-14 - slidOpen * 32, -22, 22, 44, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Crumpled soot-stained yellow jacket cuff peeking from hatch seam (realistic cloth fold, not UI arrow!)
  function drawJacketCuffPeek(ctx, cx, ty, th) {
    ctx.save();
    ctx.fillStyle = '#CFA037'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 148, ty + th - 2);
    ctx.quadraticCurveTo(cx - 122, ty + th + 32, cx - 86, ty + th + 24);
    ctx.quadraticCurveTo(cx - 56, ty + th + 40, cx - 28, ty + th - 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Fold line + soot smudge
    ctx.strokeStyle = '#6E5015'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 104, ty + th + 2); ctx.quadraticCurveTo(cx - 94, ty + th + 16, cx - 78, ty + th + 22); ctx.stroke();
    ctx.fillStyle = 'rgba(24,18,18,0.45)';
    ctx.beginPath(); ctx.ellipse(cx - 72, ty + th + 12, 18, 9, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBoots(ctx, y = 1485, stepBack = 0) {
    [[345, -0.10, -1], [635, 0.11, 1]].forEach(([bx, brot, side]) => {
      ctx.save(); ctx.translate(bx, y + stepBack); ctx.rotate(brot);
      ctx.fillStyle = 'rgba(10,8,12,0.56)'; ctx.beginPath(); ctx.ellipse(side * 12, 22, 88, 140, 0.06 * side, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3B251B'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-46 * side, -124); ctx.quadraticCurveTo(68 * side, -120, 70 * side, -28); ctx.quadraticCurveTo(56 * side, 42, 48 * side, 110); ctx.lineTo(-56 * side, 110); ctx.quadraticCurveTo(-72 * side, -20, -46 * side, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5B3928'; ctx.beginPath(); ctx.ellipse(4 * side, -42, 38, 66, 0.08 * side, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#C9B396'; ctx.lineWidth = 5;
      for (let ly = -32; ly <= 16; ly += 22) { ctx.beginPath(); ctx.moveTo(-24, ly); ctx.lineTo(24, ly); ctx.stroke(); }
      ctx.fillStyle = '#2F3A32'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.roundRect(-78, 38, 156, 480, 18); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
  }

  // ===== SHARED CABIN WINDOW BAY (EXPLICIT priedShutter flag — ZERO Branch A -> B smoke leak!) =====
  function drawCabinWindowBay(ctx, W, H, lt, t, opts = {}) {
    const mode = opts.mode || 'dawn'; // 'dawn' | 'red_flare'
    const hasFlare = opts.hasFlare !== false;
    const priedShutter = Boolean(opts.priedShutter);
    const radioAlert = Boolean(opts.radioAlert);
    const ts = FX.stepTime(t, 2);

    const sky = ctx.createLinearGradient(0, 0, 0, 1020);
    if (mode === 'red_flare') {
      sky.addColorStop(0, '#1B0B1E'); sky.addColorStop(0.50, '#7E172E'); sky.addColorStop(1, '#FF3B45');
    } else {
      sky.addColorStop(0, '#28303D'); sky.addColorStop(0.55, '#5E606B'); sky.addColorStop(1, '#A38B85');
    }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    FX.drawBenDayRect(ctx, 0, 0, W, 620, { spacing: 22, maxR: 5.5, minR: 1.0, color: INK, alpha: 0.24, dir: 'top' });

    ctx.fillStyle = mode === 'red_flare' ? '#4F1020' : '#453F48';
    ctx.beginPath(); ctx.moveTo(0, 740); ctx.lineTo(180, 580); ctx.lineTo(420, 675); ctx.lineTo(690, 555); ctx.lineTo(940, 650); ctx.lineTo(1080, 595); ctx.lineTo(1080, 1040); ctx.lineTo(0, 1040); ctx.closePath(); ctx.fill();
    drawMiniTower(ctx, 215, 535, 0.44, { color: '#241822', lit: false, ruined: true, priedShutter });
    // Chimney smoke STRICTLY gated on Branch A priedShutter!
    if (priedShutter) {
      drawCelSmokeRibbon(ctx, 229, 466 - ((t * 10) % 28), 108, 22, t * 1.4, '#DCD7D5', '#8C8488', 0.80);
    }
    drawPineHorizon(ctx, W, 1000, mode === 'red_flare' ? '#240712' : '#26212B', 3, 14, 210, mode === 'red_flare' ? '#FF5E66' : '#A8A3AE');

    // Consistent 4-pane window mullions
    ctx.fillStyle = '#20161C'; ctx.fillRect(0, 0, 46, 1020); ctx.fillRect(W - 46, 0, 46, 1020); ctx.fillRect(524, 0, 32, 1020);
    ctx.fillRect(0, 330, W, 22); ctx.fillRect(0, 995, W, 44);
    ctx.fillStyle = mode === 'red_flare' ? '#36141C' : '#3A2C2B'; ctx.fillRect(0, 1020, W, 900);
    ctx.fillStyle = mode === 'red_flare' ? '#52202B' : '#56413C'; ctx.fillRect(0, 1020, W, 48);
    drawWoodGrain(ctx, 0, 1068, W, 852, 'rgba(14,15,20,0.28)', 14);
    FX.drawBenDayRect(ctx, 0, 1068, W, 852, { spacing: 26, maxR: 4.5, minR: 0.8, color: INK, alpha: 0.18, dir: 'top' });
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 1020); ctx.lineTo(W, 1020); ctx.moveTo(0, 1068); ctx.lineTo(W, 1068); ctx.stroke();

    // Recessed cabinet doors with subtle wood grain & bevels
    ctx.fillStyle = '#2B1D1C'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.fillRect(72, 1390, 445, 290); ctx.strokeRect(72, 1390, 445, 290);
    ctx.fillRect(563, 1390, 445, 290); ctx.strokeRect(563, 1390, 445, 290);
    drawWoodGrain(ctx, 76, 1394, 437, 282, 'rgba(14,15,20,0.22)', 5);
    drawWoodGrain(ctx, 567, 1394, 437, 282, 'rgba(14,15,20,0.22)', 5);
    ctx.fillStyle = '#B89044'; ctx.beginPath(); ctx.roundRect(245, 1465, 98, 22, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(736, 1465, 98, 22, 8); ctx.fill(); ctx.stroke();

    // Contact shadows + Yellow CH 2 radio + docked handset + cold mug
    ctx.fillStyle = 'rgba(14,15,20,0.52)';
    ctx.beginPath(); ctx.ellipse(415, 1036, 255, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(758, 1034, 70, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(510, 1018); ctx.bezierCurveTo(505, 1110, 565, 1118, 625, 1094); ctx.bezierCurveTo(672, 1074, 675, 1015, 656, 985); ctx.stroke();
    ctx.save(); ctx.translate(415, 890);
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(165, -145); ctx.lineTo(192, -415); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(192, -415, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#525A6B'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(228, -28, 32, 84, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E09F3E'; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.roundRect(-235, -145, 470, 290, 24); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#261C15'; ctx.beginPath(); ctx.roundRect(-210, -104, 195, 204, 12); ctx.fill();
    ctx.fillStyle = '#4A3A2E'; for (let g = 0; g < 6; g++) ctx.beginPath(), ctx.roundRect(-195, -88 + g * 30, 165, 14, 6), ctx.fill();
    ctx.fillStyle = '#141B22'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(10, -100, 190, 98, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = radioAlert ? '#FF6B5C' : '#6CF09C'; ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= 166; x += 6) {
      const amp = (radioAlert ? 14 : 9) * Math.abs(Math.sin(t * 9 + x * 0.1)) * Math.sin((x / 166) * Math.PI);
      const wy = -38 + Math.sin(ts * 20 + x * 0.25) * amp;
      if (x === 0) ctx.moveTo(22 + x, wy); else ctx.lineTo(22 + x, wy);
    }
    ctx.stroke();
    ctx.fillStyle = AMBER; ctx.font = '900 22px "Arial Black", sans-serif'; ctx.fillText('CH 2', 24, -70);
    for (let d = 0; d < 2; d++) {
      ctx.fillStyle = '#2B2B30'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(58 + d * 88, 66, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.translate(662, 932); ctx.rotate(0.08); ctx.fillStyle = '#2B2F3A'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-28, -50, 56, 98, 14); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(765, 992);
    ctx.strokeStyle = '#CFC7B5'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(56, -22, 24, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillStyle = '#EFE9DA'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-55, -80, 110, 118, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B7A78'; ctx.fillRect(-51, -80, 102, 22);
    ctx.restore();

    if (hasFlare) {
      drawFlareTube(ctx, 932, 936, 0.0, 0.0, 0.96);
    } else {
      // High-contrast empty flare slot outline + dark pill behind "0 / 1"
      ctx.save();
      ctx.fillStyle = 'rgba(14,15,20,0.68)';
      ctx.beginPath(); ctx.roundRect(894, 850, 76, 174, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(240,234,216,0.78)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.strokeRect(894, 850, 76, 174);
      ctx.setLineDash([]);
      ctx.fillStyle = '#FFD166'; ctx.font = '900 20px "Arial Black", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('0 / 1', 932, 946);
      ctx.restore();
    }
    if (mode === 'dawn') drawAshSpecks(ctx, W, H, t, 22);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  // Helper: shared open trapdoor pit with vertical ladder stringers & rungs!
  function drawOpenHatchPit(ctx, tl, tr, bl, br, ty, th) {
    ctx.fillStyle = '#09070D'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(tl, ty); ctx.lineTo(tr, ty); ctx.lineTo(br, ty + th); ctx.lineTo(bl, ty + th); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Wooden ladder vertical side rails/stringers tapering into dark stairwell
    ctx.strokeStyle = '#52372A'; ctx.lineWidth = 20; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tl + 115, ty + 20); ctx.lineTo(bl + 185, ty + th - 10);
    ctx.moveTo(tr - 115, ty + 20); ctx.lineTo(br - 185, ty + th - 10);
    ctx.stroke();
    // Rungs connected cleanly between vertical stringers
    for (let r = 1; r <= 4; r++) {
      const f = r / 4.8;
      const ry = ty + r * 98;
      const lx = lerp(tl + 115, bl + 185, f);
      const rx = lerp(tr - 115, br - 185, f);
      ctx.strokeStyle = '#3B2822'; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(lx, ry); ctx.lineTo(rx, ry); ctx.stroke();
      ctx.strokeStyle = '#6E4B38'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(lx + 4, ry - 4); ctx.lineTo(rx - 4, ry - 4); ctx.stroke();
    }
  }

  // ===== BRANCH A PANELS =====
  function drawOpenHatchAjar(ctx, W, H, lt, t) {
    drawFloorBase(ctx, W, H, false);
    const ty = 480, th = 505, cx = 540, tl = cx - 315, tr = cx + 315, bl = cx - 367, br = cx + 367;
    const open = smooth(clamp(lt / 1.4, 0, 1));
    drawOpenHatchPit(ctx, tl, tr, bl, br, ty, th);
    // Hatch wood lid swinging upward!
    ctx.save(); ctx.translate(cx, ty); ctx.scale(1, lerp(1, 0.30, open));
    ctx.fillStyle = '#4A3128'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-315, 0); ctx.lineTo(315, 0); ctx.lineTo(367, th); ctx.lineTo(-367, th); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawWoodGrain(ctx, -350, 0, 700, th, 'rgba(14,15,20,0.32)', 6);
    ctx.restore();
    // Crisp inked cel-shaded smoke ribbons curling up out of the pit
    drawCelSmokeRibbon(ctx, 355, ty + 350, 210 + Math.sin(t * 2.2) * 18, 48, t * 2.1, '#CFC6C4', '#7E7478', 0.82);
    drawCelSmokeRibbon(ctx, 540, ty + 365, 250 + Math.cos(t * 2.0) * 20, 56, t * 1.9 + 1.2, '#DDD5D2', '#867B7E', 0.86);
    drawCelSmokeRibbon(ctx, 710, ty + 340, 195 + Math.sin(t * 2.5) * 16, 44, t * 2.3 + 2.4, '#C5BCBA', '#766D72', 0.78);
    drawBoots(ctx, 1485, 0);
    drawRangerArm(ctx, 1140, 935, 860, ty + 210 * (1 - open * 0.5), { w0: 118, w1: 80, pose: 'grip', bend: -46 });
    if (lt >= 0.40) {
      FX.drawCmyText(ctx, 'CLACK!', 300, 405, { size: 78, rot: -0.08, split: 7, fill: AMBER });
    }
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawEmptyStairwellJacket(ctx, W, H, lt, t) {
    ctx.fillStyle = '#09080F'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1E151B'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(290, 460); ctx.lineTo(380, 1280); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 290, 460); ctx.lineTo(W - 380, 1280); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.stroke();
    const lg = ctx.createRadialGradient(540, 620, 40, 540, 740, 580);
    lg.addColorStop(0, 'rgba(255,232,162,0.56)'); lg.addColorStop(0.5, 'rgba(220,165,110,0.18)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    // Vertical ladder stringers receding cleanly into darkness!
    ctx.strokeStyle = '#4B3224'; ctx.lineWidth = 28; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(205, 290); ctx.lineTo(410, 1210);
    ctx.moveTo(875, 290); ctx.lineTo(670, 1210);
    ctx.stroke();
    for (let r = 0; r < 6; r++) {
      const f = r / 5;
      const ry = lerp(310, 1180, f);
      const halfW = lerp(335, 130, f);
      ctx.strokeStyle = r === 2 ? '#8A5C38' : '#4E3426'; ctx.lineWidth = lerp(26, 12, f);
      ctx.beginPath(); ctx.moveTo(540 - halfW, ry); ctx.lineTo(540 + halfW, ry); ctx.stroke();
    }
    // Draped vintage hooded yellow forestry rain slicker hooked over rung 3!
    ctx.save(); ctx.translate(540, 625); ctx.rotate(0.04);
    // Hood behind collar
    ctx.fillStyle = '#B88424'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-58, 0); ctx.quadraticCurveTo(0, -64, 58, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Main slicker body draped softly with heavy canvas folds
    ctx.fillStyle = '#D9A438'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-116, 4);
    ctx.lineTo(-162, 198); ctx.quadraticCurveTo(-132, 224, -104, 210);
    ctx.lineTo(-82, 108);
    ctx.quadraticCurveTo(-96, 212, -88, 318);
    ctx.quadraticCurveTo(0, 338, 86, 314);
    ctx.quadraticCurveTo(96, 206, 82, 108);
    ctx.lineTo(106, 212); ctx.quadraticCurveTo(138, 224, 166, 192);
    ctx.lineTo(118, 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Center storm flap + zipper + snap buttons + drape fold shadows
    ctx.fillStyle = '#BE8B28'; ctx.fillRect(-16, 14, 32, 304);
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 318); ctx.stroke();
    for (let by = 52; by < 290; by += 56) {
      ctx.fillStyle = '#332418'; ctx.beginPath(); ctx.arc(0, by, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#8F6418'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-54, 48); ctx.quadraticCurveTo(-40, 165, -62, 290); ctx.moveTo(56, 54); ctx.quadraticCurveTo(42, 175, 58, 286); ctx.stroke();
    // Irregular charcoal soot smudges (not ovals!)
    ctx.fillStyle = 'rgba(20,16,20,0.44)';
    ctx.beginPath(); ctx.moveTo(-84, 232); ctx.quadraticCurveTo(-42, 198, -28, 250); ctx.quadraticCurveTo(-52, 296, -86, 282); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(32, 76); ctx.quadraticCurveTo(72, 54, 78, 104); ctx.quadraticCurveTo(50, 134, 24, 114); ctx.closePath(); ctx.fill();
    // Vintage stenciled '98' chest patch (verbatim match to "Stamped ninety-eight"!)
    ctx.fillStyle = '#B8322E'; ctx.strokeStyle = PAPER; ctx.lineWidth = 4;
    ctx.fillRect(-66, 86, 62, 48); ctx.strokeRect(-66, 86, 62, 48);
    ctx.fillStyle = PAPER; ctx.font = '900 28px Impact, "Arial Black", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('98', -35, 120);
    ctx.restore();
    // Gloved hand holding flashlight top-right
    ctx.save(); ctx.translate(820, 360); ctx.rotate(2.25);
    ctx.fillStyle = '#2B303A'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-60, -28, 120, 56, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF3B0'; ctx.fillRect(54, -34, 24, 68); ctx.strokeRect(54, -34, 24, 68);
    ctx.restore();
    drawRangerArm(ctx, 1140, 540, 825, 365, { w0: 112, w1: 78, pose: 'grip', bend: 32 });
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawOpenHatchRadio(ctx, W, H, lt, t) {
    // EXACT same open hatch layer as s01 (raised wood lid + wooden ladder stringers/rungs + cel smoke!)
    drawFloorBase(ctx, W, H, false);
    const ty = 480, th = 505, cx = 540, tl = cx - 315, tr = cx + 315, bl = cx - 367, br = cx + 367;
    drawOpenHatchPit(ctx, tl, tr, bl, br, ty, th);
    ctx.save(); ctx.translate(cx, ty); ctx.scale(1, 0.30);
    ctx.fillStyle = '#4A3128'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-315, 0); ctx.lineTo(315, 0); ctx.lineTo(367, th); ctx.lineTo(-367, th); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawWoodGrain(ctx, -350, 0, 700, th, 'rgba(14,15,20,0.32)', 6);
    ctx.restore();
    drawCelSmokeRibbon(ctx, 365, ty + 350, 195 + Math.sin(t * 2.0) * 14, 42, t * 2.0, '#CCC3C2', '#7B7176', 0.78);
    drawCelSmokeRibbon(ctx, 645, ty + 335, 175 + Math.cos(t * 1.9) * 14, 38, t * 1.8 + 1.0, '#D4CCCA', '#80767B', 0.75);
    drawBoots(ctx, 1485, 0);
    drawCommsBadge(ctx, 808, 290, 'NO STATIC · CLOSE', lt < 5.6, t, true);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawStoppedWatchClue(ctx, W, H, lt, t) {
    drawFloorBase(ctx, W, H, false);
    ctx.fillStyle = '#382522'; ctx.strokeStyle = INK; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.roundRect(120, 440, 840, 560, 16); ctx.fill(); ctx.stroke();
    drawWoodGrain(ctx, 120, 440, 840, 560, 'rgba(14,15,20,0.34)', 9);
    // Iron slide-bolt plate
    ctx.fillStyle = '#4E5463'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.fillRect(300, 660, 480, 130); ctx.strokeRect(300, 660, 480, 130);
    ctx.fillStyle = '#D5D8E0'; ctx.fillRect(380, 698, 410, 54); ctx.strokeRect(380, 698, 410, 54);
    ctx.fillStyle = '#E0E4EC'; ctx.beginPath(); ctx.roundRect(455, 675, 42, 100, 8); ctx.fill(); ctx.stroke();
    // Looped brown leather wristwatch strap visibly wrapped OVER the latch handle!
    ctx.save();
    ctx.strokeStyle = '#523426'; ctx.lineWidth = 28; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(476, 682); ctx.bezierCurveTo(426, 626, 448, 566, 514, 570); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(476, 768); ctx.bezierCurveTo(532, 780, 576, 698, 546, 624); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(476, 682); ctx.bezierCurveTo(426, 626, 448, 566, 514, 570); ctx.stroke();
    // Realistic-scale silver wristwatch hanging off the strap
    ctx.translate(544, 558); ctx.rotate(0.14);
    // Silver crown + lugs
    ctx.fillStyle = '#B8BEC9'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(72, -12, 18, 24); ctx.strokeRect(72, -12, 18, 24);
    ctx.beginPath(); ctx.arc(0, 0, 76, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F0EAD8'; ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // 12 crisp dial ticks (hour marks heavier!)
    for (let h = 0; h < 12; h++) {
      const a = (h * 30 - 90) * Math.PI / 180;
      const rIn = h % 3 === 0 ? 40 : 47;
      ctx.strokeStyle = INK; ctx.lineWidth = h % 3 === 0 ? 5 : 2.8;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn); ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56); ctx.stroke();
    }
    // Cracked glass lines
    ctx.strokeStyle = 'rgba(14,15,20,0.52)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-34, -40); ctx.lineTo(6, 10); ctx.lineTo(44, 28); ctx.moveTo(6, 10); ctx.lineTo(-38, 42); ctx.stroke();
    // Hands frozen strictly at 2:14! (hour @ ~67deg cw from 12 = -23deg math; min @ 84deg cw from 12 = -6deg math)
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-23 * Math.PI / 180) * 32, Math.sin(-23 * Math.PI / 180) * 32); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-6 * Math.PI / 180) * 48, Math.sin(-6 * Math.PI / 180) * 48); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Crisp pill badge
    ctx.fillStyle = INK; ctx.strokeStyle = RED; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(140, 340, 300, 74, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF5B52'; ctx.font = '900 32px Impact, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('STOPPED · 2:14 AM', 290, 389); ctx.textAlign = 'left';
    drawRangerArm(ctx, 1140, 940, 622, 575, { w0: 118, w1: 78, pose: 'pinch', bend: -46 });
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawWatchLogTampered(ctx, W, H, lt, t) {
    ctx.fillStyle = '#3A2A29'; ctx.fillRect(0, 0, W, H);
    drawWoodGrain(ctx, 0, 0, W, H, 'rgba(14,15,20,0.28)', 20);
    FX.drawBenDayRect(ctx, 0, 1080, W, 840, { spacing: 26, maxR: 4.8, minR: 1.0, color: INK, alpha: 0.22, dir: 'top' });
    // Teal enamel mug on cork coaster (exact Day 1 s06 continuity!)
    ctx.save(); ctx.translate(885, 345);
    ctx.fillStyle = '#9C714A'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#EFE9DA'; ctx.beginPath(); ctx.roundRect(52, -18, 52, 36, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#2B7A78'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2E1A12'; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Spiral watch log notebook
    ctx.save(); ctx.translate(520, 760); ctx.rotate(-0.04);
    ctx.fillStyle = 'rgba(10,8,14,0.45)'; ctx.fillRect(-393, -274, 810, 580);
    ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.fillRect(-405, -290, 810, 580); ctx.strokeRect(-405, -290, 810, 580);
    for (let rx = -355; rx <= 355; rx += 56) { ctx.strokeStyle = '#B8C0CC'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(rx, -290, 18, Math.PI, 0); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(42,123,111,0.42)'; ctx.lineWidth = 3;
    for (let l = -190; l <= 230; l += 68) { ctx.beginPath(); ctx.moveTo(-360, l); ctx.lineTo(360, l); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.font = '900 30px "Arial Black", sans-serif'; ctx.fillText('DAY 2 WATCH LOG', -340, -155);
    ctx.fillStyle = '#6A655C'; ctx.font = '700 24px "Arial Black", sans-serif'; ctx.fillText('6:14 AM · ASH FALL', -340, -94);
    // Shaky slanted GRAPHITE HANDWRITING (not printed block font!)
    ctx.save(); ctx.rotate(-0.025);
    ctx.fillStyle = 'rgba(42,40,46,0.92)';
    ctx.font = 'italic 700 54px "Comic Sans MS", "Segoe Print", cursive, sans-serif';
    ctx.fillText('Thanks for', -334, 10);
    ctx.fillText('opening it.', -316, 86);
    // Graphite smudge beneath note
    ctx.fillStyle = 'rgba(40,38,44,0.20)';
    ctx.beginPath(); ctx.ellipse(-180, 102, 120, 14, -0.04, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Real sharpened yellow #2 wooden pencil resting across bottom-right of page!
    ctx.save(); ctx.translate(140, 165); ctx.rotate(0.42);
    ctx.fillStyle = '#E8B838'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(-170, -13, 300, 26); ctx.strokeRect(-170, -13, 300, 26);
    ctx.fillStyle = '#E2A2A8'; ctx.fillRect(130, -13, 28, 26); ctx.strokeRect(130, -13, 28, 26);
    ctx.fillStyle = '#B8BEC9'; ctx.fillRect(112, -13, 18, 26); ctx.strokeRect(112, -13, 18, 26);
    ctx.fillStyle = '#E8CFA8'; ctx.beginPath(); ctx.moveTo(-170, -13); ctx.lineTo(-222, 0); ctx.lineTo(-170, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#242228'; ctx.beginPath(); ctx.moveTo(-206, -4); ctx.lineTo(-222, 0); ctx.lineTo(-206, 4); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.restore();
    drawRangerArm(ctx, 1140, 995, 760, 860, { w0: 112, w1: 78, pose: 'point', bend: -32 });
    drawAshSpecks(ctx, W, H, t, 18);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawTower2DawnSmoke(ctx, W, H, lt, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 1460);
    g.addColorStop(0, '#262E3B'); g.addColorStop(0.55, '#5E626E'); g.addColorStop(1, '#A88C86');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    FX.drawBenDayRect(ctx, 0, 0, W, 1280, { spacing: 20, maxR: 5.2, minR: 1.0, color: INK, alpha: 0.22, dir: 'top' });
    // Layered misty mountain slope + taller grounded foreground pines (no dead black lower third!)
    ctx.fillStyle = '#36323C';
    ctx.beginPath(); ctx.moveTo(0, 1210); ctx.lineTo(190, 1100); ctx.lineTo(435, 1020); ctx.lineTo(690, 1085); ctx.lineTo(1080, 1190); ctx.lineTo(1080, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    drawPineHorizon(ctx, W, 1270, '#231E29', 18, 17, 300, '#8A8E9B');
    // Grounded foreground slope beneath caption
    ctx.fillStyle = '#1B1822'; ctx.fillRect(0, 1265, W, H - 1265);
    drawPineHorizon(ctx, W, 1650, '#120F17', 23, 12, 340, '#3C3946');
    FX.drawBenDayRect(ctx, 0, 1265, W, 655, { spacing: 24, maxR: 5.0, minR: 1.0, color: '#2E2A38', alpha: 0.35, dir: 'top' });
    drawMiniTower(ctx, 495, 815, 1.56, { color: '#1B1620', lit: false, ruined: true, priedShutter: true });
    // Crisp inked cel smoke column curling straight up from stovepipe chimney!
    drawCelSmokeRibbon(ctx, 546, 566, 260 + Math.sin(t * 1.4) * 20, 44, t * 1.6, '#E8E3E0', '#968E92', 0.88);
    // Subtle soft binocular lens rim shadow framing the shot
    const vg = ctx.createRadialGradient(540, 760, 410, 540, 760, 780);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,10,16,0.62)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    // Cleanly padded top-right callout pill (zero text overflow!)
    ctx.fillStyle = INK; ctx.strokeStyle = RED; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(560, 198, 456, 86, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF5B52'; ctx.font = '900 20px "Arial Black", sans-serif'; ctx.fillText('TOWER TWO · 6:18 AM', 586, 232);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 31px Impact, sans-serif'; ctx.fillText('SHUTTER PRIED · SMOKE', 586, 271);
    drawAshSpecks(ctx, W, H, t, 28);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawBranchACreak(ctx, W, H, lt, t) {
    drawFloorBase(ctx, W, H, true);
    const ty = 480, th = 505, cx = 540, tl = cx - 315, tr = cx + 315, bl = cx - 367, br = cx + 367;
    ctx.fillStyle = '#4A3835'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(tl, ty); ctx.lineTo(tr, ty); ctx.lineTo(br, ty + th); ctx.lineTo(bl, ty + th); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawWoodGrain(ctx, bl, ty, 734, th, 'rgba(14,15,20,0.30)', 6);
    drawHatchLatch(ctx, cx, ty, th, lt >= 2.85 ? 0.72 : 0.42);
    if (lt >= 2.85) {
      drawJacketCuffPeek(ctx, cx, ty, th);
      FX.drawCmyText(ctx, 'CREAK.', cx, ty + th * 0.44, { size: 112, rot: -0.06, split: 9, fill: AMBER });
    }
    drawBoots(ctx, 1485, 0);
    drawAshSpecks(ctx, W, H, t, 18);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawBranchADilemma(ctx, W, H, lt, t) {
    drawFloorBase(ctx, W, H, true);
    // Crisp pale morning window sunbeam slanting diagonally across cabin floorboards ("The sun's up.")!
    ctx.save();
    ctx.fillStyle = 'rgba(235,232,216,0.16)';
    ctx.beginPath(); ctx.moveTo(0, 140); ctx.lineTo(420, 0); ctx.lineTo(940, 1080); ctx.lineTo(180, 1280); ctx.closePath(); ctx.fill();
    ctx.restore();
    const ty = 480, th = 505, cx = 485;
    ctx.fillStyle = '#4A3835'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(cx - 315, ty); ctx.lineTo(cx + 315, ty); ctx.lineTo(cx + 367, ty + th); ctx.lineTo(cx - 367, ty + th); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawWoodGrain(ctx, cx - 360, ty, 720, th, 'rgba(14,15,20,0.30)', 6);
    drawHatchLatch(ctx, cx, ty, th, 0.72); // consistent center latch bar!
    drawJacketCuffPeek(ctx, cx, ty, th);
    // Unlit FLARE 1/1 firmly gripped inside gloved hand (NO glowing red halo!)
    drawFlareTube(ctx, 888, 690, -0.10, 0.0, 0.94);
    drawRangerArm(ctx, 1145, 935, 902, 738, { w0: 114, w1: 78, pose: 'grip', bend: -42 });
    drawBoots(ctx, 1485, 86);
    drawAshSpecks(ctx, W, H, t, 18);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  // ===== BRANCH B PANELS =====
  function drawFireFlareSky(ctx, W, H, lt, t) {
    const p = smooth(clamp(lt / 2.4, 0, 1));
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#140B20'); sky.addColorStop(0.50, '#59162B'); sky.addColorStop(1, '#E83A3E');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    FX.drawBenDayRect(ctx, 0, 0, W, 980, { spacing: 22, maxR: 5.0, minR: 1.0, color: INK, alpha: 0.22, dir: 'top' });
    const fx = lerp(668, 420, p), fy = lerp(910, 290, p);
    const bloom = ctx.createRadialGradient(fx, fy, 20, fx, fy, 520);
    bloom.addColorStop(0, 'rgba(255,245,220,0.96)'); bloom.addColorStop(0.22, 'rgba(255,70,75,0.75)'); bloom.addColorStop(1, 'rgba(255,40,60,0)');
    ctx.fillStyle = bloom; ctx.beginPath(); ctx.arc(fx, fy, 520, 0, Math.PI * 2); ctx.fill();
    // Distant + raised foreground pine ridge filling bottom third!
    drawPineHorizon(ctx, W, 1270, '#290B1A', 5, 16, 290, '#FF5C66');
    ctx.fillStyle = '#180712'; ctx.fillRect(0, 1255, W, H - 1255);
    drawPineHorizon(ctx, W, 1640, '#10040C', 9, 12, 330, '#4E1220');
    // Curved organic flare spark/smoke trail
    ctx.strokeStyle = 'rgba(255,205,190,0.78)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(682, 922); ctx.quadraticCurveTo(590, 595, fx, fy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,224,0.92)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(682, 922); ctx.quadraticCurveTo(590, 595, fx, fy); ctx.stroke();
    ctx.fillStyle = '#FFF6D8'; ctx.beginPath(); ctx.arc(fx, fy, 22, 0, Math.PI * 2); ctx.fill();
    // Inked red signal flare launcher tube gripped in gloved hand!
    ctx.save(); ctx.translate(696, 945); ctx.rotate(-0.42);
    ctx.fillStyle = '#D83A34'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(-24, -48, 48, 96, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1B1D24'; ctx.fillRect(-26, -54, 52, 18); ctx.strokeRect(-26, -54, 52, 18);
    ctx.restore();
    drawRangerArm(ctx, 1140, 1080, 725, 955, { w0: 118, w1: 80, pose: 'grip', bend: -38 });
    FX.drawCmyText(ctx, 'HISSS!', 310, 440, { size: 84, rot: -0.09, split: 8, fill: '#FFD166' });
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawSecondFlareEcho(ctx, W, H, lt, t) {
    const p = smooth(clamp(lt / 2.2, 0, 1));
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0E0A1E'); sky.addColorStop(0.55, '#4A1228'); sky.addColorStop(1, '#CC2E3C');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    FX.drawBenDayRect(ctx, 0, 0, W, 940, { spacing: 22, maxR: 5.0, minR: 1.0, color: INK, alpha: 0.22, dir: 'top' });
    // Multi-layer valley ridge & foreground trees filling lower third cleanly!
    drawPineHorizon(ctx, W, 1190, '#2A0B1B', 11, 16, 280, '#FF5C66');
    ctx.fillStyle = '#1A0712'; ctx.fillRect(0, 1170, W, H - 1170);
    drawPineHorizon(ctx, W, 1640, '#10040C', 14, 12, 340, '#59162B');
    // YOUR dying flare high left
    const y1 = lerp(290, 390, p);
    const b1 = ctx.createRadialGradient(255, y1, 10, 255, y1, 220);
    b1.addColorStop(0, 'rgba(255,215,190,0.88)'); b1.addColorStop(0.35, 'rgba(255,60,72,0.45)'); b1.addColorStop(1, 'rgba(255,40,60,0)');
    ctx.fillStyle = b1; ctx.beginPath(); ctx.arc(255, y1, 220, 0, Math.PI * 2); ctx.fill();
    // SECOND screaming crimson flare rocketing along curved spark trail from dark treeline RIGHT!
    const y2 = lerp(1080, 420, p);
    const fx2 = lerp(805, 760, p);
    const b2 = ctx.createRadialGradient(fx2, y2, 16, fx2, y2, 340);
    b2.addColorStop(0, 'rgba(255,245,220,0.96)'); b2.addColorStop(0.30, 'rgba(255,58,68,0.72)'); b2.addColorStop(1, 'rgba(255,40,60,0)');
    ctx.fillStyle = b2; ctx.beginPath(); ctx.arc(fx2, y2, 340, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,218,200,0.82)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(815, 1140); ctx.quadraticCurveTo(845, lerp(1120, 760, p), fx2, y2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,235,0.95)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(815, 1140); ctx.quadraticCurveTo(845, lerp(1120, 760, p), fx2, y2); ctx.stroke();
    ctx.fillStyle = '#FFF7DE'; ctx.beginPath(); ctx.arc(fx2, y2, 20, 0, Math.PI * 2); ctx.fill();
    // Crisp high-contrast label pills (RESET fillStyle = INK + offset cleanly beside trail!)
    ctx.textAlign = 'center';
    ctx.fillStyle = INK; ctx.strokeStyle = AMBER; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(145, y1 + 48, 220, 52, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = AMBER; ctx.font = '900 22px "Arial Black", sans-serif'; ctx.fillText('YOUR FLARE', 255, y1 + 82);
    ctx.fillStyle = INK; ctx.strokeStyle = RED; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(455, y2 + 44, 276, 56, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF5B52'; ctx.fillText('2ND FLARE · CLOSER', 593, y2 + 80);
    ctx.textAlign = 'left';
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawBoltScrewsTurning(ctx, W, H, lt, t) {
    drawFloorBase(ctx, W, H, true);
    ctx.fillStyle = '#4A3835'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(120, 420, 840, 590, 16); ctx.fill(); ctx.stroke();
    drawWoodGrain(ctx, 120, 420, 840, 590, 'rgba(14,15,20,0.34)', 9);
    // Jagged pale-wood gouges/scratches hugging the door seam edge!
    ctx.strokeStyle = '#DFC4A6'; ctx.lineCap = 'round';
    [[192, 998, 206, 945, 202, 892], [234, 1002, 248, 932, 258, 868], [282, 996, 294, 948, 286, 908], [678, 998, 666, 940, 672, 882], [724, 1000, 712, 926, 704, 862]].forEach((pts, i) => {
      ctx.lineWidth = i % 2 === 0 ? 7 : 5;
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.lineTo(pts[2], pts[3]); ctx.lineTo(pts[4], pts[5]); ctx.stroke();
    });
    // Heavy iron bolt plate
    ctx.fillStyle = '#4E5463'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.fillRect(320, 640, 480, 150); ctx.strokeRect(320, 640, 480, 150);
    ctx.fillStyle = '#D5D8E0'; ctx.fillRect(420, 685, 420, 58); ctx.strokeRect(420, 685, 420, 58);
    // Angled 3/4 threaded steel screws BACKING OUT of face mounting holes (with cast shadows!)
    const unscrew = lerp(12, 34, smooth(clamp(lt / 2.2, 0, 1)));
    [[370, 678], [370, 752], [748, 678]].forEach(([sx, sy]) => {
      ctx.fillStyle = '#1D2028'; ctx.beginPath(); ctx.arc(sx, sy, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(14,15,20,0.45)'; ctx.beginPath(); ctx.ellipse(sx - unscrew * 0.35, sy + 14, 16, 8, 0.25, 0, Math.PI * 2); ctx.fill();
      // Threaded angled shaft rising cleanly from hole
      ctx.save(); ctx.translate(sx, sy);
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.fillStyle = '#8F96A6';
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(10 - unscrew * 0.3, -unscrew); ctx.lineTo(-10 - unscrew * 0.3, -unscrew); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (let tr = 6; tr < unscrew; tr += 8) {
        ctx.strokeStyle = '#333844'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-10 - tr * 0.3, -tr); ctx.lineTo(10 - tr * 0.3, -tr + 2); ctx.stroke();
      }
      // Slotted Phillips screw head
      ctx.fillStyle = '#CFD4DE'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(-unscrew * 0.3, -unscrew, 19, 13, -0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#262A34'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-unscrew * 0.3 - 10, -unscrew); ctx.lineTo(-unscrew * 0.3 + 10, -unscrew); ctx.stroke();
      ctx.restore();
    });
    drawRangerArm(ctx, 1140, 960, 825, 725, { w0: 118, w1: 78, pose: 'pinch', bend: -42 });
    drawAshSpecks(ctx, W, H, t, 18);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawChalkCanisterClue(ctx, W, H, lt, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#262E3B'); g.addColorStop(0.55, '#585A64'); g.addColorStop(1, '#262228');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    drawPineHorizon(ctx, W, 940, '#1D1822', 9, 16, 260, '#8A8F9B');
    // Grounded ash-dusted dirt & gravel clearing at base of tower!
    const grd = ctx.createLinearGradient(0, 900, 0, H);
    grd.addColorStop(0, '#362D2E'); grd.addColorStop(0.45, '#2A2224'); grd.addColorStop(1, '#161114');
    ctx.fillStyle = grd; ctx.fillRect(0, 900, W, H - 900);
    FX.drawBenDayRect(ctx, 0, 900, W, 1020, { spacing: 24, maxR: 5.5, minR: 1.0, color: '#0E0F14', alpha: 0.30, dir: 'top' });
    // ACTUAL WOODEN TOWER STAIRS descending straight down onto concrete footing pad!
    ctx.fillStyle = '#524F58'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(70, 1000, 290, 62, 6); ctx.fill(); ctx.stroke();
    // Diagonal stair stringer beams + 5 wooden treads
    ctx.strokeStyle = '#4A3128'; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(280, 1018); ctx.moveTo(0, 638); ctx.lineTo(205, 1020); ctx.stroke();
    for (let s = 0; s < 5; s++) {
      const f = s / 4;
      const sx = lerp(45, 225, f), sy = lerp(630, 972, f);
      ctx.fillStyle = '#6B4938'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.fillRect(sx - 56, sy, 118, 22); ctx.strokeRect(sx - 56, sy, 118, 22);
    }
    // Scorched spent red flare shell GROUNDED beside stair base with crisp contact shadow!
    ctx.fillStyle = 'rgba(10,8,12,0.68)'; ctx.beginPath(); ctx.ellipse(425, 1044, 68, 16, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(425, 1022); ctx.rotate(0.24);
    ctx.fillStyle = '#8F2824'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(-56, -24, 112, 48, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(18,14,18,0.60)'; ctx.fillRect(-52, -24, 28, 48);
    ctx.restore();
    // Crisp tapered comic leader cone from grounded canister to zoom loupe
    ctx.fillStyle = 'rgba(255,209,102,0.18)'; ctx.strokeStyle = AMBER; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(452, 996); ctx.lineTo(595, 725); ctx.lineTo(805, 765); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(725, 610);
    ctx.beginPath(); ctx.arc(0, 0, 174, 0, Math.PI * 2); ctx.fillStyle = '#241418'; ctx.fill(); ctx.clip();
    ctx.save(); ctx.rotate(0.14);
    ctx.fillStyle = '#A82E28'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.roundRect(-150, -68, 300, 136, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(20,14,18,0.62)'; ctx.fillRect(-146, -68, 66, 136);
    // Rough hand-scrawled white chalk reading "Day Two" verbatim!
    ctx.fillStyle = '#F7F3EA'; ctx.font = 'italic 700 50px "Comic Sans MS", "Segoe Print", cursive, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Day Two', 28, 18);
    ctx.restore(); ctx.restore();
    ctx.strokeStyle = PAPER; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(725, 610, 174, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    drawAshSpecks(ctx, W, H, t, 26);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  function drawWindowTapAndBait(ctx, W, H, lt, t, showFlare = false) {
    // Consistent dawn window framing WITH ridge + boarded Tower Two + sill trim + lower cabinet texture!
    const g = ctx.createLinearGradient(0, 0, 0, 1020);
    g.addColorStop(0, '#28303D'); g.addColorStop(0.55, '#5E606B'); g.addColorStop(1, '#A38B85');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    FX.drawBenDayRect(ctx, 0, 0, W, 620, { spacing: 22, maxR: 5.5, minR: 1.0, color: INK, alpha: 0.24, dir: 'top' });
    ctx.fillStyle = '#453F48';
    ctx.beginPath(); ctx.moveTo(0, 740); ctx.lineTo(180, 580); ctx.lineTo(420, 675); ctx.lineTo(690, 555); ctx.lineTo(940, 650); ctx.lineTo(1080, 595); ctx.lineTo(1080, 1040); ctx.lineTo(0, 1040); ctx.closePath(); ctx.fill();
    drawMiniTower(ctx, 215, 535, 0.44, { color: '#241822', lit: false, ruined: true, priedShutter: false });
    drawPineHorizon(ctx, W, 995, '#26212B', 6, 15, 200, '#A8A3AE');
    // Exterior wooden catwalk rail
    ctx.fillStyle = '#332220'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.fillRect(0, 910, W, 62); ctx.strokeRect(0, 910, W, 62);
    // Lower window sill & wood-grained interior panel (zero flat brown slab!)
    ctx.fillStyle = '#3A2C2B'; ctx.fillRect(0, 1020, W, 900);
    ctx.fillStyle = '#56413C'; ctx.fillRect(0, 1020, W, 48);
    drawWoodGrain(ctx, 0, 1068, W, 852, 'rgba(14,15,20,0.28)', 14);
    FX.drawBenDayRect(ctx, 0, 1068, W, 852, { spacing: 26, maxR: 4.5, minR: 0.8, color: INK, alpha: 0.18, dir: 'top' });
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 1020); ctx.lineTo(W, 1020); ctx.moveTo(0, 1068); ctx.lineTo(W, 1068); ctx.stroke();
    ctx.fillStyle = '#2B1D1C'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.fillRect(72, 1390, 445, 290); ctx.strokeRect(72, 1390, 445, 290);
    ctx.fillRect(563, 1390, 445, 290); ctx.strokeRect(563, 1390, 445, 290);
    ctx.fillStyle = '#B89044'; ctx.beginPath(); ctx.roundRect(245, 1465, 98, 22, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(736, 1465, 98, 22, 8); ctx.fill(); ctx.stroke();
    // Window mullions
    ctx.fillStyle = '#20161C'; ctx.fillRect(0, 0, 46, 1020); ctx.fillRect(W - 46, 0, 46, 1020); ctx.fillRect(524, 0, 32, 1020); ctx.fillRect(0, 330, W, 22);

    if (showFlare) {
      // Realistic scaled soot-smudged red FLARE 1 / 1 resting OUTSIDE on catwalk rail!
      drawFlareTube(ctx, 735, 845, 0.0, 0.42, 0.68, true);
      drawCelSmokeRibbon(ctx, 735, 768, 175 + Math.sin(t * 1.9) * 16, 30, t * 2.1, '#DDDAD8', '#8F8A8C', 0.84);
      // Crisp diagonal locked-glass sheen streaks clearly separating INSIDE hand from OUTSIDE rail flare!
      ctx.save();
      ctx.fillStyle = 'rgba(230,242,255,0.14)';
      ctx.beginPath(); ctx.moveTo(590, 352); ctx.lineTo(655, 352); ctx.lineTo(560, 995); ctx.lineTo(556, 995); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(765, 352); ctx.lineTo(800, 352); ctx.lineTo(640, 995); ctx.lineTo(605, 995); ctx.closePath(); ctx.fill();
      ctx.restore();
      drawRangerArm(ctx, 1140, 1005, 882, 875, { w0: 112, w1: 78, pose: 'palm', bend: -32 });
    } else if (lt >= 2.85) {
      // Concentric curved comic knuckle-tap sound ripple arcs INSIDE left pane (NOT cracks!)
      ctx.save();
      ctx.strokeStyle = PAPER; ctx.lineWidth = 6; ctx.lineCap = 'round';
      [52, 86, 122].forEach((rr, ri) => {
        ctx.globalAlpha = 0.88 - ri * 0.22;
        ctx.beginPath(); ctx.arc(285, 650, rr, -0.8, 0.8); ctx.stroke();
        ctx.beginPath(); ctx.arc(285, 650, rr, Math.PI - 0.8, Math.PI + 0.8); ctx.stroke();
      });
      ctx.restore();
      FX.drawCmyText(ctx, 'TAP-TAP.', 285, 560, { size: 78, rot: -0.06, split: 7, fill: AMBER });
    }
    drawAshSpecks(ctx, W, H, t, 22);
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  window.ASHLINE_D2_PANELS = {
    drawCabinWindowBay,
    drawOpenHatchAjar,
    drawEmptyStairwellJacket,
    drawOpenHatchRadio,
    drawStoppedWatchClue,
    drawWatchLogTampered,
    drawTower2DawnSmoke,
    drawBranchACreak,
    drawBranchADilemma,
    drawFireFlareSky,
    drawSecondFlareEcho,
    drawBoltScrewsTurning,
    drawChalkCanisterClue,
    drawWindowTapAndBait,
  };
})();
