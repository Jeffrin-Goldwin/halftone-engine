// Platform Zero Night 1 v3 — Full-Frame 1080x1920 Living Comic-Book Halftone Panels
// Eliminates static document walls, floating UI badges, self-moving props, and disconnected close-ups.
// Locked palette: Ink #101116 | Navy #172338 | Cold Blue #526D83 | Concrete #B8B2A4 | Amber #D99A42 | Red #C83B35 | Pale #D8E0D9
(function () {
  const C = {
    ink: '#101116',
    navy: '#172338',
    cold: '#526D83',
    concrete: '#B8B2A4',
    tileDark: '#6A6962',
    tileMid: '#9B968A',
    amber: '#D99A42',
    red: '#C83B35',
    redBright: '#FF5952',
    pale: '#D8E0D9',
    crt: '#6EE2A2',
    crtBg: '#0E241C',
    jacket: '#24354C',
    jacketShade: '#162231',
    skin: '#C89B7B',
    skinShade: '#966D50',
    brass: '#CFA24E',
    brassDark: '#7C5D24',
  };

  function makeHalftone(ctx, color = 'rgba(16,17,22,0.34)', sp = 12, r = 3.0) {
    const p = document.createElement('canvas');
    p.width = sp * 2; p.height = sp * 2;
    const pc = p.getContext('2d');
    pc.fillStyle = color;
    for (const [x, y] of [[sp * 0.5, sp * 0.5], [sp * 1.5, sp * 1.5]]) {
      pc.beginPath(); pc.arc(x, y, r, 0, Math.PI * 2); pc.fill();
    }
    return ctx.createPattern(p, 'repeat');
  }

  function ink(ctx, w = 8) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = C.ink; ctx.lineWidth = w; ctx.stroke();
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  function drawTileWall(ctx, w, h, ox = 0, oy = 0, base = '#5D615C', grout = 'rgba(16,17,22,0.32)') {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = grout; ctx.lineWidth = 3;
    const tw = 96, th = 58;
    for (let y = (oy % th) - th; y < h + th; y += th) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      const stagger = (Math.floor((y - oy) / th) % 2) * (tw * 0.5);
      for (let x = ((ox + stagger) % tw) - tw; x < w + tw; x += tw) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + th); ctx.stroke();
      }
    }
  }

  function drawComicFrame(ctx, w, h) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 32; ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.strokeStyle = 'rgba(216,224,217,0.16)'; ctx.lineWidth = 4; ctx.strokeRect(36, 36, w - 72, h - 72);
  }

  // ===== N1_02: NOAH ARRIVAL + PHYSICALLY CLIPPED "NOAH VALE" BADGE =====
  function drawNoahBadgeArrival(ctx, w, h, lt) {
    const k = smooth(clamp(lt / 3.8, 0, 1));
    // Vertical camera drift from jacket chest ID badge up toward Noah's tired eyes!
    const panY = lerp(-120, 45, k);
    const scale = lerp(1.22, 1.06, k);

    ctx.fillStyle = C.navy; ctx.fillRect(0, 0, w, h);
    drawTileWall(ctx, w, h, -20, panY * 0.3, '#3D4652', 'rgba(16,17,22,0.4)');
    // Iron turnstile/station gate silhouette casting halftone stripes
    for (let x = 80; x < w; x += 130) {
      ctx.fillStyle = '#1B222C'; ctx.fillRect(x, 0, 38, h); ink(ctx, 8);
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.38)', 14, 3.6);
    ctx.fillRect(0, 0, w, h);

    // Mr. Rook emerging in blurred dark background shoulder on right!
    const rookIn = smooth(clamp((lt - 0.8) / 1.8, 0, 1));
    ctx.save();
    ctx.translate(lerp(940, 770, rookIn), 780 + panY * 0.5);
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = '#1C1B1E';
    ctx.beginPath(); ctx.ellipse(0, -190, 92, 108, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 9);
    ctx.beginPath(); ctx.moveTo(-210, 480); ctx.quadraticCurveTo(-185, -40, 0, -68); ctx.quadraticCurveTo(185, -40, 210, 480); ctx.closePath(); ctx.fill(); ink(ctx, 10);
    // Warm sodium rim on Rook's cheek/shoulder
    ctx.strokeStyle = C.amber; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-40, -190, 62, 2.2, 4.1); ctx.stroke();
    ctx.restore();

    // Foreground Noah Vale torso + head (matching approved design — proper comic proportions!)
    ctx.save();
    ctx.translate(w * 0.44, h * 0.56 + panY * 0.45 + Math.sin(lt * 2.2) * 4);
    ctx.scale(scale * 0.96, scale * 0.96);

    // Squared-off comic slate-navy utility jacket shoulders & arms
    ctx.fillStyle = C.jacket;
    ctx.beginPath();
    ctx.moveTo(-250, 560); ctx.lineTo(-240, 20); ctx.quadraticCurveTo(-228, -75, -130, -90);
    ctx.lineTo(130, -90); ctx.quadraticCurveTo(228, -75, 240, 20); ctx.lineTo(250, 560);
    ctx.closePath(); ctx.fill(); ink(ctx, 11);
    // Sleeve seam lines
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-165, 35); ctx.lineTo(-175, 520); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(165, 35); ctx.lineTo(175, 520); ctx.stroke();
    // Neck!
    ctx.fillStyle = C.skinShade;
    ctx.fillRect(-38, -148, 76, 68); ink(ctx, 8);
    // Inner dark shirt + jacket zipper
    ctx.fillStyle = '#141A24';
    ctx.beginPath(); ctx.moveTo(-48, -90); ctx.lineTo(48, -90); ctx.lineTo(30, 420); ctx.lineTo(-30, 420); ctx.closePath(); ctx.fill(); ink(ctx, 7);
    // High utility collar
    ctx.fillStyle = C.jacketShade;
    ctx.beginPath(); ctx.moveTo(-115, -90); ctx.lineTo(-68, -155); ctx.lineTo(-28, -88); ctx.closePath(); ctx.fill(); ink(ctx, 8);
    ctx.beginPath(); ctx.moveTo(115, -90); ctx.lineTo(68, -155); ctx.lineTo(28, -88); ctx.closePath(); ctx.fill(); ink(ctx, 8);
    // Left chest pocket + PHYSICALLY CLIPPED "NOAH VALE" ID BADGE (clearly above caption bar!)
    ctx.fillStyle = C.jacketShade;
    ctx.fillRect(54, 18, 138, 140); ink(ctx, 7);
    ctx.save();
    ctx.translate(122, 40); ctx.rotate(0.05 + Math.sin(lt * 2.4) * 0.016);
    ctx.fillStyle = '#7D8790'; ctx.fillRect(-18, -42, 36, 24); ink(ctx, 5);
    ctx.fillStyle = C.pale;
    ctx.beginPath(); ctx.roundRect(-84, -22, 168, 122, 10); ctx.fill(); ink(ctx, 7);
    ctx.fillStyle = C.red; ctx.fillRect(-77, -15, 154, 22);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 13px Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MERIDIAN TRANSIT', 0, 1);
    ctx.fillStyle = C.ink; ctx.font = '900 28px Impact, Arial Black, sans-serif';
    ctx.fillText('NOAH VALE', 0, 48);
    ctx.fillStyle = C.cold; ctx.font = '900 13px Arial Black, sans-serif';
    ctx.fillText('OPERATOR · #047', 0, 76);
    if (lt < 1.8) {
      const gx = lerp(-100, 100, lt / 1.8);
      ctx.fillStyle = 'rgba(217,154,66,0.45)';
      ctx.fillRect(gx, -19, 24, 114);
    }
    ctx.restore();

    // Properly scaled Noah head (2.05x!)
    ctx.save();
    ctx.translate(0, -255);
    ctx.scale(2.05, 2.05);
    if (window.PZ_RIGS?.drawNoahHead) {
      window.PZ_RIGS.drawNoahHead(ctx, {
        yaw: lerp(0.14, 0.28, smooth(clamp((lt - 1.2) / 1.4, 0, 1))),
        lookX: lerp(0.15, 0.55, smooth(clamp((lt - 1.0) / 1.0, 0, 1))),
        lookY: lerp(0.50, -0.08, smooth(clamp((lt - 0.8) / 1.0, 0, 1))),
        blink: (lt > 1.8 && lt < 1.94) ? 1 : 0,
        brow: -0.35, mouth: 'tight',
      });
    }
    ctx.restore();
    ctx.restore();
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_05: 1998 ABANDONED PLATFORM — "7 VANISHED. NO BODIES. NO TRACE." =====
  function draw1998AbandonedPanel(ctx, w, h, lt) {
    const panX = lerp(60, -260, smooth(clamp(lt / 5.8, 0, 1)));
    ctx.fillStyle = '#121926'; ctx.fillRect(0, 0, w, h);
    drawTileWall(ctx, w, h, panX, 0, '#4E534F', 'rgba(16,17,22,0.42)');
    // Cold ceiling pool flicker
    const flick = Math.sin(lt * 19) > 0.82 ? 0.14 : 0.32;
    const pool = ctx.createRadialGradient(w * 0.52, 220, 40, w * 0.52, 760, 760);
    pool.addColorStop(0, `rgba(216,224,217,${flick})`); pool.addColorStop(1, 'rgba(16,17,22,0)');
    ctx.fillStyle = pool; ctx.fillRect(0, 0, w, h);

    // Cracked tile seams (left wall only, never slicing poster #2!)
    ctx.save(); ctx.translate(panX, 0);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(110, 410); ctx.lineTo(148, 540); ctx.lineTo(126, 670); ctx.stroke();

    // Torn "1998 · CLOSED" & faded missing-passenger poster silhouettes (NO garbled text!)
    for (let i = 0; i < 7; i++) {
      const px = 210 + i * 116;
      const py = 540 + (i % 2) * 32;
      ctx.save(); ctx.translate(px, py); ctx.rotate((i - 3) * 0.04);
      ctx.fillStyle = '#CFC7B0'; ctx.fillRect(-44, -62, 88, 124); ink(ctx, 6);
      // Missing silhouette portrait
      ctx.fillStyle = '#2A2F38';
      ctx.beginPath(); ctx.arc(0, -14, 18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-24, 10, 48, 36, 10); ctx.fill();
      ctx.fillStyle = C.red; ctx.fillRect(-38, -54, 76, 14);
      ctx.restore();
    }
    // Dusty abandoned platform bench
    ctx.fillStyle = '#3F342C'; ctx.fillRect(180, 960, 820, 46); ink(ctx, 10);
    ctx.fillStyle = '#29221C'; ctx.fillRect(220, 1006, 36, 160); ink(ctx, 8);
    ctx.fillRect(920, 1006, 36, 160); ink(ctx, 8);
    // Floor slab + dust
    ctx.fillStyle = '#2A3038'; ctx.fillRect(-100, 1140, 1600, 780); ink(ctx, 12);
    ctx.restore();

    // Fluttering faded yellow "1998" caution tape across foreground!
    const sway = Math.sin(lt * 2.5) * 18;
    ctx.save();
    ctx.fillStyle = C.amber;
    ctx.beginPath();
    ctx.moveTo(-20, 845); ctx.quadraticCurveTo(w * 0.5, 895 + sway, w + 20, 815);
    ctx.lineTo(w + 20, 875); ctx.quadraticCurveTo(w * 0.5, 955 + sway, -20, 905);
    ctx.closePath(); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = C.ink; ctx.font = '900 34px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    for (let tx = 140; tx < w + 80; tx += 290) {
      ctx.save(); ctx.translate(tx, 895 + sway * 0.55); ctx.rotate(-0.04);
      ctx.fillText('CLOSED · 1998', 0, 12);
      ctx.restore();
    }
    ctx.restore();

    // Stamp badge cleanly below HUD (no collision!)
    ctx.fillStyle = C.red; ctx.fillRect(w / 2 - 220, 428, 440, 56); ink(ctx, 7);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('7 VANISHED · NO TRACE', w / 2, 467);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.2); ctx.fillRect(0, 0, w, h);
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_08: RULE 1 LIVE — RATTLING GATE 4 =====
  function drawRule1GateLive(ctx, w, h, lt, t) {
    const rattle = (lt > 1.2 && lt < 2.2) ? Math.sin(t * 58) * 7 : 0;
    ctx.fillStyle = C.navy; ctx.fillRect(0, 0, w, h);
    // Cold diagonal light shaft from station platform behind bars
    ctx.fillStyle = 'rgba(82,109,131,0.28)';
    ctx.beginPath(); ctx.moveTo(220, 0); ctx.lineTo(780, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.42)', 15, 3.8); ctx.fillRect(0, 0, w, h);

    // Steel gate bars rattling!
    ctx.save(); ctx.translate(rattle, 0);
    for (let x = 75; x < w; x += 128) {
      ctx.fillStyle = '#2A313A'; ctx.fillRect(x, 0, 44, h); ink(ctx, 9);
      ctx.fillStyle = C.cold; ctx.fillRect(x + 31, 0, 7, h);
    }
    ctx.fillStyle = '#1E242C'; ctx.fillRect(-20, 820, w + 40, 84); ink(ctx, 11);
    // Heavy steel chain + brass padlock
    ctx.strokeStyle = '#6D767F'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(410, 760); ctx.quadraticCurveTo(540, 860, 670, 760); ctx.stroke();
    ctx.save(); ctx.translate(w / 2, 920); ctx.rotate(rattle * 0.015);
    ctx.strokeStyle = '#8C969F'; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.arc(0, -82, 68, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.roundRect(-102, -55, 204, 174, 20); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 22, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-9, 32, 18, 42);
    ctx.restore();
    ctx.restore();
    if (rattle !== 0) {
      ctx.font = '900 76px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText('RATTLE...', w * 0.72, 745);
      ctx.fillStyle = C.amber; ctx.fillText('RATTLE...', w * 0.72, 745);
    }
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_09: RULE 2 LIVE — CORRIDOR SHADOW LAGGING BEHIND NOAH =====
  function drawRule2CorridorLive(ctx, w, h, lt, t) {
    const walkBob = Math.abs(Math.sin(lt * 5.2)) * 14;
    const stepShift = (lt * 85) % 96;
    ctx.fillStyle = '#141D2B'; ctx.fillRect(0, 0, w, h);
    drawTileWall(ctx, w, h, -stepShift, 0, '#4E534F', 'rgba(16,17,22,0.40)');
    // Overhead perspective ceiling & floor strip
    ctx.fillStyle = '#10141B'; ctx.fillRect(0, 0, w, 340); ink(ctx, 10);
    ctx.fillStyle = '#252B33'; ctx.fillRect(0, 1180, w, 740); ink(ctx, 10);
    // Overhead sodium bulbs sliding past
    for (let lx = 200 - (lt * 160) % 420; lx < w + 200; lx += 420) {
      const g = ctx.createRadialGradient(lx, 360, 10, lx, 620, 380);
      g.addColorStop(0, 'rgba(217,154,66,0.45)'); g.addColorStop(1, 'rgba(217,154,66,0)');
      ctx.fillStyle = g; ctx.fillRect(lx - 380, 320, 760, 880);
      ctx.fillStyle = C.pale; ctx.fillRect(lx - 45, 330, 90, 20); ink(ctx, 6);
    }

    // CREEPY LONG INK SHADOW looming behind Noah on the left wall (pulses on 3 footsteps!)
    const footstepPulse = Math.max(0, 1 - Math.abs(lt - 1.1) * 3, 1 - Math.abs(lt - 2.1) * 3, 1 - Math.abs(lt - 3.1) * 3);
    const sx = lerp(190, 330, smooth(clamp(lt / 4.2, 0, 1)));
    ctx.save();
    ctx.fillStyle = '#0B0C10';
    ctx.beginPath(); ctx.ellipse(sx, 595 - footstepPulse * 12, 72, 86, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx - 125, 1185); ctx.quadraticCurveTo(sx - 105, 680, sx, 660);
    ctx.quadraticCurveTo(sx + 105, 680, sx + 125, 1185);
    ctx.closePath(); ctx.fill();
    // Subtle red edge highlight when footsteps echo!
    if (footstepPulse > 0.2) {
      ctx.strokeStyle = `rgba(200,59,53,${footstepPulse * 0.65})`; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(sx + 102, 720); ctx.lineTo(sx + 118, 1160); ctx.stroke();
    }
    ctx.restore();

    // Foreground Noah walking briskly right — proper comic shoulders + scaled 1.95x head!
    ctx.save();
    ctx.translate(650, 880 - walkBob);
    ctx.fillStyle = C.jacket;
    ctx.beginPath();
    ctx.moveTo(-175, 360); ctx.lineTo(-165, -20); ctx.quadraticCurveTo(-150, -90, -85, -100);
    ctx.lineTo(85, -100); ctx.quadraticCurveTo(150, -90, 165, -20); ctx.lineTo(175, 360);
    ctx.closePath(); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = C.skinShade; ctx.fillRect(-30, -142, 60, 52); ink(ctx, 7);
    ctx.fillStyle = C.jacketShade;
    ctx.beginPath(); ctx.moveTo(-90, -100); ctx.lineTo(-48, -145); ctx.lineTo(-18, -98); ctx.closePath(); ctx.fill(); ink(ctx, 7);
    ctx.beginPath(); ctx.moveTo(90, -100); ctx.lineTo(48, -145); ctx.lineTo(18, -98); ctx.closePath(); ctx.fill(); ink(ctx, 7);
    ctx.save(); ctx.translate(0, -235); ctx.scale(1.92, 1.92);
    if (window.PZ_RIGS?.drawNoahHead) {
      window.PZ_RIGS.drawNoahHead(ctx, {
        yaw: 0.42, lookX: lerp(0.5, -0.55, smooth(clamp((lt - 1.4) / 0.8, 0, 1))),
        brow: -0.65, browAsym: 0.7, mouth: 'tight', sweat: clamp(lt / 3.0, 0, 0.9),
      });
    }
    ctx.restore();
    ctx.restore();
    if (footstepPulse > 0.25) {
      ctx.font = '900 58px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.strokeText('STEP.', sx + 35, 535);
      ctx.fillStyle = C.red; ctx.fillText('STEP.', sx + 35, 535);
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_10: RULE 3 LIVE — CEILING PA HORN & NOAH FREEZING =====
  function drawRule3PaLive(ctx, w, h, lt, t) {
    ctx.fillStyle = '#141720'; ctx.fillRect(0, 0, w, h);
    const flick = Math.sin(t * 28) > 0.15 ? 1.0 : 0.22;
    const bg = ctx.createRadialGradient(w * 0.5, 540, 30, w * 0.5, 540, 680);
    bg.addColorStop(0, `rgba(200,59,53,${0.28 * flick})`); bg.addColorStop(1, 'rgba(16,17,22,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Vintage ceiling PA horn shaking subtly with static
    const cx = w * 0.5, cy = 540;
    const sh = Math.sin(t * 46) * (flick > 0.5 ? 4 : 1);
    ctx.save(); ctx.translate(sh, 0);
    ctx.fillStyle = '#2B313A'; ctx.fillRect(cx - 26, 0, 52, cy - 110); ink(ctx, 10);
    ctx.fillStyle = '#6C7177';
    ctx.beginPath(); ctx.moveTo(cx - 60, cy - 110); ctx.lineTo(cx + 60, cy - 110); ctx.lineTo(cx + 215, cy + 90); ctx.lineTo(cx - 215, cy + 90); ctx.closePath(); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = '#171316'; ctx.beginPath(); ctx.ellipse(cx, cy + 90, 210, 58, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = flick > 0.5 ? C.red : '#421618';
    ctx.beginPath(); ctx.arc(cx, cy + 88, 36, 0, Math.PI * 2); ctx.fill();
    // Jagged comic static arcs
    ctx.strokeStyle = `rgba(226,82,76,${flick})`; ctx.lineWidth = 9;
    for (const r of [140, 210, 285]) {
      ctx.beginPath(); ctx.arc(cx, cy + 92, r, 0.35, Math.PI - 0.35); ctx.stroke();
    }
    ctx.restore();

    // Noah's blurred shoulder + back-of-head foreground, freezing & half-tilting toward horn!
    const tilt = smooth(clamp((lt - 0.8) / 0.8, 0, 1)) * -0.16;
    ctx.save(); ctx.translate(w * 0.25, 1180); ctx.rotate(tilt);
    ctx.fillStyle = C.jacketShade;
    ctx.beginPath(); ctx.moveTo(-250, 740); ctx.quadraticCurveTo(-240, 60, -40, -10); ctx.quadraticCurveTo(180, -30, 240, 740); ctx.closePath(); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = '#1D1819';
    ctx.beginPath(); ctx.ellipse(20, -120, 118, 134, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 11);
    ctx.restore();

    ctx.font = '900 68px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText('KZZZT—', w * 0.72, 815);
    ctx.fillStyle = flick > 0.5 ? C.amber : '#6D5428'; ctx.fillText('KZZZT—', w * 0.72, 815);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.32)', 14, 3.2); ctx.fillRect(0, 0, w, h);
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_11: RULE 4 LIVE — NOAH AVERTING GAZE AS DARK TRAIN RUSHES BEHIND =====
  function drawRule4ReflectionLive(ctx, w, h, lt, t) {
    ctx.fillStyle = '#121822'; ctx.fillRect(0, 0, w, h);
    // Continuous dark unlit subway cars slicing rapidly behind Noah (always visible!)
    const segW = 1320;
    const base = -((lt * 520) % segW);
    ctx.fillStyle = '#4B525A'; ctx.fillRect(0, 420, w, 580); ink(ctx, 10);
    for (const off of [base, base + segW]) {
      ctx.fillStyle = '#38414B'; ctx.fillRect(off + 18, 460, segW - 36, 480); ink(ctx, 12);
      for (let wx = off + 70; wx < off + segW - 120; wx += 235) {
        ctx.fillStyle = '#090B10'; ctx.fillRect(wx, 540, 170, 200);
        ctx.strokeStyle = C.cold; ctx.lineWidth = 5; ctx.strokeRect(wx, 540, 170, 200);
      }
      // Subtle steel door seam divider
      ctx.fillStyle = '#1E242B'; ctx.fillRect(off + segW * 0.5 - 6, 460, 12, 480);
    }
    // Halftone horizontal speed streaks
    ctx.fillStyle = 'rgba(216,224,217,0.22)';
    for (let i = 0; i < 9; i++) {
      const sy = 480 + i * 54;
      const sx = ((lt * 1300 + i * 210) % (w + 500)) - 250;
      ctx.fillRect(sx, sy, 220, 7);
    }

    // Foreground Noah deliberately turning head DOWN & AWAY — proper comic proportions!
    const turnAway = smooth(clamp((lt - 0.5) / 1.1, 0, 1));
    ctx.save(); ctx.translate(w * 0.46, 1080);
    ctx.fillStyle = C.jacket;
    ctx.beginPath();
    ctx.moveTo(-250, 720); ctx.lineTo(-235, 30); ctx.quadraticCurveTo(-215, -60, -110, -78);
    ctx.lineTo(110, -78); ctx.quadraticCurveTo(215, -60, 235, 30); ctx.lineTo(250, 720);
    ctx.closePath(); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = C.skinShade; ctx.fillRect(-36, -134, 72, 62); ink(ctx, 8);
    ctx.save(); ctx.translate(0, -230 + turnAway * 26); ctx.rotate(lerp(-0.08, 0.22, turnAway)); ctx.scale(2.15, 2.15);
    if (window.PZ_RIGS?.drawNoahHead) {
      window.PZ_RIGS.drawNoahHead(ctx, {
        yaw: lerp(-0.15, 0.48, turnAway),
        lookX: 0.45, lookY: lerp(0.0, 0.72, turnAway),
        brow: -0.75, mouth: 'tight', sweat: turnAway * 0.85,
      });
    }
    ctx.restore();
    ctx.restore();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.32)', 15, 3.4); ctx.fillRect(0, 0, w, h);
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_12: RULE 5 LIVE — CAM 4 CRT STATIC + NOAH'S HAND HESITATING =====
  function drawRule5Cam4Live(ctx, w, h, lt, t) {
    ctx.fillStyle = '#0B1410'; ctx.fillRect(0, 0, w, h);
    // Heavy retro CRT casing
    ctx.fillStyle = '#4B4F49'; ctx.beginPath(); ctx.roundRect(70, 380, w - 140, 690, 42); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = C.crtBg; ctx.beginPath(); ctx.roundRect(120, 430, w - 240, 500, 24); ctx.fill(); ink(ctx, 10);

    // Harsh red/white static burst between 1.3–2.3s!
    const staticOn = (lt > 1.2 && lt < 2.5) || Math.sin(t * 24) > 0.85;
    if (staticOn) {
      for (let i = 0; i < 160; i++) {
        const sx = 135 + ((i * 89 + Math.floor(t * 24) * 53) % (w - 300));
        const sy = 445 + ((i * 61 + Math.floor(t * 24) * 29) % 455);
        ctx.fillStyle = i % 4 === 0 ? C.redBright : C.pale;
        ctx.fillRect(sx, sy, 48, 8);
      }
    } else {
      // Empty perspective feed
      ctx.strokeStyle = 'rgba(110,226,162,0.38)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(120, 930); ctx.lineTo(w * 0.42, 600); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w - 120, 930); ctx.lineTo(w * 0.58, 600); ctx.stroke();
      ctx.fillStyle = 'rgba(110,226,162,0.16)';
      ctx.fillRect(120, 430 + ((t * 200) % 470), w - 240, 30);
    }
    // Solid header pill so static snow never eats text!
    ctx.fillStyle = C.ink; ctx.fillRect(142, 456, 515, 62);
    ctx.fillStyle = staticOn ? C.redBright : C.crt;
    ctx.font = '900 40px monospace'; ctx.textAlign = 'left';
    ctx.fillText(staticOn ? 'CAM 4 · NO SIGNAL' : 'CAM 4 · 01:00 AM', 160, 501);

    // Red warning sticker reminding viewer Rule 5 threshold
    ctx.fillStyle = C.red; ctx.fillRect(675, 456, 255, 62); ink(ctx, 6);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 24px Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NO CAM 4 > 1 AM', 802, 496);

    // Selector toggle knob + Noah's hand hovering back (NOT pressing it yet!)
    ctx.fillStyle = '#262A2D'; ctx.fillRect(360, 975, 360, 62); ink(ctx, 8);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(540, 1006, 22, 0, Math.PI * 2); ctx.fill(); ink(ctx, 6);
    const reach = lt < 1.8 ? smooth(clamp(lt / 1.3, 0, 1)) * 0.45 : 0.45 - smooth(clamp((lt - 1.8) / 1.3, 0, 1)) * 0.45;
    ctx.save(); ctx.translate(lerp(760, 610, reach), lerp(1180, 1095, reach));
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.roundRect(-42, -55, 84, 120, 26); ctx.fill(); ink(ctx, 10);
    ctx.beginPath(); ctx.roundRect(-34, -125, 30, 82, 14); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = C.jacket; ctx.fillRect(-52, 48, 120, 280); ink(ctx, 10);
    ctx.restore();
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_13: RULE 6 LIVE — 00:00 BOARD BLIP + SHUTDOWN SWITCH =====
  function drawRule6BoardLive(ctx, w, h, lt, t) {
    ctx.fillStyle = '#121822'; ctx.fillRect(0, 0, w, h);
    // Overhead departure board framed through control room observation glass!
    const blip = (lt > 1.2 && lt < 3.6);
    ctx.fillStyle = '#161A20'; ctx.fillRect(90, 420, w - 180, 320); ink(ctx, 14);
    ctx.strokeStyle = blip ? C.red : C.cold; ctx.lineWidth = 10; ctx.strokeRect(114, 444, w - 228, 272);
    ctx.fillStyle = blip ? C.redBright : C.amber;
    ctx.font = '900 132px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(blip ? '00:00' : 'TEST 6/6', w / 2, 580);
    // Glass diagonal sheen + window frame
    ctx.fillStyle = 'rgba(216,224,217,0.08)';
    ctx.beginPath(); ctx.moveTo(220, 300); ctx.lineTo(420, 300); ctx.lineTo(140, 1000); ctx.lineTo(40, 1000); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2B3038'; ctx.fillRect(0, 920, w, 1000); ink(ctx, 14);

    // Control desk SHUTDOWN red toggle switch glowing softly right foreground (generous padding!)
    ctx.fillStyle = '#1E232A'; ctx.beginPath(); ctx.roundRect(w / 2 - 200, 985, 400, 170, 20); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(w / 2 - 128, 1020, 256, 84, 16); ctx.fill(); ink(ctx, 9);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 28px Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SHUT DOWN', w / 2, 1062);
    if (blip) {
      ctx.strokeStyle = `rgba(226,82,76,${0.4 + Math.abs(Math.sin(t * 10)) * 0.5})`; ctx.lineWidth = 10;
      ctx.strokeRect(w / 2 - 140, 1008, 280, 108);
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_16: GATE 4 PADLOCK WITH NOAH'S HAND SNAPPING IT SHUT =====
  function drawGateLockWithHand(ctx, w, h, k) {
    if (window.PZ_NIGHT1_PANELS?.drawGateLockPanel) {
      window.PZ_NIGHT1_PANELS.drawGateLockPanel(ctx, w, h, k);
    }
    // Add Noah's navy-sleeved hand pressing padlock shackle closed!
    const press = smooth(clamp(k * 2.1, 0, 1));
    ctx.save();
    ctx.translate(lerp(660, 560, press), lerp(680, 820, press));
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.roundRect(-55, -20, 118, 92, 30); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = C.jacket;
    ctx.beginPath(); ctx.moveTo(45, -18); ctx.lineTo(540, -140); ctx.lineTo(540, 110); ctx.lineTo(45, 76); ctx.closePath(); ctx.fill(); ink(ctx, 11);
    ctx.restore();
  }

  // ===== N1_18: TOP-DOWN DESK LOGBOOK + HAND + BRASS KEY "0" + 12:00 AM CLOCK =====
  function drawDeskLogbookPanel(ctx, w, h, lt) {
    ctx.fillStyle = '#3E2C22'; ctx.fillRect(0, 0, w, h);
    // Warm amber desk lamp cone
    const lamp = ctx.createRadialGradient(w * 0.45, h * 0.42, 60, w * 0.5, h * 0.48, 760);
    lamp.addColorStop(0, 'rgba(217,154,66,0.42)'); lamp.addColorStop(1, 'rgba(16,17,22,0.55)');
    ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);

    // Brass key stamped "0" resting on desk clear below HUD badges!
    ctx.save(); ctx.translate(230, 520); ctx.rotate(-0.35);
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.fill(); ink(ctx, 9);
    ctx.fillStyle = C.ink; ctx.font = '900 50px Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('0', 0, 3);
    ctx.fillStyle = C.brass; ctx.fillRect(48, -14, 162, 28); ink(ctx, 8);
    ctx.fillRect(148, 14, 18, 30); ink(ctx, 7); ctx.fillRect(184, 14, 20, 42); ink(ctx, 7);
    ctx.restore();

    // Small cream desk clock showing 12:00 AM top-right!
    ctx.save(); ctx.translate(825, 420);
    ctx.fillStyle = '#4B4840'; ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = C.pale; ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.fill(); ink(ctx, 7);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -68); ctx.stroke(); // 12:00
    ctx.strokeStyle = C.red; ctx.lineWidth = 5;
    const sa = (lt * 0.4) * Math.PI * 0.25 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sa) * 76, Math.sin(sa) * 76); ctx.stroke();
    ctx.restore();

    // Yellowed open logbook center!
    ctx.save(); ctx.translate(w / 2, 825); ctx.rotate(-0.03);
    ctx.fillStyle = '#D8CFAF'; ctx.beginPath(); ctx.roundRect(-370, -245, 740, 490, 12); ctx.fill(); ink(ctx, 12);
    ctx.strokeStyle = 'rgba(23,35,56,0.20)'; ctx.lineWidth = 4;
    for (let y = -165; y < 220; y += 64) {
      ctx.beginPath(); ctx.moveTo(-335, y); ctx.lineTo(335, y); ctx.stroke();
    }
    const full = 'Night 1. Quiet.';
    const nc = Math.floor(clamp((lt - 0.15) / 1.75, 0, 1) * full.length);
    const shown = full.slice(0, nc);
    ctx.fillStyle = C.ink; ctx.font = 'italic 700 68px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(shown, -285, -35);
    ctx.fillStyle = '#4B525A'; ctx.font = 'italic 700 28px Georgia, serif';
    ctx.fillText('12:00 AM · Test Runs 6/6 Passed', -285, 130);

    // Noah's hand with inked curled fingers gripping angled pen clearly BELOW text!
    const penX = -255 + nc * 34;
    const bob = nc < full.length ? Math.sin(lt * 26) * 4 : 0;
    ctx.save(); ctx.translate(penX, 10 + bob);
    ctx.rotate(2.25);
    // Pen barrel
    ctx.fillStyle = '#1B222C'; ctx.fillRect(-9, -210, 18, 210); ink(ctx, 6);
    ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill(); ink(ctx, 5);
    // Palm & curled fingers gripping pen
    ctx.fillStyle = C.skin; ctx.beginPath(); ctx.roundRect(-42, -135, 92, 100, 28); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = C.skinShade;
    ctx.beginPath(); ctx.roundRect(-48, -98, 42, 24, 10); ctx.fill(); ink(ctx, 6);
    ctx.beginPath(); ctx.roundRect(-46, -72, 42, 24, 10); ctx.fill(); ink(ctx, 6);
    ctx.fillStyle = C.jacket; ctx.beginPath(); ctx.roundRect(-52, -295, 128, 175, 18); ctx.fill(); ink(ctx, 10);
    ctx.restore();
    ctx.restore();
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_20a: NOAH'S HAND SLAMMING RED-TIPPED OVERRIDE PASS LEVER =====
  function drawLeverSlamPanel(ctx, w, h, lt) {
    const pull = smooth(clamp((lt - 0.45) / 0.45, 0, 1));
    ctx.fillStyle = '#1A1315'; ctx.fillRect(0, 0, w, h);
    // Radial comic speed lines during slam!
    if (pull > 0.1 && pull < 0.98) {
      ctx.save(); ctx.translate(w / 2, h * 0.48);
      ctx.strokeStyle = 'rgba(217,154,66,0.45)'; ctx.lineWidth = 8;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 190, Math.sin(a) * 190); ctx.lineTo(Math.cos(a) * 650, Math.sin(a) * 650); ctx.stroke();
      }
      ctx.restore();
    }
    // Steel console slot plate w/ explicit STOP -> PASS labels
    ctx.fillStyle = '#2B3139'; ctx.beginPath(); ctx.roundRect(210, 650, 660, 380, 28); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = C.ink; ctx.fillRect(495, 700, 90, 270);
    ctx.fillStyle = C.pale; ctx.font = '900 32px Arial Black, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('STOP', 255, 750);
    ctx.fillStyle = C.amber; ctx.fillText('PASS', 255, 935);
    ctx.textAlign = 'center'; ctx.font = '900 44px Impact, Arial Black, sans-serif';
    ctx.fillText('OVERRIDE · PASS', w / 2, 1100);

    // Pivoting brass lever + red sphere knob + Noah's navy-sleeved hand gripping it!
    const knobX = w / 2;
    const knobY = lerp(520, 885, pull);
    ctx.strokeStyle = C.brass; ctx.lineWidth = 42;
    ctx.beginPath(); ctx.moveTo(w / 2, 860); ctx.lineTo(knobX, knobY); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.strokeRect(knobX - 24, Math.min(860, knobY), 48, Math.abs(860 - knobY));
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(knobX, knobY, 82, 0, Math.PI * 2); ctx.fill(); ink(ctx, 13);

    // Gripping hand + fingers + forearm!
    ctx.save(); ctx.translate(knobX, knobY);
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.roundRect(-84, -38, 174, 96, 36); ctx.fill(); ink(ctx, 11);
    for (const fx of [-58, -22, 14, 50]) {
      ctx.fillStyle = C.skinShade; ctx.beginPath(); ctx.roundRect(fx - 14, -68, 28, 62, 12); ctx.fill(); ink(ctx, 7);
    }
    ctx.fillStyle = C.jacket;
    ctx.beginPath(); ctx.moveTo(75, -45); ctx.lineTo(620, -230); ctx.lineTo(620, 90); ctx.lineTo(75, 58); ctx.closePath(); ctx.fill(); ink(ctx, 13);
    ctx.restore();

    if (pull > 0.72) {
      ctx.font = '900 108px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.strokeText('CLUNK!', w / 2, 415);
      ctx.fillStyle = C.amber; ctx.fillText('CLUNK!', w / 2, 415);
    }
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_20b: TRACK SIGNAL STAYS LOCKED EMERGENCY RED! =====
  function drawRedSignalLockPanel(ctx, w, h, lt, t) {
    ctx.fillStyle = '#0D0E14'; ctx.fillRect(0, 0, w, h);
    const pulse = 0.78 + 0.22 * Math.sin(t * 22);
    const glow = ctx.createRadialGradient(w / 2, 650, 35, w / 2, 650, 560);
    glow.addColorStop(0, `rgba(255,89,82,${0.75 * pulse})`); glow.addColorStop(0.5, 'rgba(200,59,53,0.22)'); glow.addColorStop(1, 'rgba(16,17,22,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    // Pole + twin railway signal housing
    ctx.fillStyle = '#252B33'; ctx.fillRect(w / 2 - 36, 980, 72, 960); ink(ctx, 12);
    ctx.fillStyle = '#1E232A'; ctx.beginPath(); ctx.roundRect(w / 2 - 190, 420, 380, 620, 68); ctx.fill(); ink(ctx, 16);
    // TOP RED: blazing locked ON!
    ctx.fillStyle = C.redBright; ctx.beginPath(); ctx.arc(w / 2, 610, 118, 0, Math.PI * 2); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = 'rgba(255,235,230,0.65)'; ctx.beginPath(); ctx.arc(w / 2 - 36, 575, 28, 0, Math.PI * 2); ctx.fill();
    // BOTTOM GREEN: dead black!
    ctx.fillStyle = '#141B18'; ctx.beginPath(); ctx.arc(w / 2, 875, 92, 0, Math.PI * 2); ctx.fill(); ink(ctx, 12);
    ctx.font = '900 66px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText('LOCKED RED', w / 2, 1118);
    ctx.fillStyle = C.redBright; ctx.fillText('LOCKED RED', w / 2, 1118);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.34)', 14, 3.2); ctx.fillRect(0, 0, w, h);
    drawComicFrame(ctx, w, h);
  }

  // ===== N1_21b: EMPTY DARK DRIVER'S CAB — LITERALLY PROVES "NO DRIVER." =====
  function drawEmptyCabPanel(ctx, w, h, lt, t) {
    ctx.fillStyle = '#090B10'; ctx.fillRect(0, 0, w, h);
    // Rounded steel train front silhouette framing huge driver's windshield (shifted up to clear caption bar!)
    ctx.fillStyle = '#404850'; ctx.beginPath(); ctx.roundRect(55, 385, w - 110, 820, 86); ctx.fill(); ink(ctx, 18);
    ctx.fillStyle = '#10141C'; ctx.beginPath(); ctx.roundRect(128, 485, w - 256, 495, 42); ctx.fill(); ink(ctx, 14);
    // Empty driver's chair silhouette w/ faint cold rim outline — unmistakable zero operator!
    ctx.fillStyle = '#1F2631'; ctx.beginPath(); ctx.roundRect(w * 0.56, 675, 175, 250, 24); ctx.fill(); ink(ctx, 10);
    ctx.fillRect(w * 0.59, 595, 118, 98); ink(ctx, 8);
    ctx.strokeStyle = 'rgba(82,109,131,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(w * 0.59, 595, 118, 98, 12); ctx.stroke();
    // Dead throttle lever & dim unlit dashboard
    ctx.fillStyle = '#1B2028'; ctx.fillRect(140, 880, w - 280, 92); ink(ctx, 8);
    ctx.fillStyle = '#2A333E'; ctx.fillRect(260, 822, 28, 72); ink(ctx, 6);
    const gx = lerp(180, 740, smooth(clamp(lt / 2.2, 0, 1)));
    ctx.fillStyle = 'rgba(216,224,217,0.10)';
    ctx.beginPath(); ctx.moveTo(gx, 485); ctx.lineTo(gx + 150, 485); ctx.lineTo(gx - 40, 980); ctx.lineTo(gx - 190, 980); ctx.closePath(); ctx.fill();
    // UNLIT matte-dark headlights (Rule 4: lights OFF!)
    for (const hx of [240, w - 240]) {
      ctx.fillStyle = '#181C24'; ctx.beginPath(); ctx.arc(hx, 1095, 52, 0, Math.PI * 2); ctx.fill(); ink(ctx, 12);
      ctx.strokeStyle = 'rgba(82,109,131,0.35)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(hx, 1095, 34, 3.6, 5.2); ctx.stroke();
    }
    ctx.font = '900 70px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText('NO DRIVER.', w / 2, 446);
    ctx.fillStyle = C.redBright; ctx.fillText('NO DRIVER.', w / 2, 446);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.34)', 15, 3.6); ctx.fillRect(0, 0, w, h);
    drawComicFrame(ctx, w, h);
  }

  window.PZ_V3_PANELS = {
    drawNoahBadgeArrival,
    draw1998AbandonedPanel,
    drawRule1GateLive,
    drawRule2CorridorLive,
    drawRule3PaLive,
    drawRule4ReflectionLive,
    drawRule5Cam4Live,
    drawRule6BoardLive,
    drawGateLockWithHand,
    drawDeskLogbookPanel,
    drawLeverSlamPanel,
    drawRedSignalLockPanel,
    drawEmptyCabPanel,
  };
})();
