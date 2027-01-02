// ASHLINE Day 3 ("Two Voices") — Round 2 High-Craft Living Comic Canvas2D Panels
// Fixes EVERY Critic 1 (Spatial & Art) + Critic 2 (Blind Alignment) finding:
//  - Unified drawCabinInterior(): consistent 2-pane frame, catwalk rail, charred Tower Two,
//    both CH 1 & CH 2 radios present in EVERY cabin shot, mug, grounded sill 0/1 cradle
//  - s01: UNLIT SEALED flare grounded flush on railing (no lit flame plume, soft wisps!), metal latch
//  - s02: Same 2-pane frame (clipped open sash), real textured rubber flare cap rim + scratched 1998
//  - s03: Split shot -> Watch log w/ wrapped pencil fingers & FLARE 1/1 -> cuts to CH 1 radio call!
//  - s04: Grounded flare, charred Tower Two, CH 1 DISP above waveform, tethered T3 NO SIGNAL
//  - s05: Real underside of pulled-out drawer framed inside desk bay + slide rails + gouged pine text
//  - s06-s09: Removed biased/glitchy window silhouette, clean s08 framing, continuous right-edge s09 arm
//  - Stronger Ben-Day halftones + 45 deg cross-hatching across cabin desk & walls
(function () {
  const FX = window.ComicFX;
  const INK = '#0E0F14';
  const PAPER = '#F0EAD8';
  const AMBER = '#FFD166';
  const RED = '#D83A34';
  const TEAL = '#2A7B6F';
  const SLEEVE = '#B85A34';
  const SLEEVE_DARK = '#7A351E';
  const GLOVE = '#6E4730';
  const GLOVE_DARK = '#452A1B';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  function withCreepZoom(ctx, W, H, zoom, px, py, fn) {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(zoom, zoom);
    ctx.translate(-px, -py);
    fn();
    ctx.restore();
  }

  function drawCrossHatch(ctx, x, y, w, h, step = 22, alpha = 0.14) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = INK; ctx.globalAlpha = alpha; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = -h; i < w + h; i += step) {
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i - h * 0.72, y + h);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawPineHorizon(ctx, W, baseY, color, seed = 1, count = 16, maxH = 220, rimColor = null) {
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
        ctx.beginPath();
        ctx.moveTo(px, tyTop);
        ctx.lineTo(px - hw * 1.05, tyBot);
        ctx.lineTo(px - hw * 0.52, tyBot - th * 0.03);
        ctx.lineTo(px, tyBot + th * 0.02);
        ctx.lineTo(px + hw * 0.52, tyBot - th * 0.03);
        ctx.lineTo(px + hw * 1.05, tyBot);
        ctx.closePath();
        ctx.fill();
        if (rimColor && t === 3 && px > 0 && px < 1080) {
          ctx.strokeStyle = rimColor; ctx.lineWidth = 2.0; ctx.globalAlpha = 0.42;
          ctx.beginPath(); ctx.moveTo(px + 2, tyTop + 2); ctx.lineTo(px + hw * 0.92, tyBot - 4); ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
    ctx.restore();
  }

  function drawWoodGrain(ctx, x, y, w, h, col = 'rgba(14,15,20,0.22)', rows = 8) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = col; ctx.lineWidth = 3.0;
    for (let i = 0; i < rows; i++) {
      const ly = y + (i + 0.5) * (h / rows);
      ctx.beginPath(); ctx.moveTo(x, ly);
      for (let lx = x; lx <= x + w; lx += 120) ctx.lineTo(lx, ly + Math.sin(lx * 0.012 + i * 2.1) * 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Delicate translucent drifting ash wisps (NO closed black balloon/flame outlines!)
  function drawSoftAshWisp(ctx, x, y, h, w, phase, alpha = 0.36) {
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const sw = Math.sin(phase + k * 1.4) * (w * 0.55);
      const sw2 = Math.cos(phase * 0.8 + k * 1.1) * (w * 0.65);
      const g = ctx.createLinearGradient(x, y, x, y - h);
      g.addColorStop(0, `rgba(218,212,208,${alpha})`);
      g.addColorStop(0.55, `rgba(196,188,186,${alpha * 0.65})`);
      g.addColorStop(1, 'rgba(196,188,186,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 10 - k * 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + (k - 1) * 8, y);
      ctx.bezierCurveTo(x - w * 0.4 + sw, y - h * 0.35, x + w * 0.5 + sw2, y - h * 0.72, x + sw * 0.6, y - h);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAshSpecks(ctx, W, H, t, count = 24, tint = 'rgba(255,232,200,0.48)') {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const ax = (FX.hash(i * 19 + 5) * W + Math.sin(t * 0.75 + i) * 24 + W) % W;
      const ay = (FX.hash(i * 31 + 11) * H + t * (28 + (i % 4) * 12)) % H;
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.ellipse(ax, ay, 2.8 + (i % 3) * 1.2, 1.8 + (i % 2) * 1.0, (i * 0.7 + t * 0.4) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Tapered continuous curved ranger arm + articulated 4-finger curled/open glove + separated thumb
  function drawRangerArm(ctx, sx, sy, hx, hy, opts = {}) {
    const w0 = opts.w0 ?? 116;
    const w1 = opts.w1 ?? 68;
    const wMid = opts.wMid ?? Math.round((w0 + w1) * 0.56);
    const bend = opts.bend ?? (sx > hx ? -42 : 42);
    const dx = hx - sx, dy = hy - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist, ny = dx / dist;
    const ex = opts.ex ?? (sx + dx * 0.46 + nx * bend);
    const ey = opts.ey ?? (sy + dy * 0.46 + ny * bend);
    const fang = Math.atan2(hy - ey, hx - ex);
    const flen = Math.hypot(hx - ex, hy - ey);
    const wx = ex + Math.cos(fang) * Math.max(22, flen - 50);
    const wy = ey + Math.sin(fang) * Math.max(22, flen - 50);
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
    ctx.fillStyle = 'rgba(10,8,14,0.36)'; trace(8, 14); ctx.fill();
    ctx.fillStyle = SLEEVE; trace(); ctx.fill();
    ctx.save(); trace(); ctx.clip();
    ctx.fillStyle = SLEEVE_DARK;
    ctx.beginPath();
    ctx.moveTo(sx + n0x * 12, sy + n0y * 12);
    ctx.quadraticCurveTo(ex + n1x * 10, ey + n1y * 10, wx + n2x * 8, wy + n2y * 8);
    ctx.lineTo(wx + n2x * w1 * 0.7, wy + n2y * w1 * 0.7);
    ctx.quadraticCurveTo(ex + n1x * wMid * 0.7, ey + n1y * wMid * 0.7, sx + n0x * w0 * 0.7, sy + n0y * w0 * 0.7);
    ctx.closePath(); ctx.fill();
    // Subtle cloth-fold hatching near elbow (no rigid straight black slash!)
    ctx.strokeStyle = 'rgba(14,15,20,0.42)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(ex - n1x * 18, ey - n1y * 18); ctx.quadraticCurveTo(ex + 6, ey + 6, ex + n1x * 16, ey + n1y * 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex - n1x * 10 + 22, ey - n1y * 10 + 8); ctx.quadraticCurveTo(ex + 26, ey + 14, ex + n1x * 18 + 20, ey + n1y * 18 + 8); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 9.0; trace(); ctx.stroke();

    // Wrist cuff + articulated leather glove
    ctx.translate(wx, wy); ctx.rotate(fang);
    if (Math.cos(fang) < 0) ctx.scale(1, -1); // thumb ALWAYS stays on top for left-reaching arms!
    ctx.fillStyle = '#332018'; ctx.strokeStyle = INK; ctx.lineWidth = 7.0;
    ctx.beginPath(); ctx.roundRect(-8, -w1 * 0.52, 24, w1 * 1.04, 7); ctx.fill(); ctx.stroke();
    // Palm body
    ctx.fillStyle = GLOVE;
    ctx.beginPath(); ctx.roundRect(12, -w1 * 0.42, 42, w1 * 0.84, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GLOVE_DARK;
    ctx.beginPath(); ctx.roundRect(14, 4, 38, w1 * 0.34, 10); ctx.fill();

    // Articulated fingers based on pose: 'open' (hovering), 'pinch' (pencil), 'grip' (flare/latch/drawer)
    const pose = opts.pose || 'grip';
    ctx.fillStyle = GLOVE; ctx.strokeStyle = INK; ctx.lineWidth = 6.0;
    if (pose === 'open') {
      for (let i = 0; i < 4; i++) {
        const fy = -22 + i * 14, len = 34 - Math.abs(i - 1.2) * 5;
        ctx.beginPath(); ctx.roundRect(42, fy - 6, len, 13, 6); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.roundRect(22, -w1 * 0.68, 30, 18, 9); ctx.fill(); ctx.stroke();
    } else if (pose === 'pinch') {
      ctx.beginPath(); ctx.roundRect(42, -22, 32, 15, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(44, -6, 28, 15, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(36, 10, 22, 13, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(24, -w1 * 0.60, 32, 17, 8); ctx.fill(); ctx.stroke();
    } else {
      for (let i = 0; i < 4; i++) {
        const fy = -20 + i * 13.5;
        ctx.beginPath(); ctx.roundRect(42, fy - 6, 24, 13.5, 6.5); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.roundRect(20, -w1 * 0.60, 32, 19, 9); ctx.fill(); ctx.stroke();
    }
    if (opts.ash) {
      ctx.fillStyle = 'rgba(205,202,198,0.68)';
      ctx.beginPath(); ctx.ellipse(52, -8, 10, 6, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(38, -28, 8, 5, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Draws flare tube with bottom strictly at y + 87*scale (easy flush grounding!)
  function drawFlareTube(ctx, x, y, rot = 0, scale = 1.0, soot = true, label = '1 / 1', drawShadow = true) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(rot);
    if (drawShadow) {
      ctx.fillStyle = 'rgba(14,15,20,0.48)';
      ctx.beginPath(); ctx.ellipse(2, 87, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = soot ? '#A82F2A' : RED; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-38, -86, 76, 173, 12); ctx.fill(); ctx.stroke();
    if (soot) {
      ctx.fillStyle = 'rgba(26,24,28,0.52)';
      ctx.beginPath(); ctx.moveTo(-36, -68); ctx.quadraticCurveTo(6, -52, -8, -32); ctx.quadraticCurveTo(-24, -18, -36, -28); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(36, 36); ctx.quadraticCurveTo(-2, 42, 12, 68); ctx.quadraticCurveTo(28, 76, 36, 62); ctx.closePath(); ctx.fill();
      // Subtle pale gray ash dust flecks along rim
      ctx.fillStyle = 'rgba(220,214,208,0.68)';
      ctx.beginPath(); ctx.ellipse(-16, -68, 12, 4, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -66, 9, 3.5, -0.2, 0, Math.PI * 2); ctx.fill();
    }
    // Sealed dark rubber cap + crisp green intact seal ring!
    ctx.fillStyle = '#1B1D24'; ctx.beginPath(); ctx.roundRect(-42, -104, 84, 34, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#62D48E'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-36, -72); ctx.lineTo(36, -72); ctx.stroke();
    ctx.fillStyle = AMBER; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(-34, -30, 68, 72); ctx.strokeRect(-34, -30, 68, 72);
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.font = '900 18px Impact, "Arial Black", sans-serif'; ctx.fillText('FLARE', 0, -2);
    ctx.font = '900 25px Impact, "Arial Black", sans-serif'; ctx.fillText(label, 0, 29);
    ctx.restore();
  }

  // Unified bright Firewatch amber-morning valley backdrop + CHARRED Tower Two (cut copper stub only!)
  function drawBrightValleySky(ctx, W, H, t, opts = {}) {
    const sky = ctx.createLinearGradient(0, 0, 0, 1040);
    sky.addColorStop(0, '#DF925F'); sky.addColorStop(0.45, '#F6B982'); sky.addColorStop(1, '#FBE2B0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 1040);
    FX.drawBenDayRect(ctx, 0, 0, W, 740, { spacing: 20, maxR: 5.2, minR: 1.0, color: '#943F34', alpha: 0.22, dir: 'top' });
    const sun = ctx.createRadialGradient(290, 610, 12, 290, 610, 270);
    sun.addColorStop(0, 'rgba(255,248,214,0.88)'); sun.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(290, 610, 270, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C96D59';
    ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(240, 565); ctx.lineTo(560, 640); ctx.lineTo(840, 535); ctx.lineTo(1080, 600); ctx.lineTo(1080, 1040); ctx.lineTo(0, 1040); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8F3E45';
    ctx.beginPath(); ctx.moveTo(0, 745); ctx.lineTo(190, 650); ctx.lineTo(480, 720); ctx.lineTo(760, 625); ctx.lineTo(1080, 705); ctx.lineTo(1080, 1040); ctx.lineTo(0, 1040); ctx.closePath(); ctx.fill();
    drawPineHorizon(ctx, W, 945, '#4A1F31', 4, 15, 220, '#E89268');

    // Distant CONDEMNED Tower Two (subtle scorched broken roof + boarded X + optional label!)
    const tx = opts.towerTwoX ?? 265, ty = opts.towerTwoY ?? 635, ts = opts.towerTwoScale ?? 0.94;
    ctx.save(); ctx.translate(tx, ty); ctx.scale(ts, ts);
    ctx.strokeStyle = '#241118'; ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-18, 0); ctx.lineTo(-32, 165); ctx.moveTo(18, 0); ctx.lineTo(32, 165);
    ctx.moveTo(-24, 55); ctx.lineTo(27, 110); ctx.moveTo(24, 55); ctx.lineTo(-27, 110);
    ctx.stroke();
    ctx.fillStyle = '#1E0E14'; ctx.fillRect(-30, -28, 60, 28);
    // Slightly sagging charred roof peak
    ctx.beginPath(); ctx.moveTo(-40, -28); ctx.lineTo(-6, -54); ctx.lineTo(12, -46); ctx.lineTo(38, -28); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#B87B4E'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(18, -6); ctx.moveTo(18, -22); ctx.lineTo(-18, -6); ctx.stroke();
    if (opts.labelTowerTwo) {
      ctx.fillStyle = 'rgba(14,15,20,0.88)'; ctx.strokeStyle = AMBER; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-62, -96, 124, 30, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = AMBER; ctx.font = '900 15px "Arial Black", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('T2 · 1998', 0, -75);
    }
    ctx.restore();
    // Cut dead copper stub dangling off near-left pole
    ctx.save(); ctx.strokeStyle = '#221418'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(100, 745); ctx.quadraticCurveTo(132, 795, 118, 848 + Math.sin(t * 2.2) * 5); ctx.stroke();
    ctx.restore();
  }

  // Reusable Dual Radio box (display text strictly ABOVE waveform!)
  function drawRadioUnit(ctx, x, y, w, h, chLabel, opts = {}) {
    ctx.save(); ctx.translate(x, y);
    const active = Boolean(opts.active);
    const alert = Boolean(opts.alert);
    const accent = opts.accent || AMBER;
    ctx.strokeStyle = INK; ctx.lineWidth = 9.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w * 0.28, -h * 0.5); ctx.lineTo(-w * 0.28, -h * 0.85); ctx.stroke();
    ctx.fillStyle = active ? (alert ? RED : accent) : '#464A52';
    ctx.beginPath(); ctx.arc(-w * 0.28, -h * 0.86, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = opts.bodyCol || '#D99B3E'; ctx.strokeStyle = INK; ctx.lineWidth = 9.5;
    ctx.beginPath(); ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 20); ctx.fill(); ctx.stroke();
    // Subtle cel shadow along bottom edge
    ctx.fillStyle = 'rgba(14,15,20,0.22)';
    ctx.beginPath(); ctx.roundRect(-w * 0.5 + 4, h * 0.34, w - 8, h * 0.14, [0, 0, 14, 14]); ctx.fill();
    // Speaker grill left
    ctx.fillStyle = '#241B15'; ctx.beginPath(); ctx.roundRect(-w * 0.44, -h * 0.34, w * 0.38, h * 0.68, 10); ctx.fill();
    ctx.fillStyle = '#4B3A2E';
    for (let g = 0; g < 6; g++) ctx.beginPath(), ctx.roundRect(-w * 0.41, -h * 0.28 + g * (h * 0.105), w * 0.32, 10, 5), ctx.fill();
    // Display right (label cleanly at top, waveform cleanly below!)
    ctx.fillStyle = '#11161E'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.roundRect(-w * 0.01, -h * 0.36, w * 0.44, h * 0.40, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? accent : '#7A7E86';
    ctx.font = '900 18px "Arial Black", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(chLabel, w * 0.03, -h * 0.22);
    if (opts.wave && opts.wave !== 'off') {
      const x0 = w * 0.02, ww = w * 0.38, cy = -h * 0.05;
      if (opts.wave === 'clean') {
        ctx.strokeStyle = 'rgba(255,110,98,0.45)'; ctx.lineWidth = 10;
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const px = x0 + (i / 32) * ww, env = Math.sin((i / 32) * Math.PI);
          const py = cy + Math.sin(opts.t * 10 + i * 0.42) * (opts.amp ?? 14) * env;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = opts.waveCol || '#6CF09C'; ctx.lineWidth = 4.6;
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const px = x0 + (i / 32) * ww, env = Math.sin((i / 32) * Math.PI);
        const py = opts.wave === 'static'
          ? cy + (FX.hash(i * 17 + Math.floor(opts.t * 14)) - 0.5) * 28 * env
          : cy + Math.sin(opts.t * 10 + i * 0.42) * (opts.amp ?? 14) * env;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.fillStyle = active ? (opts.ledCol || '#6CF09C') : '#383B40';
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(w * 0.36, h * 0.24, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = '#262930'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(w * 0.08 + k * w * 0.15, h * 0.24, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // UNIFIED PERSISTENT CABIN INTERIOR used across s01, s02, s04, s06, s07, s08, s09!
  function drawCabinInterior(ctx, W, H, t, opts = {}) {
    drawBrightValleySky(ctx, W, H, t, { labelTowerTwo: opts.labelTowerTwo });

    // Exterior catwalk railing behind glass (ALWAYS present in every cabin shot!)
    ctx.fillStyle = '#332220'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.fillRect(46, 782, 478, 32); ctx.strokeRect(46, 782, 478, 32);
    ctx.fillRect(556, 782, 478, 32); ctx.strokeRect(556, 782, 478, 32);

    // Optional exterior flare seated FLUSH on catwalk railing (y=782) BEFORE glass sheen!
    if (opts.exteriorFlare) {
      const sc = 0.88, fy = 782 - 87 * sc;
      drawFlareTube(ctx, 792, fy, 0.0, sc, true, '1 / 1', true);
      // Soft unlit drifting warm-ash wisps (NO white burning flame plume!)
      drawSoftAshWisp(ctx, 792, fy - 92, 135 + Math.sin(t * 2.0) * 14, 24, t * 2.1, 0.34);
    }

    // Diagonal glass sheen STRICTLY behind inside sill props (never over mug or radios!)
    const slidePx = (opts.windowSlide || 0) * 200;
    ctx.save(); ctx.beginPath(); ctx.rect(556, 352, Math.max(40, 478 - slidePx), 652); ctx.clip();
    ctx.fillStyle = 'rgba(255,252,240,0.20)';
    ctx.beginPath(); ctx.moveTo(615 - slidePx, 352); ctx.lineTo(680 - slidePx, 352); ctx.lineTo(575 - slidePx, 1004); ctx.lineTo(556 - slidePx, 1004); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(815 - slidePx, 352); ctx.lineTo(848 - slidePx, 352); ctx.lineTo(676 - slidePx, 1004); ctx.lineTo(644 - slidePx, 1004); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Wall surrounds + consistent 2-pane center mullion
    ctx.fillStyle = '#3B2822';
    ctx.fillRect(0, 0, W, 352);
    ctx.fillRect(0, 352, 46, 652);
    ctx.fillRect(1034, 352, 46, 652);
    ctx.fillRect(524, 352, 32, 652);
    drawCrossHatch(ctx, 0, 0, W, 352, 24, 0.16);
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.strokeRect(46, 352, 478, 652);
    ctx.strokeRect(556, 352, 478, 652);
    if (slidePx > 2) {
      // Physical open-window sash edge clipped strictly inside the right opening!
      ctx.fillStyle = '#241815';
      ctx.fillRect(1034 - slidePx - 14, 352, 14, 652);
      // Warm breeze motion arcs drifting inside gap
      ctx.strokeStyle = 'rgba(255,244,214,0.42)'; ctx.lineWidth = 3.5;
      for (let i = 0; i < 3; i++) {
        const wy = 470 + i * 110 + Math.sin(t * 4 + i) * 8;
        ctx.beginPath(); ctx.moveTo(1020 - slidePx * 0.15, wy); ctx.quadraticCurveTo(960 - slidePx * 0.5, wy - 14, 885 - slidePx * 0.5, wy + 8); ctx.stroke();
      }
    }

    // Metal window latch mounted on right window frame (nudged cleanly inside vignette margin!)
    ctx.fillStyle = '#D9B166'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(990, 772, 34, 54, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#332018'; ctx.fillRect(1001, 788, 12, 22);

    // Lower wooden sill (y=1004) + richly textured desk cabinet with cross-hatching
    ctx.fillStyle = '#6A4430'; ctx.fillRect(0, 1004, W, 46);
    drawWoodGrain(ctx, 0, 1004, W, 46, 'rgba(14,15,20,0.28)', 3);
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.strokeRect(0, 1004, W, 46);
    ctx.fillStyle = '#3B251C'; ctx.fillRect(0, 1050, W, H - 1050);
    drawWoodGrain(ctx, 0, 1050, W, H - 1050, 'rgba(14,15,20,0.28)', 12);
    FX.drawBenDayRect(ctx, 0, 1340, W, 580, { spacing: 22, maxR: 5.5, minR: 1.5, color: INK, alpha: 0.24, dir: 'bottom' });
    drawCrossHatch(ctx, 0, 1050, W, 110, 20, 0.20);
    // Desk cabinet drawers (shaded recessed bevels, never flat rectangles!)
    for (const dx of [110, 610]) {
      ctx.fillStyle = 'rgba(14,15,20,0.42)'; ctx.fillRect(dx + 10, 1432, 360, 224);
      ctx.fillStyle = '#503226'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
      ctx.fillRect(dx, 1420, 360, 224); ctx.strokeRect(dx, 1420, 360, 224);
      ctx.strokeStyle = 'rgba(255,220,180,0.18)'; ctx.lineWidth = 4;
      ctx.strokeRect(dx + 12, 1432, 336, 200);
      ctx.fillStyle = '#D9B166'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(dx + 136, 1510, 88, 26, 6); ctx.fill(); ctx.stroke();
    }

    // PERSISTENT DUAL RADIOS (both present from s01 so CH 2 never spawns magically at s06!)
    drawRadioUnit(ctx, 275, 902, 398, 204, opts.ch1Label || 'CH 1 · DISP', {
      bodyCol: '#D99B3E', accent: AMBER, active: Boolean(opts.ch1Active),
      ledCol: AMBER, wave: opts.ch1Wave || 'off', waveCol: AMBER, t,
    });
    drawRadioUnit(ctx, 736, 902, 356, 204, opts.ch2Label || 'CH 2 · CLEAR', {
      bodyCol: '#B64640', accent: '#FF6B5C', active: Boolean(opts.ch2Active),
      alert: Boolean(opts.ch2Alert), ledCol: '#FF5B52', wave: opts.ch2Wave || 'off',
      waveCol: opts.ch2Wave === 'clean' ? '#FFE8E4' : '#6CF09C', amp: opts.ch2Amp ?? 12, t,
    });

    // Teal coffee mug tucked cleanly on left sill edge (always persistent!)
    ctx.save(); ctx.translate(514, 968);
    ctx.strokeStyle = '#CFC7B5'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(28, -14, 13, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillStyle = '#EFE9DA'; ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.roundRect(-28, -42, 56, 78, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = TEAL; ctx.fillRect(-25, -42, 50, 14);
    ctx.restore();

    // Grounded interior flare cradle flush on wooden sill (y=1004)!
    if (opts.showInsideCradle !== false) {
      ctx.save();
      ctx.fillStyle = '#1D181A'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.fillRect(928, 976, 86, 28); ctx.strokeRect(928, 976, 86, 28);
      if (opts.flareInside) {
        drawFlareTube(ctx, 971, 984 - 87 * 0.64, 0.0, 0.64, true, '1 / 1', false);
      } else {
        ctx.strokeStyle = 'rgba(240,234,216,0.72)'; ctx.lineWidth = 3.5; ctx.setLineDash([7, 5]);
        ctx.strokeRect(942, 872, 58, 104); ctx.setLineDash([]);
        ctx.fillStyle = AMBER; ctx.font = '900 15px "Arial Black", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('0 / 1', 971, 930);
      }
      ctx.restore();
    }
  }

  // 1) s01: BRIGHT COLD-VIEWER HOOK — unlit sealed flare on rail + T2 · 1998 + metal latch!
  function drawBrightFlareColdHook(ctx, W, H, lt, t) {
    const zoom = lerp(1.0, 1.03, smooth(clamp(lt / 4.8, 0, 1)));
    withCreepZoom(ctx, W, H, zoom, 740, 680, () => {
      drawCabinInterior(ctx, W, H, t, {
        labelTowerTwo: true, exteriorFlare: true, flareInside: false,
        ch1Active: false, ch2Active: false, ch2Wave: 'off',
      });
      // Gloved hand poised on lower latch handle cleanly from right edge (brass plate unobstructed!)
      const twitch = Math.sin(t * 4.5) * 3;
      drawRangerArm(ctx, 1140, 1085, 1006, 828 + twitch, { w0: 108, w1: 64, ex: 1085, ey: 965, pose: 'grip' });
      drawAshSpecks(ctx, W, H, t, 20);
    });
  }

  // 2) s02: OPEN SASH (same 2-pane frame!) -> GRAB ASH-DUSTED FLARE -> TEXTURED 1998 RIM LOUPE!
  function drawFlare1998CapReveal(ctx, W, H, lt, t) {
    const openK = smooth(clamp(lt / 0.9, 0, 1));
    const liftK = smooth(clamp((lt - 0.55) / 1.0, 0, 1));
    const loupeK = smooth(clamp((lt - 2.35) / 0.45, 0, 1));
    drawCabinInterior(ctx, W, H, t, {
      windowSlide: openK, exteriorFlare: liftK < 0.05, flareInside: false, showInsideCradle: true,
      ch1Active: false, ch2Active: false, ch2Wave: 'off',
    });
    if (liftK >= 0.05) {
      const fx = lerp(792, 628, liftK), fy = lerp(705, 598, liftK), fr = lerp(0, -0.22, liftK);
      drawFlareTube(ctx, fx, fy, fr, lerp(0.88, 1.24, liftK), true, '1 / 1', false);
      // Curved elbow routed LOW near desk edge so CH 2 · CLEAR display & FLARE 1/1 label stay unobstructed!
      drawRangerArm(ctx, 1140, 1085, fx + 36, fy + 102, { w0: 104, w1: 64, ex: 925, ey: 1068, pose: 'grip', ash: true });
    } else {
      drawRangerArm(ctx, 1140, 1085, 1006 - openK * 12, 828, { w0: 108, w1: 64, ex: 1085, ey: 965, pose: 'grip', ash: openK > 0.4 });
    }
    if (loupeK > 0.02) {
      const lx = 266, ly = 605, lr = 148 * loupeK;
      ctx.save();
      // High-contrast dark ink halo underneath dashed yellow leader line!
      ctx.setLineDash([12, 8]);
      ctx.strokeStyle = INK; ctx.lineWidth = 10.5;
      ctx.beginPath(); ctx.moveTo(588, 488); ctx.lineTo(lx + 114, ly - 84); ctx.stroke();
      ctx.strokeStyle = AMBER; ctx.lineWidth = 5.0;
      ctx.beginPath(); ctx.moveTo(588, 488); ctx.lineTo(lx + 114, ly - 84); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fillStyle = '#181A22'; ctx.fill();
      ctx.save(); ctx.clip();
      // Real circular flare cap top-down crimp + green foil seal + ash smudges + CHISELED 1998!
      ctx.fillStyle = '#25262E'; ctx.beginPath(); ctx.arc(lx, ly, 128, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4B4E58'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(lx, ly, 108, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#62D48E'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lx, ly, 92, 0.25, Math.PI - 0.25); ctx.stroke();
      // Ash dust smudges across rim
      ctx.fillStyle = 'rgba(218,214,208,0.42)';
      ctx.beginPath(); ctx.ellipse(lx - 58, ly + 42, 42, 20, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(lx + 48, ly - 56, 36, 16, 0.3, 0, Math.PI * 2); ctx.fill();
      // Irregular hand-scratched white "1998" strokes inside rubber rim!
      ctx.strokeStyle = '#EFE9DF'; ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(lx - 66, ly - 24); ctx.lineTo(lx - 58, ly + 22); ctx.stroke();
      ctx.beginPath(); ctx.arc(lx - 26, ly - 10, 14, 0, Math.PI * 2); ctx.moveTo(lx - 13, ly - 6); ctx.lineTo(lx - 22, ly + 24); ctx.stroke();
      ctx.beginPath(); ctx.arc(lx + 16, ly - 10, 14, 0, Math.PI * 2); ctx.moveTo(lx + 29, ly - 6); ctx.lineTo(lx + 20, ly + 24); ctx.stroke();
      ctx.beginPath(); ctx.arc(lx + 56, ly - 12, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(lx + 56, ly + 12, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#62D48E'; ctx.font = '900 16px "Arial Black", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SEAL INTACT', lx, ly + 68);
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = PAPER; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(lx, ly, lr + 5, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    drawAshSpecks(ctx, W, H, t, 20);
  }

  // 3) s03: SPLIT ACTION — Watch log w/ Rule 1 + FLARE 1/1 -> cuts to keying CH 1 Dispatch!
  function drawLogAndDialRule1(ctx, W, H, lt, t) {
    if (lt >= 3.25) {
      // Part 2: Literal visual proof of "Then you call Dispatch on channel one"!
      drawCabinInterior(ctx, W, H, t, {
        flareInside: true, ch1Active: true, ch1Wave: 'static', ch2Active: false,
      });
      const press = Math.sin(clamp((lt - 3.35) / 0.35, 0, 1) * Math.PI) * 5;
      drawRangerArm(ctx, -60, 1080, 290, 962 + press, { w0: 112, w1: 68, pose: 'grip' });
      drawAshSpecks(ctx, W, H, t, 14);
      return;
    }
    ctx.fillStyle = '#4A2F23'; ctx.fillRect(0, 0, W, H);
    drawWoodGrain(ctx, 0, 0, W, H, 'rgba(14,15,20,0.28)', 14);
    FX.drawBenDayRect(ctx, 0, 0, W, H, { spacing: 22, maxR: 4.8, minR: 1.0, color: INK, alpha: 0.20, dir: 'bottom' });
    // Warm morning daylight shaft across desk!
    ctx.fillStyle = 'rgba(255,226,162,0.22)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(740, 0); ctx.lineTo(360, 1140); ctx.lineTo(0, 1140); ctx.closePath(); ctx.fill();
    // Watch log spiral notebook (NO duplicate Rule 1 footer!)
    ctx.save(); ctx.translate(555, 740); ctx.rotate(-0.03);
    ctx.fillStyle = 'rgba(14,15,20,0.45)'; ctx.fillRect(-352, -242, 720, 512);
    ctx.fillStyle = '#F5EFE0'; ctx.strokeStyle = INK; ctx.lineWidth = 11;
    ctx.fillRect(-365, -255, 715, 505); ctx.strokeRect(-365, -255, 715, 505);
    ctx.strokeStyle = 'rgba(42,123,111,0.34)'; ctx.lineWidth = 3;
    for (let ly = -165; ly <= 200; ly += 52) { ctx.beginPath(); ctx.moveTo(-325, ly); ctx.lineTo(305, ly); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.textAlign = 'left';
    ctx.font = '900 28px "Arial Black", sans-serif'; ctx.fillText('TOWER 1 · WATCH LOG', -320, -192);
    ctx.font = '700 24px monospace'; ctx.fillStyle = '#3D373C';
    ctx.fillText('D1  8:18 PM  BRG 247  LIT', -320, -122);
    const writeP = clamp((lt - 0.15) / 1.9, 0, 1);
    const entry = 'D2  2:18 AM  2ND FLARE';
    ctx.fillStyle = RED; ctx.font = '900 28px monospace';
    ctx.fillText(entry.slice(0, Math.ceil(entry.length * writeP)), -320, -68);
    ctx.restore();
    // Correct label: FLARE 1 / 1 (NOT 1998!)
    drawFlareTube(ctx, 134, 1020, -0.34, 0.72, true, '1 / 1', true);
    ctx.fillStyle = AMBER; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(300, 392, 480, 56, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '900 25px "Arial Black", sans-serif';
    ctx.fillText('RULE 1 · LOG EVERY LIGHT', 540, 429);
    // Articulated pinch fingers physically gripping #2 pencil with nib tracked strictly on active red glyph!
    const px = lerp(248, 608, writeP), py = 678 - writeP * 11 + Math.sin(t * 22) * 2.0;
    ctx.save(); ctx.translate(px, py); ctx.rotate(0.55);
    ctx.fillStyle = '#F2C14E'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(-10, -148, 20, 136); ctx.strokeRect(-10, -148, 20, 136);
    ctx.fillStyle = '#E8C9A2'; ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(10, -12); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    drawRangerArm(ctx, 1140, 1090, px + 18, py - 42, { w0: 108, w1: 66, ex: 910, ey: 965, pose: 'pinch' });
  }

  // 4) s04: DISPATCH ON CH 1 — unified cabin, grounded flare, charred T2, tethered T3 pill!
  function drawDispatchSilentValley(ctx, W, H, lt, t) {
    const zoom = lerp(1.0, 1.05, smooth(clamp(lt / 7.0, 0, 1)));
    withCreepZoom(ctx, W, H, zoom, 420, 680, () => {
      drawCabinInterior(ctx, W, H, t, {
        labelTowerTwo: true, flareInside: true,
        ch1Active: true, ch1Wave: 'static', ch2Active: false,
      });
      // Tethered leader line from CH 1 antenna to status callout (with dark ink halo for bright-sky contrast!)
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = INK; ctx.lineWidth = 9.0;
      ctx.beginPath(); ctx.moveTo(164, 728); ctx.lineTo(610, 520); ctx.stroke();
      ctx.strokeStyle = AMBER; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(164, 728); ctx.lineTo(610, 520); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = INK; ctx.strokeStyle = RED; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(606, 468, 360, 104, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = AMBER; ctx.textAlign = 'center'; ctx.font = '900 22px "Arial Black", sans-serif';
      ctx.fillText('TOWER 3 · MARGO', 786, 510);
      ctx.fillStyle = '#FF5B52'; ctx.font = '900 25px "Arial Black", sans-serif';
      ctx.fillText('SILENT SINCE NIGHT', 786, 548);
      ctx.restore();
      drawRangerArm(ctx, -60, 1080, 290, 962, { w0: 112, w1: 68, pose: 'grip' });
      drawAshSpecks(ctx, W, H, t, 20);
    });
  }

  // 5) s05: REAL UNDERSIDE OF PULLED-OUT DRAWER (desk bay + slide rails + gouged pine lettering!)
  function drawDeskDrawerRule3(ctx, W, H, lt, t) {
    const zoom = lerp(1.0, 1.07, smooth(clamp(lt / 6.0, 0, 1)));
    withCreepZoom(ctx, W, H, zoom, 540, 720, () => {
      // Dark cabin under-desk recess bay + wood walls (no floating in void!)
      ctx.fillStyle = '#1E1410'; ctx.fillRect(0, 0, W, H);
      FX.drawBenDayRect(ctx, 0, 0, W, H, { spacing: 20, maxR: 5.5, minR: 1.5, color: INK, alpha: 0.34, dir: 'bottom' });
      drawCrossHatch(ctx, 0, 0, W, H, 26, 0.20);
      // Desk underside apron slab at top
      ctx.fillStyle = '#4E3124'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.fillRect(0, 290, W, 120); ctx.strokeRect(0, 290, W, 120);
      // Metal drawer slide rails bolted to side walls!
      ctx.fillStyle = '#555A66'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.fillRect(92, 410, 34, 620); ctx.strokeRect(92, 410, 34, 620);
      ctx.fillRect(954, 410, 34, 620); ctx.strokeRect(954, 410, 34, 620);
      // Pulled-out flipped drawer underside panel (front lip visible at bottom edge, NO exterior handle on underside!)
      ctx.save(); ctx.translate(540, 730); ctx.rotate(-0.025);
      ctx.fillStyle = 'rgba(0,0,0,0.56)'; ctx.fillRect(-396, -246, 816, 524);
      ctx.fillStyle = '#A8764C'; ctx.strokeStyle = INK; ctx.lineWidth = 12;
      ctx.fillRect(-406, -260, 812, 505); ctx.strokeRect(-406, -260, 812, 505);
      // Thick wood side walls + front rim edge
      ctx.fillStyle = '#734A2D';
      ctx.fillRect(-406, -260, 44, 505); ctx.strokeRect(-406, -260, 44, 505);
      ctx.fillRect(362, -260, 44, 505); ctx.strokeRect(362, -260, 44, 505);
      ctx.fillRect(-406, 205, 812, 40); ctx.strokeRect(-406, 205, 812, 40);
      drawWoodGrain(ctx, -362, -260, 724, 465, 'rgba(30,18,12,0.30)', 11);
      // Morning light slash highlighting carved grooves
      ctx.fillStyle = 'rgba(255,226,170,0.22)';
      ctx.beginPath(); ctx.moveTo(-362, -260); ctx.lineTo(150, -260); ctx.lineTo(-90, 205); ctx.lineTo(-362, 205); ctx.closePath(); ctx.fill();
      // Knife-gouged carved lettering (double shadow-bevel groove effect!)
      const reveal = smooth(clamp((lt - 0.55) / 1.35, 0, 1));
      ctx.globalAlpha = 0.40 + reveal * 0.60;
      ctx.textAlign = 'center';
      const drawCarved = (txt, yy, size, col) => {
        ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
        ctx.fillStyle = 'rgba(255,226,184,0.42)'; ctx.fillText(txt, 2, yy + 3);
        ctx.fillStyle = col; ctx.fillText(txt, 0, yy);
      };
      drawCarved('RULE 3:', -108, 48, '#26140D');
      drawCarved('NEVER ANSWER', -26, 42, '#1E100A');
      drawCarved('THE VOICE WITH', 40, 42, '#1E100A');
      drawCarved('NO STATIC.', 112, 48, '#7A1816');
      // Subtle diagonal knife-scratch shavings around edges
      ctx.strokeStyle = '#3B2316'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-180, 126); ctx.lineTo(-140, 134); ctx.moveTo(150, -96); ctx.lineTo(192, -88); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();
      // Articulated hand gripping right wooden side rail tilting drawer up!
      drawRangerArm(ctx, 1140, 1060, 916, 860, { w0: 112, w1: 70, pose: 'grip' });
    });
  }

  // 6) s06 / s07 / s08 / s09: SYMMETRICAL DUAL RADIOS (NO biased silhouette, clean margins, continuous s09 arm!)
  function drawDualRadioShot(ctx, W, H, lt, t, mode, chimeAt = 1.65) {
    const isChime = mode === 'dead_air';
    const isCh1 = mode === 'ch1';
    const isCh2 = mode === 'ch2';
    const isBoth = mode === 'both';
    const lit = !isChime || lt >= chimeAt;

    const zoom = isCh2
      ? lerp(1.01, 1.032, smooth(clamp(lt / 2.8, 0, 1)))
      : isCh1
      ? lerp(1.0, 1.028, smooth(clamp(lt / 3.4, 0, 1)))
      : isBoth
      ? lerp(1.0, 1.022, smooth(clamp(lt / 2.6, 0, 1)))
      : lerp(1.0, 1.016, smooth(clamp(lt / 2.2, 0, 1)));
    const pivotX = isCh2 ? 560 : isCh1 ? 500 : 540;

    withCreepZoom(ctx, W, H, zoom, pivotX, 780, () => {
      drawCabinInterior(ctx, W, H, t, {
        flareInside: true,
        ch1Label: 'CH 1 · STATIC', ch2Label: 'CH 2 · CLEAR',
        ch1Active: lit && (isCh1 || isBoth || isChime),
        ch1Wave: (lit && (isCh1 || isBoth || isChime)) ? 'static' : 'off',
        ch2Active: lit && (isCh2 || isBoth || isChime),
        ch2Alert: isCh2,
        ch2Wave: (lit && (isCh2 || isBoth || isChime)) ? 'clean' : 'off',
        ch2Amp: isCh2 ? 17 : 10,
      });
      if (isChime && lt >= chimeAt) {
        FX.drawCmyText(ctx, 'BZZT!', 275, 520, { size: 68, rot: -0.07, split: 7, fill: AMBER });
        FX.drawCmyText(ctx, 'CHIME!', 736, 520, { size: 68, rot: 0.06, split: 7, fill: '#FF5B52' });
      }
      if (isBoth) {
        // Curved arm entering from right-bottom edge, elbow tucked LOW below CH 2 controls (zero knob/waveform occlusion!)
        // Open fingers hover symmetrically right above the gap between CH 1 & CH 2!
        const shake = Math.sin(t * 26) * 3.5;
        drawRangerArm(ctx, 1140, 1100, 514 + shake, 916, { w0: 102, w1: 60, ex: 840, ey: 1098, pose: 'open' });
      }
      drawAshSpecks(ctx, W, H, t, 18);
    });
  }

  window.ASHLINE_D3_PANELS = {
    drawBrightFlareColdHook,
    drawFlare1998CapReveal,
    drawLogAndDialRule1,
    drawDispatchSilentValley,
    drawDeskDrawerRule3,
    drawDualRadioShot,
  };
})();
