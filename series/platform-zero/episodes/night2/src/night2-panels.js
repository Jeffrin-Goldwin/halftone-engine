// Platform Zero Night 2 ("The Empty Train") — Full-Frame 1080x1920 Living Comic-Book Halftone Panels
// Reuses locked palette & character continuity verbatim from Night 1 v3.1!
// Palette: Ink #101116 | Navy #172338 | Cold #526D83 | Concrete #B8B2A4 | Amber #D99A42 | Red #C83B35 | Pale #D8E0D9
(function () {
  const C = {
    ink: '#101116',
    navy: '#172338',
    cold: '#526D83',
    concrete: '#B8B2A4',
    amber: '#D99A42',
    red: '#C83B35',
    redBright: '#FF5952',
    pale: '#D8E0D9',
    crt: '#6EE2A2',
    crtBg: '#0E241C',
    cream: '#D8CFAF',
    creamDark: '#B2A88A',
    jacket: '#24354C',
    jacketShade: '#162231',
    skin: '#C89B7B',
    skinShade: '#966D50',
    juneSkin: '#B68562',
    brass: '#CFA24E',
    starPaper: '#ECE6D8',
    starShade: '#CBC1AB',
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

  function frame(ctx, w, h) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 32; ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.strokeStyle = 'rgba(216,224,217,0.16)'; ctx.lineWidth = 4; ctx.strokeRect(36, 36, w - 72, h - 72);
  }

  function drawStar(ctx, cx, cy, outerR, innerR, rot = 0, fill = C.starPaper, strokeW = 9) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ink(ctx, strokeW);
    // Origami crease folds radiating from center
    ctx.strokeStyle = 'rgba(16,17,22,0.28)'; ctx.lineWidth = Math.max(3, strokeW * 0.42);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * outerR * 0.92, Math.sin(a) * outerR * 0.92); ctx.stroke();
    }
    ctx.restore();
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  // ===== N2_01: BRANCH A — CAM 4 REWIND SHOWING FIGURE BEHIND NOAH =====
  function drawBranchACctvRewind(ctx, w, h, lt, t) {
    ctx.fillStyle = '#09120F'; ctx.fillRect(0, 0, w, h);
    // Heavy retro CRT shell
    ctx.fillStyle = '#4B4F49'; ctx.beginPath(); ctx.roundRect(56, 390, w - 112, 740, 42); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = C.crtBg; ctx.beginPath(); ctx.roundRect(104, 442, w - 208, 600, 26); ctx.fill(); ink(ctx, 10);

    // Control room perspective lines inside CCTV
    ctx.strokeStyle = 'rgba(110,226,162,0.28)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(104, 1042); ctx.lineTo(w * 0.35, 680); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - 104, 1042); ctx.lineTo(w * 0.65, 680); ctx.stroke();
    ctx.fillStyle = 'rgba(110,226,162,0.12)';
    ctx.fillRect(104, 442 + ((t * 240) % 560), w - 208, 34);

    // TALL SHADOW FIGURE directly behind Noah's chair (flickering eerily!)
    const figVis = lt > 0.8 ? (Math.sin(t * 24) > -0.7 ? 1 : 0.25) : 0.0;
    if (figVis > 0) {
      ctx.save(); ctx.globalAlpha = figVis;
      ctx.fillStyle = '#070E0B';
      ctx.beginPath(); ctx.ellipse(575, 625, 48, 62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(495, 1040); ctx.quadraticCurveTo(505, 685, 575, 680); ctx.quadraticCurveTo(645, 685, 655, 1040); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.redBright; ctx.lineWidth = 5; ctx.stroke();
      ctx.restore();
    }

    // Foreground Noah silhouette sitting at desk
    ctx.fillStyle = '#1D3C30';
    ctx.beginPath(); ctx.arc(465, 765, 46, 0, Math.PI * 2); ctx.fill(); ink(ctx, 6);
    ctx.beginPath(); ctx.roundRect(380, 815, 175, 220, 32); ctx.fill(); ink(ctx, 6);

    // Static scanbar noise & crisp solid pill header
    for (let i = 0; i < 42; i++) {
      const sx = 118 + ((i * 73 + Math.floor(t * 24) * 41) % (w - 280));
      const sy = 456 + ((i * 49 + Math.floor(t * 24) * 19) % 570);
      ctx.fillStyle = i % 5 === 0 ? 'rgba(255,89,82,0.55)' : 'rgba(216,224,217,0.28)';
      ctx.fillRect(sx, sy, 32, 4);
    }
    ctx.fillStyle = C.ink; ctx.fillRect(128, 466, 540, 62);
    ctx.fillStyle = lt < 1.0 ? C.crt : C.redBright;
    ctx.font = '900 36px monospace'; ctx.textAlign = 'left';
    ctx.fillText(lt < 1.0 ? 'CAM 4 · << REWIND' : 'CAM 4 · ANOMALY DETECTED', 148, 509);
    ctx.fillStyle = C.ink; ctx.fillRect(128, 965, 315, 48);
    ctx.fillStyle = C.amber; ctx.font = '900 26px monospace';
    ctx.fillText('NIGHT 1 · 12:18 AM', 142, 998);
    frame(ctx, w, h);
  }

  // ===== N2_02: NOAH WHIPS AROUND — EMPTY ROOM BEHIND HIM =====
  function drawBranchATurnEmpty(ctx, w, h, lt) {
    ctx.fillStyle = '#141B26'; ctx.fillRect(0, 0, w, h);
    // Empty control room rear doorway & cold empty chair
    ctx.fillStyle = '#202630'; ctx.fillRect(540, 380, 340, 720); ink(ctx, 12);
    ctx.fillStyle = '#0E1219'; ctx.fillRect(572, 412, 276, 688);
    // Empty swivel chair rimmed cold blue
    ctx.fillStyle = '#2B323A'; ctx.beginPath(); ctx.roundRect(625, 760, 145, 220, 22); ctx.fill(); ink(ctx, 9);
    // Stamp proving emptiness
    ctx.fillStyle = C.ink; ctx.fillRect(580, 448, 270, 58); ink(ctx, 6);
    ctx.fillStyle = C.pale; ctx.font = '900 32px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NOBODY THERE.', 715, 488);

    // Noah whipped over his shoulder foreground left — crisp utility jacket collar, zipper & sleeves!
    const snap = smooth(clamp(lt / 0.45, 0, 1));
    ctx.save(); ctx.translate(lerp(280, 340, snap), 960);
    ctx.fillStyle = C.jacket;
    ctx.beginPath();
    ctx.moveTo(-240, 760); ctx.lineTo(-220, 20); ctx.quadraticCurveTo(-195, -68, -95, -80);
    ctx.lineTo(100, -80); ctx.quadraticCurveTo(190, -55, 210, 20); ctx.lineTo(225, 760);
    ctx.closePath(); ctx.fill(); ink(ctx, 12);
    // Sleeve seams, dark inner shirt & high collar lapels
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-150, 35); ctx.lineTo(-162, 720); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(148, 35); ctx.lineTo(158, 720); ctx.stroke();
    ctx.fillStyle = '#141A24'; ctx.fillRect(-36, -80, 72, 460); ink(ctx, 7);
    ctx.fillStyle = C.jacketShade;
    ctx.beginPath(); ctx.moveTo(-105, -80); ctx.lineTo(-60, -148); ctx.lineTo(-22, -78); ctx.closePath(); ctx.fill(); ink(ctx, 7);
    ctx.beginPath(); ctx.moveTo(105, -80); ctx.lineTo(60, -148); ctx.lineTo(22, -78); ctx.closePath(); ctx.fill(); ink(ctx, 7);
    ctx.fillStyle = C.skinShade; ctx.fillRect(-34, -135, 68, 58); ink(ctx, 7);
    ctx.save(); ctx.translate(0, -240); ctx.scale(2.10, 2.10);
    if (window.PZ_RIGS?.drawNoahHead) {
      window.PZ_RIGS.drawNoahHead(ctx, {
        yaw: lerp(-0.1, 0.42, snap), lookX: 0.65, brow: 0.72, widen: 0.85, mouth: 'gasp', sweat: 0.65,
      });
    }
    ctx.restore();
    ctx.restore();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.32)', 14, 3.2); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== N2_06: EMPTY CARRIAGE INTERIOR — EMPTY SEATS & SWINGING STRAPS =====
  function drawEmptyCarriageSeats(ctx, w, h, lt, t) {
    const panX = lerp(0, -140, smooth(clamp(lt / 4.2, 0, 1)));
    ctx.fillStyle = '#12151C'; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(panX, 0);
    // Steel exterior framing 2 giant rectangular windows
    ctx.fillStyle = '#38414B'; ctx.fillRect(-80, 320, 1460, 1020); ink(ctx, 14);
    for (let wx = 40; wx < 1160; wx += 560) {
      // Dim pale-fluorescent empty cabin interior
      ctx.fillStyle = '#20262A'; ctx.beginPath(); ctx.roundRect(wx, 445, 490, 620, 28); ctx.fill(); ink(ctx, 14);
      const glow = ctx.createLinearGradient(wx, 445, wx, 1065);
      glow.addColorStop(0, 'rgba(216,224,217,0.16)'); glow.addColorStop(1, 'rgba(16,17,22,0.45)');
      ctx.fillStyle = glow; ctx.fillRect(wx + 8, 453, 474, 604);
      // Empty bench seats (zero passengers!)
      ctx.fillStyle = '#4B4840'; ctx.fillRect(wx + 24, 835, 442, 68); ink(ctx, 8);
      ctx.fillStyle = '#3A3832'; ctx.fillRect(wx + 24, 903, 442, 130); ink(ctx, 8);
      // Steel vertical grab pole
      ctx.fillStyle = '#6C7379'; ctx.fillRect(wx + 236, 453, 18, 595); ink(ctx, 5);
      // Swinging hand-straps gently swaying from momentum stop
      for (const sx of [wx + 115, wx + 375]) {
        const sw = Math.sin(t * 2.1 + sx * 0.01) * 0.16;
        ctx.save(); ctx.translate(sx, 458); ctx.rotate(sw);
        ctx.strokeStyle = C.pale; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 128); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 152, 26, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      // Subtle diagonal glass glare
      ctx.fillStyle = 'rgba(216,224,217,0.08)';
      ctx.beginPath(); ctx.moveTo(wx + 70, 453); ctx.lineTo(wx + 165, 453); ctx.lineTo(wx + 40, 1055); ctx.lineTo(wx + 8, 1055); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = C.ink; ctx.fillRect(w / 2 - 220, 368, 440, 54); ink(ctx, 7);
    ctx.fillStyle = C.amber; ctx.font = '900 30px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('EVERY CARRIAGE · EMPTY', w / 2, 406);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.32)', 15, 3.4); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== N2_07: TRACKING SYSTEM BLANK + NOAH CONFUSED =====
  function drawTrackingBlank(ctx, w, h, lt, t) {
    ctx.fillStyle = '#0C1613'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#4B4F49'; ctx.beginPath(); ctx.roundRect(62, 415, w - 124, 620, 38); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = C.crtBg; ctx.beginPath(); ctx.roundRect(108, 462, w - 216, 520, 22); ctx.fill(); ink(ctx, 10);
    // Horizontal track lines with ZERO train blips!
    ctx.strokeStyle = C.crt; ctx.lineWidth = 6;
    for (const ty of [635, 765, 895]) {
      ctx.beginPath(); ctx.moveTo(145, ty); ctx.lineTo(w - 145, ty); ctx.stroke();
    }
    ctx.fillStyle = C.crt; ctx.font = '900 34px monospace'; ctx.textAlign = 'left';
    ctx.fillText('TRACKING RADAR · LIVE', 142, 522);
    if (Math.floor(t * 2.5) % 2 === 0) {
      ctx.fillStyle = C.redBright; ctx.font = '900 50px monospace'; ctx.textAlign = 'center';
      ctx.fillText('NO TRAIN DETECTED', w / 2, 705);
    }
    ctx.fillStyle = C.crt; ctx.font = '900 26px monospace'; ctx.textAlign = 'left';
    ctx.fillText('TRACKS 1–4: CLEAR · ERR', 142, 946);

    // Noah confused brow inset seated cleanly BELOW the radar CRT box (zero text overlap!)
    ctx.save(); ctx.translate(w * 0.78, 1082);
    ctx.fillStyle = C.navy; ctx.beginPath(); ctx.roundRect(-140, -110, 280, 215, 14); ctx.fill(); ink(ctx, 11);
    ctx.save(); ctx.translate(0, 26); ctx.scale(1.22, 1.22);
    if (window.PZ_RIGS?.drawNoahHead) {
      window.PZ_RIGS.drawNoahHead(ctx, { yaw: -0.22, lookX: -0.4, brow: -0.55, browAsym: 0.75, mouth: 'tight' });
    }
    ctx.restore();
    ctx.restore();
    frame(ctx, w, h);
  }

  // ===== N2_09: UNPLUGGED CREAM INTERCOM + DANGLING CORD =====
  function drawIntercomUnplugged(ctx, w, h, lt, t) {
    ctx.fillStyle = '#1E1B1A'; ctx.fillRect(0, 0, w, h);
    // Wooden desk surface bottom half
    ctx.fillStyle = '#473428'; ctx.fillRect(0, 740, w, 1180); ink(ctx, 12);
    // Cream wall socket top-right (VISIBLY EMPTY!)
    ctx.fillStyle = C.concrete; ctx.beginPath(); ctx.roundRect(740, 440, 180, 220, 18); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(830, 550, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.red; ctx.font = '900 22px Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('EMPTY', 830, 628);

    // Cream vintage intercom box vibrating slightly on left!
    const buzz = Math.sin(t * 42) * 3.5;
    const ledOn = Math.sin(t * 14) > -0.2;
    ctx.save(); ctx.translate(340 + buzz, 640);
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.roundRect(-210, -140, 420, 310, 28); ctx.fill(); ink(ctx, 12);
    // Speaker grille slots
    ctx.fillStyle = '#25282C';
    for (let gy = -85; gy <= 35; gy += 28) ctx.fillRect(-155, gy, 240, 14);
    // Crimson active LED glowing IMPOSSIBLY!
    ctx.fillStyle = ledOn ? C.redBright : '#3A1416';
    ctx.beginPath(); ctx.arc(140, -68, 22, 0, Math.PI * 2); ctx.fill(); ink(ctx, 6);
    // Toggle switch
    ctx.fillStyle = '#2B3038'; ctx.fillRect(105, 42, 68, 92); ink(ctx, 6);
    ctx.fillStyle = C.brass; ctx.fillRect(122, 92, 34, 28); ink(ctx, 5);
    ctx.restore();

    // Coiled black cord leading RIGHT -> ending in DANGLING UNPLUGGED JACK!
    const sway = Math.sin(t * 2.2) * 14;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(550, 745); ctx.bezierCurveTo(660, 880, 740, 1020, 790 + sway, 945);
    ctx.stroke();
    // Unplugged metallic plug hanging clearly below empty socket!
    ctx.save(); ctx.translate(790 + sway, 945); ctx.rotate(-0.45);
    ctx.fillStyle = '#262A30'; ctx.fillRect(-20, -45, 40, 72); ink(ctx, 8);
    ctx.fillStyle = C.brass; ctx.fillRect(-9, -110, 18, 66); ink(ctx, 6);
    ctx.restore();

    ctx.fillStyle = C.red; ctx.fillRect(570, 1082, 415, 58); ink(ctx, 7);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('UNPLUGGED · ACTIVE', 778, 1122);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== N2_16: INTERCOM GOES DEAD (Distinct beat BEFORE revealing paper star!) =====
  function drawIntercomDead(ctx, w, h, lt) {
    ctx.fillStyle = '#141213'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#33251D'; ctx.fillRect(0, 740, w, 1180);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 740); ctx.lineTo(w, 740); ctx.stroke();
    // Cream intercom box now DEAD — LED black, cord limp, faint fade-to-dark
    ctx.save(); ctx.translate(w / 2, 650);
    ctx.fillStyle = '#8F8770'; ctx.beginPath(); ctx.roundRect(-270, -175, 540, 350, 32); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = '#181B1F';
    for (let gy = -105; gy <= 35; gy += 32) ctx.fillRect(-200, gy, 300, 16);
    // DEAD LED (dark black)
    ctx.fillStyle = '#1B1C20'; ctx.beginPath(); ctx.arc(170, -82, 26, 0, Math.PI * 2); ctx.fill(); ink(ctx, 7);
    ctx.restore();
    // Limp flatline graphic stamp (clean crisp stroke, zero stray circle!)
    ctx.strokeStyle = C.pale; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(210, 945); ctx.lineTo(w - 210, 945); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.fillRect(w / 2 - 165, 980, 330, 58);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.strokeRect(w / 2 - 165, 980, 330, 58);
    ctx.fillStyle = C.amber; ctx.font = '900 32px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('LINE DEAD.', w / 2, 1020);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.34)', 14, 3.2); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== N2_10 / N2_11: EXTREME CLOSE-UP VIBRATING INTERCOM GRILLE ("Noah?") =====
  function drawIntercomSpeakerCall(ctx, w, h, lt, t, whisperText) {
    ctx.fillStyle = '#141214'; ctx.fillRect(0, 0, w, h);
    const pulse = Math.sin(t * 16) * 0.5 + 0.5;
    const glow = ctx.createRadialGradient(w / 2, h * 0.44, 40, w / 2, h * 0.44, 620);
    glow.addColorStop(0, `rgba(217,154,66,${0.26 + pulse * 0.14})`); glow.addColorStop(1, 'rgba(16,17,22,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

    const cx = w / 2, cy = h * 0.44;
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.roundRect(cx - 330, cy - 290, 660, 580, 48); ctx.fill(); ink(ctx, 16);
    ctx.fillStyle = C.creamDark; ctx.beginPath(); ctx.roundRect(cx - 280, cy - 240, 560, 480, 30); ctx.fill(); ink(ctx, 8);
    // Perforated grille dots
    for (let gy = cy - 190; gy <= cy + 190; gy += 42) {
      for (let gx = cx - 220; gx <= cx + 220; gx += 42) {
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(gx, gy, 11, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Delicate pale-blue & amber radiating whisper rings!
    for (let i = 0; i < 3; i++) {
      const p = ((lt * 1.4 + i * 0.33) % 1.0);
      ctx.strokeStyle = i % 2 === 0 ? `rgba(216,224,217,${(1 - p) * 0.72})` : `rgba(217,154,66,${(1 - p) * 0.72})`;
      ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, 180 + p * 270, 0, Math.PI * 2); ctx.stroke();
    }
    if (whisperText) {
      ctx.font = 'italic 700 68px Georgia, serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText(whisperText, cx, cy - 330);
      ctx.fillStyle = C.pale; ctx.fillText(whisperText, cx, cy - 330);
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== N2_12: NOAH'S TREMBLING HAND FROZEN ABOVE INTERCOM SWITCH =====
  function drawHandHoverSwitch(ctx, w, h, lt, t) {
    ctx.fillStyle = '#2B201A'; ctx.fillRect(0, 0, w, h);
    // Intercom switch panel base
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.roundRect(140, 720, 800, 420, 32); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = '#252A30'; ctx.beginPath(); ctx.roundRect(410, 815, 260, 210, 20); ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(465, 860, 150, 120, 14); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TALK', 540, 932);

    // Noah's hovering, trembling hand frozen inches above!
    const tremX = Math.sin(t * 28) * 3.5, tremY = Math.cos(t * 22) * 2.5;
    ctx.save(); ctx.translate(565 + tremX, 680 + tremY);
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.roundRect(-85, -130, 170, 185, 42); ctx.fill(); ink(ctx, 11);
    for (const fx of [-58, -20, 18, 54]) {
      ctx.beginPath(); ctx.roundRect(fx - 15, 25, 30, 92, 14); ctx.fill(); ink(ctx, 8);
    }
    ctx.fillStyle = C.jacket; ctx.fillRect(-98, -560, 210, 455); ink(ctx, 13);
    ctx.restore();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.32)', 14, 3.2); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== N2_13: ABSTRACT WARM MEMORY FLASH (8yo sister's sleeve/hand holding 3yo Noah's hand + paper star) =====
  function drawMemoryFlash(ctx, w, h, lt) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 50, w * 0.5, h * 0.45, 760);
    bg.addColorStop(0, '#F5D693'); bg.addColorStop(0.55, '#D99A42'); bg.addColorStop(1, '#4C331A');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(76,51,26,0.22)', 14, 3.5); ctx.fillRect(0, 0, w, h);

    // Radiating warm folded paper star centerpiece
    drawStar(ctx, w * 0.5, h * 0.30, 145, 66, -0.15 + Math.sin(lt * 1.4) * 0.08, '#F6EDD9', 10);

    // June (8yo, mustard cardigan sleeve from left) gently holding toddler Noah (3yo, pale sleeve from right)!
    ctx.save(); ctx.translate(0, 860);
    // Left arm — mustard cardigan sleeve (June)
    ctx.fillStyle = '#C7A149';
    ctx.beginPath(); ctx.moveTo(-20, -45); ctx.lineTo(385, -18); ctx.lineTo(385, 88); ctx.lineTo(-20, 118); ctx.closePath(); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = '#9A782C'; ctx.fillRect(348, -22, 46, 114); ink(ctx, 8);
    // June's hand + fingers wrapping around toddler hand!
    ctx.fillStyle = C.juneSkin;
    ctx.beginPath(); ctx.roundRect(380, -34, 152, 118, 42); ctx.fill(); ink(ctx, 9);
    // Right arm — tiny toddler pale sleeve (Noah age 3!)
    ctx.fillStyle = '#526D83';
    ctx.beginPath(); ctx.moveTo(w + 20, 10); ctx.lineTo(645, -2); ctx.lineTo(645, 76); ctx.lineTo(w + 20, 96); ctx.closePath(); ctx.fill(); ink(ctx, 11);
    // Noah's tiny hand clasped inside June's
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.roundRect(492, -16, 162, 92, 36); ctx.fill(); ink(ctx, 9);
    // Curled fingers of June overlapping top of Noah's hand!
    for (const fx of [462, 494, 524]) {
      ctx.fillStyle = C.juneSkin;
      ctx.beginPath(); ctx.roundRect(fx, -32, 30, 56, 12); ctx.fill(); ink(ctx, 7);
    }
    ctx.restore();

    ctx.font = 'italic 700 54px Georgia, serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 10; ctx.strokeStyle = '#F5D693'; ctx.strokeText('“...1998...”', w / 2, 1090);
    ctx.fillStyle = C.ink; ctx.fillText('“...1998...”', w / 2, 1090);
    frame(ctx, w, h);
  }

  // ===== N2_15–16: TOP-DOWN DESK — FOLDED PAPER STAR BESIDE BRASS KEY "0" =====
  function drawDeskPaperStar(ctx, w, h, lt) {
    ctx.fillStyle = '#3B2A20'; ctx.fillRect(0, 0, w, h);
    const lamp = ctx.createRadialGradient(w * 0.52, h * 0.44, 60, w * 0.5, h * 0.46, 760);
    lamp.addColorStop(0, 'rgba(217,154,66,0.48)'); lamp.addColorStop(1, 'rgba(16,17,22,0.68)');
    ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);

    // Resting brass key stamped "0" on left!
    ctx.save(); ctx.translate(275, 725); ctx.rotate(-0.42);
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = C.ink; ctx.font = '900 66px Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('0', 0, 4);
    ctx.fillStyle = C.brass; ctx.fillRect(68, -20, 210, 40); ink(ctx, 9);
    ctx.fillRect(195, 20, 24, 42); ink(ctx, 8); ctx.fillRect(240, 20, 26, 56); ink(ctx, 8);
    ctx.restore();

    // Unexplained folded paper star right beside the key!
    const pulse = 1 + Math.sin(lt * 2.4) * 0.02;
    ctx.save(); ctx.translate(680, 745); ctx.scale(pulse, pulse);
    drawStar(ctx, 0, 0, 175, 78, 0.22, C.starPaper, 12);
    ctx.restore();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.22)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== N2_17–18: MACRO PAPER STAR FLIP — REAL ARMS/SLEEVES + "YOU PROMISED TO FIND ME." (5 WORDS!) =====
  function drawPaperStarFlipReveal(ctx, w, h, lt, showMessage) {
    ctx.fillStyle = showMessage ? '#1B1112' : '#3B2A20'; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 50, w * 0.5, h * 0.45, 680);
    glow.addColorStop(0, showMessage ? 'rgba(200,59,53,0.38)' : 'rgba(217,154,66,0.40)');
    glow.addColorStop(1, 'rgba(16,17,22,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

    // Smooth flip width (always >=0.28 so it reads clearly mid-turn!)
    const flipScale = showMessage ? 1.0 : Math.max(0.28, Math.abs(Math.cos(clamp(lt / 2.6, 0, 1) * Math.PI * 0.42)));
    const edgeOffset = showMessage ? 330 : Math.max(120, 330 * flipScale);
    ctx.save(); ctx.translate(w / 2, h * 0.44);
    ctx.scale(flipScale, 1);
    drawStar(ctx, 0, 0, 385, 200, 0.0, C.starPaper, 14);
    if (showMessage) {
      ctx.fillStyle = '#8F2420';
      ctx.font = 'italic 700 48px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('YOU PROMISED', 0, -28);
      ctx.fillText('TO FIND ME.', 0, 38);
    }
    ctx.restore();

    // LEFT & RIGHT REAL NOAH HANDS + FOREARMS + NAVY UTILITY SLEEVES extending OUTWARD from star edges!
    const handY = h * 0.56;
    for (const side of [-1, 1]) {
      const gx = w / 2 + side * (edgeOffset + 12);
      ctx.save();
      ctx.translate(gx, handY);
      // Mirror ONLY when side === -1 so sleeves ALWAYS extend OUTWARD to screen edges!
      ctx.scale(side === 1 ? -1 : 1, 1);
      ctx.fillStyle = C.jacket;
      ctx.beginPath(); ctx.moveTo(-480, 120); ctx.lineTo(-42, 42); ctx.lineTo(-42, -52); ctx.lineTo(-480, -10); ctx.closePath(); ctx.fill(); ink(ctx, 12);
      ctx.fillStyle = C.skin;
      ctx.beginPath(); ctx.roundRect(-62, -52, 118, 96, 36); ctx.fill(); ink(ctx, 10);
      ctx.fillStyle = C.skinShade;
      ctx.beginPath(); ctx.roundRect(10, -40, 56, 34, 14); ctx.fill(); ink(ctx, 7);
      ctx.beginPath(); ctx.roundRect(16, -2, 52, 30, 14); ctx.fill(); ink(ctx, 7);
      ctx.restore();
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  window.PZ_N2_PANELS = {
    drawBranchACctvRewind,
    drawBranchATurnEmpty,
    drawEmptyCarriageSeats,
    drawTrackingBlank,
    drawIntercomUnplugged,
    drawIntercomDead,
    drawIntercomSpeakerCall,
    drawHandHoverSwitch,
    drawMemoryFlash,
    drawDeskPaperStar,
    drawPaperStarFlipReveal,
  };
})();
