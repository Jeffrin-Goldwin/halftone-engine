// Platform Zero Night 3 ("The Passenger List") — Full-Frame 1080x1920 Living Comic-Book Halftone Panels
// Strictly preserves locked palette, Noah Vale (navy jacket, left-brow scar, brass key 0),
// and June Vale (age 8, mustard cardigan, off-white dress w/ dark collar, yellow star clip on her right side, paper star).
// Zero static text walls: every ledger beat has distinct framing, camera push, lighting, & inked hand acting!
(function () {
  const C = {
    ink: '#101116',
    navy: '#172338',
    cold: '#526D83',
    concrete: '#B8B2A4',
    amber: '#D99A42',
    amberSoft: '#E9BE77',
    red: '#C83B35',
    redBright: '#FF5952',
    pale: '#D8E0D9',
    paper: '#E6DBC2',
    paperShade: '#C9BA98',
    paperDark: '#9D8C6B',
    inkBlue: '#1D2B44',
    crt: '#6EE2A2',
    crtBg: '#0E241C',
    steel: '#444A52',
    steelDark: '#262A30',
    steelLit: '#68717C',
    jacket: '#24354C',
    jacketShade: '#162231',
    skin: '#C89B7B',
    skinShade: '#966D50',
    juneSkin: '#B68562',
    juneSkinSh: '#8B6043',
    juneHair: '#1D1819',
    cardigan: '#C7A149',
    cardiganDark: '#9A782C',
    dress: '#E6E0D0',
    starYellow: '#E2C96B',
    brass: '#CFA24E',
    brassDark: '#8F6A25',
    starPaper: '#ECE6D8',
    deskWood: '#2E231D',
    deskLit: '#46352B',
    leather: '#3B2822',
    leatherDark: '#241713',
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  function makeHalftone(ctx, color = 'rgba(16,17,22,0.32)', sp = 12, r = 2.9) {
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

  function drawStar(ctx, cx, cy, outerR, innerR, rot = 0, fill = C.starPaper, strokeW = 7) {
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
    ctx.strokeStyle = 'rgba(16,17,22,0.28)'; ctx.lineWidth = Math.max(2.5, strokeW * 0.4);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * outerR * 0.9, Math.sin(a) * outerR * 0.9); ctx.stroke();
    }
    ctx.restore();
  }

  function drawBrassKeyZero(ctx, cx, cy, scale = 1, rot = 0.28) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(scale, scale);
    // Ring
    ctx.beginPath(); ctx.arc(-96, 0, 42, 0, Math.PI * 2);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 18; ctx.stroke();
    ctx.strokeStyle = '#3B424D'; ctx.lineWidth = 8; ctx.stroke();
    // Bow + blade
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.roundRect(-64, -30, 62, 60, 22); ctx.fill(); ink(ctx, 8);
    ctx.fillStyle = C.brassDark;
    ctx.beginPath(); ctx.roundRect(-52, -18, 38, 36, 12); ctx.fill(); ink(ctx, 5);
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.roundRect(-4, -10, 126, 20, 6); ctx.fill(); ink(ctx, 8);
    // Teeth
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.rect(76, 8, 16, 28); ctx.rect(98, 8, 18, 36); ctx.fill(); ink(ctx, 7);
    // Stamped 0 on bow
    ctx.fillStyle = C.ink; ctx.font = '900 32px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('0', -33, 12);
    ctx.restore();
  }

  // Reusable articulated Noah pointing hand + navy sleeve (used on manifest & cabinet!)
  function drawNoahHand(ctx, x, y, angle = 0, scale = 1, pose = 'point', tremble = 0, t = 0) {
    const jx = tremble > 0 ? Math.sin(t * 47) * tremble * 4 : 0;
    const jy = tremble > 0 ? Math.cos(t * 53) * tremble * 3 : 0;
    ctx.save(); ctx.translate(x + jx, y + jy); ctx.rotate(angle); ctx.scale(scale, scale);
    // Sleeve coming cleanly from bottom-right (+x)
    ctx.fillStyle = C.jacket;
    ctx.beginPath(); ctx.roundRect(145, -72, 640, 144, 18); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = C.jacketShade;
    ctx.fillRect(156, 10, 620, 56);
    // Cuff & seam
    ctx.fillStyle = '#1B283A';
    ctx.beginPath(); ctx.roundRect(130, -76, 42, 152, 10); ctx.fill(); ink(ctx, 9);
    // Wrist + grey inner cuff
    ctx.fillStyle = '#6F757A';
    ctx.fillRect(116, -60, 22, 120);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.strokeRect(116, -60, 22, 120);
    // Palm
    ctx.fillStyle = C.skin;
    ctx.beginPath();
    ctx.moveTo(124, -52); ctx.quadraticCurveTo(22, -62, -16, -34);
    ctx.lineTo(-24, 34); ctx.quadraticCurveTo(22, 62, 124, 52); ctx.closePath();
    ctx.fill(); ink(ctx, 9);
    ctx.fillStyle = C.skinShade;
    ctx.beginPath(); ctx.ellipse(54, 24, 50, 22, 0.1, 0, Math.PI * 2); ctx.fill();

    if (pose === 'point') {
      // Curled lower fingers
      for (let i = 0; i < 3; i++) {
        const fy = -8 + i * 24;
        ctx.fillStyle = i === 2 ? C.skinShade : C.skin;
        ctx.beginPath(); ctx.roundRect(-24, fy, 52, 22, 11); ctx.fill(); ink(ctx, 7.5);
      }
      // Extended pointing index finger pointing LEFT to x=-126
      ctx.fillStyle = C.skin;
      ctx.beginPath(); ctx.roundRect(-126, -42, 124, 30, 14); ctx.fill(); ink(ctx, 8.5);
      ctx.fillStyle = '#E2C9B5';
      ctx.beginPath(); ctx.roundRect(-120, -35, 22, 15, 6); ctx.fill(); ink(ctx, 4.5);
      // Thumb tucked up
      ctx.fillStyle = C.skin;
      ctx.beginPath(); ctx.roundRect(4, -68, 66, 26, 12); ctx.fill(); ink(ctx, 7.5);
    } else if (pose === 'grab') {
      for (let i = 0; i < 4; i++) {
        const fy = -46 + i * 25;
        ctx.fillStyle = i >= 2 ? C.skinShade : C.skin;
        ctx.beginPath(); ctx.roundRect(-72, fy, 74, 23, 11); ctx.fill(); ink(ctx, 7.5);
      }
      ctx.fillStyle = C.skin;
      ctx.beginPath(); ctx.roundRect(-12, -74, 72, 28, 13); ctx.fill(); ink(ctx, 7.5);
    } else {
      // Open trembling hand hovering over page
      const spread = [[-96, -54, -0.18], [-118, -24, -0.04], [-110, 6, 0.06], [-86, 36, 0.16]];
      for (const [fx, fy, fr] of spread) {
        ctx.save(); ctx.translate(fx + 35, fy + 10); ctx.rotate(fr);
        ctx.fillStyle = C.skin;
        ctx.beginPath(); ctx.roundRect(-48, -11, 88, 22, 11); ctx.fill(); ink(ctx, 7.5);
        ctx.restore();
      }
      ctx.fillStyle = C.skin;
      ctx.beginPath(); ctx.roundRect(-6, -80, 66, 26, 12); ctx.fill(); ink(ctx, 7.5);
    }
    ctx.restore();
  }

  function drawJunePortrait(ctx, cx, cy, scale, lt, blinkRate = 2.6, tiltBase = 0.02, lookX = 0, somber = false) {
    ctx.save(); ctx.translate(cx, cy + Math.sin(lt * 2.2) * 3.5); ctx.scale(scale, scale);
    ctx.rotate(tiltBase + Math.sin(lt * 1.1) * 0.025);

    // Shoulders: muted mustard-yellow cardigan + off-white dress + small dark collar
    ctx.fillStyle = C.cardigan;
    ctx.beginPath();
    ctx.moveTo(-185, 290); ctx.quadraticCurveTo(-175, 115, 0, 108); ctx.quadraticCurveTo(175, 115, 185, 290);
    ctx.closePath(); ctx.fill(); ink(ctx, 9);
    // Cardigan shadow side
    ctx.fillStyle = C.cardiganDark;
    ctx.beginPath(); ctx.moveTo(-185, 290); ctx.quadraticCurveTo(-175, 115, -55, 112); ctx.lineTo(-48, 290); ctx.closePath(); ctx.fill();
    // Dress center V
    ctx.fillStyle = C.dress;
    ctx.beginPath(); ctx.moveTo(-58, 112); ctx.lineTo(58, 112); ctx.lineTo(44, 290); ctx.lineTo(-44, 290); ctx.closePath();
    ctx.fill(); ink(ctx, 7);
    // Small dark collar flaps
    ctx.fillStyle = '#252932';
    ctx.beginPath(); ctx.moveTo(-58, 112); ctx.lineTo(-10, 160); ctx.lineTo(-42, 178); ctx.closePath(); ctx.fill(); ink(ctx, 6);
    ctx.beginPath(); ctx.moveTo(58, 112); ctx.lineTo(10, 160); ctx.lineTo(42, 178); ctx.closePath(); ctx.fill(); ink(ctx, 6);
    // Folded paper star held in both hands against chest
    drawStar(ctx, 0, 224, 46, 21, -0.14 + Math.sin(lt * 1.6) * 0.03, C.starPaper, 5.5);
    // Small hands holding star edges
    ctx.fillStyle = C.juneSkin;
    ctx.beginPath(); ctx.ellipse(-44, 232, 22, 18, 0.3, 0, Math.PI * 2); ctx.fill(); ink(ctx, 5.5);
    ctx.beginPath(); ctx.ellipse(44, 232, 22, 18, -0.3, 0, Math.PI * 2); ctx.fill(); ink(ctx, 5.5);

    // Chin-length dark bob hair back layer
    ctx.fillStyle = C.juneHair;
    ctx.beginPath();
    ctx.moveTo(-132, -32); ctx.bezierCurveTo(-148, -165, 148, -165, 132, -32);
    ctx.lineTo(148, 108); ctx.lineTo(-148, 108); ctx.closePath();
    ctx.fill(); ink(ctx, 9);

    // Soft round child face
    ctx.fillStyle = C.juneSkin;
    ctx.beginPath(); ctx.ellipse(0, 6, 106, 112, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = C.juneSkinSh; ctx.fillRect(-120, -120, 72, 260);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.22)', 8, 2.0); ctx.fillRect(-120, -120, 76, 260);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 6, 106, 112, 0, 0, Math.PI * 2); ink(ctx, 8.5);

    // Gentle dark-brown eyes + calm blink
    const blk = ((lt + 0.7) % blinkRate < 0.14) ? 1 : 0;
    for (const sx of [-42, 42]) {
      if (blk) {
        ctx.beginPath(); ctx.moveTo(sx - 20, 12); ctx.quadraticCurveTo(sx, 20, sx + 20, 12); ink(ctx, 7);
      } else {
        ctx.beginPath(); ctx.ellipse(sx, 12, 21, 24, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#F0ECE2'; ctx.fill(); ink(ctx, 6.5);
        ctx.beginPath(); ctx.arc(sx + lookX, 14, 13, 0, Math.PI * 2);
        ctx.fillStyle = '#2A1912'; ctx.fill();
        ctx.beginPath(); ctx.arc(sx + lookX + 4.5, 8, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
      }
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-62, somber ? -24 : -26); ctx.lineTo(-22, somber ? -32 : -28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, somber ? -32 : -28); ctx.lineTo(62, somber ? -24 : -26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, 70); ctx.quadraticCurveTo(0, somber ? 66 : 75, 16, 70); ink(ctx, 5.5);

    // Straight fringe + signature faded yellow STAR HAIR CLIP on viewer's left (her right side)
    ctx.fillStyle = C.juneHair;
    ctx.beginPath();
    ctx.moveTo(-114, -18); ctx.bezierCurveTo(-118, -142, 118, -142, 114, -18);
    ctx.lineTo(80, -48); ctx.lineTo(42, -26); ctx.lineTo(6, -54); ctx.lineTo(-28, -24); ctx.lineTo(-68, -48);
    ctx.closePath(); ctx.fill(); ink(ctx, 8);
    drawStar(ctx, -74, -46, 28, 13, -0.2, C.starYellow, 5.5);
    ctx.restore();
  }

  // ===== S02: LOCKED FILING CABINET DRAWER UNLOCKS & POPS OPEN BY ITSELF =====
  function drawDrawerUnlockPop(ctx, w, h, lt, t) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#121822'; ctx.fillRect(0, 0, w, h);
    // Warm amber lamp slant from upper right
    const grad = ctx.createRadialGradient(w * 0.85, 220, 40, w * 0.55, 620, 920);
    grad.addColorStop(0, 'rgba(217,154,66,0.34)');
    grad.addColorStop(1, 'rgba(16,17,22,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

    // Steel filing cabinet body
    ctx.fillStyle = C.steelDark; ctx.fillRect(108, 340, 864, 1080); ink(ctx, 14);
    ctx.fillStyle = C.steel; ctx.fillRect(128, 360, 824, 1040);
    // Top drawer (closed)
    ctx.fillStyle = '#3B414A'; ctx.fillRect(160, 400, 760, 290); ink(ctx, 10);
    ctx.fillStyle = '#B8B2A4'; ctx.fillRect(420, 450, 240, 62); ink(ctx, 6);
    ctx.fillStyle = C.ink; ctx.font = '900 28px monospace'; ctx.textAlign = 'center';
    ctx.fillText('1994 – 1997', 540, 491);
    ctx.fillStyle = '#2B3038'; ctx.beginPath(); ctx.roundRect(450, 560, 180, 44, 10); ctx.fill(); ink(ctx, 7);

    // Middle drawer ("1998 ARCHIVE") — POPS OPEN toward viewer with click!
    const pop = smooth(clamp((lt - 0.55) / 0.55, 0, 1));
    const dx = -pop * 32, dy = pop * 95, sc = 1 + pop * 0.08;
    // Open interior dark recess showing yellowed ledger spine peeking out!
    if (pop > 0.05) {
      ctx.fillStyle = '#12141A'; ctx.fillRect(160, 730, 760, 290); ink(ctx, 10);
      // Ledger corner + dusty folders inside drawer
      ctx.save(); ctx.translate(0, lerp(50, -8, pop));
      ctx.fillStyle = '#B8AD92'; ctx.beginPath(); ctx.moveTo(210, 790); ctx.lineTo(830, 790); ctx.lineTo(870, 910); ctx.lineTo(185, 910); ctx.closePath(); ctx.fill(); ink(ctx, 7);
      ctx.fillStyle = C.leather; ctx.beginPath(); ctx.moveTo(295, 760); ctx.lineTo(745, 760); ctx.lineTo(775, 895); ctx.lineTo(270, 895); ctx.closePath(); ctx.fill(); ink(ctx, 9);
      ctx.fillStyle = C.amber; ctx.font = '900 30px monospace'; ctx.textAlign = 'center';
      ctx.fillText('MANIFEST · 1998', 522, 835);
      ctx.restore();
    }

    ctx.save(); ctx.translate(540 + dx, 875 + dy); ctx.scale(sc, sc);
    ctx.fillStyle = pop > 0.1 ? '#535B66' : '#3B414A';
    ctx.fillRect(-380, -145, 760, 290); ink(ctx, 12);
    // Label holder
    ctx.fillStyle = pop > 0.1 ? C.paper : '#B8B2A4'; ctx.fillRect(-130, -92, 260, 62); ink(ctx, 6);
    ctx.fillStyle = C.ink; ctx.font = '900 30px monospace'; ctx.textAlign = 'center';
    ctx.fillText('1998 ARCHIVE', 0, -50);
    // Brass lock cylinder spinning!
    const lockRot = pop * Math.PI * 0.55;
    ctx.save(); ctx.translate(290, -68); ctx.rotate(lockRot);
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fillStyle = C.brass; ctx.fill(); ink(ctx, 7);
    ctx.fillStyle = C.ink; ctx.fillRect(-5, -18, 10, 36);
    ctx.restore();
    // Handle
    ctx.fillStyle = '#2B3038'; ctx.beginPath(); ctx.roundRect(-92, 18, 184, 48, 12); ctx.fill(); ink(ctx, 8);
    ctx.restore();

    // Bottom drawer
    ctx.fillStyle = '#333942'; ctx.fillRect(160, 1070, 760, 290); ink(ctx, 10);
    // Comic CLACK burst lines right as lock pops!
    if (lt > 0.48 && lt < 1.25) {
      const a = 1 - Math.abs(lt - 0.72) / 0.55;
      ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
      ctx.strokeStyle = C.amber; ctx.lineWidth = 8;
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(830 + Math.cos(ang) * 48, 807 + Math.sin(ang) * 48);
        ctx.lineTo(830 + Math.cos(ang) * 115, 807 + Math.sin(ang) * 115); ctx.stroke();
      }
      ctx.font = '900 72px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.strokeText('CLACK!', 765, 650);
      ctx.fillStyle = C.amber; ctx.fillText('CLACK!', 765, 650);
      ctx.restore();
    }
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== S03: NOAH SEARCHING CONTROL ROOM (WIDE LIVING COMIC SHOT) =====
  function drawControlRoomSearch(ctx, w, h, lt) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#131A26'; ctx.fillRect(0, 0, w, h);
    // Reinforced overlooking window showing cold empty Meridian Station tiles & tracks
    ctx.fillStyle = '#0D1520'; ctx.fillRect(68, 360, w - 136, 420);
    ctx.strokeStyle = C.cold; ctx.lineWidth = 5;
    for (let x = 140; x < w - 120; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 360); ctx.lineTo(x - 60, 780); ctx.stroke();
    }
    ctx.fillStyle = '#1C2634'; ctx.fillRect(68, 630, w - 136, 150);
    // Subtle flickering overhead station strip
    ctx.fillStyle = Math.sin(lt * 19) > 0.7 ? 'rgba(216,224,217,0.28)' : 'rgba(216,224,217,0.62)';
    ctx.fillRect(190, 415, 290, 18); ctx.fillRect(620, 415, 260, 18);
    // Window frame & wire mesh
    ctx.strokeStyle = C.ink; ctx.lineWidth = 18; ctx.strokeRect(68, 360, w - 136, 420);
    ctx.strokeStyle = '#2B323B'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(540, 360); ctx.lineTo(540, 780); ctx.stroke();
    // Subtle "MERIDIAN · PLAT 4" sign outside
    ctx.fillStyle = '#1A2029'; ctx.fillRect(120, 500, 320, 58); ink(ctx, 6);
    ctx.fillStyle = C.concrete; ctx.font = '900 28px monospace'; ctx.textAlign = 'center';
    ctx.fillText('MERIDIAN · PLAT 4', 280, 538);

    // Desk & open filing drawer on right
    ctx.fillStyle = C.deskWood; ctx.fillRect(42, 820, w - 84, 580); ink(ctx, 12);
    ctx.fillStyle = C.steel; ctx.fillRect(660, 790, 355, 620); ink(ctx, 12);
    ctx.fillStyle = '#12141A'; ctx.fillRect(692, 875, 295, 190); ink(ctx, 9);
    // Open drawer pulled out right
    ctx.fillStyle = '#525A66'; ctx.fillRect(615, 975, 365, 130); ink(ctx, 10);
    ctx.fillStyle = C.leather; ctx.fillRect(665, 912, 240, 90); ink(ctx, 7);

    // Noah standing left-center leaning warily toward open cabinet!
    const lean = smooth(clamp(lt / 2.2, 0, 1));
    ctx.save(); ctx.translate(lerp(335, 425, lean), 945);
    // Navy utility jacket torso
    ctx.fillStyle = C.jacket;
    ctx.beginPath(); ctx.moveTo(-175, 520); ctx.lineTo(-160, 20); ctx.quadraticCurveTo(-135, -62, -55, -72);
    ctx.lineTo(80, -72); ctx.quadraticCurveTo(155, -52, 175, 25); ctx.lineTo(188, 520); ctx.closePath();
    ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = C.jacketShade; ctx.fillRect(-165, 25, 95, 480);
    ctx.fillStyle = '#5A6168'; ctx.fillRect(-28, -72, 62, 420); ink(ctx, 6);
    // Reaching right arm with wrist cuff & hand resting on open cabinet edge!
    ctx.fillStyle = C.jacket;
    ctx.beginPath(); ctx.moveTo(118, 12); ctx.lineTo(lerp(245, 305, lean), lerp(82, 46, lean));
    ctx.lineTo(lerp(235, 295, lean), lerp(142, 102, lean)); ctx.lineTo(100, 98); ctx.closePath();
    ctx.fill(); ink(ctx, 10);
    ctx.fillStyle = '#6F757A';
    ctx.beginPath(); ctx.roundRect(lerp(234, 292, lean), lerp(80, 44, lean), 20, 58, 6); ctx.fill(); ink(ctx, 6);
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.ellipse(lerp(268, 326, lean), lerp(108, 72, lean), 24, 22, -0.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 6);
    // Neck + articulated Noah head glancing right!
    ctx.fillStyle = C.skinShade; ctx.fillRect(-28, -125, 56, 56); ink(ctx, 6);
    ctx.save(); ctx.translate(8, -225); ctx.scale(1.88, 1.88);
    if (window.PZ_RIGS?.drawNoahHead) {
      window.PZ_RIGS.drawNoahHead(ctx, {
        yaw: lerp(0.1, 0.35, lean), lookX: 0.55, brow: -0.35, widen: 0.25, mouth: 'tense', sweat: 0.25,
      });
    }
    ctx.restore();
    ctx.restore();

    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== S04: HAND PULLS 1998 LEDGER FROM OPEN DRAWER =====
  function drawPullLedgerFromDrawer(ctx, w, h, k) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#141923'; ctx.fillRect(0, 0, w, h);
    // Overhead top-angled view into steel drawer filled with faded folders
    ctx.fillStyle = C.steelDark; ctx.fillRect(72, 320, w - 144, 920); ink(ctx, 14);
    // Yellowed manila divider tabs
    for (let i = 0; i < 6; i++) {
      const y = 370 + i * 76;
      ctx.fillStyle = i % 2 === 0 ? '#A89C7E' : '#968A6E';
      ctx.fillRect(108, y, w - 216, 62); ink(ctx, 7);
      ctx.fillStyle = C.ink; ctx.font = '900 22px monospace';
      ctx.fillText(`FILE 98-0${i + 1}`, 136 + (i % 3) * 190, y + 38);
    }
    // Thick leather-bound 1998 PASSENGER MANIFEST being pulled smoothly forward!
    const pull = smooth(clamp(k * 1.15, 0, 1));
    ctx.save(); ctx.translate(w * 0.5, lerp(780, 905, pull)); ctx.rotate(lerp(-0.04, 0.03, pull));
    ctx.fillStyle = C.leather; ctx.beginPath(); ctx.roundRect(-340, -210, 680, 440, 14); ctx.fill(); ink(ctx, 12);
    // Aged brass spine & corner guards
    ctx.fillStyle = C.leatherDark; ctx.fillRect(-340, -210, 66, 440); ink(ctx, 9);
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.moveTo(270, -210); ctx.lineTo(340, -210); ctx.lineTo(340, -140); ctx.closePath(); ctx.fill(); ink(ctx, 6);
    ctx.beginPath(); ctx.moveTo(270, 230); ctx.lineTo(340, 230); ctx.lineTo(340, 160); ctx.closePath(); ctx.fill(); ink(ctx, 6);
    // Stamped embossed cover title (kept clearly left of Noah's grabbing hand!)
    ctx.fillStyle = C.paper; ctx.fillRect(-238, -110, 446, 180); ink(ctx, 7);
    ctx.fillStyle = C.ink; ctx.textAlign = 'center';
    ctx.font = '900 28px monospace'; ctx.fillText('MERIDIAN STATION', -15, -54);
    ctx.font = '900 38px Impact, Arial Black, sans-serif'; ctx.fillText('PASSENGER MANIFEST', -15, 0);
    ctx.fillStyle = C.red; ctx.font = '900 30px monospace'; ctx.fillText('1998 · ARCHIVE COPY', -15, 48);
    ctx.restore();
    // Noah's inked navy-sleeved hand gripping right edge of ledger!
    drawNoahHand(ctx, lerp(840, 848, pull), lerp(820, 945, pull), 0.14, 1.06, 'grab', 0, k);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 2.8); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== S05: DESK LAMP TOP-DOWN — LEDGER OPENS BESIDE BRASS KEY 0 & PAPER STAR =====
  function drawManifestDeskOpen(ctx, w, h, k) {
    ctx.textAlign = 'left';
    ctx.fillStyle = C.deskWood; ctx.fillRect(0, 0, w, h);
    // Warm amber circular desk lamp pool
    const lamp = ctx.createRadialGradient(w * 0.5, 680, 60, w * 0.5, 760, 760);
    lamp.addColorStop(0, 'rgba(233,190,119,0.44)');
    lamp.addColorStop(0.55, 'rgba(217,154,66,0.16)');
    lamp.addColorStop(1, 'rgba(16,17,22,0.72)');
    ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);
    // Wood grain lines
    ctx.strokeStyle = 'rgba(16,17,22,0.28)'; ctx.lineWidth = 4;
    for (let y = 180; y < h; y += 78) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + Math.sin(y) * 14); ctx.stroke(); }

    // Continuity props on top-left & top-right of desk: BRASS KEY 0 + NIGHT 2 PAPER STAR!
    drawBrassKeyZero(ctx, 215, 425, 0.96, 0.42);
    drawStar(ctx, 885, 435, 64, 29, 0.22, C.starPaper, 7);

    // Open two-page 1998 ledger swinging open smoothly
    const open = smooth(clamp(k * 1.4, 0, 1));
    ctx.save(); ctx.translate(w * 0.5, 815); ctx.scale(lerp(0.92, 1.0, open), lerp(0.94, 1.0, open));
    ctx.fillStyle = C.leather; ctx.beginPath(); ctx.roundRect(-455, -295, 910, 620, 16); ctx.fill(); ink(ctx, 13);
    // Left page (faded index)
    ctx.fillStyle = C.paperShade; ctx.fillRect(-430, -270, 424, 570); ink(ctx, 8);
    // Right page (active manifest)
    ctx.fillStyle = C.paper; ctx.fillRect(6, -270, 424, 570); ink(ctx, 8);
    // Spine shadow
    ctx.fillStyle = 'rgba(16,17,22,0.24)'; ctx.fillRect(-18, -270, 36, 570);
    // Left page faint entries
    ctx.fillStyle = C.inkBlue; ctx.font = '900 28px monospace'; ctx.textAlign = 'center';
    ctx.fillText('LINE 0 · LOG', -218, -205);
    ctx.strokeStyle = 'rgba(29,43,68,0.34)'; ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const ly = -150 + i * 48;
      ctx.beginPath(); ctx.moveTo(-395, ly); ctx.lineTo(-42, ly); ctx.stroke();
    }
    ctx.fillStyle = C.red; ctx.font = '900 32px Impact, Arial Black, sans-serif';
    ctx.fillText('INCIDENT: 1998', -218, 220);
    // Right page header
    ctx.fillStyle = C.inkBlue; ctx.font = '900 30px monospace';
    ctx.fillText('PASSENGER LIST', 218, -205);
    ctx.font = '900 24px monospace'; ctx.fillStyle = C.red;
    ctx.fillText('COUNT: 7 · MISSING', 218, -162);
    for (let i = 0; i < 7; i++) {
      const ly = -105 + i * 54;
      ctx.strokeStyle = 'rgba(29,43,68,0.38)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(32, ly + 10); ctx.lineTo(400, ly + 10); ctx.stroke();
      ctx.fillStyle = 'rgba(29,43,68,0.68)'; ctx.fillRect(46, ly - 18, 210, 14);
    }
    ctx.restore();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.22)', 14, 2.6); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== S06: SEVEN NAMES (ROWS 1–6 MISSING + NOAH'S FINGER SCANNING DOWN!) =====
  function drawManifestSevenNames(ctx, w, h, lt, t) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1C1613'; ctx.fillRect(0, 0, w, h);
    // Angled close-up yellowed page framed cleanly BELOW HUD badges & ABOVE caption bar!
    ctx.save(); ctx.translate(w * 0.5, 818); ctx.scale(0.92, 0.90); ctx.rotate(-0.02);
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(-455, -455, 910, 880, 10); ctx.fill(); ink(ctx, 14);
    // Aged horizontal ruling lines
    ctx.strokeStyle = 'rgba(82,109,131,0.32)'; ctx.lineWidth = 3;
    for (let y = -300; y <= 360; y += 92) {
      ctx.beginPath(); ctx.moveTo(-420, y); ctx.lineTo(420, y); ctx.stroke();
    }
    // Header
    ctx.fillStyle = C.inkBlue; ctx.font = '900 40px monospace'; ctx.textAlign = 'left';
    ctx.fillText('1998 · PLATFORM ZERO', -400, -372);
    ctx.fillStyle = C.red; ctx.font = '900 28px monospace'; ctx.textAlign = 'right';
    ctx.fillText('PAGE 1 / 2', 400, -372);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-415, -342); ctx.lineTo(415, -342); ctx.stroke();

    const names = [
      '1.  E. HALLOW',
      '2.  M. ORTEGA',
      '3.  T. KLINE',
      '4.  R. BENNETT',
      '5.  S. OSEI',
      '6.  D. MARROW',
    ];
    names.forEach((nm, i) => {
      const y = -232 + i * 92;
      ctx.fillStyle = C.inkBlue; ctx.font = '900 42px monospace'; ctx.textAlign = 'left';
      ctx.fillText(nm, -395, y);
      // Red stamped MISSING badge
      const appear = clamp((lt - i * 0.25) / 0.16, 0, 1);
      if (appear > 0.05) {
        ctx.save(); ctx.translate(275, y - 14); ctx.rotate((i % 2 === 0 ? -1 : 1) * 0.08);
        ctx.globalAlpha = appear;
        ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.strokeRect(-110, -28, 220, 48);
        ctx.fillStyle = C.red; ctx.font = '900 30px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('MISSING', 0, 8);
        ctx.restore();
      }
    });
    // Tease bottom row pointer arrow
    ctx.fillStyle = C.ink; ctx.font = '900 30px monospace'; ctx.textAlign = 'right';
    ctx.fillText('NO. 7 -> TURN PAGE', 398, 378);
    ctx.restore();

    // Noah's inked pointing finger scanning down rows 1 -> 6 along right margin (never blocking MISSING stamps!)
    const fy = lerp(590, 985, smooth(clamp(lt / 3.8, 0, 1)));
    drawNoahHand(ctx, 912, fy, -0.06, 0.92, 'point', 0, t);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.16)', 12, 2.2); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== S07: PAGE FLIP TO LAST PAGE (#7) =====
  function drawPageTurnToLast(ctx, w, h, k) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#181310'; ctx.fillRect(0, 0, w, h);
    // Underlying page 2 framed cleanly below HUD!
    ctx.save(); ctx.translate(w * 0.5, 818); ctx.scale(0.92, 0.90);
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(-445, -445, 890, 860, 10); ctx.fill(); ink(ctx, 13);
    ctx.fillStyle = C.inkBlue; ctx.font = '900 38px monospace'; ctx.textAlign = 'left';
    ctx.fillText('FINAL ENTRY · PAGE 2 / 2', -395, -365);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-405, -335); ctx.lineTo(405, -335); ctx.stroke();
    // Faded margin hint emerging beneath curled corner
    ctx.fillStyle = C.red; ctx.font = '900 32px monospace';
    ctx.fillText('ROW 7 · SEE MARGIN NOTE', -395, -180);
    ctx.fillStyle = C.inkBlue; ctx.font = '900 54px monospace';
    ctx.fillText('7.  [ ... ]', -395, 25);

    // Sweeping curling top page moving left!
    const p = smooth(clamp(k * 1.15, 0, 1));
    const edgeX = lerp(445, -445, p);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-445, -445); ctx.lineTo(edgeX, -445);
    ctx.quadraticCurveTo(edgeX + Math.sin(p * Math.PI) * 140, 0, edgeX - 24, 415);
    ctx.lineTo(-445, 415); ctx.closePath();
    ctx.fillStyle = C.paperShade; ctx.fill(); ink(ctx, 10);
    // Backside curl highlight
    ctx.beginPath(); ctx.moveTo(edgeX, -445);
    ctx.quadraticCurveTo(edgeX + Math.sin(p * Math.PI) * 140, 0, edgeX - 24, 415);
    ctx.lineTo(edgeX - 72, 415);
    ctx.quadraticCurveTo(edgeX + Math.sin(p * Math.PI) * 55, 0, edgeX - 48, -445);
    ctx.closePath();
    ctx.fillStyle = C.paperDark; ctx.fill(); ink(ctx, 8);
    ctx.restore();
    ctx.restore();
    frame(ctx, w, h);
  }

  // ===== S08: MACRO MARGIN NOTE ("Passenger seven was travelling with her brother.") =====
  function drawMarginNoteMacro(ctx, w, h, lt) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#191412'; ctx.fillRect(0, 0, w, h);
    const z = lerp(1.0, 1.09, smooth(clamp(lt / 4.2, 0, 1)));
    ctx.save(); ctx.translate(w * 0.5, 760); ctx.scale(z, z); ctx.rotate(0.018);
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(-455, -390, 910, 740, 10); ctx.fill(); ink(ctx, 14);
    // Left red vertical margin line
    ctx.strokeStyle = 'rgba(200,59,53,0.45)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-360, -370); ctx.lineTo(-360, 330); ctx.stroke();
    // Subtle torn coffee stain edge
    ctx.beginPath(); ctx.arc(340, -295, 115, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(157,140,107,0.28)'; ctx.fill();

    // Tag
    ctx.fillStyle = C.ink; ctx.fillRect(-330, -320, 380, 54);
    ctx.fillStyle = C.amber; ctx.font = '900 28px monospace';
    ctx.fillText('MARGIN NOTE · INK', -308, -284);

    // Handwritten italic note appearing crisply across center!
    ctx.fillStyle = C.inkBlue;
    ctx.font = 'italic 900 56px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('“Passenger seven', -315, -120);
    ctx.fillText('was travelling with', -315, -36);
    ctx.fillText('her brother.”', -315, 48);

    // Red ink circle / underline sweeping beneath "her brother."
    const ul = smooth(clamp((lt - 1.1) / 0.8, 0, 1));
    ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-318, 74); ctx.lineTo(lerp(-318, 65, ul), 70); ctx.stroke();
    // Small hand-drawn arrow pointing down toward Name #7
    if (lt > 1.8) {
      ctx.strokeStyle = C.inkBlue; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-210, 120); ctx.lineTo(-210, 230); ctx.lineTo(-140, 230); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-162, 210); ctx.lineTo(-136, 230); ctx.lineTo(-162, 250); ctx.stroke();
      ctx.fillStyle = C.red; ctx.font = '900 32px monospace';
      ctx.fillText('ENTRY #7 BELOW', -112, 240);
    }
    ctx.restore();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.16)', 12, 2.2); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== S09: BIG REVEAL — "JUNE VALE · AGE 8 · MISSING" + NOAH'S TREMBLING HAND =====
  function drawJuneValeReveal(ctx, w, h, lt, t) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#140E10'; ctx.fillRect(0, 0, w, h);
    // Tight dramatic red vignette wash radiating from her name
    const rg = ctx.createRadialGradient(w * 0.48, 665, 90, w * 0.5, 700, 760);
    rg.addColorStop(0, 'rgba(200,59,53,0.34)'); rg.addColorStop(1, 'rgba(16,17,22,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);

    const z = lerp(1.0, 1.07, smooth(clamp(lt / 4.2, 0, 1)));
    ctx.save(); ctx.translate(w * 0.5, 680); ctx.scale(z, z); ctx.rotate(-0.02);
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(-455, -265, 910, 505, 12); ctx.fill(); ink(ctx, 14);
    // Heavy black ruling bar above & below Row 7
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-420, -135); ctx.lineTo(420, -135); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-420, 145); ctx.lineTo(420, 145); ctx.stroke();
    // Row metadata
    ctx.fillStyle = C.inkBlue; ctx.font = '900 32px monospace'; ctx.textAlign = 'left';
    ctx.fillText('PASSENGER 07 · 1998', -395, -165);
    ctx.fillStyle = C.red; ctx.font = '900 32px monospace'; ctx.textAlign = 'right';
    ctx.fillText('AGE 8', 395, -165);

    // ICONIC HERO NAME: JUNE VALE
    ctx.fillStyle = C.ink; ctx.font = '900 112px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('JUNE VALE', 0, 18);
    // Red hand-drawn highlight box & MISSING stamp
    ctx.strokeStyle = C.red; ctx.lineWidth = 9;
    ctx.strokeRect(-338, -86, 676, 134);
    ctx.fillStyle = C.red; ctx.font = '900 40px monospace';
    ctx.fillText('STATUS: MISSING · UNRECOVERED', 0, 108);
    ctx.fillStyle = C.inkBlue; ctx.font = 'italic 900 28px Georgia, serif';
    ctx.fillText('“Travelling with her brother (age 3)”', 0, 200);
    ctx.restore();

    // Noah's trembling hand hovering below the bottom border — reaching toward JUNE VALE without blocking text!
    drawNoahHand(ctx, 690, 1052, -0.10, 1.06, 'hover', 0.9, t);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.20)', 12, 2.4); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== S11: OTS NOAH STARING AT OPEN LEDGER UNDER SWINGING LAMP =====
  function drawNoahOtsLedger(ctx, w, h, lt) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F131C'; ctx.fillRect(0, 0, w, h);
    // Swinging amber cone of light from lamp directly overhead
    const sw = Math.sin(lt * 1.4) * 38;
    const cone = ctx.createLinearGradient(w * 0.5 + sw, 320, w * 0.5, 1140);
    cone.addColorStop(0, 'rgba(233,190,119,0.52)');
    cone.addColorStop(1, 'rgba(217,154,66,0.06)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(w * 0.44 + sw, 320); ctx.lineTo(w * 0.56 + sw, 320);
    ctx.lineTo(w * 0.98, 1220); ctx.lineTo(w * 0.02, 1220); ctx.closePath(); ctx.fill();
    // Hanging lamp shade
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(w * 0.5, 120); ctx.lineTo(w * 0.5 + sw, 315); ctx.stroke();
    ctx.fillStyle = '#2B3038';
    ctx.beginPath(); ctx.moveTo(w * 0.40 + sw, 350); ctx.quadraticCurveTo(w * 0.5 + sw, 265, w * 0.60 + sw, 350); ctx.closePath(); ctx.fill(); ink(ctx, 10);

    // Desk surface & ledger positioned clearly ABOVE Noah's silhouette so JUNE VALE stays 100% legible!
    ctx.fillStyle = C.deskLit; ctx.fillRect(42, 600, w - 84, 640); ink(ctx, 12);
    ctx.save(); ctx.translate(w * 0.5, 735);
    ctx.fillStyle = C.leather; ctx.beginPath(); ctx.roundRect(-340, -130, 680, 290, 12); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = C.paper; ctx.fillRect(-312, -108, 624, 246); ink(ctx, 7);
    ctx.fillStyle = C.ink; ctx.font = '900 54px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('7.  JUNE VALE', 0, 12);
    ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.strokeRect(-220, -44, 440, 80);
    ctx.restore();

    // Foreground back-of-head & broad navy shoulders of Noah staring down silently
    ctx.fillStyle = C.jacket;
    ctx.beginPath();
    ctx.moveTo(95, h); ctx.quadraticCurveTo(145, 1095, 360, 1065);
    ctx.lineTo(720, 1065); ctx.quadraticCurveTo(935, 1095, 985, h); ctx.closePath();
    ctx.fill(); ink(ctx, 14);
    // Warm amber rim highlight along his shoulders
    ctx.strokeStyle = C.amberSoft; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(220, 1095); ctx.lineTo(420, 1068); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(660, 1068); ctx.lineTo(860, 1095); ctx.stroke();
    // Back of head (dark brown messy hair)
    ctx.fillStyle = '#251B16';
    ctx.beginPath(); ctx.ellipse(540, 995, 108, 120, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 12);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
    frame(ctx, w, h);
  }

  // ===== S12: EXTREME CLOSE-UP STATION CLOCK STOPS AT 12:16 =====
  function drawClockStopMacro(ctx, w, h, lt) {
    ctx.textAlign = 'left';
    const stopped = lt >= 1.75;
    ctx.fillStyle = stopped ? '#2A1214' : '#141E2E'; ctx.fillRect(0, 0, w, h);
    // Comic radial ring pulse on stop!
    if (stopped && lt < 2.65) {
      const p = (lt - 1.75) / 0.9;
      ctx.beginPath(); ctx.arc(w * 0.5, 760, 340 + p * 180, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,89,82,${1 - p})`; ctx.lineWidth = 14; ctx.stroke();
    }
    const cx = w * 0.5, cy = 720;
    // Outer bezel (scaled cleanly for generous margin above caption bar!)
    ctx.beginPath(); ctx.arc(cx, cy, 305, 0, Math.PI * 2);
    ctx.fillStyle = stopped ? C.red : '#4B4840'; ctx.fill(); ink(ctx, 20);
    ctx.beginPath(); ctx.arc(cx, cy, 266, 0, Math.PI * 2);
    ctx.fillStyle = '#DDD6C5'; ctx.fill(); ink(ctx, 12);
    // Tick marks
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2, maj = i % 5 === 0;
      ctx.strokeStyle = C.ink; ctx.lineWidth = maj ? 13 : 5;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (maj ? 206 : 234), cy + Math.sin(a) * (maj ? 206 : 234));
      ctx.lineTo(cx + Math.cos(a) * 255, cy + Math.sin(a) * 255); ctx.stroke();
    }
    // 12:15 -> 12:16 snap!
    const mn = stopped ? 16 : 15 + smooth(clamp((lt - 1.35) / 0.35, 0, 1));
    const ha = ((12 + mn / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const ma = (mn / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.lineCap = 'round'; ctx.strokeStyle = C.ink;
    ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 136, cy + Math.sin(ha) * 136); ctx.stroke();
    ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * 210, cy + Math.sin(ma) * 210); ctx.stroke();
    // Red second hand shuddering & freezing at 12:00!
    const secAng = stopped
      ? -Math.PI / 2 + Math.sin((lt - 1.75) * 42) * Math.exp(-(lt - 1.75) * 7) * 0.08
      : -Math.PI / 2 + (lt < 0.8 ? -0.22 : -0.10);
    ctx.strokeStyle = C.red; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(secAng) * 232, cy + Math.sin(secAng) * 232); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();

    // Label pill cleanly between clock and caption bar (no touch!)
    ctx.fillStyle = C.ink; ctx.fillRect(285, 1068, 510, 74);
    ctx.strokeStyle = stopped ? C.redBright : C.amber; ctx.lineWidth = 6; ctx.strokeRect(285, 1068, 510, 74);
    ctx.fillStyle = stopped ? C.redBright : C.amber;
    ctx.font = '900 42px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(stopped ? '12:16 AM · STOPPED' : 'TICK... TICK...', cx, 1121);
    frame(ctx, w, h);
  }

  // ===== S13–S17: RETRO CRT MONITOR — TRAIN INTERIOR WITH JUNE VALE, EMPTY SEAT & TAPED PHOTO =====
  function drawCrtShellAndStatic(ctx, w, h, t, onProg, headerText, headerColor = C.crt) {
    ctx.fillStyle = '#090F0E'; ctx.fillRect(0, 0, w, h);
    // Retro CRT bevel housing
    ctx.fillStyle = '#474C46'; ctx.beginPath(); ctx.roundRect(52, 375, w - 104, 790, 44); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = '#2A2E2A'; ctx.beginPath(); ctx.roundRect(84, 408, w - 168, 724, 30); ctx.fill(); ink(ctx, 10);
    // Screen clip area
    ctx.save(); ctx.beginPath(); ctx.roundRect(102, 426, w - 204, 650, 22); ctx.clip();
    if (onProg < 0.3) {
      ctx.fillStyle = '#0E1713'; ctx.fillRect(102, 426, w - 204, 650);
      // Bright CRT horizontal ignition line expanding vertically!
      const lh = Math.max(8, onProg * 600);
      ctx.fillStyle = '#E8FFF2'; ctx.fillRect(102, 751 - lh * 0.5, w - 204, lh);
    }
    return { x: 102, y: 426, w: w - 204, h: 650, finish: () => {
      // Scanlines & corner noise
      ctx.fillStyle = 'rgba(16,17,22,0.14)';
      for (let sy = 426; sy < 1076; sy += 8) ctx.fillRect(102, sy, w - 204, 3);
      for (let i = 0; i < 20; i++) {
        const sx = 112 + ((i * 89 + Math.floor(t * 24) * 37) % (w - 260));
        const sy = 440 + ((i * 53 + Math.floor(t * 24) * 23) % 620);
        ctx.fillStyle = 'rgba(216,224,217,0.18)'; ctx.fillRect(sx, sy, 28, 3);
      }
      ctx.restore();
      // Header pill inside top-left of screen
      ctx.fillStyle = C.ink; ctx.fillRect(124, 448, 495, 56);
      ctx.fillStyle = headerColor; ctx.font = '900 30px monospace'; ctx.textAlign = 'left';
      ctx.fillText(headerText, 144, 487);
      // Knobs & power LED along bottom CRT bezel
      ctx.fillStyle = C.redBright; ctx.beginPath(); ctx.arc(w - 155, 1104, 11, 0, Math.PI * 2); ctx.fill(); ink(ctx, 4);
      ctx.fillStyle = '#6A6E68'; ctx.beginPath(); ctx.arc(w - 220, 1104, 16, 0, Math.PI * 2); ctx.fill(); ink(ctx, 4);
      frame(ctx, w, h);
    } };
  }

  function drawTrainInteriorBg(ctx, sx, sy, sw, sh, panX, lt) {
    // Dim warm-cold steel-grey carriage wall (1970s subway)
    ctx.fillStyle = '#252B33'; ctx.fillRect(sx, sy, sw, sh);
    // Warm flickering interior light wash
    ctx.fillStyle = Math.sin(lt * 11) > 0.85 ? 'rgba(217,154,66,0.08)' : 'rgba(217,154,66,0.16)';
    ctx.fillRect(sx, sy, sw, 140);
    // Rectangular carriage windows (dark tunnel outside)
    for (let i = 0; i < 3; i++) {
      const wx = sx + 55 + i * 540 - panX;
      ctx.fillStyle = '#0D1218'; ctx.beginPath(); ctx.roundRect(wx, sy + 115, 455, 290, 22); ctx.fill(); ink(ctx, 10);
      ctx.strokeStyle = 'rgba(216,224,217,0.12)'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(wx + 50, sy + 390); ctx.lineTo(wx + 195, sy + 130); ctx.stroke();
    }
    // Handrail & swaying leather hanging straps
    ctx.strokeStyle = '#737A82'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(sx, sy + 88); ctx.lineTo(sx + sw, sy + 88); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const hx = sx + 140 + i * 310 - panX * 0.9;
      const sway = Math.sin(lt * 1.9 + i * 0.8) * 14;
      ctx.strokeStyle = '#1B1E22'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(hx, sy + 88); ctx.lineTo(hx + sway, sy + 185); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx + sway, sy + 205, 18, 0, Math.PI * 2); ctx.strokeStyle = '#9D9382'; ctx.lineWidth = 7; ctx.stroke();
    }
    // Worn ribbed vinyl bench spanning carriage
    ctx.fillStyle = '#38464E'; ctx.fillRect(sx, sy + 445, sw, 210); ink(ctx, 8);
    ctx.strokeStyle = '#20282D'; ctx.lineWidth = 6;
    for (let x = sx - (panX % 90); x < sx + sw; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, sy + 445); ctx.lineTo(x, sy + 655); ctx.stroke();
    }
    // Subtle dark backrest cushion
    ctx.fillStyle = '#2B363C'; ctx.fillRect(sx, sy + 402, sw, 52); ink(ctx, 7);
  }

  // S13: CRT monitor switches ON by itself -> reveals carriage feed!
  function drawCrtPowerOn(ctx, w, h, lt, t) {
    ctx.textAlign = 'left';
    const onProg = clamp(lt / 0.95, 0, 1);
    const scr = drawCrtShellAndStatic(ctx, w, h, t, onProg, 'CARRIAGE 4 · AUTO-ON', C.redBright);
    if (onProg >= 0.3) {
      drawTrainInteriorBg(ctx, scr.x, scr.y, scr.w, scr.h, 0, lt);
      // Slight dim CRT green tint wash
      ctx.fillStyle = 'rgba(110,226,162,0.08)'; ctx.fillRect(scr.x, scr.y, scr.w, scr.h);
      if (lt < 1.1) {
        ctx.fillStyle = C.ink; ctx.font = '900 58px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('LIVE FEED', w * 0.5, 760);
      }
    }
    scr.finish();
  }

  // S14: June Vale (8yo exact model lock!) sitting calmly by window inside CRT
  function drawJuneWindowSeat(ctx, w, h, lt, t) {
    ctx.textAlign = 'left';
    const scr = drawCrtShellAndStatic(ctx, w, h, t, 1, 'CARRIAGE 4 · LIVE', C.redBright);
    drawTrainInteriorBg(ctx, scr.x, scr.y, scr.w, scr.h, 0, lt);
    // June sitting left-center beside dark train window holding her paper star!
    drawJunePortrait(ctx, 415, 795, 0.96, lt, 2.7, -0.02, 2.5, true);
    // Soft CRT phosphor tint
    ctx.fillStyle = 'rgba(110,226,162,0.07)'; ctx.fillRect(scr.x, scr.y, scr.w, scr.h);
    scr.finish();
  }

  // S15: Pan right across CRT showing the EMPTY SEAT beside June!
  function drawEmptySeatPan(ctx, w, h, lt, t) {
    ctx.textAlign = 'left';
    const p = smooth(clamp(lt / 2.2, 0, 1));
    const panX = lerp(0, 185, p);
    const scr = drawCrtShellAndStatic(ctx, w, h, t, 1, 'CARRIAGE 4 · EMPTY SEAT', C.amber);
    drawTrainInteriorBg(ctx, scr.x, scr.y, scr.w, scr.h, panX, lt);
    // June glides gently left while staying cleanly inside CRT frame!
    drawJunePortrait(ctx, 415 - panX, 795, 0.90, lt, 2.9, -0.02, 4, true);
    // Subtle pulsing amber outline box framing the empty seat beside her
    if (p > 0.35) {
      ctx.strokeStyle = `rgba(217,154,66,${0.45 + 0.35 * Math.sin(t * 5)})`;
      ctx.lineWidth = 6; ctx.setLineDash([16, 12]);
      ctx.strokeRect(475, 815, 360, 210);
      ctx.setLineDash([]);
      ctx.fillStyle = C.ink; ctx.fillRect(535, 758, 240, 44);
      ctx.fillStyle = C.amber; ctx.font = '900 24px monospace'; ctx.textAlign = 'center';
      ctx.fillText('SEAT RESERVED', 655, 788);
    }
    ctx.fillStyle = 'rgba(110,226,162,0.06)'; ctx.fillRect(scr.x, scr.y, scr.w, scr.h);
    scr.finish();
  }

  // Reusable taped Polaroid photograph of NOAH VALE outside Meridian Station yesterday!
  function drawNoahPolaroid(ctx, cx, cy, scale, rot) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(scale, scale);
    // Drop shadow
    ctx.fillStyle = 'rgba(16,17,22,0.48)'; ctx.fillRect(-130, -158, 276, 336);
    // Aged cream Polaroid frame
    ctx.fillStyle = '#EAE4D4'; ctx.fillRect(-138, -166, 276, 336); ink(ctx, 8);
    // Inner photo area: Meridian Station entrance at night
    ctx.fillStyle = '#182438'; ctx.fillRect(-118, -146, 236, 240);
    ctx.fillStyle = '#2B3544'; ctx.fillRect(-118, -18, 236, 112); // concrete step
    ctx.fillStyle = '#10141A'; ctx.fillRect(-100, -124, 200, 34); // entrance header
    ctx.fillStyle = C.concrete; ctx.font = '900 18px monospace'; ctx.textAlign = 'center';
    ctx.fillText('MERIDIAN', 0, -101);
    // Noah Vale clearly recognizable standing in front of station!
    ctx.fillStyle = C.jacket;
    ctx.beginPath(); ctx.moveTo(-62, 94); ctx.lineTo(-54, -22); ctx.quadraticCurveTo(0, -44, 54, -22); ctx.lineTo(62, 94); ctx.closePath(); ctx.fill(); ink(ctx, 5.5);
    ctx.fillStyle = '#6F757A'; ctx.fillRect(-16, -34, 32, 128);
    ctx.save(); ctx.translate(0, -68); ctx.scale(0.68, 0.68);
    if (window.PZ_RIGS?.drawNoahHead) {
      window.PZ_RIGS.drawNoahHead(ctx, { yaw: 0.02, lookX: 0, brow: -0.1, widen: 0.05, mouth: 'neutral' });
    }
    ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.strokeRect(-118, -146, 236, 240);
    // Crooked masking tape holding photo to glass!
    ctx.save(); ctx.rotate(-0.18); ctx.fillStyle = 'rgba(222,208,166,0.92)'; ctx.fillRect(-46, -190, 96, 36); ink(ctx, 4.5); ctx.restore();
    // Red timestamp strip at bottom of Polaroid
    ctx.fillStyle = C.red; ctx.font = '900 28px monospace'; ctx.textAlign = 'center';
    ctx.fillText('YESTERDAY', 0, 140);
    ctx.restore();
  }

  // S16: Slow push onto carriage window pane showing taped photograph!
  function drawPhotoTapedGlass(ctx, w, h, lt, t) {
    ctx.textAlign = 'left';
    const scr = drawCrtShellAndStatic(ctx, w, h, t, 1, 'CARRIAGE 4 · WINDOW', C.redBright);
    const z = lerp(1.0, 1.18, smooth(clamp(lt / 2.6, 0, 1)));
    ctx.save(); ctx.translate(540, 740); ctx.scale(z, z); ctx.translate(-540, -740);
    drawTrainInteriorBg(ctx, scr.x, scr.y, scr.w, scr.h, 310, lt);
    drawNoahPolaroid(ctx, 540, 705, 0.88, 0.06);
    ctx.restore();
    ctx.fillStyle = 'rgba(110,226,162,0.06)'; ctx.fillRect(scr.x, scr.y, scr.w, scr.h);
    scr.finish();
  }

  // S17: Dramatic macro push onto Noah's Polaroid + ghostly reflection of his stunned eyes in monitor glass!
  function drawPhotoZoomNoah(ctx, w, h, lt, t) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0D1318'; ctx.fillRect(0, 0, w, h);
    const z = lerp(1.65, 2.08, smooth(clamp(lt / 2.6, 0, 1)));
    drawNoahPolaroid(ctx, w * 0.5, 765, z, 0.03);
    // Faint translucent reflection of Noah's wide shocked eyes staring back from CRT glass!
    if (lt > 0.65) {
      ctx.save(); ctx.globalAlpha = clamp((lt - 0.65) / 0.8, 0, 0.24);
      ctx.translate(w * 0.5, 780); ctx.scale(3.6, 3.6);
      if (window.PZ_RIGS?.drawNoahHead) {
        window.PZ_RIGS.drawNoahHead(ctx, { yaw: 0, widen: 0.9, brow: 0.85, mouth: 'gasp', redReflect: 0.7 });
      }
      ctx.restore();
    }
    // Slight red danger vignette tightening
    ctx.strokeStyle = 'rgba(200,59,53,0.45)'; ctx.lineWidth = 22; ctx.strokeRect(28, 28, w - 56, h - 56);
    frame(ctx, w, h);
  }

  // S18: Sharp rail clank impact flash -> hard cut to black!
  function drawRailClankCut(ctx, w, h, lt) {
    ctx.textAlign = 'left';
    if (lt < 0.24) {
      ctx.fillStyle = '#2A1012'; ctx.fillRect(0, 0, w, h);
      drawNoahPolaroid(ctx, w * 0.5 + Math.sin(lt * 95) * 16, 765, 2.25, -0.04);
      ctx.font = '900 108px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.strokeText('CLANK!', w * 0.5, 1295);
      ctx.fillStyle = C.redBright; ctx.fillText('CLANK!', w * 0.5, 1295);
      frame(ctx, w, h);
    } else {
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, w, h);
    }
  }

  window.PZ_N3_PANELS = {
    drawDrawerUnlockPop,
    drawControlRoomSearch,
    drawPullLedgerFromDrawer,
    drawManifestDeskOpen,
    drawManifestSevenNames,
    drawPageTurnToLast,
    drawMarginNoteMacro,
    drawJuneValeReveal,
    drawNoahOtsLedger,
    drawClockStopMacro,
    drawCrtPowerOn,
    drawJuneWindowSeat,
    drawEmptySeatPan,
    drawPhotoTapedGlass,
    drawPhotoZoomNoah,
    drawRailClankCut,
  };
})();
