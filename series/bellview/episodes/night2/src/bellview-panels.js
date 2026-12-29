// High-Craft 1080x1920 Living Canvas2D Comic Panels for "The Bellview" — Night 1 / 7 ("Eleven Keys")
// Locked palette: Ink #0E0F14 | Midnight #141C2B | Mahogany #4A2B20 | Blotter #C8CEB8 | Brass #D8A84E | Cyan #3CE6F0 | Red #D83A34 | Paper #DFD5B9
(function () {
  const C = {
    ink: '#0E0F14',
    midnight: '#141C2B',
    slate: '#263245',
    mahogany: '#4A2B20',
    mahogDark: '#26140F',
    blotter: '#C8CEB8',
    blotterShade: '#A2AA93',
    brass: '#D8A84E',
    brassDark: '#8C6521',
    cyan: '#3CE6F0',
    red: '#D83A34',
    redBright: '#FF5B52',
    paper: '#DFD5B9',
    skin: '#C89B7B',
    skinShade: '#946A4D',
    cuff: '#374854',
    cuffShade: '#222F38',
    cream: '#F0EAD8',
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  function ink(ctx, w = 9) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = C.ink; ctx.lineWidth = w; ctx.stroke();
  }

  function makeHalftone(ctx, color = 'rgba(14,15,20,0.28)', sp = 14, r = 3.0) {
    const p = document.createElement('canvas'); p.width = sp * 2; p.height = sp * 2;
    const pc = p.getContext('2d'); pc.fillStyle = color;
    for (const [x, y] of [[sp * 0.5, sp * 0.5], [sp * 1.5, sp * 1.5]]) {
      pc.beginPath(); pc.arc(x, y, r, 0, Math.PI * 2); pc.fill();
    }
    return ctx.createPattern(p, 'repeat');
  }

  function comicFrame(ctx, w, h) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 30; ctx.strokeRect(15, 15, w - 30, h - 30);
    ctx.strokeStyle = 'rgba(240,234,216,0.12)'; ctx.lineWidth = 4; ctx.strokeRect(34, 34, w - 68, h - 68);
  }

  function drawHandSleeve(ctx, x, y, rot, opts = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    // Slate-olive cardigan sleeve extending safely off-screen
    ctx.fillStyle = C.cuff;
    ctx.beginPath(); ctx.roundRect(opts.sleeveX ?? 48, -46, 360, 96, 18); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = C.cuffShade;
    ctx.fillRect(opts.sleeveX ?? 48, 8, 356, 38);
    // Wrist cuff rib
    ctx.fillStyle = C.cuffShade;
    ctx.beginPath(); ctx.roundRect(38, -42, 34, 88, 10); ctx.fill(); ink(ctx, 7);
    // Palm
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.roundRect(-48, -44, 98, 92, 28); ctx.fill(); ink(ctx, 9);
    // Curled fingers or pointing index
    if (opts.point) {
      ctx.fillStyle = C.skin;
      ctx.beginPath(); ctx.roundRect(-122, -26, 86, 32, 14); ctx.fill(); ink(ctx, 8);
      for (const fy of [6, 26]) {
        ctx.fillStyle = C.skinShade;
        ctx.beginPath(); ctx.roundRect(-52, fy, 42, 22, 10); ctx.fill(); ink(ctx, 6);
      }
    } else {
      for (const fy of [-34, -8, 18]) {
        ctx.fillStyle = C.skinShade;
        ctx.beginPath(); ctx.roundRect(-58, fy, 42, 24, 10); ctx.fill(); ink(ctx, 6.5);
      }
    }
    ctx.restore();
  }

  function drawBrassKey(ctx, x, y, scale, rot, tagNum, wet = false, lt = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
    if (wet) {
      // Spreading dark wet halo on lighter cream/sage blotter
      const spread = 1.0 + Math.sin(lt * 1.4) * 0.04;
      const halo = ctx.createRadialGradient(30, 8, 25, 30, 12, 180 * spread);
      halo.addColorStop(0, 'rgba(38,54,68,0.58)');
      halo.addColorStop(0.65, 'rgba(42,64,78,0.34)');
      halo.addColorStop(1, 'rgba(42,64,78,0.0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.ellipse(30, 10, 195 * spread, 92 * spread, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Tag oval with bold room number
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.ellipse(-74, 0, 62, 46, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-112, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.font = '900 38px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(tagNum, -64, 2);
    // Split ring + brass key shaft & teeth
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(-12, 0, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.arc(28, 0, 32, 0, Math.PI * 2); ctx.fill(); ink(ctx, 7);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(28, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.brass; ctx.fillRect(56, -11, 122, 22); ink(ctx, 7);
    ctx.fillRect(130, 11, 16, 28); ink(ctx, 6);
    ctx.fillRect(156, 11, 18, 40); ink(ctx, 6);
    if (wet) {
      // Crisp cyan/white raindrop speculars so wetness reads immediately on mobile!
      for (const [dx, dy, r] of [[-52, -20, 7], [22, -16, 6], [96, -4, 6], [142, 32, 5], [-92, 16, 5]]) {
        ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(dx - r * 0.3, dy - r * 0.3, r * 0.42, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawServiceBell(ctx, x, y, sc, ringPulse = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    if (ringPulse > 0.01) {
      ctx.strokeStyle = `rgba(60,230,240,${ringPulse * 0.9})`;
      ctx.lineWidth = 9 * ringPulse;
      ctx.beginPath(); ctx.arc(0, -18, 86 + (1 - ringPulse) * 145, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '900 76px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText('DING!', 10, -155);
      ctx.fillStyle = C.brass; ctx.fillText('DING!', 10, -155);
    }
    ctx.fillStyle = C.mahogDark; ctx.beginPath(); ctx.roundRect(-92, 18, 184, 34, 14); ctx.fill(); ink(ctx, 9);
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.arc(0, 20, 78, Math.PI, 0); ctx.closePath(); ctx.fill(); ink(ctx, 9);
    ctx.fillStyle = 'rgba(255,244,200,0.45)';
    ctx.beginPath(); ctx.arc(-28, -14, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.brassDark; ctx.fillRect(-14, -76, 28, 22); ink(ctx, 7);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.roundRect(-24, -84, 48, 16, 6); ctx.fill(); ink(ctx, 7);
    ctx.restore();
  }

  // ===== b02: Maren's framed MISSING photo + lapel pin + closed ledger =====
  function drawMarenPhotoPanel(ctx, w, h, lt) {
    ctx.fillStyle = C.mahogDark; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.42, h * 0.42, 40, w * 0.5, h * 0.5, 760);
    glow.addColorStop(0, 'rgba(216,168,78,0.28)'); glow.addColorStop(1, 'rgba(14,15,20,0.75)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

    // Cream/sage desk blotter bottom band
    ctx.fillStyle = C.blotter; ctx.fillRect(0, 760, w, 620); ink(ctx, 12);
    // Brass service bell edge-right (continuity from b01!)
    drawServiceBell(ctx, 935, 920, 0.92, 0);

    // Wooden desk tray + closed leather ledger on right
    ctx.save(); ctx.translate(700, 620); ctx.rotate(0.08);
    ctx.fillStyle = '#5C221E'; ctx.beginPath(); ctx.roundRect(-180, -230, 360, 460, 14); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = C.brass; ctx.fillRect(-150, -210, 32, 420); ink(ctx, 6);
    ctx.fillStyle = C.brass; ctx.font = '900 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('LEDGER', 22, -40);
    ctx.restore();

    // Wooden desk tray holding Maren's framed photo + tarnished pin
    ctx.fillStyle = '#3B2219'; ctx.beginPath(); ctx.roundRect(128, 378, 498, 705, 18); ctx.fill(); ink(ctx, 11);
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 6; ctx.strokeRect(148, 398, 458, 665);

    // Framed Maren staff photo left-center (understated noir line-art portrait, slow drift zoom!)
    const sc = lerp(0.98, 1.04, smooth(clamp(lt / 4.2, 0, 1)));
    ctx.save(); ctx.translate(378, 668); ctx.rotate(-0.04); ctx.scale(sc, sc);
    ctx.fillStyle = C.mahogany; ctx.beginPath(); ctx.roundRect(-215, -262, 430, 524, 14); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = '#C9C0AA'; ctx.fillRect(-178, -226, 356, 452); ink(ctx, 8);
    // Sepia halftone noir shading
    ctx.fillStyle = '#2B333E';
    ctx.beginPath(); ctx.moveTo(-142, 226); ctx.quadraticCurveTo(-132, 82, 0, 74); ctx.quadraticCurveTo(132, 82, 142, 226); ctx.closePath(); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = '#3B3F46'; ctx.beginPath(); ctx.arc(0, -148, 48, 0, Math.PI * 2); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = '#B89B82'; ctx.beginPath(); ctx.ellipse(0, -48, 78, 96, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 8);
    // Noir cheek shadow half
    ctx.fillStyle = 'rgba(14,15,20,0.22)'; ctx.beginPath(); ctx.ellipse(-26, -48, 52, 92, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = '#3E434C';
    ctx.beginPath(); ctx.moveTo(-84, -64); ctx.quadraticCurveTo(0, -168, 84, -64); ctx.quadraticCurveTo(32, -108, -84, -64); ctx.fill(); ink(ctx, 7);
    // Understated serious tired eyes & neutral mouth (no cartoon smiley!)
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-48, -62); ctx.lineTo(-18, -60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -60); ctx.lineTo(48, -62); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-32, -48, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(32, -48, 5, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, 8); ctx.quadraticCurveTo(0, 4, 18, 8); ctx.stroke();
    // Stamped red MISSING banner
    ctx.save(); ctx.translate(10, 128); ctx.rotate(-0.14);
    ctx.fillStyle = C.red; ctx.fillRect(-140, -34, 280, 68); ink(ctx, 8);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MISSING', 0, 2);
    ctx.restore();
    ctx.restore();

    // Tarnished brass Bellview lapel pin resting on blotter
    ctx.save(); ctx.translate(390, 1020); ctx.rotate(-0.2);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.roundRect(-78, -26, 156, 52, 10); ctx.fill(); ink(ctx, 7);
    ctx.fillStyle = C.ink; ctx.font = '900 24px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MAREN', 0, 2);
    ctx.restore();

    ctx.fillStyle = makeHalftone(ctx, 'rgba(14,15,20,0.22)', 14, 2.8); ctx.fillRect(0, 0, w, h);
    comicFrame(ctx, w, h);
  }

  // ===== b03: Brief ledger opening exposing Rules 1–4 + obliterated Rule 5 from frame 0 =====
  function drawRulesSheetBase(ctx, x, y, ww, hh, fadeOthers = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.02);
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(0, 0, ww, hh, 14); ctx.fill(); ink(ctx, 12);
    // Ruled ledger lines
    ctx.strokeStyle = 'rgba(20,28,43,0.18)'; ctx.lineWidth = 3;
    for (let ly = 110; ly < hh - 30; ly += 62) {
      ctx.beginPath(); ctx.moveTo(28, ly); ctx.lineTo(ww - 28, ly); ctx.stroke();
    }
    // Red thumbtack
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(ww * 0.5, -2, 22, 0, Math.PI * 2); ctx.fill(); ink(ctx, 7);
    ctx.fillStyle = C.ink; ctx.font = 'italic 700 46px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Bellview Desk Rules', ww * 0.5, 68);
    ctx.beginPath(); ctx.moveTo(38, 86); ctx.lineTo(ww - 38, 86); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();

    const rows = [
      '1. Lock the revolving door at midnight.',
      '2. Never call elevator on unlit floor.',
      '3. Room 407 sealed 1989. Don\'t answer.',
      '4. Count 12 brass keys at midnight.',
    ];
    ctx.textAlign = 'left'; ctx.font = 'italic 700 31px Georgia, serif';
    rows.forEach((txt, idx) => {
      ctx.globalAlpha = fadeOthers ? 0.36 : 1.0;
      ctx.fillStyle = C.ink;
      ctx.fillText(txt, 42, 152 + idx * 82);
    });
    ctx.globalAlpha = 1.0;
    // Rule 5 — heavily obliterated in opaque black ink from FRAME 0!
    ctx.fillStyle = C.red; ctx.font = '900 34px Impact, sans-serif';
    ctx.fillText('5.', 42, 492);
    ctx.fillStyle = '#6E2622'; ctx.globalAlpha = 0.25;
    ctx.font = 'italic 700 28px Georgia, serif';
    ctx.fillText('··· ···· ··· ··· ···', 92, 492);
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.roundRect(82, 456, ww - 122, 54, 8); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(82, 468); ctx.lineTo(190, 504); ctx.lineTo(310, 462); ctx.lineTo(445, 506);
    ctx.lineTo(560, 460); ctx.lineTo(680, 504); ctx.lineTo(ww - 46, 466);
    ctx.stroke();
    ctx.strokeStyle = '#7A2A24'; ctx.lineWidth = 3; ctx.globalAlpha = 0.38;
    ctx.setLineDash([12, 26]);
    ctx.beginPath(); ctx.moveTo(96, 486); ctx.lineTo(ww - 56, 480); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1.0;
    ctx.restore();
  }

  function drawLedgerOpenFlash(ctx, w, h, lt) {
    ctx.fillStyle = C.midnight; ctx.fillRect(0, 0, w, h);
    const openK = smooth(clamp(lt / 0.65, 0, 1));
    // Open leather guest ledger with visible spine crease & two-page spread
    ctx.save(); ctx.translate(w * 0.5, 760);
    ctx.fillStyle = '#5C221E'; ctx.beginPath(); ctx.roundRect(-475, -372, 950, 738, 20); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = '#CFC5A9'; ctx.fillRect(-442, -338, 884, 668); ink(ctx, 8);
    ctx.fillStyle = '#2B1612'; ctx.fillRect(-10, -366, 20, 728);
    ctx.restore();
    drawRulesSheetBase(ctx, 118, 435, 844, 600, false);
    // Open inked fingers & thumb peeling page edge cleanly
    drawHandSleeve(ctx, lerp(845, 935, openK), 975, -0.28, { point: true });
    ctx.fillStyle = makeHalftone(ctx, 'rgba(14,15,20,0.24)', 14, 2.8); ctx.fillRect(0, 0, w, h);
    comicFrame(ctx, w, h);
  }

  // ===== b04 & b09: Revolving curved-wing glass door + wet leaves + waist-height brass sliding deadbolt =====
  function drawDoorBoltPanel(ctx, w, h, lt, t, lockMode) {
    ctx.fillStyle = '#111826'; ctx.fillRect(0, 0, w, h);
    const dx = 85, dy = 382, dw = w - 170, dh = 805;
    // Revolving brass/glass center wings + curved outer enclosure arc (clipped inside frame!)
    ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
    ctx.fillStyle = '#1C2A3D'; ctx.globalAlpha = 0.72;
    ctx.fillRect(dx, dy, dw, dh); ctx.globalAlpha = 1.0;
    // Angled interior revolving glass wing planes giving 3D cylindrical depth!
    ctx.strokeStyle = 'rgba(216,168,78,0.45)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(w * 0.5, dy); ctx.lineTo(155, dy + dh); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.5, dy); ctx.lineTo(w - 155, dy + dh); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,230,240,0.22)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(w * 0.5, dy + 170, 410, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();

    // Rain streaks & subtle wet dark leaves strictly inside the glass door frame!
    ctx.strokeStyle = 'rgba(106,140,166,0.44)'; ctx.lineWidth = 4;
    for (let i = 0; i < 36; i++) {
      const rx = dx + 12 + ((i * 73 + t * 140) % (dw - 24));
      const ry = dy + 10 + ((i * 119 + t * 720) % (dh - 20));
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 16, ry + 52); ctx.stroke();
    }
    for (const [lx, ly, rot] of [[245, 515, 0.4], [790, 585, -0.7], [305, 995, 1.1]]) {
      ctx.save(); ctx.translate(lx + Math.sin(t * 1.8 + ly) * 3, ly); ctx.rotate(rot);
      ctx.fillStyle = 'rgba(43,53,41,0.78)'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
      ctx.restore();
    }
    ctx.restore();

    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 28; ctx.strokeRect(dx, dy, dw, dh);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.strokeRect(dx - 13, dy - 14, dw + 26, dh + 28);
    // Vertical brass center mullion
    ctx.fillStyle = C.brassDark; ctx.fillRect(w * 0.5 - 26, dy, 52, dh);
    ctx.beginPath(); ctx.rect(w * 0.5 - 26, dy, 52, dh); ink(ctx, 10);

    // Waist-height frame-mounted brass sliding deadbolt
    const slide = lockMode ? smooth(clamp((lt - 0.15) / 0.45, 0, 1)) : 0.0;
    ctx.fillStyle = C.mahogDark; ctx.beginPath(); ctx.roundRect(140, 695, w - 280, 195, 18); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = C.brassDark; ctx.fillRect(210, 755, 130, 76);
    ctx.beginPath(); ctx.rect(210, 755, 130, 76); ink(ctx, 8);
    const barX = lerp(520, 245, slide);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.roundRect(barX, 763, 360, 60, 14); ctx.fill(); ink(ctx, 9);
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(barX + 280, 793, 22, 0, Math.PI * 2); ctx.fill(); ink(ctx, 7);

    // Hand hovering clearly open beside knob (b04) or physically sliding deadbolt home (b09)
    const hx = lockMode ? (barX + 295) : (855 + Math.sin(t * 2.4) * 12);
    const hy = lockMode ? 800 : (840 + Math.cos(t * 2.1) * 10);
    drawHandSleeve(ctx, hx, hy, -0.18, { point: !lockMode });

    if (lockMode && slide > 0.8) {
      ctx.font = '900 104px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.strokeText('CLACK!', w * 0.44, 640);
      ctx.fillStyle = C.brass; ctx.fillText('CLACK!', w * 0.44, 640);
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(14,15,20,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    comicFrame(ctx, w, h);
  }

  // ===== b05 & b14: Semi-circular Art-Deco elevator floor dial (1–12, UNLIT BLANK PLATE, 14) =====
  function drawElevatorDialPanel(ctx, w, h, lt, t, anomalyMode) {
    ctx.fillStyle = '#141B27'; ctx.fillRect(0, 0, w, h);
    // Bronze elevator doors lower half
    ctx.fillStyle = '#2B231D'; ctx.fillRect(85, 890, w * 0.5 - 92, 950); ink(ctx, 12);
    ctx.fillStyle = '#2B231D'; ctx.fillRect(w * 0.5 + 7, 890, w * 0.5 - 92, 950); ink(ctx, 12);
    ctx.fillStyle = C.ink; ctx.fillRect(w * 0.5 - 8, 890, 16, 950);

    // Semi-circular brass dial frame
    const cx = w * 0.5, cy = 860, R = 395;
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(cx, cy, R + 32, Math.PI, 0); ctx.closePath(); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = '#181E28'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.closePath(); ctx.fill(); ink(ctx, 10);

    // Slots: 1..12, BLANK UNLIT PLATE, 14 (14 slots along arc!)
    const labels = ['1','2','3','4','5','6','7','8','9','10','11','12','','14'];
    let targetIdx = 0; // lobby (floor 1)
    if (anomalyMode) {
      // Tick past 10 -> 11 -> 12 -> STOP squarely on unlit blank plate (index 12)!
      const p = clamp(lt / 2.35, 0, 1);
      if (p < 0.25) targetIdx = 9;
      else if (p < 0.50) targetIdx = 10;
      else if (p < 0.78) targetIdx = 11;
      else targetIdx = 12;
    }

    labels.forEach((lbl, idx) => {
      const a = Math.PI + ((idx + 0.5) / labels.length) * Math.PI;
      const lx = cx + Math.cos(a) * (R - 72);
      const ly = cy + Math.sin(a) * (R - 72);
      if (lbl === '') {
        // Dark unlit blank metal plate — NEVER glows on Night 1 (forbiddenReveal: dial_blank_plate_lit)!
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + Math.PI * 0.5);
        ctx.fillStyle = '#0F1218'; ctx.fillRect(-30, -22, 60, 44);
        ctx.strokeStyle = '#3C4654'; ctx.lineWidth = 5; ctx.strokeRect(-30, -22, 60, 44);
        ctx.restore();
      } else {
        // ALL numbers 1–12 and 14 crisply lit (contrasting sharply against dark unlit blank plate!)
        ctx.fillStyle = idx === targetIdx && !anomalyMode ? C.brass : C.cream;
        ctx.font = (lbl === '12' || lbl === '14' || idx === targetIdx) ? '900 42px Impact, sans-serif' : '900 34px Impact, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(lbl, lx, ly);
      }
    });

    // Brass arrow pointer w/ onTwos shudder when halting on blank plate!
    const shudder = (anomalyMode && targetIdx === 12) ? Math.sin(Math.floor(t * 12) * 3.1) * 0.032 : 0;
    const pa = Math.PI + ((targetIdx + 0.5) / labels.length) * Math.PI + shudder;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(pa + Math.PI * 0.5);
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.moveTo(-18, 22); ctx.lineTo(0, -(R - 115)); ctx.lineTo(18, 22); ctx.closePath(); ctx.fill(); ink(ctx, 8);
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fillStyle = C.brassDark; ctx.fill(); ink(ctx, 8);
    ctx.restore();

    // Unpressed call button plate mounted squarely on the OUTER WALL FRAME beside the doors!
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.roundRect(952, 955, 86, 152, 14); ctx.fill(); ink(ctx, 9);
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(995, 1031, 24, 0, Math.PI * 2); ctx.fill(); ink(ctx, 7);

    ctx.fillStyle = makeHalftone(ctx, 'rgba(14,15,20,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    comicFrame(ctx, w, h);
  }

  // ===== b06 & b12: Switchboard bulb 407 ABOVE label strip + intercom grille + rotary phone =====
  function drawSwitchboardPhonePanel(ctx, w, h, lt, t, ringing) {
    ctx.fillStyle = C.mahogDark; ctx.fillRect(0, 0, w, h);
    // Soft background analog desk clock anchored upper-right
    ctx.save(); ctx.translate(845, 510);
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill(); ink(ctx, 6);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
    const hr = ringing ? 2.28 : 11.92, mn = ringing ? 17 : 55;
    const ha = (hr / 12) * Math.PI * 2 - Math.PI / 2;
    const ma = (mn / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ha) * 42, Math.sin(ha) * 42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ma) * 62, Math.sin(ma) * 62); ctx.stroke();
    ctx.restore();

    // Brass wall switchboard panel with bulb 407 CLEANLY ABOVE solid label strip!
    ctx.fillStyle = '#2B3038'; ctx.beginPath(); ctx.roundRect(105, 420, 560, 310, 20); ctx.fill(); ink(ctx, 12);
    const flare = ringing ? (Math.sin(t * 20) > -0.15 ? 1.0 : 0.35) : 0.0;
    if (flare > 0.2) {
      const rg = ctx.createRadialGradient(255, 520, 12, 255, 520, 220);
      rg.addColorStop(0, `rgba(255,91,82,${0.85 * flare})`); rg.addColorStop(1, 'rgba(216,58,52,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(255, 520, 220, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = flare > 0.2 ? C.redBright : '#3E1A1B';
    ctx.beginPath(); ctx.arc(255, 520, 48, 0, Math.PI * 2); ctx.fill(); ink(ctx, 9);
    // Solid label strip BELOW the bulb — wide generous padding so '407 · SEALED 1989' NEVER clips!
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.roundRect(122, 592, 314, 72, 10); ctx.fill(); ink(ctx, 7);
    ctx.fillStyle = C.ink; ctx.font = '900 25px Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('407 · SEALED 1989', 279, 628);

    // Adjacent brass wall intercom speaker grille!
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.roundRect(468, 468, 170, 205, 16); ctx.fill(); ink(ctx, 9);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    for (let gy = 498; gy <= 645; gy += 24) {
      ctx.beginPath(); ctx.moveTo(492, gy); ctx.lineTo(614, gy); ctx.stroke();
    }

    // Cream/sage desk blotter + sculpted classic black rotary desk phone w/ handset bells & coiled cord!
    ctx.fillStyle = C.blotter; ctx.fillRect(0, 815, w, 580); ink(ctx, 12);
    const rattle = ringing ? Math.sin(t * 54) * 9 : 0;
    ctx.save(); ctx.translate(w * 0.5 + rattle, 1005);
    // Coiled cord curling cleanly left
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10;
    ctx.beginPath();
    for (let ci = 0; ci < 7; ci++) {
      ctx.arc(-235 - ci * 14, 30 + (ci % 2 === 0 ? -8 : 8), 10, 0, Math.PI * 1.4);
    }
    ctx.stroke();
    // Trapezoidal sculpted 1970s phone base + cradle forks
    ctx.fillStyle = '#181C24';
    ctx.beginPath(); ctx.moveTo(-225, 125); ctx.lineTo(-175, -62); ctx.lineTo(175, -62); ctx.lineTo(225, 125); ctx.closePath(); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = '#2B323D'; ctx.fillRect(-105, -88, 28, 30); ink(ctx, 6);
    ctx.fillRect(77, -88, 28, 30); ink(ctx, 6);
    // Rotary dial wheel
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(0, 34, 72, 0, Math.PI * 2); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = '#181C24'; ctx.beginPath(); ctx.arc(0, 34, 30, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 1.7 + 0.5;
      ctx.fillStyle = '#2B3038'; ctx.beginPath(); ctx.arc(Math.cos(a) * 53, 34 + Math.sin(a) * 53, 9, 0, Math.PI * 2); ctx.fill();
    }
    // Sculpted handset (rounded earpiece + mouthpiece bells!) resting UNTOUCHED on cradle
    ctx.save(); ctx.translate(0, -108); ctx.rotate(rattle * 0.015);
    ctx.fillStyle = '#141820'; ctx.beginPath(); ctx.roundRect(-210, -28, 420, 42, 20); ctx.fill(); ink(ctx, 11);
    ctx.beginPath(); ctx.roundRect(-235, -36, 98, 72, 22); ctx.fill(); ink(ctx, 11);
    ctx.beginPath(); ctx.roundRect(137, -36, 98, 72, 22); ctx.fill(); ink(ctx, 11);
    ctx.restore();
    ctx.restore();

    if (ringing) {
      ctx.strokeStyle = C.redBright; ctx.lineWidth = 10;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.arc(w * 0.5 + side * 235, 895, 58 + (Math.sin(t * 24) * 10), side < 0 ? 2.1 : -0.9, side < 0 ? 4.2 : 1.0); ctx.stroke();
      }
      ctx.font = '900 84px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.strokeText('BRRRING!', w * 0.5, 785);
      ctx.fillStyle = C.redBright; ctx.fillText('BRRRING!', w * 0.5, 785);
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(14,15,20,0.22)', 14, 2.8); ctx.fillRect(0, 0, w, h);
    comicFrame(ctx, w, h);
  }

  // ===== b07, b10, b13: Dark mahogany 12-key brass wall (2 rows of 6; fixed '407' plaque!) =====
  function drawKeyWallPanel(ctx, w, h, lt, t, mode) {
    ctx.fillStyle = C.midnight; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.mahogDark; ctx.beginPath(); ctx.roundRect(78, 395, w - 156, 705, 22); ctx.fill(); ink(ctx, 14);
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 12; ctx.strokeRect(104, 420, w - 208, 655);

    const nums = ['101','102','103','201','202','203','301','302','303','401','402','407'];
    const cols = 6;
    const x0 = 185, dx = 142;
    const yRows = [535, 815];

    nums.forEach((n, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const kx = x0 + col * dx, ky = yRows[row];
      // Fixed wood plaque under hook (always visible even when key 407 is gone!)
      ctx.fillStyle = n === '407' ? '#5E2420' : '#3C261D';
      ctx.beginPath(); ctx.roundRect(kx - 36, ky - 56, 72, 34, 6); ctx.fill(); ink(ctx, 5);
      ctx.fillStyle = n === '407' ? C.cream : C.brass;
      ctx.font = '900 22px Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n, kx, ky - 39);

      const isMissing407 = (mode === 'missing' && n === '407');
      // Brass hook
      const hookSwing = isMissing407 ? Math.sin(t * 7.5) * 0.22 : 0;
      ctx.save(); ctx.translate(kx, ky); ctx.rotate(hookSwing);
      ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ink(ctx, 5);
      if (!isMissing407) {
        drawBrassKey(ctx, 0, 74, 0.56, Math.PI * 0.5 + (n === '407' ? 0.04 : 0), n, false, 0);
      }
      ctx.restore();
    });

    if (mode === 'count') {
      // Inked finger sweeps both rows and taps beside the twelfth hook (bottom-right) leaving '407' legible!
      const p = clamp(lt / 0.85, 0, 1);
      const fx = lerp(185, x0 + 5 * dx, smooth(p));
      const fy = p < 0.45 ? yRows[0] + 65 : yRows[1] + 92;
      drawHandSleeve(ctx, fx + 84, fy + 26, -0.22, { point: true });
      if (p > 0.72) {
        ctx.fillStyle = C.brass; ctx.beginPath(); ctx.roundRect(w * 0.5 - 150, 1118, 300, 68, 12); ctx.fill(); ink(ctx, 9);
        ctx.fillStyle = C.ink; ctx.font = '900 42px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('12 / 12 KEYS', w * 0.5, 1153);
      }
    } else if (mode === 'missing') {
      // Penlight beam held by inked hand sweeps squarely onto empty swaying hook 407!
      const hx = x0 + 5 * dx, hy = yRows[1] + 40;
      const beam = ctx.createRadialGradient(hx, hy - 12, 20, hx, hy - 12, 240);
      beam.addColorStop(0, 'rgba(216,168,78,0.48)'); beam.addColorStop(0.6, 'rgba(60,230,240,0.16)'); beam.addColorStop(1, 'rgba(14,15,20,0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.arc(hx, hy - 12, 240, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(hx + 72, hy + 190); ctx.rotate(0.72);
      ctx.fillStyle = '#2E343B'; ctx.beginPath(); ctx.roundRect(-125, -24, 155, 48, 8); ctx.fill(); ink(ctx, 8);
      ctx.fillStyle = C.brass; ctx.fillRect(-136, -28, 18, 56); ink(ctx, 6);
      ctx.restore();
      drawHandSleeve(ctx, hx + 86, hy + 205, 0.72, { point: false });
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(14,15,20,0.24)', 14, 2.8); ctx.fillRect(0, 0, w, h);
    comicFrame(ctx, w, h);
  }

  // ===== b08: Rule 5 obliterated in opaque black ink under trembling penlight =====
  function drawRule5Scratched(ctx, w, h, lt, t) {
    ctx.fillStyle = '#111622'; ctx.fillRect(0, 0, w, h);
    const sc = lerp(1.0, 1.08, smooth(clamp(lt / 3.8, 0, 1)));
    ctx.save(); ctx.translate(w * 0.5, 680); ctx.scale(sc, sc); ctx.translate(-w * 0.5, -680);
    drawRulesSheetBase(ctx, 102, 415, 876, 565, true);
    ctx.restore();

    const trX = Math.sin(Math.floor(t * 12) * 2.3) * 4;
    const trY = Math.cos(Math.floor(t * 12) * 3.1) * 3;
    const beam = ctx.createRadialGradient(480 + trX, 900 + trY, 20, 480 + trX, 900 + trY, 260);
    beam.addColorStop(0, 'rgba(216,168,78,0.44)'); beam.addColorStop(1, 'rgba(216,168,78,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.arc(480 + trX, 900 + trY, 260, 0, Math.PI * 2); ctx.fill();

    ctx.save(); ctx.translate(770 + trX, 1025 + trY); ctx.rotate(0.55);
    ctx.fillStyle = '#2E343B'; ctx.beginPath(); ctx.roundRect(-145, -24, 165, 48, 8); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = C.brass; ctx.fillRect(-162, -28, 22, 56); ink(ctx, 6);
    ctx.restore();
    drawHandSleeve(ctx, 790 + trX, 1045 + trY, 0.55, { point: false });
    comicFrame(ctx, w, h);
  }

  // ===== b11a: Banker's lamp on mahogany desk w/ beaded pull-chain -> instant cut amber to cyan moonlight! =====
  function drawRitualLampPull(ctx, w, h, lt) {
    const off = lt >= 0.45;
    ctx.fillStyle = off ? '#0F1828' : '#241B16'; ctx.fillRect(0, 0, w, h);
    if (!off) {
      const g = ctx.createRadialGradient(w * 0.5, 620, 50, w * 0.5, 760, 680);
      g.addColorStop(0, 'rgba(216,168,78,0.56)'); g.addColorStop(1, 'rgba(20,14,10,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else {
      const mg = ctx.createRadialGradient(w * 0.25, 340, 40, w * 0.4, 720, 760);
      mg.addColorStop(0, 'rgba(60,230,240,0.28)'); mg.addColorStop(1, 'rgba(14,15,20,0)');
      ctx.fillStyle = mg; ctx.fillRect(0, 0, w, h);
    }
    // Mahogany desk surface + blotter grounding the lamp!
    ctx.fillStyle = C.mahogDark; ctx.fillRect(0, 1030, w, 890);
    ctx.beginPath(); ctx.rect(0, 1030, w, 890); ink(ctx, 12);
    ctx.fillStyle = off ? '#6E7A70' : C.blotter; ctx.fillRect(100, 1030, w - 200, 175);
    ctx.beginPath(); ctx.rect(100, 1030, w - 200, 175); ink(ctx, 8);
    // Stepped sculpted brass base + stem
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.roundRect(w * 0.5 - 125, 985, 250, 52, 14); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.roundRect(w * 0.5 - 92, 950, 184, 42, 10); ctx.fill(); ink(ctx, 9);
    ctx.fillStyle = C.brass; ctx.fillRect(w * 0.5 - 22, 650, 44, 304); ink(ctx, 10);
    // Curved green glass banker's shade w/ cyan #3CE6F0 rim highlight when off!
    ctx.fillStyle = off ? '#16352B' : '#2F8A6B';
    ctx.beginPath(); ctx.roundRect(w * 0.5 - 245, 480, 490, 188, [68, 68, 26, 26]); ctx.fill(); ink(ctx, 14);
    if (off) {
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(w * 0.5 - 225, 550); ctx.quadraticCurveTo(w * 0.5 - 220, 490, w * 0.5 - 160, 486); ctx.stroke();
    }
    ctx.fillStyle = off ? '#101822' : '#FFE39C';
    ctx.fillRect(w * 0.5 - 210, 654, 420, 22); ink(ctx, 7);

    // Beaded brass pull-chain + acorn tassel + inked hand yanking down
    const yank = off ? 58 : smooth(clamp(lt / 0.45, 0, 1)) * 58;
    for (let cy = 682; cy <= 845 + yank; cy += 22) {
      ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(w * 0.5 + 115, cy, 7, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3.5);
    }
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.ellipse(w * 0.5 + 115, 868 + yank, 18, 26, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 6);
    drawHandSleeve(ctx, w * 0.5 + 150, 882 + yank, -0.1, { point: false });
    if (off) {
      ctx.font = '900 84px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.strokeText('CLICK!', w * 0.5, 430);
      ctx.fillStyle = C.cyan; ctx.fillText('CLICK!', w * 0.5, 430);
    }
    comicFrame(ctx, w, h);
  }

  // ===== b11b: Top-down open guest ledger in moonlight ("Night 1. Quiet.") =====
  function drawRitualLedgerWrite(ctx, w, h, lt) {
    ctx.fillStyle = C.mahogDark; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.blotter; ctx.fillRect(0, 320, w, 1020);
    const mg = ctx.createRadialGradient(w * 0.35, 580, 50, w * 0.5, 760, 740);
    mg.addColorStop(0, 'rgba(60,230,240,0.20)'); mg.addColorStop(1, 'rgba(14,15,20,0.42)');
    ctx.fillStyle = mg; ctx.fillRect(0, 0, w, h);

    ctx.save(); ctx.translate(w * 0.5, 770); ctx.rotate(-0.025);
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(-390, -250, 780, 500, 14); ctx.fill(); ink(ctx, 13);
    ctx.strokeStyle = 'rgba(20,28,43,0.18)'; ctx.lineWidth = 4;
    for (let y = -165; y < 220; y += 64) { ctx.beginPath(); ctx.moveTo(-355, y); ctx.lineTo(355, y); ctx.stroke(); }

    const full = 'Night 1. Quiet.';
    const nc = Math.floor(clamp((lt - 0.1) / 1.55, 0, 1) * full.length);
    ctx.fillStyle = C.ink; ctx.font = 'italic 700 72px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(full.slice(0, nc), -300, -32);
    ctx.fillStyle = '#4A525C'; ctx.font = 'italic 700 28px Georgia, serif';
    ctx.fillText('12:01 AM · 12 / 12 Keys Counted', -300, 130);

    // Fountain pen + inked fingers positioned cleanly below text line
    const penX = -275 + nc * 35;
    const bob = nc < full.length ? Math.sin(lt * 26) * 4 : 0;
    ctx.save(); ctx.translate(penX, 8 + bob); ctx.rotate(2.22);
    ctx.fillStyle = '#181C24'; ctx.fillRect(-10, -210, 20, 210); ink(ctx, 6);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(0, 28); ctx.closePath(); ctx.fill(); ink(ctx, 5);
    ctx.restore();
    drawHandSleeve(ctx, penX + 108, 108 + bob, 0.72, { point: false });
    ctx.restore();
    comicFrame(ctx, w, h);
  }

  // ===== b15 & b16: Tight 3/4 macro on cream/sage blotter — WET KEY 407 + bell + SEPARATED rotary phone & wall intercom =====
  function drawWetKey407Macro(ctx, w, h, lt, t, voiceMode) {
    ctx.fillStyle = '#141C2B'; ctx.fillRect(0, 0, w, h);
    // Wall strip above desk housing SEPARATED brass wall intercom speaker grille!
    ctx.fillStyle = '#2B3038'; ctx.fillRect(0, 240, w, 250); ink(ctx, 10);
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.roundRect(700, 286, 250, 165, 16); ctx.fill(); ink(ctx, 10);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    for (let gx = 728; gx <= 924; gx += 24) {
      ctx.beginPath(); ctx.moveTo(gx, 312); ctx.lineTo(gx, 426); ctx.stroke();
    }
    if (voiceMode) {
      for (let i = 0; i < 4; i++) {
        const p = ((lt * 2.1 + i * 0.25) % 1.0);
        ctx.strokeStyle = `rgba(216,58,52,${(1 - p) * 0.92})`; ctx.lineWidth = 9 * (1 - p * 0.45);
        ctx.beginPath(); ctx.arc(825, 448, 52 + p * 185, 0.3, Math.PI - 0.3); ctx.stroke();
      }
    }

    // Cream/sage desk blotter clearly BELOW wall strip for crisp mobile key contrast!
    ctx.fillStyle = C.blotter; ctx.beginPath(); ctx.roundRect(28, 495, w - 56, 695, 22); ctx.fill(); ink(ctx, 14);
    const mg = ctx.createRadialGradient(w * 0.40, 815, 40, w * 0.45, 815, 620);
    mg.addColorStop(0, 'rgba(60,230,240,0.22)'); mg.addColorStop(1, 'rgba(14,15,20,0.34)');
    ctx.fillStyle = mg; ctx.fillRect(28, 495, w - 56, 695);

    // Brass service bell upper-left (rings ONCE in dead silence during b15!)
    const ringPulse = (!voiceMode && lt >= 2.2 && lt < 3.5) ? (1 - (lt - 2.2) / 1.3) : 0;
    drawServiceBell(ctx, 235, 675, 0.96, ringPulse);

    // Sculpted silent rotary phone edge-right clearly separated from wall intercom above!
    ctx.save(); ctx.translate(935, 885);
    ctx.fillStyle = '#181C24';
    ctx.beginPath(); ctx.moveTo(-120, 125); ctx.lineTo(-92, -62); ctx.lineTo(155, -62); ctx.lineTo(155, 125); ctx.closePath(); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(10, 32, 48, 0, Math.PI * 2); ctx.fill(); ink(ctx, 7);
    ctx.fillStyle = '#181C24'; ctx.beginPath(); ctx.arc(10, 32, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#141820'; ctx.beginPath(); ctx.roundRect(-125, -104, 270, 50, 20); ctx.fill(); ink(ctx, 11);
    ctx.restore();

    // Oversized wet brass key '407' shifted cleanly left of phone for generous breathing room!
    const tremble = voiceMode ? Math.sin(t * 24) * 2.5 : 0;
    drawBrassKey(ctx, 435 + tremble, 935, 1.82, -0.14, '407', true, t);

    ctx.fillStyle = makeHalftone(ctx, 'rgba(14,15,20,0.16)', 16, 2.6); ctx.fillRect(0, 0, w, h);
    comicFrame(ctx, w, h);
  }

  window.BELLVIEW_PANELS = {
    drawMarenPhotoPanel,
    drawLedgerOpenFlash,
    drawDoorBoltPanel,
    drawElevatorDialPanel,
    drawSwitchboardPhonePanel,
    drawKeyWallPanel,
    drawRule5Scratched,
    drawRitualLampPull,
    drawRitualLedgerWrite,
    drawWetKey407Macro,
  };
})();
