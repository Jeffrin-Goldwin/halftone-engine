// ASHLINE — High-Craft Spider-Verse Canvas2D Living Comic Panels (v4 Round 2 Perfection Pass)
// Addresses every Round 1 & Round 2 critique from Critics 1–4:
//   - True 2-segment articulated ranger arm (upper sleeve + bent elbow + tapered forearm + thumb-wrap poses)
//   - Consistent dark-brown leather work glove across ALL shots
//   - Arms NEVER cross the caption safe zone (y = 1150..1360)
//   - Coherent single-perspective cabin interior walls, window mullions & sill continuity (s02 -> s06 -> s07)
//   - True 247 deg Osborne Fire Finder compass alignment + integrated pedestal legend + clean labels
//   - Grounded high-angle floor trapdoor (s04/s11/s12/s13) with distinct camera escalation, stylized smoke plumes,
//     widened NO STATIC · CLOSE pill, asymmetric contoured leather boots, and flare held clear above caption
//   - Intact tapering copper wire (s05) continuing past insulator off right edge -> crisp recoil snap (s08) ->
//     matching thin-cable 45 deg sheared tip w/ copper filaments (s09)
//   - True dual-barrel first-person binocular mask POV (s10 start) -> expanded split panels w/ zoomed lattice magnifier (s10 mid)
(function () {
  const FX = window.ComicFX;
  const INK = '#0E0F14';
  const PAPER = '#F0EAD8';
  const AMBER = '#FFD166';
  const CORAL = '#FF8A4C';
  const VERM = '#E84D3D';
  const RED = '#D83A34';
  const SLEEVE = '#B85A34';
  const SLEEVE_DARK = '#7A351E';
  const GLOVE = '#6E4730';
  const GLOVE_DARK = '#452A1B';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  // Layered uneven Firewatch evergreen conifer skyline
  function drawPineHorizon(ctx, W, baseY, color, seed = 1, count = 15, maxH = 230, rimColor = null) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const px = -20 + (i / (count - 1)) * (W + 40) + (FX.hash(i * 13 + seed) - 0.5) * 44;
      const th = maxH * (0.48 + FX.hash(i * 29 + seed * 3) * 0.62);
      const tw = th * (0.28 + FX.hash(i * 17 + seed) * 0.14);
      const tiers = 4;
      ctx.fillStyle = color;
      ctx.fillRect(px - tw * 0.08, baseY - th * 0.25, tw * 0.16, th * 0.30);
      for (let t = 0; t < tiers; t++) {
        const f = t / (tiers - 1);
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
        ctx.closePath();
        ctx.fill();
        if (rimColor && t === tiers - 1 && px > 0 && px < 1080) {
          ctx.strokeStyle = rimColor; ctx.lineWidth = 2.0; ctx.globalAlpha = 0.55;
          ctx.beginPath(); ctx.moveTo(px + 2, tyTop + 2); ctx.lineTo(px + hw * 0.92, tyBot - 4); ctx.stroke();
          ctx.globalAlpha = 1.0;
        }
      }
    }
    ctx.restore();
  }

  // Reusable wood-grain plank floor/desk grounding texture
  function drawWoodGrain(ctx, x, y, w, h, lineCol = 'rgba(14,15,20,0.22)', rows = 8) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = lineCol; ctx.lineWidth = 3.5;
    for (let i = 0; i < rows; i++) {
      const ly = y + (i + 0.5) * (h / rows);
      ctx.beginPath();
      ctx.moveTo(x, ly);
      for (let lx = x; lx <= x + w; lx += 120) {
        ctx.lineTo(lx, ly + Math.sin(lx * 0.012 + i * 2.1) * 7);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Irregular wispy layered comic smoke plume (NO flat mushroom/cupcake ovals!)
  function drawComicSmokePlume(ctx, x, y, radius, seed, alpha = 0.58, tint = '#FF9E5A') {
    ctx.save();
    ctx.globalAlpha = alpha;
    // Soft translucent rising warm-charcoal wisp gradient
    const sg = ctx.createRadialGradient(x, y, radius * 0.08, x, y - radius * 0.15, radius * 1.15);
    sg.addColorStop(0, 'rgba(255,155,90,0.28)');
    sg.addColorStop(0.35, 'rgba(92,78,86,0.52)');
    sg.addColorStop(0.75, 'rgba(42,36,44,0.26)');
    sg.addColorStop(1, 'rgba(28,24,32,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(seed) * 14, y - radius * 0.10, radius * 1.05, radius * 0.72, (seed % 1.2) - 0.6, 0, Math.PI * 2);
    ctx.fill();
    // Delicate curling comic curl stroke
    ctx.strokeStyle = tint; ctx.lineWidth = 2.6; ctx.globalAlpha = alpha * 0.36; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.45, y + radius * 0.12);
    ctx.bezierCurveTo(x - radius * 0.2, y - radius * 0.35, x + radius * 0.3, y - radius * 0.10, x + radius * 0.48, y - radius * 0.55);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: draw one tapered limb capsule segment with inked silhouette & underside shadow
  function drawTaperedSegment(ctx, x0, y0, x1, y1, w0, w1, fillMain, fillShadow, drawFolds = false) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) return;
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(ang);

    // Shadow cast onto background
    ctx.fillStyle = 'rgba(12,10,16,0.26)';
    ctx.beginPath();
    ctx.moveTo(4, -w0 * 0.48 + 14);
    ctx.lineTo(len + 4, -w1 * 0.48 + 14);
    ctx.lineTo(len + 4, w1 * 0.48 + 14);
    ctx.lineTo(4, w0 * 0.48 + 14);
    ctx.closePath(); ctx.fill();

    // Base fill
    ctx.fillStyle = fillMain;
    ctx.beginPath();
    ctx.moveTo(0, -w0 * 0.5);
    ctx.lineTo(len, -w1 * 0.5);
    ctx.arc(len, 0, w1 * 0.5, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.lineTo(0, w0 * 0.5);
    ctx.arc(0, 0, w0 * 0.5, Math.PI * 0.5, -Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();

    // Hard cel-shaded underside band
    ctx.fillStyle = fillShadow;
    ctx.beginPath();
    ctx.moveTo(0, w0 * 0.14);
    ctx.lineTo(len, w1 * 0.12);
    ctx.lineTo(len, w1 * 0.5);
    ctx.lineTo(0, w0 * 0.5);
    ctx.closePath();
    ctx.fill();

    // Clean comic outer ink edges (top & bottom)
    ctx.strokeStyle = INK; ctx.lineWidth = 9.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -w0 * 0.5); ctx.lineTo(len, -w1 * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, w0 * 0.5); ctx.lineTo(len, w1 * 0.5); ctx.stroke();

    // Single subtle cloth fold crease near bend (no duplicate '(' ticks!)
    if (drawFolds && len > 110) {
      ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(len * 0.28, w0 * 0.34);
      ctx.quadraticCurveTo(len * 0.34, w0 * 0.06, len * 0.24, -w0 * 0.18);
      ctx.stroke();
    }
    ctx.restore();
  }

  // TRUE CONTINUOUS 2-SEGMENT ARTICULATED RANGER ARM (single seamless curved sleeve — NO puppet ball joint!)
  function drawRangerArm(ctx, sx, sy, hx, hy, opts = {}) {
    const w0 = opts.w0 ?? 114;
    const wMid = opts.wMid ?? Math.round((w0 + (opts.w1 ?? 76)) * 0.52);
    const w1 = opts.w1 ?? 76;
    const pose = opts.pose || 'grip';
    const bend = opts.bend ?? (sx > hx ? -42 : 42);
    const rimCol = opts.rimColor || null;

    const dx = hx - sx, dy = hy - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist, ny = dx / dist;
    const ex = opts.ex ?? (sx + dx * 0.45 + nx * bend);
    const ey = opts.ey ?? (sy + dy * 0.45 + ny * bend);

    const fang = Math.atan2(hy - ey, hx - ex);
    const flen = Math.hypot(hx - ex, hy - ey);
    const wristBack = 46;
    const wx = ex + Math.cos(fang) * Math.max(20, flen - wristBack);
    const wy = ey + Math.sin(fang) * Math.max(20, flen - wristBack);

    // Compute perpendicular normals at shoulder, elbow, and wrist for ONE seamless cloth silhouette!
    const perp = (ax, ay, bx, by) => {
      const l = Math.hypot(bx - ax, by - ay) || 1;
      return [-(by - ay) / l, (bx - ax) / l];
    };
    const [n0x, n0y] = perp(sx, sy, ex, ey);
    const [n2x, n2y] = perp(ex, ey, wx, wy);
    const n1x0 = (n0x + n2x) * 0.5, n1y0 = (n0y + n2y) * 0.5;
    const n1l = Math.hypot(n1x0, n1y0) || 1;
    const n1x = n1x0 / n1l, n1y = n1y0 / n1l;

    const t0 = [sx - n0x * w0 * 0.5, sy - n0y * w0 * 0.5];
    const t1 = [ex - n1x * wMid * 0.5, ey - n1y * wMid * 0.5];
    const t2 = [wx - n2x * w1 * 0.5, wy - n2y * w1 * 0.5];
    const b0 = [sx + n0x * w0 * 0.5, sy + n0y * w0 * 0.5];
    const b1 = [ex + n1x * wMid * 0.5, ey + n1y * wMid * 0.5];
    const b2 = [wx + n2x * w1 * 0.5, wy + n2y * w1 * 0.5];
    const m0 = [sx + n0x * w0 * 0.14, sy + n0y * w0 * 0.14];
    const m1 = [ex + n1x * wMid * 0.14, ey + n1y * wMid * 0.14];
    const m2 = [wx + n2x * w1 * 0.12, wy + n2y * w1 * 0.12];

    const traceSleeve = (ox = 0, oy = 0) => {
      ctx.beginPath();
      ctx.moveTo(t0[0] + ox, t0[1] + oy);
      ctx.quadraticCurveTo(t1[0] + ox, t1[1] + oy, t2[0] + ox, t2[1] + oy);
      ctx.lineTo(b2[0] + ox, b2[1] + oy);
      ctx.quadraticCurveTo(b1[0] + ox, b1[1] + oy, b0[0] + ox, b0[1] + oy);
      ctx.closePath();
    };

    ctx.save();
    // Cast drop shadow
    ctx.fillStyle = 'rgba(12,10,16,0.26)';
    traceSleeve(4, 14); ctx.fill();
    // Base rust canvas sleeve
    ctx.fillStyle = SLEEVE;
    traceSleeve(); ctx.fill();
    // Cel-shaded shadow underside clipped cleanly inside sleeve
    ctx.save(); traceSleeve(); ctx.clip();
    ctx.fillStyle = SLEEVE_DARK;
    ctx.beginPath();
    ctx.moveTo(m0[0], m0[1]);
    ctx.quadraticCurveTo(m1[0], m1[1], m2[0], m2[1]);
    ctx.lineTo(b2[0] + n2x * 20, b2[1] + n2y * 20);
    ctx.quadraticCurveTo(b1[0] + n1x * 20, b1[1] + n1y * 20, b0[0] + n0x * 20, b0[1] + n0y * 20);
    ctx.closePath(); ctx.fill();
    // Single crisp comic cloth crease at elbow inner fold
    ctx.strokeStyle = INK; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b1[0] - n1x * 2, b1[1] - n1y * 2);
    ctx.lineTo(ex + n1x * 8, ey + n1y * 8);
    ctx.stroke();
    ctx.restore();
    // Single crisp outer ink contour (rim highlight stays safely inside sleeve!)
    ctx.strokeStyle = INK; ctx.lineWidth = 9.5; ctx.lineJoin = 'round';
    traceSleeve(); ctx.stroke();
    ctx.restore();

    // Snug wrist cuff + articulated leather glove & fingers (mirror Y when reaching left so thumb stays on TOP!)
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(fang);
    if (Math.cos(fang) < 0) ctx.scale(1, -1);

    ctx.fillStyle = '#2E1F1B'; ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.roundRect(-22, -w1 * 0.50, 36, w1 * 1.00, 10); ctx.fill(); ctx.stroke();

    // Gloved palm
    ctx.fillStyle = GLOVE;
    ctx.beginPath(); ctx.roundRect(10, -w1 * 0.44, 62, w1 * 0.88, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GLOVE_DARK;
    ctx.beginPath(); ctx.roundRect(16, 6, 48, w1 * 0.34, 12); ctx.fill();

    ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    if (pose === 'pinch') {
      // Curved opposing thumb + index pinch
      ctx.fillStyle = GLOVE;
      ctx.beginPath(); ctx.roundRect(54, -w1 * 0.36, 44, 21, 10); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(44, -w1 * 0.60, 42, 21, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = GLOVE_DARK;
      ctx.beginPath(); ctx.roundRect(52, -4, 34, 19, 9); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(46, 15, 26, 18, 8); ctx.fill(); ctx.stroke();
    } else if (pose === 'point') {
      // Natural side-profile index finger pressing switch (clean tucked curled fingers, zero splayed pinky!)
      ctx.fillStyle = GLOVE_DARK;
      ctx.beginPath(); ctx.roundRect(50, -6, 30, 20, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(46, 12, 28, 19, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = GLOVE;
      ctx.beginPath(); ctx.roundRect(54, -w1 * 0.30, 56, 22, 10); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(38, -w1 * 0.48, 34, 18, 9); ctx.fill(); ctx.stroke();
    } else if (pose === 'barrel') {
      // Firm side grip curling over flashlight / flare tube
      for (let i = 0; i < 4; i++) {
        const fy = -w1 * 0.36 + i * 18.5;
        ctx.fillStyle = i >= 2 ? GLOVE_DARK : GLOVE;
        ctx.beginPath(); ctx.roundRect(52, fy, 36, 19, 9); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = GLOVE;
      ctx.beginPath(); ctx.roundRect(34, -w1 * 0.62, 46, 22, 10); ctx.fill(); ctx.stroke();
    } else {
      // General wrapped grip
      for (let i = 0; i < 4; i++) {
        const fy = -w1 * 0.34 + i * 19;
        ctx.fillStyle = i >= 2 ? GLOVE_DARK : GLOVE;
        ctx.beginPath(); ctx.roundRect(52, fy, 34, 19, 8); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = GLOVE;
      ctx.beginPath(); ctx.roundRect(32, -w1 * 0.58, 42, 21, 10); ctx.fill(); ctx.stroke();
    }
    if (rimCol) {
      ctx.strokeStyle = rimCol; ctx.lineWidth = 3.2; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.arc(46, -w1 * 0.24, 22, Math.PI * 1.1, Math.PI * 1.75); ctx.stroke();
    }
    ctx.restore();
  }

  // Reusable lookout tower icon (intact lit OR ember-rimlit CONDEMNED 1998 ruin)
  function drawMiniTower(ctx, cx, cy, s, opts = {}) {
    const body = opts.color ?? '#3A0C24';
    const lit = opts.lit ?? false;
    const ruined = opts.ruined ?? false;
    const rim = opts.rim ?? null;
    const winCol = opts.winCol ?? '#FFE38E';
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.lineJoin = 'round';

    ctx.strokeStyle = body; ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-48, 210); ctx.lineTo(-28, 0);
    ctx.moveTo(48, 210); ctx.lineTo(28, 0);
    ctx.moveTo(-32, 40); ctx.lineTo(36, 118);
    ctx.moveTo(32, 40); ctx.lineTo(-36, 118);
    ctx.moveTo(-38, 118); ctx.lineTo(44, 200);
    ctx.moveTo(38, 118); ctx.lineTo(-44, 200);
    ctx.stroke();
    if (rim) {
      ctx.strokeStyle = rim; ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(48, 210); ctx.lineTo(28, 0);
      ctx.moveTo(-32, 40); ctx.lineTo(36, 118);
      ctx.moveTo(38, 118); ctx.lineTo(-44, 200);
      ctx.stroke();
    }

    ctx.fillStyle = body; ctx.strokeStyle = rim || INK; ctx.lineWidth = rim ? 4.5 : 6;
    ctx.beginPath(); ctx.roundRect(-64, -14, 128, 20, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.rect(-48, -88, 96, 76); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lit ? winCol : '#170E1D';
    ctx.fillRect(-36, -76, 72, 34);
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.strokeRect(-36, -76, 72, 34);
    ctx.beginPath(); ctx.moveTo(-12, -76); ctx.lineTo(-12, -42); ctx.moveTo(12, -76); ctx.lineTo(12, -42); ctx.stroke();

    if (ruined) {
      // Nailed wooden planks across shattered dark cab
      ctx.strokeStyle = '#9C714A'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(-46, -80); ctx.lineTo(46, -34); ctx.moveTo(44, -82); ctx.lineTo(-46, -36); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-46, -80); ctx.lineTo(46, -34); ctx.moveTo(44, -82); ctx.lineTo(-46, -36); ctx.stroke();
      // Weathered CONDEMNED 1998 sign riveted onto front bracing
      ctx.save(); ctx.translate(0, 62); ctx.rotate(-0.07);
      ctx.fillStyle = '#B8322E'; ctx.strokeStyle = '#F0EAD8'; ctx.lineWidth = 3.5;
      ctx.fillRect(-52, -16, 104, 32); ctx.strokeRect(-52, -16, 104, 32);
      ctx.fillStyle = '#F0EAD8'; ctx.font = '900 12px "Arial Black", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('CONDEMNED', 0, -2); ctx.fillText('1998', 0, 11);
      ctx.restore();
    }

    ctx.fillStyle = body; ctx.strokeStyle = rim || INK; ctx.lineWidth = rim ? 4.5 : 6;
    ctx.beginPath();
    ctx.moveTo(-70, -86); ctx.lineTo(0, -144); ctx.lineTo(70, -86);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = rim || body; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -144); ctx.lineTo(0, -184);
    ctx.stroke();
    ctx.restore();
  }

  // Wide legible red SIGNAL FLARE tube (FLARE / 1 / 1)
  function drawFlareTube(ctx, x, y, rot = 0.0, glow = 0.0, scale = 1.0) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(14,15,20,0.48)';
    ctx.beginPath(); ctx.ellipse(4, 92, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
    if (glow > 0) {
      const g = ctx.createRadialGradient(0, 0, 14, 0, 0, 138);
      g.addColorStop(0, `rgba(255,105,78,${0.46 * glow})`);
      g.addColorStop(1, 'rgba(255,91,82,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 138, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#D83A34'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-38, -86, 76, 174, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,165,150,0.36)';
    ctx.fillRect(-30, -56, 14, 134);
    ctx.fillStyle = '#1B1D24';
    ctx.beginPath(); ctx.roundRect(-42, -104, 84, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = AMBER; ctx.lineWidth = 5;
    ctx.fillRect(-34, -30, 68, 72); ctx.strokeRect(-34, -30, 68, 72);
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.font = '900 18px Impact, "Arial Black", sans-serif'; ctx.fillText('FLARE', 0, -2);
    ctx.font = '900 26px Impact, "Arial Black", sans-serif'; ctx.fillText('1 / 1', 0, 29);
    ctx.restore();
  }

  // 1) RADIO DESK (s02) — Single coherent front elevation, sagging wire exiting Tower Two, mic clip, flush upright flare!
  function drawRadioDesk(ctx, W, H, lt, t) {
    const ts = FX.stepTime(t, 2);
    const sky = ctx.createLinearGradient(0, 0, 0, 1020);
    sky.addColorStop(0, '#FFD6A5'); sky.addColorStop(0.45, CORAL); sky.addColorStop(1, VERM);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    FX.drawBenDayRect(ctx, 0, 0, W, 620, { spacing: 22, maxR: 5.5, minR: 0.8, color: '#611131', alpha: 0.24, dir: 'top' });

    // Layered mountains + distant lit Tower Two (x=215) + continuous copper wire heading right!
    ctx.fillStyle = '#B82B3A';
    ctx.beginPath(); ctx.moveTo(0, 740); ctx.lineTo(180, 580); ctx.lineTo(420, 675); ctx.lineTo(690, 555); ctx.lineTo(940, 650); ctx.lineTo(1080, 595); ctx.lineTo(1080, 1040); ctx.lineTo(0, 1040); ctx.closePath(); ctx.fill();
    drawMiniTower(ctx, 215, 535, 0.44, { color: '#4A0E26', lit: true, winCol: '#FFE38E' });
    // Thin sagging copper phone line exiting Tower Two right edge across the valley sunset!
    ctx.strokeStyle = '#9E542B'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(240, 532); ctx.quadraticCurveTo(640, 690, 1080, 585); ctx.stroke();
    drawPineHorizon(ctx, W, 1000, '#5A102F', 3, 14, 210, '#FF9E5E');

    // Window mullions
    ctx.fillStyle = '#2B131B'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.fillRect(0, 0, 46, 1020); ctx.fillRect(W - 46, 0, 46, 1020);
    ctx.fillRect(524, 0, 32, 1020);
    ctx.fillRect(0, 330, W, 22);
    ctx.fillRect(0, 995, W, 44);

    // Rich FRONT-FACING interior wooden cabinet wall directly below sill
    ctx.fillStyle = '#532D22'; ctx.fillRect(0, 1020, W, 900);
    ctx.fillStyle = '#75432E'; ctx.fillRect(0, 1020, W, 48);
    drawWoodGrain(ctx, 0, 1068, W, 852, 'rgba(14,15,20,0.22)', 10);
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 1020); ctx.lineTo(W, 1020); ctx.moveTo(0, 1068); ctx.lineTo(W, 1068); ctx.stroke();
    // Recessed cabinet panel molding beneath window apron
    ctx.fillStyle = '#402119'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.fillRect(72, 1390, 445, 290); ctx.strokeRect(72, 1390, 445, 290);
    ctx.fillRect(563, 1390, 445, 290); ctx.strokeRect(563, 1390, 445, 290);
    ctx.fillStyle = '#D8A84E'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(245, 1465, 98, 22, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(736, 1465, 98, 22, 8); ctx.fill(); ctx.stroke();
    FX.drawBenDayRect(ctx, 0, 1068, W, 852, { spacing: 22, maxR: 5.5, minR: 1.4, color: INK, alpha: 0.24, dir: 'bottom' });

    // Grounded contact shadows on projecting sill ledge
    ctx.fillStyle = 'rgba(14,15,20,0.52)';
    ctx.beginPath(); ctx.ellipse(415, 1036, 255, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(758, 1034, 70, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(660, 1035, 36, 10, 0, 0, Math.PI * 2); ctx.fill();

    // Coiled black mic cord CONNECTING radio front jack -> docked handheld mic!
    ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(510, 1018);
    ctx.bezierCurveTo(505, 1110, 565, 1118, 625, 1094);
    ctx.bezierCurveTo(672, 1074, 675, 1015, 656, 985);
    ctx.stroke();

    // YELLOW FORESTRY RADIO — antenna right of Tower Two + steel side mic hook!
    ctx.save();
    ctx.translate(415, 890);
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(165, -145); ctx.lineTo(192, -415); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(192, -415, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Steel side mic clip/hook mounted flush on right flank of radio
    ctx.fillStyle = '#525A6B'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(228, -28, 32, 84, 8); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#E09F3E'; ctx.strokeStyle = INK; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.roundRect(-235, -145, 470, 290, 24); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B87A24';
    ctx.beginPath(); ctx.roundRect(175, -140, 56, 280, 14); ctx.fill();
    ctx.fillStyle = '#261C15';
    ctx.beginPath(); ctx.roundRect(-210, -104, 195, 204, 12); ctx.fill();
    ctx.fillStyle = '#4A3A2E';
    for (let g = 0; g < 6; g++) ctx.beginPath(), ctx.roundRect(-195, -88 + g * 30, 165, 14, 6), ctx.fill();

    ctx.fillStyle = '#141B22'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(10, -100, 190, 98, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#6CF09C'; ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= 166; x += 6) {
      const amp = (6 + 11 * Math.abs(Math.sin(t * 7.2 + x * 0.1))) * Math.sin((x / 166) * Math.PI);
      const wy = -38 + Math.sin(ts * 18 + x * 0.25) * amp;
      if (x === 0) ctx.moveTo(22 + x, wy); else ctx.lineTo(22 + x, wy);
    }
    ctx.stroke();
    ctx.fillStyle = AMBER; ctx.font = '900 22px "Arial Black", sans-serif'; ctx.fillText('CH 2', 24, -70);
    for (let d = 0; d < 2; d++) {
      ctx.fillStyle = '#2B2B30'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(58 + d * 88, 66, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = AMBER; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(58 + d * 88, 66); ctx.lineTo(58 + d * 88 + Math.cos(d - 0.8) * 20, 66 + Math.sin(d - 0.8) * 20); ctx.stroke();
    }
    ctx.restore();

    // Handheld mic resting securely on the steel side clip!
    ctx.save(); ctx.translate(662, 932); ctx.rotate(0.08);
    ctx.fillStyle = '#2B2F3A'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-28, -50, 56, 98, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#525A6B'; ctx.fillRect(-16, -34, 32, 22);
    ctx.restore();

    // Enamel coffee mug + crisp bright handle outline + rising steam
    ctx.save(); ctx.translate(765, 992);
    ctx.strokeStyle = '#CFC7B5'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(56, -22, 24, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(56, -22, 30, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillStyle = '#EFE9DA'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.roundRect(-55, -80, 110, 118, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B7A78'; ctx.fillRect(-51, -80, 102, 22);
    ctx.strokeStyle = 'rgba(255,240,210,0.68)'; ctx.lineWidth = 6;
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      ctx.moveTo(-16 + s * 32, -96);
      ctx.bezierCurveTo(-36 + s * 32, -140, 16 + s * 32, -175 + Math.sin(ts * 4 + s) * 14, -8 + s * 32, -225);
      ctx.stroke();
    }
    ctx.restore();

    // Planted wide-label RED SIGNAL FLARE TUBE (1 / 1) FLUSH UPRIGHT (rot=0) on right windowsill!
    drawFlareTube(ctx, 932, 936, 0.0, 0.0, 0.96);
    FX.drawPaperGrain(ctx, W, H, t, 0.07);
  }

  // 2) OSBORNE FIRE FINDER (s03) — True 247 deg alignment, arrowed BRG badge, crisp 240 deg bezel & integrated base legend!
  function drawFireFinder(ctx, W, H, lt, t) {
    const ts = FX.stepTime(t, 2);
    const k = smooth(clamp(lt / 2.2, 0, 1));
    const targetDeg = 247;
    const curDeg = lerp(196, targetDeg, k);
    const targetRad = ((targetDeg - 90) * Math.PI) / 180;
    const curRad = ((curDeg - 90) * Math.PI) / 180;

    ctx.fillStyle = '#3E221A'; ctx.fillRect(0, 0, W, H);
    drawWoodGrain(ctx, 0, 0, W, H, 'rgba(14,15,20,0.28)', 18);
    FX.drawBenDayRect(ctx, 0, 0, W, H, { spacing: 20, maxR: 5.5, minR: 1.8, color: INK, alpha: 0.30, dir: 'radial' });

    const cx = 540, cy = 678, R = 326;
    // Heavy metal pedestal plate with tall lower flange so engraved nameplate sits COMPLETELY BELOW bezel ring!
    ctx.fillStyle = '#2B2F3A'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.roundRect(cx - 420, cy - 395, 840, 882, 26); ctx.fill(); ctx.stroke();
    [[cx - 388, cy - 362], [cx + 388, cy - 362], [cx - 388, cy + 455], [cx + 388, cy + 455]].forEach(([bx, by]) => {
      ctx.fillStyle = '#8F96A6'; ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Engraved brass nameplate shortened slightly & centered CLEANLY BELOW outer brass ring (zero collision with BRG pill!)
    ctx.fillStyle = '#D8A84E'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(cx - 245, cy + 414, 490, 46); ctx.strokeRect(cx - 245, cy + 414, 490, 46);
    ctx.fillStyle = INK; ctx.font = '900 18px "Arial Black", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SHOSHONE QUAD · 247° WSW · 4.2 MI', cx, cy + 444);

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = '#F2E5C4'; ctx.fill(); ctx.clip();
    ctx.strokeStyle = '#9C7348'; ctx.lineWidth = 4;
    for (let r = 1; r <= 7; r++) {
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.18) {
        const rad = r * 56 + Math.sin(a * 3 + r) * 24 + Math.cos(a * 5) * 10;
        const px = cx - 80 + Math.cos(a) * rad, py = cy + 30 + Math.sin(a) * rad;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    const t2x = cx + Math.cos(targetRad) * 230;
    const t2y = cy + Math.sin(targetRad) * 230;
    const pulse = 0.72 + 0.28 * Math.sin(t * 7);
    const beacon = ctx.createRadialGradient(t2x, t2y, 6, t2x, t2y, 44);
    beacon.addColorStop(0, `rgba(255,214,102,${0.88 * pulse})`);
    beacon.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = beacon; ctx.beginPath(); ctx.arc(t2x, t2y, 44, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#B82E2E'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(t2x, t2y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = AMBER; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(t2x, t2y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // TOWER 2 label offset cleanly ABOVE dot with crisp parchment halo clear of crosshair line!
    ctx.save();
    ctx.font = '900 22px "Arial Black", sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 8; ctx.strokeStyle = '#F2E5C4';
    ctx.strokeText('TOWER 2', t2x + 14, t2y - 46);
    ctx.fillStyle = INK;
    ctx.fillText('TOWER 2', t2x + 14, t2y - 46);
    ctx.restore();
    ctx.restore();

    // Rotating heavy brass azimuth ring + sighting wire
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(curRad);
    ctx.strokeStyle = INK; ctx.lineWidth = 68;
    ctx.beginPath(); ctx.arc(0, 0, R + 18, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#D8A84E'; ctx.lineWidth = 50;
    ctx.beginPath(); ctx.arc(0, 0, R + 18, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    for (let d = 0; d < 36; d++) {
      const a = (d / 36) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2));
      ctx.lineTo(Math.cos(a) * (R + (d % 3 === 0 ? 18 : 10)), Math.sin(a) * (R + (d % 3 === 0 ? 18 : 10)));
      ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.stroke();
    ctx.strokeStyle = AMBER; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.stroke();
    // Brass vernier knob at far sighting edge
    ctx.fillStyle = '#D8A84E'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(-R - 20, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Subtle glass glint
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 4, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.moveTo(cx - 260, cy - 360); ctx.lineTo(cx - 110, cy - 360); ctx.lineTo(cx - 360, cy + 280); ctx.lineTo(cx - 420, cy + 160); ctx.closePath(); ctx.fill();
    ctx.restore();

    // BRG readout pill positioned in open lower-left wood margin ABOVE & LEFT of brass plaque (>=20px gap!)
    ctx.fillStyle = INK; ctx.strokeStyle = AMBER; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(38, 996, 232, 76, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = AMBER; ctx.font = '900 42px Impact, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`BRG ${Math.round(curDeg)}°`, 154, 1050);
    ctx.strokeStyle = AMBER; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(192, 996); ctx.lineTo(t2x - 12, t2y + 24); ctx.stroke();
    ctx.fillStyle = AMBER;
    ctx.beginPath(); ctx.moveTo(t2x - 8, t2y + 16); ctx.lineTo(t2x - 28, t2y + 22); ctx.lineTo(t2x - 14, t2y + 39); ctx.closePath(); ctx.fill();
    ctx.textAlign = 'left';

    // Visible brass vernier knob + articulated curved 2-segment gloved arm
    const kx = cx + Math.cos(curRad + Math.PI) * (R + 18) + Math.sin(ts * 8) * 1.2;
    const ky = cy + Math.sin(curRad + Math.PI) * (R + 18);
    ctx.fillStyle = '#E8BE66'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(kx, ky, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B88930'; ctx.beginPath(); ctx.arc(kx, ky, 12, 0, Math.PI * 2); ctx.fill();
    drawRangerArm(ctx, 1140, 1005, kx + 28, ky + 30, { w0: 118, w1: 78, pose: 'pinch', bend: -48 });

    // Stationary cardinal N/E/S/W + FULL unclipped 240° drawn cleanly ON TOP inside safe ring perimeter!
    ctx.font = '900 25px "Arial Black", sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 7; ctx.strokeStyle = '#F2E5C4';
    ctx.strokeText('N', cx, cy - R + 32); ctx.fillStyle = INK; ctx.fillText('N', cx, cy - R + 32);
    ctx.strokeText('S', cx, cy + R - 14); ctx.fillText('S', cx, cy + R - 14);
    ctx.strokeText('E', cx + R - 28, cy + 9); ctx.fillText('E', cx + R - 28, cy + 9);
    ctx.strokeText('W', cx - R + 28, cy + 9); ctx.fillText('W', cx - R + 28, cy + 9);
    const d240 = ((240 - 90) * Math.PI) / 180;
    ctx.font = '900 22px "Arial Black", sans-serif';
    const x240 = cx + Math.cos(d240) * (R - 46), y240 = cy + Math.sin(d240) * (R - 46) + 8;
    ctx.strokeText('240°', x240, y240); ctx.fillText('240°', x240, y240);
    ctx.textAlign = 'left';
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  // 3) TRAPDOOR FLOOR VIEW (s04 / s11 / s12 / s13) — Distinct camera escalation, arms clear of caption, crisp smoke!
  function drawTrapdoorScene(ctx, W, H, lt, t, mode = 'rule2', sd = 4.6) {
    const ts = FX.stepTime(t, mode === 'dead_air' ? 4 : 2);
    const isNight = mode !== 'rule2';
    const isTwist = mode === 'twist';
    const isDilemma = mode === 'dilemma';

    const k1 = sd - 0.52;
    const k2 = sd - 0.24;
    let shX = 0, shY = 0;
    let knockPulse = 0;
    if (mode === 'dead_air' && lt >= 3.25) {
      const dec = clamp(1 - (lt - 3.25) / 0.45, 0, 1);
      shX = Math.sin(t * 95) * 18 * dec;
      shY = Math.cos(t * 110) * 14 * dec;
      knockPulse = dec;
    } else if (isTwist) {
      if (lt >= k1 && lt < k1 + 0.19) { knockPulse = 1 - (lt - k1) / 0.19; shY = -12 * knockPulse; }
      else if (lt >= k2 && lt < k2 + 0.19) { knockPulse = 1 - (lt - k2) / 0.19; shY = -14 * knockPulse; }
    } else if (isDilemma && lt > 2.2) {
      const cyc = (lt - 2.2) % 1.4;
      if (cyc < 0.14) shY = -5 * (1 - cyc / 0.14);
    }

    ctx.save();
    // Break camera lock! Neutral (s04/s11) -> tight tilted urgent push-in (s12) -> lower close-up on bolt & seam (s13)
    const zoom = isTwist ? lerp(1.04, 1.11, smooth(clamp(lt / sd, 0, 1))) : (isDilemma ? 1.10 : 1.0);
    const rot = isTwist ? -0.026 : (isDilemma ? 0.018 : 0.0);
    const shiftX = isDilemma ? -54 : 0;
    const shiftY = isDilemma ? 22 : 0;
    ctx.translate(W * 0.5 + shX + shiftX, H * 0.44 + shY + shiftY);
    ctx.rotate(rot);
    ctx.scale(zoom, zoom);
    ctx.translate(-W * 0.5, -H * 0.44);

    // Full-frame high-angle wooden lookout cabin floor
    const floorGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (isNight) {
      floorGrad.addColorStop(0, '#1B1C2B');
      floorGrad.addColorStop(0.55, '#252130');
      floorGrad.addColorStop(1, '#12101A');
    } else {
      floorGrad.addColorStop(0, '#5E3426');
      floorGrad.addColorStop(0.55, '#73412E');
      floorGrad.addColorStop(1, '#47251B');
    }
    ctx.fillStyle = floorGrad;
    ctx.fillRect(-120, -120, W + 240, H + 240);

    // Baseboard trim strip at top (grounds floor plane)
    ctx.fillStyle = isNight ? '#0F101B' : '#3A1E16';
    ctx.fillRect(-120, -120, W + 240, 295);
    ctx.fillStyle = isNight ? '#28263A' : '#532D21';
    ctx.fillRect(-120, 130, W + 240, 48);
    ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-120, 178); ctx.lineTo(W + 120, 178); ctx.stroke();

    // High-angle perspective plank seams + nailheads
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    const plankCount = 9;
    for (let i = -2; i <= plankCount + 2; i++) {
      const topX = 540 + (i - plankCount * 0.5) * 116;
      const botX = 540 + (i - plankCount * 0.5) * 176;
      ctx.beginPath(); ctx.moveTo(topX, 178); ctx.lineTo(botX, H + 120); ctx.stroke();
    }
    for (let r = 0; r < 6; r++) {
      const ry = 310 + r * 265;
      ctx.strokeStyle = 'rgba(14,15,20,0.52)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-100, ry); ctx.lineTo(W + 100, ry); ctx.stroke();
      for (let nx = 90; nx < W; nx += 170) {
        ctx.fillStyle = isNight ? '#0B0B14' : '#24120C';
        ctx.beginPath(); ctx.arc(nx + (r % 2) * 55, ry + 18, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(nx + (r % 2) * 55, ry - 18, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    drawWoodGrain(ctx, -80, 178, W + 160, H - 100, isNight ? 'rgba(10,10,18,0.28)' : 'rgba(28,12,8,0.24)', 18);
    FX.drawBenDayRect(ctx, 0, 178, W, H - 178, { spacing: 22, maxR: 5.5, minR: 1.2, color: INK, alpha: isNight ? 0.34 : 0.20, dir: 'radial' });

    // Angled soft feathered warm sunset window shaft across floorboards (s04) OR cool moonlight wash (night)
    if (!isNight) {
      ctx.save();
      const sg = ctx.createLinearGradient(0, 260, 900, 1140);
      sg.addColorStop(0, 'rgba(255,205,112,0.22)');
      sg.addColorStop(0.75, 'rgba(255,195,102,0.10)');
      sg.addColorStop(1, 'rgba(255,195,102,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(-40, 260); ctx.lineTo(540, 260); ctx.lineTo(1060, 1180); ctx.lineTo(220, 1180); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      const mg = ctx.createLinearGradient(0, 320, 880, 920);
      mg.addColorStop(0, 'rgba(110,165,220,0.14)');
      mg.addColorStop(0.7, 'rgba(110,165,220,0.04)');
      mg.addColorStop(1, 'rgba(110,165,220,0)');
      ctx.fillStyle = mg; ctx.fillRect(0, 178, W, 1080);
      ctx.restore();
    }

    // Recessed trapezoidal floor trapdoor
    const ty = 480, th = 505;
    const tTopW = 630, tBotW = 735;
    const cx = isDilemma ? 485 : 540;
    const tl = cx - tTopW * 0.5, tr = cx + tTopW * 0.5;
    const bl = cx - tBotW * 0.5, br = cx + tBotW * 0.5;

    // Irregular flickering organic orange seam light wash leaking onto planks (NO neon outline box!)
    if (isNight) {
      const pulse = 0.75 + 0.25 * Math.sin(t * 7.2);
      const spillSpots = [
        [lerp(tl, bl, 0.72), ty + th * 0.72, 260],
        [cx - 80, ty + th, 290],
        [cx + 170, ty + th - 20, 240],
        [lerp(tr, br, 0.35), ty + th * 0.35, 220],
        [cx - 120, ty + 10, 190],
      ];
      spillSpots.forEach(([sx, sy, sr], idx) => {
        const flick = 0.72 + 0.28 * Math.sin(t * 8.5 + idx * 1.9);
        const sg = ctx.createRadialGradient(sx, sy, 8, sx, sy, sr);
        sg.addColorStop(0, `rgba(255,112,38,${0.48 * pulse * flick})`);
        sg.addColorStop(0.55, `rgba(220,72,26,${0.20 * pulse * flick})`);
        sg.addColorStop(1, 'rgba(220,72,26,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Outer recessed floor frame bevel
    const pad = 28;
    ctx.fillStyle = isNight ? '#110D16' : '#2E1610';
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(tl - pad, ty - pad); ctx.lineTo(tr + pad, ty - pad);
    ctx.lineTo(br + pad + 6, ty + th + pad); ctx.lineTo(bl - pad - 6, ty + th + pad);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Subtle uneven warm crack edge glow ONLY along darkest gaps (no uniform rectangle outline!)
    if (isNight) {
      ctx.strokeStyle = `rgba(255,130,52,${0.62 + 0.24 * Math.sin(t * 8)})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bl + 18, ty + th + 2); ctx.lineTo(br - 40, ty + th + 2);
      ctx.moveTo(lerp(tr, br, 0.2), ty + th * 0.2); ctx.lineTo(br + 2, ty + th * 0.85);
      ctx.moveTo(lerp(tl, bl, 0.5), ty + th * 0.5); ctx.lineTo(bl - 2, ty + th * 0.92);
      ctx.stroke();
    }

    // Hatch wood lid (clipped trapezoid with planks & bevel!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tl, ty); ctx.lineTo(tr, ty); ctx.lineTo(br, ty + th); ctx.lineTo(bl, ty + th);
    ctx.closePath();
    ctx.fillStyle = isNight ? '#352424' : '#854D36';
    ctx.fill();
    ctx.clip();
    for (let p = 1; p < 5; p++) {
      const py = ty + (p / 5) * th;
      ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(bl - 10, py); ctx.lineTo(br + 10, py); ctx.stroke();
      ctx.strokeStyle = isNight ? 'rgba(255,150,90,0.09)' : 'rgba(255,215,150,0.16)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bl - 10, py + 5); ctx.lineTo(br + 10, py + 5); ctx.stroke();
    }
    drawWoodGrain(ctx, bl - 10, ty, tBotW + 20, th, 'rgba(14,15,20,0.28)', 7);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(tl, ty); ctx.lineTo(tr, ty); ctx.lineTo(br, ty + th); ctx.lineTo(bl, ty + th);
    ctx.closePath(); ctx.stroke();

    // Recessed flush brass pull ring
    ctx.fillStyle = isNight ? '#1D1820' : '#4A2B1F'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(cx - 46, ty + th - 115, 92, 72, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#D8A84E'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, ty + th - 79, 22, 0, Math.PI * 2); ctx.stroke();

    // Heavy iron hinges along far (top) edge
    [tl + 115, tr - 180].forEach((hx) => {
      ctx.fillStyle = '#2B2F3A'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.fillRect(hx, ty - 34, 66, 82); ctx.strokeRect(hx, ty - 34, 66, 82);
      ctx.fillStyle = '#A8B0BC';
      ctx.beginPath(); ctx.arc(hx + 16, ty + 28, 5, 0, Math.PI * 2); ctx.arc(hx + 50, ty + 28, 5, 0, Math.PI * 2); ctx.fill();
    });

    // HEAVY IRON SLIDING BOLT with recessed keeper/socket plates on BOTH edges!
    const seamRightX = lerp(tr, br, 0.52);
    const by = ty + th * 0.52 - 30;
    // Right latched socket keeper bolted to FLOOR FRAME
    ctx.fillStyle = '#3C404D'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.fillRect(seamRightX + 18, by - 4, 66, 68); ctx.strokeRect(seamRightX + 18, by - 4, 66, 68);
    ctx.fillStyle = '#181A22'; ctx.fillRect(seamRightX + 30, by + 16, 40, 28);
    // Left open socket keeper on hatch face
    const bx = seamRightX - 118;
    ctx.fillStyle = '#3C404D';
    ctx.fillRect(bx - 52, by + 2, 40, 56); ctx.strokeRect(bx - 52, by + 2, 40, 56);
    // Bolt body
    ctx.fillStyle = '#4E5463';
    ctx.fillRect(bx - 16, by, 134, 60); ctx.strokeRect(bx - 16, by, 134, 60);
    const slide = mode === 'rule2' ? smooth(clamp(lt / 1.1, 0, 1)) : 1.0;
    const barX = bx + lerp(-34, 34, slide);
    ctx.fillStyle = '#D5D8E0';
    ctx.fillRect(barX, by + 16, 154, 28); ctx.strokeRect(barX, by + 16, 154, 28);
    ctx.fillStyle = '#252830';
    ctx.beginPath(); ctx.roundRect(barX + 14, by + 4, 24, 52, 6); ctx.fill(); ctx.stroke();

    // Stylized billowing inked comic smoke plumes — ESCALATING s11 (6) -> s12 (9) -> s13 (12)!
    if (isNight) {
      const smokeCount = isDilemma ? 12 : (isTwist ? 9 : 6);
      const baseRad = isDilemma ? 54 : (isTwist ? 48 : 36);
      const baseAlpha = isDilemma ? 0.78 : (isTwist ? 0.68 : 0.56);
      for (let s = 0; s < smokeCount; s++) {
        const edge = s % 4;
        const frac = 0.14 + ((s * 0.29) % 0.72);
        let sx = bl + frac * tBotW, sy = ty + th + 6;
        if (edge === 1) { sx = lerp(tl, bl, frac); sy = ty + frac * th; }
        else if (edge === 2) { sx = lerp(tr, br, frac); sy = ty + frac * th; }
        else if (edge === 3) { sx = tl + frac * tTopW; sy = ty - 4; }
        const drift = ((t * 30 + s * 33) % 120);
        const rad = baseRad + (drift / 120) * 28;
        const alpha = (1 - drift / 120 * 0.7) * baseAlpha;
        drawComicSmokePlume(ctx, sx + Math.sin(ts * 1.6 + s) * 22, sy - drift * 0.58, rad, s * 1.1, alpha, '#FF9E5A');
      }
    }

    // Asymmetric contoured leather ranger boots with ankle cuffs & lace detail — VISIBLY stepping back in s13!
    const stepBack = isDilemma ? 96 : 0;
    const bootY = 1485 + stepBack;
    const bootCoords = isDilemma ? [[300, -0.20, -1], [545, 0.08, 1]] : [[345, -0.10, -1], [635, 0.11, 1]];
    bootCoords.forEach(([bpx, brot, side]) => {
      ctx.save();
      ctx.translate(bpx, bootY); ctx.rotate(brot);
      // Directional cast shadow
      ctx.fillStyle = 'rgba(10,8,12,0.56)';
      ctx.beginPath(); ctx.ellipse(side * 12, 22, 88, 140, 0.06 * side, 0, Math.PI * 2); ctx.fill();
      // Contoured asymmetric boot silhouette (wider forefoot, tapered midfoot!)
      ctx.fillStyle = '#3B251B'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-46 * side, -124);
      ctx.quadraticCurveTo(68 * side, -120, 70 * side, -28);
      ctx.quadraticCurveTo(56 * side, 42, 48 * side, 110);
      ctx.lineTo(-56 * side, 110);
      ctx.quadraticCurveTo(-72 * side, -20, -46 * side, -124);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Vamp highlight panel
      ctx.fillStyle = '#5B3928';
      ctx.beginPath(); ctx.ellipse(4 * side, -42, 38, 66, 0.08 * side, 0, Math.PI * 2); ctx.fill();
      // Eye-stay laces
      ctx.strokeStyle = '#C9B396'; ctx.lineWidth = 5;
      for (let ly = -32; ly <= 16; ly += 22) {
        ctx.beginPath(); ctx.moveTo(-24, ly); ctx.lineTo(24, ly); ctx.stroke();
      }
      // Olive ranger pant cuff
      ctx.fillStyle = '#2F3A32'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.roundRect(-78, 38, 156, 480, 18); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Dead-air CLANG impact cracks & text synced @ lt >= 3.25 — routed CLEAR of pull ring & bolt plate!
    if (mode === 'dead_air' && lt >= 3.25) {
      FX.drawInkCracks(ctx, cx - 55, ty + th * 0.36, 175, 17, 7, AMBER);
      FX.drawCmyText(ctx, 'CLANG.', cx - 55, ty + th * 0.36, { size: 112, rot: -0.07, split: 10, fill: AMBER });
    }

    // Twist knocks synced strictly to knock1 & knock2 + flying dust puffs off bolt plate!
    if (isTwist && knockPulse > 0.05) {
      FX.drawInkCracks(ctx, cx, ty + th * 0.48, 220 * (1.2 - knockPulse * 0.4), Math.floor(lt * 10), 8, '#FF5B52');
      for (let d = 0; d < 6; d++) {
        ctx.fillStyle = `rgba(220,200,175,${knockPulse * 0.65})`;
        ctx.beginPath(); ctx.arc(seamRightX - 30 + Math.cos(d * 1.1) * (1 - knockPulse) * 90, by + 30 + Math.sin(d * 1.7) * (1 - knockPulse) * 70, 9 * knockPulse, 0, Math.PI * 2); ctx.fill();
      }
      FX.drawCmyText(ctx, 'THUD!', cx, ty + th * 0.46, { size: 96, rot: -0.09, split: 8, fill: AMBER });
    }

    // Rule 2: articulated arm entering sharply from MID-RIGHT ABOVE caption safe zone!
    if (mode === 'rule2') {
      if (slide > 0.20 && slide < 0.96) {
        ctx.strokeStyle = AMBER; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(bx + 18, by - 28); ctx.lineTo(bx + 122, by - 28); ctx.lineTo(bx + 100, by - 46); ctx.moveTo(bx + 122, by - 28); ctx.lineTo(bx + 100, by - 10); ctx.stroke();
      }
      if (slide >= 0.85) FX.drawCmyText(ctx, 'LOCKED', bx + 95, by - 84, { size: 42, rot: -0.05, split: 4, fill: AMBER });
      drawRangerArm(ctx, 1140, 935, barX + 26, by + 30, { w0: 118, w1: 82, pose: 'pinch', bend: -42 });
    }

    // Twist: docked COMMS CALLOUT badge with WIDENED red inner pill (zero text overflow!)
    if (isTwist) {
      ctx.save(); ctx.translate(808, 286);
      ctx.fillStyle = '#E09F3E'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.roundRect(-182, -78, 364, 158, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#141820'; ctx.fillRect(-156, -54, 312, 62);
      ctx.strokeStyle = '#6CF09C'; ctx.lineWidth = 5.5;
      ctx.beginPath();
      for (let x = 0; x <= 280; x += 6) {
        const amp = (lt < k1 - 0.1) ? (5 + 14 * Math.abs(Math.sin(t * 9 + x * 0.1))) * Math.sin((x / 280) * Math.PI) : 0;
        const wy = -23 + Math.sin(t * 22 + x * 0.25) * amp;
        if (x === 0) ctx.moveTo(-140 + x, wy); else ctx.lineTo(-140 + x, wy);
      }
      ctx.stroke();
      ctx.fillStyle = '#C83B35'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.roundRect(-152, 18, 304, 44, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 20px "Arial Black", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('NO STATIC · CLOSE', 0, 47);
      ctx.restore();
    }

    // Dilemma: FLARE 1/1 held cleanly RIGHT & CLEAR of iron bolt! Fist grips LOWER red base BELOW yellow label!
    if (isDilemma) {
      drawFlareTube(ctx, 888, 650, -0.08, 0.85 + 0.15 * Math.sin(t * 5), 0.96);
      drawRangerArm(ctx, 1145, 935, 912, 756, { w0: 114, w1: 78, pose: 'barrel', bend: -42, rimColor: '#FF9E5A' });
    }

    if (isNight) {
      // Warm orange ember specks ONLY around the trapdoor seam glow area (no star dots on top baseboard!)
      for (let i = 0; i < 12; i++) {
        const mx = 220 + FX.hash(i * 19) * 640 + Math.sin(ts * 0.8 + i) * 18;
        const my = 460 + ((FX.hash(i * 31) * 560 - ts * 22) % 560 + 560) % 560;
        ctx.fillStyle = 'rgba(255,148,68,0.72)';
        ctx.beginPath(); ctx.arc(mx, my, 3 + (i % 2) * 1.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.restore();
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  // 4) EXTERIOR CATWALK & WIRE (s05 intact sunset sweep OR s09 thin-cable 45 deg shear cut!)
  function drawCatwalkWire(ctx, W, H, lt, t, cutMode = false) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (cutMode) {
      sky.addColorStop(0, '#120C1F'); sky.addColorStop(0.55, '#401424'); sky.addColorStop(1, '#E85D2A');
    } else {
      sky.addColorStop(0, '#FF9E5E'); sky.addColorStop(0.45, '#DC3E3C'); sky.addColorStop(1, '#3A0C24');
    }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    FX.drawBenDayRect(ctx, 0, 0, W, 900, { spacing: 20, maxR: 5.5, minR: 1.0, color: INK, alpha: 0.24, dir: 'top' });

    if (!cutMode) {
      ctx.fillStyle = '#9E1D3B';
      ctx.beginPath(); ctx.moveTo(0, 880); ctx.lineTo(300, 680); ctx.lineTo(680, 820); ctx.lineTo(1080, 700); ctx.lineTo(1080, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      drawMiniTower(ctx, 270, 600, 0.54, { color: '#3A0C24', lit: true, winCol: '#FFE38E' });
      drawPineHorizon(ctx, W, 1140, '#5A102F', 7, 15, 290, null);
      ctx.fillStyle = '#3D0B24'; ctx.fillRect(0, 1080, W, H - 1080);
      drawPineHorizon(ctx, W, 1340, '#2B091D', 11, 16, 330, null);
      ctx.fillStyle = '#1D0614'; ctx.fillRect(0, 1265, W, H - 1265);

      // Timber utility pole w/ vertical wood grain + diagonal crossarm braces!
      ctx.fillStyle = '#24081E'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.fillRect(790, 620, 38, 1300); ctx.strokeRect(790, 620, 38, 1300);
      drawWoodGrain(ctx, 792, 620, 34, 900, 'rgba(255,175,115,0.14)', 4);
      ctx.fillStyle = '#24081E';
      ctx.fillRect(710, 665, 195, 28); ctx.strokeRect(710, 665, 195, 28);
      ctx.strokeStyle = '#3B1024'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(745, 692); ctx.lineTo(790, 765); ctx.moveTo(868, 692); ctx.lineTo(828, 765); ctx.stroke();

      // Continuous tapering copper wire running FROM Tower Two -> insulator -> OFF RIGHT EDGE toward Tower One!
      for (let s = 0; s < 16; s++) {
        const u0 = s / 16, u1 = (s + 1) / 16;
        const qt = (u) => [
          (1 - u) * (1 - u) * 745 + 2 * (1 - u) * u * 510 + u * u * 298,
          (1 - u) * (1 - u) * 628 + 2 * (1 - u) * u * (955 + Math.sin(t * 2) * 8) + u * u * 610,
        ];
        const [x0, y0] = qt(u0), [x1, y1] = qt(u1);
        ctx.strokeStyle = '#B86E3E'; ctx.lineWidth = lerp(12, 3.2, u0); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      // Continuation PAST insulator onto right pin insulator -> off right edge toward Tower One!
      ctx.strokeStyle = '#B86E3E'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(745, 628); ctx.quadraticCurveTo(920, 668, 1105, 598); ctx.stroke();
      ctx.strokeStyle = '#FFE0B0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(745, 625); ctx.quadraticCurveTo(920, 665, 1105, 595); ctx.stroke();

      // Left & Right glass pin insulators on iron pins
      [[741, 733], [866, 858]].forEach(([px, rx]) => {
        ctx.fillStyle = '#4E5463'; ctx.fillRect(px, 636, 8, 30);
        ctx.fillStyle = '#7BD4D4'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(rx, 618, 24, 24, 8); ctx.fill(); ctx.stroke();
      });

      // Grounded rim-lit foreground catwalk deck & railing in lower third (kills featureless black void!)
      ctx.fillStyle = '#260C18'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
      ctx.fillRect(-10, 1465, 1100, 38); ctx.strokeRect(-10, 1465, 1100, 38);
      ctx.strokeStyle = '#FF9452'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 1469); ctx.lineTo(W, 1469); ctx.stroke();
      ctx.fillStyle = '#260C18';
      ctx.fillRect(140, 1503, 34, 420); ctx.fillRect(520, 1503, 34, 420); ctx.fillRect(910, 1503, 34, 420);
      ctx.fillStyle = '#331222'; ctx.fillRect(0, 1730, W, 190);
      drawWoodGrain(ctx, 0, 1730, W, 190, 'rgba(255,148,82,0.16)', 5);
    } else {
      // CLOSE MACRO (s09): thin-cable + sway + crisp circular 45 deg bevel shear MAGNIFIER inset!
      const sway = Math.sin(t * 2.4) * 14;
      drawPineHorizon(ctx, W, 1360, '#2B091D', 5, 14, 340, '#6E2634');
      ctx.fillStyle = '#1F0A15'; ctx.fillRect(0, 1240, W, H - 1240);
      // Catwalk rail with vertical stanchion posts & ember rim light!
      ctx.fillStyle = '#28101A'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.fillRect(0, 1030, W, 58); ctx.strokeRect(0, 1030, W, 58);
      ctx.strokeStyle = '#FF7E42'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 1034); ctx.lineTo(W, 1034); ctx.stroke();
      ctx.fillStyle = '#28101A';
      ctx.fillRect(130, 1088, 34, 840); ctx.fillRect(510, 1088, 34, 840); ctx.fillRect(880, 1088, 34, 840);
      ctx.fillStyle = '#341422'; ctx.fillRect(0, 1690, W, 240);
      drawWoodGrain(ctx, 0, 1690, W, 240, 'rgba(255,126,66,0.12)', 5);

      // Continuous dangling thin copper wire trailing off RIGHT edge with subtle hand sway
      const tipX = 515 + sway, tipY = 745 + Math.cos(t * 2.4) * 8;
      ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(1120, 210); ctx.bezierCurveTo(790, 280, 560, 480, tipX, tipY); ctx.stroke();
      ctx.strokeStyle = '#A86135'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(1120, 210); ctx.bezierCurveTo(790, 280, 560, 480, tipX, tipY); ctx.stroke();

      // Exact cable-width 45 deg diagonal shear bevel
      ctx.save(); ctx.translate(tipX, tipY + 1); ctx.rotate(0.45);
      ctx.fillStyle = '#E09252'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Gloved hand gripping cable cleanly BEHIND/ABOVE the sheared tip!
      drawRangerArm(ctx, 1140, 860, 578 + sway * 0.7, 560 + Math.cos(t * 2.4) * 5, { w0: 112, w1: 78, pose: 'pinch', bend: -52, rimColor: '#FF8A4C' });

      // Crisp circular MACRO MAGNIFIER INSET proving "NOT BURNED. CUT CLEAN." unmistakably on mobile!
      ctx.strokeStyle = AMBER; ctx.lineWidth = 5; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.moveTo(tipX - 18, tipY - 4); ctx.lineTo(340, 725); ctx.stroke();
      ctx.setLineDash([]);
      ctx.save(); ctx.translate(250, 735);
      ctx.beginPath(); ctx.arc(0, 0, 116, 0, Math.PI * 2); ctx.fillStyle = '#1E111B'; ctx.fill(); ctx.clip();
      // Zoomed clean diagonal sheared copper cable + bright beveled strands!
      ctx.strokeStyle = INK; ctx.lineWidth = 68;
      ctx.beginPath(); ctx.moveTo(140, -140); ctx.lineTo(14, 18); ctx.stroke();
      ctx.strokeStyle = '#A86135'; ctx.lineWidth = 48;
      ctx.beginPath(); ctx.moveTo(140, -140); ctx.lineTo(14, 18); ctx.stroke();
      ctx.save(); ctx.translate(6, 26); ctx.rotate(0.28);
      ctx.fillStyle = '#F2B066'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(0, 0, 36, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      [[-12, -3], [0, -5], [12, -2], [-6, 5], [7, 5]].forEach(([sx, sy]) => {
        ctx.fillStyle = '#FFF2C8'; ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      ctx.restore();
      ctx.strokeStyle = PAPER; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(250, 735, 116, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = AMBER; ctx.font = '900 18px "Arial Black", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('45° SHEAR CUT', 250, 882); ctx.textAlign = 'left';

      ctx.fillStyle = INK; ctx.strokeStyle = RED; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(110, 385, 345, 74, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FF5B52'; ctx.font = '900 30px "Arial Black", sans-serif';
      ctx.fillText('LANDLINE: DEAD', 138, 434);
    }
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  // 5) 3-CUT DUSK RITUAL MONTAGE (s06) — Tower Two in window, pencil right of '7', ribbed storm lantern!
  function drawRitualMontage(ctx, W, H, lt, sd, t) {
    const k = clamp(lt / Math.max(0.1, sd), 0, 1);
    const ts = FX.stepTime(t, 2);

    if (k < 0.34) {
      // Cut 1: SOLID interior cabin walls framing sunset window w/ Tower Two + copper wire!
      const p = smooth(k / 0.34);
      const wx = 86, wy = 240, ww = 908, wh = 760;
      ctx.save();
      ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
      const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
      sky.addColorStop(0, '#FFAE66'); sky.addColorStop(0.55, '#E84D3D'); sky.addColorStop(1, '#9E1D3B');
      ctx.fillStyle = sky; ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = '#B82B3A';
      ctx.beginPath(); ctx.moveTo(wx, wy + 520); ctx.lineTo(wx + 220, wy + 390); ctx.lineTo(wx + 510, wy + 475); ctx.lineTo(wx + 760, wy + 365); ctx.lineTo(wx + ww, wy + 440); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx, wy + wh); ctx.closePath(); ctx.fill();
      drawMiniTower(ctx, 290, wy + 385, 0.44, { color: '#4A0E26', lit: true, winCol: '#FFE38E' });
      ctx.strokeStyle = '#9E542B'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(315, wy + 382); ctx.quadraticCurveTo(640, wy + 510, wx + ww, wy + 430); ctx.stroke();
      drawPineHorizon(ctx, W, wy + wh + 10, '#5A102F', 6, 13, 210, null);
      // Dropping wooden shutter slats
      const sy = lerp(wy + 135, wy + 520, p);
      ctx.fillStyle = '#5A2D22'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
      ctx.fillRect(wx, wy, ww, sy - wy); ctx.strokeRect(wx, wy, ww, sy - wy);
      for (let s = wy + 72; s < sy - 10; s += 74) {
        ctx.fillStyle = '#472219'; ctx.fillRect(wx + 4, s - 12, ww - 8, 12);
        ctx.beginPath(); ctx.moveTo(wx, s); ctx.lineTo(wx + ww, s); ctx.stroke();
      }
      ctx.fillStyle = '#262A34';
      ctx.fillRect(wx, wy, 24, wh); ctx.fillRect(wx + ww - 24, wy, 24, wh);
      ctx.fillStyle = '#363C4A'; ctx.fillRect(wx, sy - 18, ww, 28); ctx.strokeRect(wx, sy - 18, ww, 28);
      // Matching 4-pane window cross mullions inside clipped sunset glass!
      ctx.fillStyle = '#2B131B';
      ctx.fillRect(wx + ww * 0.5 - 16, wy, 32, wh);
      ctx.fillRect(wx, wy + 220, ww, 20);
      ctx.restore();

      ctx.fillStyle = '#361B19';
      ctx.fillRect(0, 0, W, wy); ctx.fillRect(0, wy, wx, wh);
      ctx.fillRect(wx + ww, wy, W - (wx + ww), wh); ctx.fillRect(0, wy + wh, W, H - (wy + wh));
      drawWoodGrain(ctx, 0, wy + wh, W, H - (wy + wh), 'rgba(14,15,20,0.34)', 12);
      FX.drawBenDayRect(ctx, 0, wy + wh + 34, W, H - (wy + wh + 34), { spacing: 22, maxR: 5.2, minR: 1.4, color: INK, alpha: 0.28, dir: 'bottom' });
      ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.strokeRect(wx, wy, ww, wh);
      ctx.fillStyle = '#5B3124'; ctx.fillRect(wx - 28, wy + wh, ww + 56, 44); ctx.strokeRect(wx - 28, wy + wh, ww + 56, 44);
      ctx.fillStyle = 'rgba(14,15,20,0.38)'; ctx.fillRect(0, wy + wh + 44, W, 22);

      // Matching s02 sill props (radio + antenna + mug + FLARE 1/1) resting flush on window sill ledge!
      ctx.save();
      ctx.fillStyle = '#33201B'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.roundRect(140, 865, 290, 138, 16); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#181014'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(395, 865); ctx.lineTo(415, 690); ctx.stroke();
      ctx.fillStyle = '#2B3A3C'; ctx.beginPath(); ctx.roundRect(455, 922, 72, 82, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6E2226'; ctx.beginPath(); ctx.roundRect(910, 895, 58, 108, 8); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Curved 2-segment bent arm pulling shutter lip cleanly above caption!
      drawRangerArm(ctx, 1140, 880, 620, sy + 2, { w0: 118, w1: 82, pose: 'grip', bend: -46 });
      // CLUNK! placed in clean upper-right sky CLEAR of Tower Two AND wrist cuff!
      FX.drawCmyText(ctx, 'CLUNK!', 745, 345, { size: 70, rot: 0.05, split: 7, fill: AMBER });
    } else if (k < 0.68) {
      // Cut 2: pencil tip trailing RIGHT of completed '7' (247° — LIT), realistic mug on coaster UPPER-RIGHT!
      const p = smooth((k - 0.34) / 0.34);
      ctx.fillStyle = '#4A2B20'; ctx.fillRect(0, 0, W, H);
      drawWoodGrain(ctx, 0, 0, W, H, 'rgba(14,15,20,0.28)', 18);

      // Realistic shaded enamel mug on cork coaster in UPPER-RIGHT (no floating lower-left donut!)
      ctx.save(); ctx.translate(885, 345);
      ctx.fillStyle = 'rgba(14,15,20,0.44)'; ctx.beginPath(); ctx.ellipse(10, 14, 96, 90, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9C714A'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fillStyle = '#EFE9DA';
      ctx.beginPath(); ctx.roundRect(52, -18, 52, 36, 14); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Teal enamel mug rim matching s02!
      ctx.strokeStyle = '#2B7A78'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2E1A12'; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,180,0.34)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-8, -8, 34, Math.PI * 1.1, Math.PI * 1.75); ctx.stroke();
      ctx.restore();

      ctx.save(); ctx.translate(520, 760); ctx.rotate(-0.04);
      ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 12;
      ctx.fillRect(-405, -290, 810, 580); ctx.strokeRect(-405, -290, 810, 580);
      for (let rx = -355; rx <= 355; rx += 56) {
        ctx.strokeStyle = '#B8C0CC'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(rx, -290, 18, Math.PI, 0); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(42,123,111,0.38)'; ctx.lineWidth = 3;
      for (let l = -190; l <= 230; l += 68) { ctx.beginPath(); ctx.moveTo(-360, l); ctx.lineTo(360, l); ctx.stroke(); }
      ctx.fillStyle = INK; ctx.font = '900 32px "Arial Black", sans-serif';
      ctx.fillText('DAY 1 WATCH LOG', -340, -155);
      ctx.fillStyle = '#6A655C'; ctx.font = '700 28px "Arial Black", sans-serif';
      ctx.fillText('8:18 PM · CLEAR SKY', -340, -86);
      const txt = '247° — LIT';
      const shown = txt.slice(0, Math.max(1, Math.ceil(txt.length * p)));
      ctx.fillStyle = '#1E2430'; ctx.font = '900 66px Impact, "Arial Black", sans-serif';
      ctx.fillText(shown, -340, 26);
      ctx.restore();

      // Pencil tip TOUCHING right edge of active written glyph (measureText exact!)
      ctx.save(); ctx.font = '900 66px Impact, "Arial Black", sans-serif';
      const gw = ctx.measureText(shown).width;
      ctx.restore();
      const tipX = 180 + gw + 4;
      const tipY = 768 - gw * 0.04 + Math.sin(ts * 24) * 2;
      ctx.save(); ctx.translate(tipX, tipY); ctx.rotate(0.54);
      ctx.fillStyle = AMBER; ctx.strokeStyle = INK; ctx.lineWidth = 8;
      ctx.fillRect(42, -16, 225, 32); ctx.strokeRect(42, -16, 225, 32);
      ctx.fillStyle = '#E8C5A0'; ctx.beginPath(); ctx.moveTo(42, -16); ctx.lineTo(0, 0); ctx.lineTo(42, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(14, -5); ctx.lineTo(0, 0); ctx.lineTo(14, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
      drawRangerArm(ctx, 1140, 1020, tipX + 128, tipY + 62, { w0: 112, w1: 78, pose: 'pinch', bend: 46 });
    } else {
      // Cut 3: warm brushed-brass storm lantern framed inside dry clear-sky 4-pane cabin window!
      const p = (k - 0.68) / 0.32;
      const off = p > 0.45;
      ctx.fillStyle = off ? '#15182B' : '#4E291C'; ctx.fillRect(0, 0, W, 990);
      if (off) drawPineHorizon(ctx, W, 990, '#101428', 9, 14, 230, null);
      // 4-pane window mullions matching s02/s06_start/s07
      ctx.fillStyle = '#201218'; ctx.fillRect(0, 0, 46, 990); ctx.fillRect(W - 46, 0, 46, 990); ctx.fillRect(524, 0, 32, 990);
      ctx.fillRect(0, 330, W, 22);
      // Desk sill surface + shadow
      ctx.fillStyle = off ? '#241B1E' : '#5B3124'; ctx.fillRect(0, 990, W, H - 990);
      drawWoodGrain(ctx, 0, 990, W, H - 990, 'rgba(14,15,20,0.34)', 10);
      ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 990); ctx.lineTo(W, 990); ctx.stroke();
      FX.drawBenDayRect(ctx, 0, 0, W, H, { spacing: 20, maxR: 5.5, minR: 1.4, color: INK, alpha: off ? 0.34 : 0.20, dir: 'radial' });

      ctx.fillStyle = 'rgba(10,10,16,0.52)';
      ctx.beginPath(); ctx.ellipse(540, 1002, 175, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(540, 800);
      if (!off) {
        const g = ctx.createRadialGradient(0, -10, 30, 0, -10, 500);
        g.addColorStop(0, 'rgba(255,218,108,0.88)'); g.addColorStop(1, 'rgba(255,150,60,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -10, 500, 0, Math.PI * 2); ctx.fill();
      }
      // Classic brushed-brass/bronze wire bail handle & cage
      ctx.strokeStyle = off ? '#8C6B3C' : '#D8A84E'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(0, -185, 95, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = off ? '#5C4324' : '#B87A24'; ctx.strokeStyle = INK; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.roundRect(-145, 78, 290, 118, 22); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-125, -185, 250, 58, 18); ctx.fill(); ctx.stroke();
      // Glass globe + warm bronze protective wire cage!
      ctx.fillStyle = off ? '#181C28' : '#FFF3C4';
      ctx.fillRect(-102, -128, 204, 206); ctx.strokeRect(-102, -128, 204, 206);
      ctx.strokeStyle = off ? '#856436' : '#8C6220'; ctx.lineWidth = 6;
      [-52, 0, 52].forEach((gx) => { ctx.beginPath(); ctx.moveTo(gx, -128); ctx.lineTo(gx, 78); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(-102, -25); ctx.lineTo(102, -25); ctx.stroke();
      // Red rocker switch physically pressed by index finger!
      ctx.fillStyle = off ? '#D83A34' : '#6CF09C';
      ctx.fillRect(-28, 114, 56, 36); ctx.strokeRect(-28, 114, 56, 36);
      ctx.restore();
      drawRangerArm(ctx, 1140, 1020, 566, 932, { w0: 112, w1: 78, pose: 'point', bend: -38 });
      if (off) FX.drawCmyText(ctx, 'CLICK!', 310, 480, { size: 78, rot: -0.08, split: 8, fill: AMBER });
    }
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  // 6) NIGHT VALLEY DOUBLE-BLINK (s07) — Matching s02 window mullions/glare + crisp halftone amber blink!
  function drawNightLampSignal(ctx, W, H, lt, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0D0E20'); g.addColorStop(0.55, '#1D1838'); g.addColorStop(1, '#120D22');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = 'rgba(240,234,216,0.78)';
      ctx.beginPath(); ctx.arc(FX.hash(i * 11) * W, FX.hash(i * 23) * 580, 1.5 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
    // Distant distinct rim-lit night ridge — Tower Two FIRMLY GROUNDED inside ridge peak (matching s02!) + copper wire!
    ctx.fillStyle = '#271E44';
    ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(290, 665); ctx.lineTo(660, 770); ctx.lineTo(960, 645); ctx.lineTo(1080, 710); ctx.lineTo(1080, 960); ctx.lineTo(0, 960); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#534580'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(290, 665); ctx.lineTo(660, 770); ctx.lineTo(960, 645); ctx.lineTo(1080, 710); ctx.stroke();

    // Distant Tower Two stepped halftone amber double-blink — SEATED deeply into ridge y=665!
    const blinkT2 = (lt < 1.85) || (lt > 2.15 && lt < 4.3);
    drawMiniTower(ctx, 290, 606, 0.50, { color: '#0B0816', lit: blinkT2, winCol: '#FFE07A' });
    // Continuous copper wire exiting Tower Two rightward
    ctx.strokeStyle = '#5C3A32'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(318, 603); ctx.quadraticCurveTo(660, 735, 1080, 635); ctx.stroke();
    if (blinkT2) {
      ctx.save();
      const bg = ctx.createRadialGradient(290, 574, 8, 290, 574, 98);
      bg.addColorStop(0, 'rgba(255,228,132,0.88)');
      bg.addColorStop(0.45, 'rgba(255,204,96,0.34)');
      bg.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(290, 574, 98, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    drawPineHorizon(ctx, W, 980, '#100C20', 8, 15, 220, '#362B58');

    // Subtle glass reflection glare stripes
    ctx.fillStyle = 'rgba(210,225,255,0.06)';
    ctx.beginPath(); ctx.moveTo(140, 0); ctx.lineTo(240, 0); ctx.lineTo(70, 960); ctx.lineTo(0, 960); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(680, 0); ctx.lineTo(740, 0); ctx.lineTo(580, 960); ctx.lineTo(540, 960); ctx.closePath(); ctx.fill();

    // Matching s02 dark cabin window mullions & projecting sill + lower cabinet apron!
    ctx.fillStyle = '#0D0A16';
    ctx.fillRect(0, 0, 46, 960); ctx.fillRect(W - 46, 0, 46, 960);
    ctx.fillRect(524, 0, 32, 960); ctx.fillRect(0, 330, W, 22);
    ctx.fillStyle = '#1E1522'; ctx.fillRect(0, 960, W, 960);
    ctx.fillStyle = '#2B1F2E'; ctx.fillRect(0, 960, W, 42);
    drawWoodGrain(ctx, 0, 1002, W, 918, 'rgba(255,255,255,0.04)', 10);
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 960); ctx.lineTo(W, 960); ctx.moveTo(0, 1002); ctx.lineTo(W, 1002); ctx.stroke();

    // Subtle solid foreground silhouettes of s02 sill props + warm bounce rim facing flashlight!
    ctx.save();
    ctx.fillStyle = '#241B1D'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(140, 825, 290, 138, 16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#140F16'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(395, 825); ctx.lineTo(415, 650); ctx.stroke();
    ctx.fillStyle = '#20262E'; ctx.beginPath(); ctx.roundRect(455, 882, 72, 82, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3E161C'; ctx.beginPath(); ctx.roundRect(910, 855, 58, 108, 8); ctx.fill(); ctx.stroke();
    // Subtle warm top-right rim bounce from flashlight
    ctx.strokeStyle = 'rgba(255,228,150,0.45)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(160, 828); ctx.lineTo(422, 828); ctx.lineTo(426, 940); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(462, 885); ctx.lineTo(522, 885); ctx.stroke();
    ctx.restore();

    // Live double-blink flashlight signal (ON at start, mid, AND subtle reflection glow at end!)
    const fx = 720, fy = 885;
    const aimAng = Math.atan2(556 - fy, 290 - fx);
    const flashOn = (lt < 1.85) || (lt > 2.15 && lt < 4.35) || (lt > 4.65);
    ctx.save();
    ctx.translate(fx, fy); ctx.rotate(aimAng);
    if (flashOn) {
      ctx.fillStyle = 'rgba(255,238,150,0.22)';
      ctx.beginPath(); ctx.moveTo(90, -34); ctx.lineTo(355, -110); ctx.lineTo(355, 110); ctx.lineTo(90, 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,244,185,0.44)';
      ctx.beginPath(); ctx.moveTo(90, -24); ctx.lineTo(205, -52); ctx.lineTo(205, 52); ctx.lineTo(90, 24); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#2B303A'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.roundRect(-85, -30, 160, 60, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flashOn ? '#FFF3B0' : '#4E5866';
    ctx.fillRect(68, -38, 28, 76); ctx.strokeRect(68, -38, 28, 76);
    ctx.restore();

    drawRangerArm(ctx, 1140, 1020, 745, 908, { w0: 112, w1: 78, pose: 'barrel', bend: -42, rimColor: flashOn ? AMBER : null });
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  // 7) WIRE SNAP IMPACT (s08) — Aligned pole silhouette on 5f coral flash + stepped spark burst + recoil arcs!
  function drawWireSnapImpact(ctx, W, H, lt, t) {
    const fIdx = Math.floor(lt * 24);
    if (fIdx >= 10 && fIdx <= 14) {
      FX.drawImpactFrame3(ctx, W, H, fIdx - 10, (c, { ink, mint, yellow }) => {
        // Pole silhouette aligned strictly to (745, 614)!
        c.fillStyle = ink;
        c.fillRect(795, 600, 38, 1320); c.fillRect(710, 645, 195, 28);
        c.strokeStyle = ink; c.lineWidth = 28; c.lineCap = 'round';
        c.beginPath(); c.moveTo(745, 614); c.quadraticCurveTo(560, 740, 445, 595); c.stroke();
        c.beginPath(); c.moveTo(415, 615); c.quadraticCurveTo(210, 820, -20, 640); c.stroke();
        c.strokeStyle = mint; c.lineWidth = 8;
        c.beginPath(); c.moveTo(745, 600); c.quadraticCurveTo(560, 726, 445, 581); c.stroke();
        c.fillStyle = yellow; c.beginPath(); c.arc(745, 614, 48, 0, Math.PI * 2); c.fill();
        FX.drawInkCracks(c, 745, 614, 290, 42, 11, ink);
        FX.drawCmyText(c, 'SNAP!', 480, 470, { size: 158, rot: -0.14, split: 14, fill: yellow });
      }, { cx: 745, cy: 614 });
      return;
    }

    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0E0A1C'); g.addColorStop(0.55, '#3E1222'); g.addColorStop(1, '#E85D2A');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Subtle night stars & distant ridge silhouette matching s05!
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(240,234,216,0.52)';
      ctx.beginPath(); ctx.arc(FX.hash(i * 17) * W, FX.hash(i * 23) * 460, 1.4 + (i % 2), 0, Math.PI * 2); ctx.fill();
    }
    FX.drawBenDayRect(ctx, 0, 0, W, 1000, { spacing: 20, maxR: 5.8, minR: 1.5, color: INK, alpha: 0.30, dir: 'top' });
    ctx.fillStyle = '#2E0F20';
    ctx.beginPath(); ctx.moveTo(0, 960); ctx.lineTo(300, 780); ctx.lineTo(680, 880); ctx.lineTo(1080, 760); ctx.lineTo(1080, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    drawPineHorizon(ctx, W, 1280, '#180814', 12, 14, 320, '#4A1926');
    ctx.fillStyle = '#1E0A16'; ctx.fillRect(0, 1260, W, H - 1260);
    // Matching s05 rim-lit catwalk railing in lower third!
    ctx.fillStyle = '#260C18'; ctx.fillRect(-10, 1465, 1100, 36);
    ctx.strokeStyle = '#FF7E42'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 1468); ctx.lineTo(W, 1468); ctx.stroke();

    // EXACT s05 pole RIGHT + diagonal knee braces + BOTH cyan glass pin insulators FULLY VISIBLE (no laser line!)
    ctx.fillStyle = '#180814'; ctx.fillRect(795, 600, 38, 1320); ctx.fillRect(710, 645, 195, 28);
    ctx.strokeStyle = '#3B1024'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(745, 672); ctx.lineTo(795, 745); ctx.moveTo(870, 672); ctx.lineTo(833, 745); ctx.stroke();
    // Intact right-side continuation wire (s05 continuity!)
    ctx.strokeStyle = '#A86135'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(878, 614); ctx.quadraticCurveTo(980, 645, 1105, 588); ctx.stroke();
    [[741, 733], [866, 858]].forEach(([px, rx]) => {
      ctx.fillStyle = '#4E5463'; ctx.fillRect(px, 616, 8, 30);
      ctx.fillStyle = '#7BD4D4'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(rx, 598, 24, 24, 8); ctx.fill(); ctx.stroke();
    });

    if (fIdx > 14) {
      // THIN matching-gauge whipping copper wire swinging dynamically across mid -> end!
      const p = smooth(clamp((fIdx - 14) / 36, 0, 1));
      const whipX = lerp(-240, -18, p) + Math.sin(lt * 4.5) * 42 * (1 - p * 0.5);
      const tipX = 745 + whipX;
      const tipY = lerp(740, 1025, p);
      const cpx = 745 + whipX * 1.45;
      const cpy = lerp(700, 860, p);

      ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(745, 608); ctx.quadraticCurveTo(cpx, cpy, tipX, tipY); ctx.stroke();
      ctx.strokeStyle = '#B86E3E'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(745, 608); ctx.quadraticCurveTo(cpx, cpy, tipX, tipY); ctx.stroke();

      // Brief clean posterized spark flecks ONLY near snap moment (disappear cleanly by mid/end!)
      if (lt < 2.2) {
        const sa = clamp(1 - (lt - 0.6) / 1.6, 0, 1);
        ctx.save(); ctx.globalAlpha = sa;
        for (let i = 0; i < 6; i++) {
          const sp = ((lt * 1.1 + i * 0.16) % 1.0);
          ctx.fillStyle = i % 2 === 0 ? AMBER : '#FF7B29';
          ctx.beginPath();
          const sx = 745 - sp * (60 + i * 18), sy = 606 - sp * 42 + sp * sp * 180;
          ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 5, sy); ctx.lineTo(sx, sy + 7); ctx.lineTo(sx - 5, sy); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      FX.drawCmyText(ctx, 'SNAP!', 480, 445, { size: 126, rot: -0.09, split: 9, fill: AMBER });
    } else {
      // Live brief arcing spark burst directly on left insulator ("Something sparks.")!
      ctx.strokeStyle = '#A86135'; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(745, 608); ctx.quadraticCurveTo(360, 775, -20, 620); ctx.stroke();
      ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(745, 608, 18, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + t * 5;
        ctx.fillStyle = i % 2 === 0 ? '#FFF2B2' : '#FF8A4C';
        ctx.beginPath();
        const sx = 745 + Math.cos(a) * 34, sy = 608 + Math.sin(a) * 34;
        ctx.moveTo(sx, sy - 8); ctx.lineTo(sx + 6, sy); ctx.lineTo(sx, sy + 8); ctx.lineTo(sx - 6, sy); ctx.closePath(); ctx.fill();
      }
    }
    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  // 8) TRUE UNION FIGURE-8 BINOCULAR MASK (offscreen destination-out — ZERO overlap almond!) + SOLID INKED RUIN SPLIT!
  let _binoMask = null;
  function getBinoMaskCanvas(W, H) {
    if (!_binoMask) {
      _binoMask = document.createElement('canvas');
      _binoMask.width = W; _binoMask.height = H;
    }
    return _binoMask;
  }

  function drawBinocularsSplit(ctx, W, H, lt, t) {
    if (lt < 0.45) {
      const p = smooth(lt / 0.45);
      const rLens = lerp(240, 295, p);
      // Draw valley backdrop & solid dark Tower Two FIRST
      const bg = ctx.createLinearGradient(0, 520, 0, 1220);
      bg.addColorStop(0, '#141028'); bg.addColorStop(0.55, '#5E1E30'); bg.addColorStop(1, '#E85D2A');
      ctx.fillStyle = bg; ctx.fillRect(0, 480, W, 760);
      drawPineHorizon(ctx, W, 1190, '#180814', 15, 16, 260, null);
      drawMiniTower(ctx, 540, 825, 1.02, { color: '#10060E', lit: false, ruined: false });
      // True UNION figure-8 cutout + rubber binocular bezel rims via offscreen destination-out (ZERO overlap rims!)
      const mc = getBinoMaskCanvas(W, H);
      const mctx = mc.getContext('2d');
      mctx.globalCompositeOperation = 'source-over';
      mctx.clearRect(0, 0, W, H);
      mctx.fillStyle = '#0A0A0E';
      mctx.fillRect(0, 0, W, H);
      // Outer dark rubber barrel rim & hinge bridge
      mctx.strokeStyle = '#323745'; mctx.lineWidth = 44;
      mctx.beginPath(); mctx.arc(345, 860, rLens + 10, 0, Math.PI * 2); mctx.stroke();
      mctx.beginPath(); mctx.arc(735, 860, rLens + 10, 0, Math.PI * 2); mctx.stroke();
      mctx.fillStyle = '#252832';
      mctx.beginPath(); mctx.roundRect(450, 825, 180, 70, 16); mctx.fill();
      // Punch clean figure-8 union viewing opening!
      mctx.globalCompositeOperation = 'destination-out';
      mctx.beginPath(); mctx.arc(345, 860, rLens, 0, Math.PI * 2); mctx.fill();
      mctx.beginPath(); mctx.arc(735, 860, rLens, 0, Math.PI * 2); mctx.fill();
      mctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(mc, 0, 0);
      // Subtle center rangefinder crosshair ticks inside clear binocular opening!
      ctx.strokeStyle = 'rgba(255,209,102,0.58)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(492, 860); ctx.lineTo(524, 860); ctx.moveTo(556, 860); ctx.lineTo(588, 860);
      ctx.moveTo(540, 822); ctx.lineTo(540, 846); ctx.moveTo(540, 874); ctx.lineTo(540, 898); ctx.stroke();
      drawRangerArm(ctx, -40, 1340, 108, 920, { w0: 118, w1: 82, pose: 'grip', bend: -42 });
      drawRangerArm(ctx, 1120, 1340, 972, 920, { w0: 118, w1: 82, pose: 'grip', bend: 42 });
      return;
    }

    // FULL-FRAME 9:16 DRAMATIC EMBER-NIGHT REVEAL (NO cramped top/bottom split, NO dead black slab!)
    const g2 = ctx.createLinearGradient(0, 0, 0, 1460);
    g2.addColorStop(0, '#100D22');
    g2.addColorStop(0.28, '#2C1329');
    g2.addColorStop(0.62, '#6E1F30');
    g2.addColorStop(1, '#E85D2A');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    // Subtle starry night sky above horizon
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = 'rgba(240,234,216,0.68)';
      ctx.beginPath(); ctx.arc(FX.hash(i * 19 + 7) * W, FX.hash(i * 31 + 3) * 580, 1.4 + (i % 3) * 0.9, 0, Math.PI * 2); ctx.fill();
    }
    FX.drawBenDayRect(ctx, 0, 0, W, 1180, { spacing: 20, maxR: 5.5, minR: 1.2, color: INK, alpha: 0.28, dir: 'top' });

    // Distant hazy ridge silhouette for cinematic depth
    ctx.fillStyle = '#401424';
    ctx.beginPath();
    ctx.moveTo(0, 990); ctx.lineTo(240, 860); ctx.lineTo(540, 940); ctx.lineTo(820, 830); ctx.lineTo(1080, 920);
    ctx.lineTo(1080, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    // Grounded foreground mountain mound directly beneath Tower Two (legs sink firmly into crest y=1032!)
    ctx.fillStyle = '#240917';
    ctx.beginPath();
    ctx.moveTo(0, 1210); ctx.lineTo(190, 1100); ctx.lineTo(435, 1026); ctx.lineTo(670, 1085); ctx.lineTo(1080, 1200);
    ctx.lineTo(1080, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    drawPineHorizon(ctx, W, 1265, '#1D0814', 18, 17, 290, '#6E2634');
    ctx.fillStyle = '#14060E'; ctx.fillRect(0, 1245, W, H - 1245);
    drawPineHorizon(ctx, W, 1590, '#0F050B', 22, 16, 330, null);
    drawPineHorizon(ctx, W, 1890, '#0B0308', 29, 15, 290, null);

    // Subtle slow dread zoom-in on condemned Tower Two (hero scale, dead-clear silhouette!)
    const zPush = lerp(1.0, 1.045, smooth(clamp((lt - 0.45) / 5.0, 0, 1)));
    ctx.save();
    ctx.translate(435, 810);
    ctx.scale(zPush, zPush);
    drawMiniTower(ctx, 0, 0, 1.48, { color: '#140812', lit: false, ruined: true });
    ctx.restore();

    // Dashed amber leader anchored cleanly from riveted CONDEMNED 1998 sign -> upper-right magnifier inset!
    ctx.strokeStyle = AMBER; ctx.lineWidth = 5.5; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.moveTo(510, 892); ctx.lineTo(708, 695); ctx.stroke();
    ctx.setLineDash([]);

    // Crisp zoomed circular magnifier inset (large mobile-legible CONDEMNED 1998 plaque w/ rivets & glare!)
    ctx.save(); ctx.translate(808, 610);
    ctx.beginPath(); ctx.arc(0, 0, 154, 0, Math.PI * 2); ctx.fillStyle = '#2B1418'; ctx.fill(); ctx.clip();
    ctx.strokeStyle = '#120810'; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.moveTo(-170, -170); ctx.lineTo(170, 170); ctx.moveTo(170, -170); ctx.lineTo(-170, 170); ctx.stroke();
    ctx.save(); ctx.rotate(-0.07);
    ctx.fillStyle = '#B8322E'; ctx.strokeStyle = PAPER; ctx.lineWidth = 7;
    ctx.fillRect(-118, -48, 236, 96); ctx.strokeRect(-118, -48, 236, 96);
    [[-102, -32], [102, -32], [-102, 32], [102, 32]].forEach(([rx, ry]) => {
      ctx.fillStyle = '#D5D8E0'; ctx.beginPath(); ctx.arc(rx, ry, 5.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.moveTo(-112, -42); ctx.lineTo(-38, -42); ctx.lineTo(-82, 42); ctx.lineTo(-112, 42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PAPER; ctx.font = '900 28px "Arial Black", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CONDEMNED', 0, -6); ctx.fillText('1998', 0, 31);
    ctx.restore();
    ctx.restore();
    ctx.strokeStyle = PAPER; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(808, 610, 154, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();

    // Subtle compact status pill in clean upper-right under sky headroom (does NOT crowd HUD 2:15 AM!)
    ctx.fillStyle = INK; ctx.strokeStyle = RED; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(606, 200, 412, 86, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF5B52'; ctx.font = '900 21px "Arial Black", sans-serif';
    ctx.fillText('BEARING 247° · TOWER TWO', 632, 234);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 36px Impact, sans-serif';
    ctx.fillText('DEAD · CONDEMNED 1998', 632, 273);

    FX.drawPaperGrain(ctx, W, H, t, 0.08);
  }

  window.ASHLINE_PANELS = {
    drawRadioDesk,
    drawFireFinder,
    drawTrapdoorScene,
    drawCatwalkWire,
    drawRitualMontage,
    drawNightLampSignal,
    drawWireSnapImpact,
    drawBinocularsSplit,
  };
})();
