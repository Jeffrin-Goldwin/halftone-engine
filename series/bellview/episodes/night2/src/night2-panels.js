// New Episode-Specific Living Canvas2D Panels for "The Bellview" — Night 2 / 7 ("The Empty Car")
// Reuses Night 1 fixed palette: Ink #0E0F14 | Midnight #141C2B | Mahogany #4A2B20 | Blotter #C8CEB8 | Brass #D8A84E | Cyan #3CE6F0 | Red #D83A34 | Paper #DFD5B9
(function () {
  const C = {
    ink: '#0E0F14',
    midnight: '#141C2B',
    mahogany: '#4A2B20',
    mahogDark: '#26140F',
    blotter: '#C8CEB8',
    brass: '#D8A84E',
    brassDark: '#8C6521',
    cyan: '#3CE6F0',
    red: '#D83A34',
    redBright: '#FF5B52',
    paper: '#DFD5B9',
    cream: '#F0EAD8',
    skin: '#C89B7B',
    skinShade: '#946A4D',
    cuff: '#374854',
    cuffShade: '#222F38',
    blueprint: '#1B3A5C',
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  function ink(ctx, w = 9) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = C.ink; ctx.lineWidth = w; ctx.stroke();
  }

  function inkRect(ctx, x, y, w, h, lw = 9) {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ink(ctx, lw);
  }

  function makeHalftone(ctx, color = 'rgba(14,15,20,0.24)', sp = 14, r = 2.8) {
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

  function drawHandSleeve(ctx, x, y, rot, point = false, flipThumb = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = C.cuff; ctx.beginPath(); ctx.roundRect(48, -46, 380, 96, 18); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = C.cuffShade; ctx.fillRect(52, 8, 372, 36);
    ctx.fillStyle = C.cuffShade; ctx.beginPath(); ctx.roundRect(38, -42, 34, 88, 10); ctx.fill(); ink(ctx, 7);
    if (point) {
      // Curled lower fingers tucked slightly behind index & palm
      for (const fy of [6, 26]) { ctx.fillStyle = C.skinShade; ctx.beginPath(); ctx.roundRect(-50, fy, 42, 22, 10); ctx.fill(); ink(ctx, 6); }
      ctx.fillStyle = C.skin; ctx.beginPath(); ctx.roundRect(-48, -44, 98, 92, 28); ctx.fill(); ink(ctx, 9);
      ctx.fillStyle = C.skin; ctx.beginPath(); ctx.roundRect(-124, -26, 88, 32, 14); ctx.fill(); ink(ctx, 8);
      // Tucked thumb
      ctx.fillStyle = C.skin; ctx.beginPath(); ctx.roundRect(-24, -56, 48, 26, 12); ctx.fill(); ink(ctx, 6.5);
    } else {
      ctx.fillStyle = C.skin; ctx.beginPath(); ctx.roundRect(-48, -44, 98, 92, 28); ctx.fill(); ink(ctx, 9);
      for (const fy of [-34, -8, 18]) { ctx.fillStyle = C.skinShade; ctx.beginPath(); ctx.roundRect(-58, fy, 42, 24, 10); ctx.fill(); ink(ctx, 6.5); }
      // Opposing thumb for believable grip
      ctx.fillStyle = C.skin; ctx.beginPath(); ctx.roundRect(-18, flipThumb ? 32 : -58, 48, 26, 12); ctx.fill(); ink(ctx, 6.5);
    }
    ctx.restore();
  }

  function drawMarenPin(ctx, x, y, sc, rot, wet = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    if (wet) {
      const halo = ctx.createRadialGradient(0, 8, 12, 0, 8, 120);
      halo.addColorStop(0, 'rgba(26,48,64,0.48)'); halo.addColorStop(1, 'rgba(26,48,64,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.ellipse(0, 10, 125, 58, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.roundRect(-84, -28, 168, 56, 10); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = C.brassDark; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.strokeRect(-72, -18, 144, 36);
    ctx.fillStyle = C.ink; ctx.font = '900 28px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MAREN', 0, 2);
    if (wet) {
      // Subtle specular glints (restrained so text stays crisp)
      for (const [dx, dy, r] of [[-54, -15, 3.2], [18, 16, 2.8], [62, -11, 3.2]]) {
        ctx.fillStyle = 'rgba(130,240,248,0.85)'; ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(dx - 1, dy - 1, r * 0.42, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // ===== n2_b01: Branch B payoff — finger presses OUTER wall-frame call button, dial ticks DOWN =====
  function drawBranchBPressCall(ctx, w, h, lt, t) {
    ctx.fillStyle = '#141B27'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2B231D'; ctx.fillRect(68, 900, 756, 940); inkRect(ctx, 68, 900, 756, 940, 12);
    ctx.fillStyle = C.ink; ctx.fillRect(438, 900, 16, 940);

    // Semi-circular brass dial: ticks DOWN from unlit blank plate (12) -> 11 -> 8 -> 4 -> 1!
    const cx = 446, cy = 860, R = 352;
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(cx, cy, R + 28, Math.PI, 0); ctx.closePath(); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = '#181E28'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.closePath(); ctx.fill(); ink(ctx, 10);
    const labels = ['1','2','3','4','5','6','7','8','9','10','11','12','','14'];
    const p = clamp((lt - 0.5) / 2.2, 0, 1);
    const targetIdx = Math.round(lerp(12, 0, smooth(p)));
    labels.forEach((lbl, idx) => {
      const a = Math.PI + ((idx + 0.5) / labels.length) * Math.PI;
      const lx = cx + Math.cos(a) * (R - 64), ly = cy + Math.sin(a) * (R - 64);
      if (lbl === '') {
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + Math.PI * 0.5);
        ctx.fillStyle = '#0F1218'; ctx.fillRect(-24, -17, 48, 34);
        ctx.strokeStyle = '#3C4654'; ctx.lineWidth = 4; ctx.strokeRect(-24, -17, 48, 34);
        ctx.restore();
      } else {
        ctx.fillStyle = idx === targetIdx ? C.redBright : C.cream;
        ctx.font = (lbl === '12' || lbl === '14' || idx === targetIdx) ? '900 36px Impact, sans-serif' : '900 28px Impact, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lbl, lx, ly);
      }
    });
    const pa = Math.PI + ((targetIdx + 0.5) / labels.length) * Math.PI;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(pa + Math.PI * 0.5);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.moveTo(-16, 20); ctx.lineTo(0, -(R - 102)); ctx.lineTo(16, 20); ctx.closePath(); ctx.fill(); ink(ctx, 8);
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fillStyle = C.brassDark; ctx.fill(); ink(ctx, 8);
    ctx.restore();

    // Brass call button plate on OUTER wall frame right + gloved/cuffed finger physically pressing!
    const pressed = lt >= 0.45;
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.roundRect(848, 938, 114, 192, 16); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = pressed ? C.redBright : C.cream;
    ctx.beginPath(); ctx.arc(905, 1034, 32, 0, Math.PI * 2); ctx.fill(); ink(ctx, 8);
    drawHandSleeve(ctx, pressed ? 1024 : 1076, 1044, 0.08, true);
    if (pressed && lt < 1.35) {
      ctx.font = '900 66px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText('CLICK!', 742, 962);
      ctx.fillStyle = C.redBright; ctx.fillText('CLICK!', 742, 962);
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(14,15,20,0.24)', 14, 2.8); ctx.fillRect(0, 0, w, h);
    comicFrame(ctx, w, h);
  }

  // ===== n2_b02: Empty bronze elevator cab + cold cyan pool + wet Maren pin in puddle =====
  function drawEmptyCarPin(ctx, w, h, lt) {
    ctx.fillStyle = '#0F1520'; ctx.fillRect(0, 0, w, h);
    const fx = 100, fy = 382, fw = w - 200, fh = 790;
    ctx.save();
    ctx.beginPath(); ctx.rect(fx, fy, fw, fh); ctx.clip();

    // Warm-dark empty wood-paneled cab interior
    ctx.fillStyle = '#2B1F19'; ctx.fillRect(fx, fy, fw, fh - 210);
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 6;
    for (let x = fx + 90; x < fx + fw - 40; x += 130) { ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x, fy + fh - 210); ctx.stroke(); }

    // Cold cyan floor slab
    const floorY = fy + fh - 210;
    ctx.fillStyle = '#2A343E'; ctx.fillRect(fx, floorY, fw, 220); inkRect(ctx, fx, floorY, fw, 220, 10);
    const pool = ctx.createRadialGradient(w * 0.5, floorY + 108, 22, w * 0.5, floorY + 108, 285);
    pool.addColorStop(0, 'rgba(60,230,240,0.34)'); pool.addColorStop(1, 'rgba(14,15,20,0)');
    ctx.fillStyle = pool; ctx.fillRect(fx, floorY - 30, fw, 250);

    // Inked dark rainwater puddle cradling the wet MAREN pin!
    ctx.save(); ctx.translate(w * 0.5, floorY + 114);
    ctx.fillStyle = 'rgba(22,42,56,0.78)';
    ctx.beginPath();
    ctx.moveTo(-180, -8); ctx.bezierCurveTo(-150, -52, -40, -44, 42, -48);
    ctx.bezierCurveTo(148, -52, 210, -14, 178, 24);
    ctx.bezierCurveTo(132, 62, 18, 52, -88, 56);
    ctx.bezierCurveTo(-165, 58, -210, 22, -180, -8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(102,216,228,0.45)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();

    // WET MAREN brass lapel pin centered inside empty cab floor puddle!
    drawMarenPin(ctx, w * 0.5, floorY + 106, 1.32, -0.14, true);

    // Bronze doors sliding open from center toward sides (strictly clipped inside arch!)
    const openK = smooth(clamp(lt / 1.15, 0, 1));
    const doorW = lerp(fw * 0.5, 114, openK);
    ctx.fillStyle = '#332820'; ctx.fillRect(fx, fy, doorW, fh); inkRect(ctx, fx, fy, doorW, fh, 12);
    ctx.fillStyle = '#332820'; ctx.fillRect(fx + fw - doorW, fy, doorW, fh); inkRect(ctx, fx + fw - doorW, fy, doorW, fh, 12);
    // Brass inner seam strips
    ctx.fillStyle = C.brassDark;
    ctx.fillRect(fx + doorW - 14, fy, 10, fh);
    ctx.fillRect(fx + fw - doorW + 4, fy, 10, fh);

    ctx.restore();
    // Brass outer arch frame clearly BELOW top-left HUD
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 28; ctx.strokeRect(fx, fy, fw, fh);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.strokeRect(fx - 14, fy - 14, fw + 28, fh + 28);
    comicFrame(ctx, w, h);
  }

  // ===== n2_b04: Faded 1989 Blueprint — Floor 13 circled in red + 1-10 ladder strip =====
  function drawBlueprint1989(ctx, w, h, lt) {
    ctx.fillStyle = '#B8B2A4'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#D2D8CE'; ctx.fillRect(0, 290, w, 990);
    const sc = lerp(0.96, 1.01, smooth(clamp(lt / 3.8, 0, 1)));
    ctx.save(); ctx.translate(w * 0.5, 795); ctx.rotate(-0.02); ctx.scale(sc, sc);
    ctx.fillStyle = C.blueprint; ctx.beginPath(); ctx.roundRect(-430, -395, 860, 770, 16); ctx.fill(); ink(ctx, 14);
    // Faint white architectural grid
    ctx.strokeStyle = 'rgba(240,234,216,0.18)'; ctx.lineWidth = 2;
    for (let gx = -380; gx <= 380; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, -360); ctx.lineTo(gx, 345); ctx.stroke(); }
    for (let gy = -340; gy <= 340; gy += 60) { ctx.beginPath(); ctx.moveTo(-400, gy); ctx.lineTo(400, gy); ctx.stroke(); }
    ctx.fillStyle = C.cream; ctx.font = '900 32px monospace'; ctx.textAlign = 'center';
    ctx.fillText('BELLVIEW HOTEL · 1989', 0, -318);

    // Elevator stack schematic: 14 / 13 (RED CIRCLED!) / 12 / 11 + compact 1–10 strip
    const floors = [
      { y: -205, txt: 'FLOOR 14 · PENTHOUSE', red: false },
      { y: -72,  txt: '13 · SEALED ANNEX (ROUTE 407)', red: true },
      { y: 62,   txt: 'FLOOR 12 · GUESTS', red: false },
      { y: 185,  txt: 'FLOOR 11 · GUESTS', red: false },
    ];
    floors.forEach((f) => {
      ctx.strokeStyle = f.red ? C.redBright : 'rgba(240,234,216,0.7)';
      ctx.lineWidth = f.red ? 7 : 4;
      ctx.strokeRect(-338, f.y - 40, 676, 80);
      ctx.fillStyle = f.red ? C.redBright : C.cream;
      ctx.font = f.red ? '900 28px monospace' : '700 27px monospace';
      ctx.fillText(f.txt, 0, f.y + 8);
      if (f.red) {
        ctx.strokeStyle = C.redBright; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.ellipse(0, f.y, 382, 58, -0.015, 0, Math.PI * 2); ctx.stroke();
      }
    });
    // Compact 1–10 ladder strip for parity with lobby dial
    ctx.strokeStyle = 'rgba(240,234,216,0.42)'; ctx.lineWidth = 3;
    ctx.strokeRect(-338, 252, 676, 62);
    ctx.fillStyle = 'rgba(240,234,216,0.78)'; ctx.font = '700 22px monospace';
    ctx.fillText('FLOORS 1 · 2 · 3 · 4 · 5 · 6 · 7 · 8 · 9 · 10', 0, 290);
    ctx.restore();
    // Inked hands w/ thumbs gripping open left/right blueprint edges
    drawHandSleeve(ctx, 102, 1072, -2.55, false, true);
    drawHandSleeve(ctx, 978, 1062, -0.45, false, false);
    comicFrame(ctx, w, h);
  }

  // ===== n2_b05: Maren's red-ink margin note (VERBATIM!) + DRY pin beside open ledger spine =====
  function drawMarenWarningNote(ctx, w, h, lt) {
    ctx.fillStyle = '#C9CEBE'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#B8BEA9'; ctx.fillRect(0, 340, w, 940);
    // Dry tarnished brass pin resting cleanly below HUD on blotter
    drawMarenPin(ctx, 255, 468, 1.00, -0.18, false);
    ctx.save(); ctx.translate(w * 0.5, 825); ctx.rotate(-0.02);
    // Outer open ledger cover backing + spine crease
    ctx.fillStyle = '#5C221E'; ctx.beginPath(); ctx.roundRect(-448, -286, 896, 572, 16); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = '#381310'; ctx.fillRect(-14, -286, 28, 572);
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(-416, -256, 832, 512, 12); ctx.fill(); ink(ctx, 12);
    // Subtle center spine gutter shadow
    ctx.strokeStyle = 'rgba(20,28,43,0.16)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, -250); ctx.lineTo(0, 250); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,28,43,0.18)'; ctx.lineWidth = 4;
    for (let y = -175; y < 228; y += 64) { ctx.beginPath(); ctx.moveTo(-380, y); ctx.lineTo(380, y); ctx.stroke(); }
    ctx.fillStyle = '#8F1E1A'; ctx.font = 'italic 700 44px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('Once locked, never open', -338, -95);
    ctx.fillText('before dawn.', -338, -28);
    ctx.fillText('Break a rule, and it', -338, 68);
    ctx.fillText('learns your door.', -338, 136);
    ctx.fillStyle = '#5C4B3E'; ctx.font = 'italic 700 26px Georgia, serif';
    ctx.fillText('— Maren, 1989 margin note', -338, 208);
    ctx.restore();
    comicFrame(ctx, w, h);
  }

  // ===== n2_b09: Open moonlit ledger with Night 1 above + Night 2 writing =====
  function drawRitualLedgerN2(ctx, w, h, lt) {
    ctx.fillStyle = C.mahogDark; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.blotter; ctx.fillRect(0, 340, w, 980);
    const mg = ctx.createRadialGradient(w * 0.35, 580, 50, w * 0.5, 760, 740);
    mg.addColorStop(0, 'rgba(60,230,240,0.20)'); mg.addColorStop(1, 'rgba(14,15,20,0.42)');
    ctx.fillStyle = mg; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w * 0.5, 780); ctx.rotate(-0.025);
    ctx.fillStyle = '#5C221E'; ctx.beginPath(); ctx.roundRect(-426, -282, 852, 564, 16); ctx.fill(); ink(ctx, 13);
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(-394, -252, 788, 504, 12); ctx.fill(); ink(ctx, 12);
    ctx.strokeStyle = 'rgba(20,28,43,0.14)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, -246); ctx.lineTo(0, 246); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,28,43,0.18)'; ctx.lineWidth = 4;
    for (let y = -165; y < 220; y += 64) { ctx.beginPath(); ctx.moveTo(-358, y); ctx.lineTo(358, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(14,15,20,0.45)'; ctx.font = 'italic 700 50px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('Night 1. Quiet.', -300, -108);
    const full = 'Night 2. Quiet.';
    const nc = Math.floor(clamp((lt - 0.1) / 1.15, 0, 1) * full.length);
    ctx.fillStyle = C.ink; ctx.font = 'italic 700 72px Georgia, serif';
    ctx.fillText(full.slice(0, nc), -300, 18);
    const penX = -275 + nc * 35;
    const bob = nc < full.length ? Math.sin(lt * 26) * 4 : 0;
    ctx.save(); ctx.translate(penX, 58 + bob); ctx.rotate(2.22);
    ctx.fillStyle = '#181C24'; ctx.fillRect(-10, -210, 20, 210); inkRect(ctx, -10, -210, 20, 210, 6);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(0, 28); ctx.closePath(); ctx.fill(); ink(ctx, 5);
    ctx.restore();
    drawHandSleeve(ctx, penX + 108, 158 + bob, 0.72, false);
    ctx.restore();
    comicFrame(ctx, w, h);
  }

  // ===== n2_b10: Maren's framed photo FACE DOWN + dusty empty pin imprint (no text label!) =====
  function drawFaceDownPhoto(ctx, w, h, lt) {
    ctx.fillStyle = '#111826'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.blotter; ctx.beginPath(); ctx.roundRect(44, 386, w - 88, 780, 22); ctx.fill(); ink(ctx, 14);
    const mg = ctx.createRadialGradient(w * 0.5, 770, 40, w * 0.5, 770, 620);
    mg.addColorStop(0, 'rgba(60,230,240,0.22)'); mg.addColorStop(1, 'rgba(14,15,20,0.40)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.roundRect(44, 386, w - 88, 780, 22); ctx.fill();

    // Desk tray with soft cast shadow + Maren's wooden photo frame lying FACE DOWN
    ctx.fillStyle = '#3B2219'; ctx.beginPath(); ctx.roundRect(128, 424, 520, 690, 18); ctx.fill(); ink(ctx, 11);
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 5; ctx.strokeRect(148, 444, 480, 650);
    ctx.save(); ctx.translate(388, 725); ctx.rotate(0.08);
    // Contact shadow on tray under face-down frame
    ctx.fillStyle = 'rgba(14,15,20,0.48)'; ctx.beginPath(); ctx.roundRect(-200, -242, 422, 512, 16); ctx.fill();
    ctx.fillStyle = C.mahogany; ctx.beginPath(); ctx.roundRect(-210, -255, 420, 510, 14); ctx.fill(); ink(ctx, 13);
    // Corner miter bevel lines on mahogany wood frame
    ctx.strokeStyle = '#2B1610'; ctx.lineWidth = 5;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath(); ctx.moveTo(sx * 206, sy * 250); ctx.lineTo(sx * 176, sy * 220); ctx.stroke();
    }
    ctx.fillStyle = '#6E6354'; ctx.fillRect(-176, -220, 352, 440); inkRect(ctx, -176, -220, 352, 440, 8);
    // Triangular folded kickstand silhouette + soft easel shadow on cardboard back
    ctx.fillStyle = 'rgba(14,15,20,0.28)';
    ctx.beginPath(); ctx.moveTo(-28, 220); ctx.lineTo(14, -5); ctx.lineTo(96, 220); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4B4338'; ctx.beginPath(); ctx.moveTo(-45, 220); ctx.lineTo(0, -15); ctx.lineTo(75, 220); ctx.closePath(); ctx.fill(); ink(ctx, 7);
    ctx.restore();

    // Dusty empty pin imprint outline right beside tray (MAREN pin vanished — diegetic only!)
    ctx.save(); ctx.translate(822, 818); ctx.rotate(-0.14);
    ctx.fillStyle = 'rgba(14,15,20,0.12)';
    ctx.beginPath(); ctx.roundRect(-92, -36, 184, 72, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(14,15,20,0.58)'; ctx.setLineDash([14, 10]); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(-84, -28, 168, 56, 10); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    comicFrame(ctx, w, h);
  }

  // ===== n2_b11 & n2_b12: Silhouette outside revolving glass door + ATTACHED arm/hand holding MAREN pin =====
  function drawDoorMarenShadow(ctx, w, h, lt, t, voiceMode) {
    ctx.fillStyle = '#0E1522'; ctx.fillRect(0, 0, w, h);
    const dx = 86, dy = 382, dw = w - 172, dh = 978;

    ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
    const bg = ctx.createRadialGradient(w * 0.5, dy + 300, 30, w * 0.5, dy + 420, 660);
    bg.addColorStop(0, 'rgba(60,230,240,0.22)'); bg.addColorStop(1, 'rgba(10,14,22,0.92)');
    ctx.fillStyle = bg; ctx.fillRect(dx, dy, dw, dh);

    // Subtle rain streaks outside glass
    ctx.strokeStyle = 'rgba(106,140,166,0.44)'; ctx.lineWidth = 4;
    for (let i = 0; i < 42; i++) {
      const rx = dx + ((i * 73 + t * 180) % dw);
      const ry = dy + ((i * 119 + t * 820) % dh);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 18, ry + 54); ctx.stroke();
    }

    // Apply tight close-up camera push-in for voiceMode (S12) keeping bun clear of top brass frame!
    const zoom = voiceMode ? 1.18 : 1.0;
    const focusX = voiceMode ? w * 0.51 : w * 0.5;
    const focusY = voiceMode ? 760 : dy + dh * 0.5;
    ctx.save();
    if (voiceMode) {
      ctx.translate(w * 0.5, 792);
      ctx.scale(zoom, zoom);
      ctx.translate(-focusX, -focusY);
    }

    // Door mullions behind glass for revolving-door authenticity
    ctx.strokeStyle = 'rgba(216,168,78,0.34)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(w * 0.5, dy - 120); ctx.lineTo(w * 0.5, dy + dh + 120); ctx.stroke();
    ctx.strokeStyle = 'rgba(216,168,78,0.20)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(dx, 690); ctx.lineTo(dx + dw, 690); ctx.stroke();

    // Dark wool-coat silhouette w/ neck, collar, & silver-streaked hair bun pressed OUTSIDE glass
    const sway = Math.sin(t * 1.4) * 4;
    ctx.save(); ctx.translate(w * 0.44 + sway, 725);
    // Coat torso & shoulders
    ctx.fillStyle = '#0A0D14';
    ctx.beginPath();
    ctx.moveTo(-210, 620); ctx.quadraticCurveTo(-190, 95, -52, 48);
    ctx.lineTo(52, 48); ctx.quadraticCurveTo(188, 95, 205, 620);
    ctx.closePath(); ctx.fill();
    // Raised wool collar + distinct neck
    ctx.fillRect(-30, -8, 60, 66);
    ctx.beginPath(); ctx.moveTo(-64, 58); ctx.lineTo(-42, 16); ctx.lineTo(42, 16); ctx.lineTo(64, 58); ctx.closePath(); ctx.fill();
    // Hair bun + head + subtle silver streak in bun
    ctx.beginPath(); ctx.arc(-4, -182, 48, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(212,220,228,0.42)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-10, -186, 36, Math.PI * 1.0, Math.PI * 1.72); ctx.stroke();
    ctx.fillStyle = '#0A0D14';
    ctx.beginPath(); ctx.ellipse(0, -82, 82, 98, 0, 0, Math.PI * 2); ctx.fill();
    // Subtle cyan moonlight rim along left cheek & bun
    ctx.strokeStyle = 'rgba(60,230,240,0.38)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, -82, 82, 98, 0, 2.75, 4.35); ctx.stroke();

    // ATTACHED dark-coated arm extending naturally from right shoulder to glass gripping MAREN pin!
    ctx.fillStyle = '#0A0D14';
    ctx.beginPath();
    ctx.moveTo(92, 86);
    ctx.quadraticCurveTo(192, 74, 242, 18);
    ctx.lineTo(208, -22);
    ctx.quadraticCurveTo(156, 22, 62, 42);
    ctx.closePath(); ctx.fill();
    // Subtle sleeve rim highlight
    ctx.strokeStyle = 'rgba(60,230,240,0.22)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(106, 82); ctx.quadraticCurveTo(190, 70, 236, 18); ctx.stroke();

    // Wet inked hand attached right at wrist end holding tarnished brass MAREN pin flat on glass!
    const px = 224, py = -6;
    ctx.save(); ctx.translate(px, py);
    ctx.fillStyle = '#8B6B56'; ctx.beginPath(); ctx.roundRect(-42, -52, 88, 108, 24); ctx.fill(); ink(ctx, 7);
    // Thumb & fingertips curling around brass pin edge
    ctx.fillStyle = '#735642';
    ctx.beginPath(); ctx.roundRect(-52, -26, 28, 34, 10); ctx.fill(); ink(ctx, 5);
    ctx.beginPath(); ctx.roundRect(14, -42, 30, 20, 8); ctx.fill(); ink(ctx, 5);
    drawMarenPin(ctx, 0, 4, 0.90, -0.10, true);
    ctx.restore();

    const knockPulse = (!voiceMode && lt >= 2.2 && lt < 3.4) ? (1 - (lt - 2.2) / 1.2) : 0;
    if (knockPulse > 0.01) {
      ctx.strokeStyle = `rgba(240,234,216,${knockPulse * 0.9})`; ctx.lineWidth = 10 * knockPulse;
      ctx.beginPath(); ctx.arc(px, py, 72 + (1 - knockPulse) * 165, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '900 74px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText('KNOCK.', px - 36, py - 122);
      ctx.fillStyle = C.cream; ctx.fillText('KNOCK.', px - 36, py - 122);
    }
    if (voiceMode) {
      // Muffled crimson sound ripples radiating straight off the cold glass pane beside her face!
      for (let i = 0; i < 4; i++) {
        const p = ((lt * 2.0 + i * 0.25) % 1.0);
        ctx.strokeStyle = `rgba(216,58,52,${(1 - p) * 0.92})`; ctx.lineWidth = 7 * (1 - p * 0.4);
        ctx.beginPath(); ctx.arc(16, -64, 78 + p * 185, -0.55, 1.35); ctx.stroke();
      }
    }
    ctx.restore(); // silhouette transform
    ctx.restore(); // zoom transform
    ctx.restore(); // clip

    // Brass door outer frame clearly below top-left HUD
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 28; ctx.strokeRect(dx, dy, dw, dh);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.strokeRect(dx - 14, dy - 14, dw + 28, dh + 28);

    // Waist-height brass sliding deadbolt staying SHUT in foreground (clear of speaker/caption!)
    const boltY = voiceMode ? 968 : 948;
    ctx.fillStyle = C.mahogDark; ctx.beginPath(); ctx.roundRect(140, boltY, w - 280, 134, 16); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.roundRect(245, boltY + 42, 360, 50, 12); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = C.brassDark; ctx.beginPath(); ctx.arc(542, boltY + 67, 16, 0, Math.PI * 2); ctx.fill(); ink(ctx, 6);
    comicFrame(ctx, w, h);
  }

  window.BELLVIEW_N2_PANELS = {
    drawBranchBPressCall,
    drawEmptyCarPin,
    drawBlueprint1989,
    drawMarenWarningNote,
    drawRitualLedgerN2,
    drawFaceDownPhoto,
    drawDoorMarenShadow,
  };
})();
