// Reusable Spider-Verse Comic-Book FX & Cadence Library (Canvas2D, offline file:// safe)
// Provides the visceral printed-comic textures, variable framerates, smears, 3-tone impact flashes,
// CMY gutter-crossing SFX lettering, line boil, Ben-Day ramps, and physical prop wipes.
(function () {
  // Deterministic PRNG for zero-flicker reproducible renders across parallel workers
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // Variable framerate cadence helper: 1=onOnes (24fps), 2=onTwos (12fps), 3=onThrees (8fps), 4=onFours (6fps)
  function stepTime(t, cadence = 2, fps = 24) {
    const rate = fps / Math.max(1, cadence);
    return Math.floor(t * rate) / rate;
  }

  // Bold angled Ben-Day dot ramp rect (prints visible graphic comic halftone gradient inside any 2D panel!)
  function drawBenDayRect(ctx, x, y, w, h, opts = {}) {
    const spacing = opts.spacing ?? 18;
    const color = opts.color ?? '#0E0F14';
    const maxR = opts.maxR ?? 6.2;
    const minR = opts.minR ?? 1.2;
    const dir = opts.dir ?? 'bottom'; // 'bottom' | 'top' | 'left' | 'right' | 'radial'
    const alpha = opts.alpha ?? 0.34;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = color; ctx.globalAlpha = alpha;
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const maxDist = Math.hypot(w * 0.5, h * 0.5);
    let row = 0;
    for (let gy = y - spacing; gy <= y + h + spacing; gy += spacing * 0.866) {
      const off = (row % 2) * spacing * 0.5;
      for (let gx = x - spacing + off; gx <= x + w + spacing; gx += spacing) {
        let k = 0.5;
        if (dir === 'bottom') k = (gy - y) / Math.max(1, h);
        else if (dir === 'top') k = 1 - (gy - y) / Math.max(1, h);
        else if (dir === 'left') k = 1 - (gx - x) / Math.max(1, w);
        else if (dir === 'right') k = (gx - x) / Math.max(1, w);
        else if (dir === 'radial') k = Math.hypot(gx - cx, gy - cy) / Math.max(1, maxDist);
        k = Math.max(0, Math.min(1, k));
        const r = minR + (maxR - minR) * k;
        if (r > 0.6) {
          ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
        }
      }
      row++;
    }
    ctx.restore();
  }

  // Deterministic hand-drawn line boil (jitter polyline segments onThrees so held shots feel inked!)
  function boilPolyline(ctx, pts, t, opts = {}) {
    const seed = opts.seed ?? 1;
    const amp = opts.amp ?? 1.8;
    const step = opts.cadence ?? 3;
    const frame = Math.floor(stepTime(t, step) * 24);
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = (hash(seed * 31 + i * 7 + frame * 13) - 0.5) * 2 * amp;
      const jy = (hash(seed * 47 + i * 11 + frame * 17) - 0.5) * 2 * amp;
      if (i === 0) ctx.moveTo(x + jx, y + jy);
      else ctx.lineTo(x + jx, y + jy);
    });
    if (opts.closed) ctx.closePath();
    if (opts.fill) { ctx.fillStyle = opts.fill; ctx.fill(); }
    ctx.strokeStyle = opts.color ?? '#0E0F14';
    ctx.lineWidth = opts.lineWidth ?? 8;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Directional 1-2 frame ink smear arc replacing soft digital motion blur!
  function drawSmearArc(ctx, x1, y1, x2, y2, opts = {}) {
    const mx = (x1 + x2) * 0.5 + (opts.curveX ?? 0);
    const my = (y1 + y2) * 0.5 + (opts.curveY ?? -40);
    const w = opts.width ?? 44;
    const color = opts.color ?? '#F0EAD8';
    const outline = opts.outline ?? '#0E0F14';
    const lines = opts.speedLines ?? 5;
    ctx.save();
    ctx.lineCap = 'round';
    // Outer ink swoosh
    ctx.strokeStyle = outline; ctx.lineWidth = w + 14;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
    // Bright smear body
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
    // Sharp dry-brush inner ink speed streaks
    ctx.strokeStyle = outline; ctx.lineWidth = 4;
    for (let i = 0; i < lines; i++) {
      const off = (i - (lines - 1) * 0.5) * (w / lines) * 0.9;
      ctx.beginPath();
      ctx.moveTo(x1 + off * 0.4, y1 + off);
      ctx.quadraticCurveTo(mx + off * 0.2, my + off, x2 + off * 0.3, y2 + off);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Spider-Verse EXACT 3-to-5 frame posterized coral/ink/mint impact flash (verified in peter_impact_flash.jpg!)
  function drawImpactFrame3(ctx, w, h, frameIdx, drawSilhouetteFn, opts = {}) {
    const coral = opts.coral ?? '#E8746D';
    const ink = opts.ink ?? '#0E0F14';
    const mint = opts.mint ?? '#2BD98A';
    const yellow = opts.yellow ?? '#FFD166';
    const cx = opts.cx ?? w * 0.5;
    const cy = opts.cy ?? h * 0.46;

    ctx.save();
    // Frame 0: sharp coral background + diagonal Ben-Day halftone + radial angular wedges
    ctx.fillStyle = frameIdx === 0 ? '#F0EAD8' : coral;
    ctx.fillRect(0, 0, w, h);
    drawBenDayRect(ctx, 0, 0, w, h, { spacing: 20, maxR: 7.4, minR: 1.5, color: ink, alpha: 0.52, dir: 'radial' });

    // Jagged ink wedge bursts radiating from impact point
    const spikes = 16;
    for (let i = 0; i < spikes; i++) {
      const a = (i / spikes) * Math.PI * 2 + frameIdx * 0.14;
      const r0 = 120 + (hash(i + frameIdx * 5) * 90);
      const r1 = 820 + (hash(i * 3) * 420);
      const hw = 0.04 + hash(i * 9) * 0.05;
      ctx.fillStyle = i % 3 === 0 ? mint : (i % 5 === 0 ? yellow : ink);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a - hw) * r1, cy + Math.sin(a - hw) * r1);
      ctx.lineTo(cx + Math.cos(a + hw) * r1, cy + Math.sin(a + hw) * r1);
      ctx.closePath(); ctx.fill();
    }

    if (typeof drawSilhouetteFn === 'function') {
      drawSilhouetteFn(ctx, { ink, mint, yellow, coral, frameIdx });
    }
    ctx.restore();
  }

  // Cracked radial ink shockwaves behind head/prop impact (verified in peter_triptych_bonk.jpg!)
  function drawInkCracks(ctx, cx, cy, r = 210, seed = 7, count = 9, color = '#0E0F14') {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (hash(seed + i) - 0.5) * 0.35;
      ctx.lineWidth = 5 + hash(seed + i * 3) * 6;
      ctx.beginPath();
      let x = cx + Math.cos(a) * (r * 0.25);
      let y = cy + Math.sin(a) * (r * 0.25);
      ctx.moveTo(x, y);
      for (let s = 1; s <= 3; s++) {
        const len = r * (0.28 + s * 0.22);
        const jit = (hash(seed * 19 + i * 7 + s * 11) - 0.5) * 0.28;
        x = cx + Math.cos(a + jit) * len;
        y = cy + Math.sin(a + jit) * len;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Slanted CMY-split hand-lettered comic SFX word (designed to CROSS panel gutters!)
  function drawCmyText(ctx, text, x, y, opts = {}) {
    const size = opts.size ?? 128;
    const rot = opts.rot ?? -0.14;
    const split = opts.split ?? 11;
    const fill = opts.fill ?? '#FFD166';
    const font = opts.font ?? `900 ${size}px Impact, 'Arial Black', sans-serif`;
    const strokeW = opts.strokeW ?? Math.round(size * 0.14);

    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // Magenta plate left, Cyan plate right (authentic offset comic print!)
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = '#FF1E8E'; ctx.fillText(text, -split, -split * 0.25);
    ctx.fillStyle = '#00E5FF'; ctx.fillText(text, split, split * 0.25);
    ctx.globalAlpha = 1.0;

    // Hard ink drop shadow + thick ink outline + pop fill
    ctx.fillStyle = '#0E0F14'; ctx.fillText(text, 7, 10);
    ctx.strokeStyle = '#0E0F14'; ctx.lineWidth = strokeW; ctx.strokeText(text, 0, 0);
    ctx.fillStyle = fill; ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Crisp comic paper/film tooth grain overlay animated onThrees
  function drawPaperGrain(ctx, w, h, t, alpha = 0.08) {
    const frame = Math.floor(stepTime(t, 3) * 24);
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 240; i++) {
      const gx = hash(i * 19 + frame * 37) * w;
      const gy = hash(i * 29 + frame * 53) * h;
      const r = 1 + hash(i * 41 + frame) * 2.2;
      ctx.fillStyle = i % 3 === 0 ? '#F0EAD8' : '#0E0F14';
      ctx.fillRect(gx, gy, r, r);
    }
    ctx.restore();
  }

  // Instant comic split gutter (white-bordered thick crisp divider)
  function drawSplitGutter(ctx, w, h, opts = {}) {
    const x = opts.x ?? w * 0.5;
    const tilt = opts.tilt ?? 85;
    const gw = opts.gutterW ?? 22;
    ctx.save();
    ctx.fillStyle = opts.color ?? '#F0EAD8';
    ctx.strokeStyle = '#0E0F14';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x - tilt - gw * 0.5, -20);
    ctx.lineTo(x - tilt + gw * 0.5, -20);
    ctx.lineTo(x + tilt + gw * 0.5, h + 20);
    ctx.lineTo(x + tilt - gw * 0.5, h + 20);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Physical story prop wipe sweeping cleanly across lens (replaces repetitive flat wipe bar!)
  function drawPropWipe(ctx, w, h, p, opts = {}) {
    const x = (1 - p) * (w + 900) - 450;
    ctx.save();
    ctx.translate(x, h * 0.5); ctx.rotate(opts.rot ?? -0.14);
    ctx.fillStyle = opts.color ?? '#D8A84E';
    ctx.beginPath(); ctx.roundRect(-240, -1200, 480, 2400, 22); ctx.fill();
    ctx.lineWidth = 18; ctx.strokeStyle = '#0E0F14'; ctx.stroke();
    drawBenDayRect(ctx, -220, -1100, 440, 2200, { spacing: 24, maxR: 5.5, minR: 1.5, color: '#0E0F14', alpha: 0.20, dir: 'left' });
    if (opts.label) {
      ctx.rotate(Math.PI * 0.5);
      ctx.fillStyle = '#0E0F14'; ctx.font = '900 132px Impact, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(opts.label, 0, 0);
    }
    ctx.restore();
  }

  window.ComicFX = {
    hash,
    stepTime,
    drawBenDayRect,
    boilPolyline,
    drawSmearArc,
    drawImpactFrame3,
    drawInkCracks,
    drawCmyText,
    drawPaperGrain,
    drawSplitGutter,
    drawPropWipe,
  };
})();
