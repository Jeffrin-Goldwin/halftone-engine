// Articulated 2D Traditional Comic-Book Character Rigs (Multi-Part Hierarchical Canvas2D)
// Preserves exact approved designs: Noah Vale (fringe, left-brow scar, navy jacket, grey tee)
// and Mr. Rook (silver hair, grey moustache, charcoal overcoat, burgundy waistcoat, black folder).
// Zero flat pasted static PNGs: every limb, head, brow, eyelid, pupil, mouth, and coat flap animates independently!
(function () {
  const C = {
    ink: '#101116',
    navy: '#1F3047',
    navyDark: '#131E2E',
    navyLit: '#365070',
    tee: '#6F757A',
    teeDark: '#4D5258',
    pants: '#2F3338',
    pantsDark: '#1B1E22',
    skinN: '#C99C7C',
    skinNSh: '#9C7256',
    hairN: '#2A1F1A',
    hairNHi: '#4D3B32',
    skinR: '#C5B09B',
    skinRSh: '#93806D',
    hairR: '#B6B9BE',
    hairRDark: '#7C828B',
    coatR: '#2A2C2F',
    coatRDark: '#181A1D',
    coatRLit: '#45484E',
    vestR: '#5E2730',
    vestRDark: '#3E161D',
    shirt: '#D8E0D9',
    amber: '#D99A42',
    red: '#C83B35',
    brass: '#CFA24E',
    brassDark: '#8F6A25',
    cold: '#526D83',
  };

  function makeHalftone(ctx, color = 'rgba(16,17,22,0.34)', sp = 8, r = 2.0) {
    const p = document.createElement('canvas');
    p.width = sp * 2; p.height = sp * 2;
    const pc = p.getContext('2d');
    pc.fillStyle = color;
    for (const [x, y] of [[sp * 0.5, sp * 0.5], [sp * 1.5, sp * 1.5]]) {
      pc.beginPath(); pc.arc(x, y, r, 0, Math.PI * 2); pc.fill();
    }
    return ctx.createPattern(p, 'repeat');
  }

  function htClip(ctx, pathFn, alpha = 0.30, sp = 8, r = 2.0) {
    ctx.save();
    pathFn();
    ctx.clip();
    ctx.fillStyle = makeHalftone(ctx, `rgba(16,17,22,${alpha})`, sp, r);
    ctx.fillRect(-1000, -1000, 2000, 2000);
    ctx.restore();
  }

  function inkOutline(ctx, w = 6) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = w;
    ctx.stroke();
  }

  // Draw comic eye with independent blink (0=open, 1=shut), pupil offset, and widen (0..1)
  function drawEye(ctx, x, y, w, h, blink, lookX, lookY, widen, rimColor) {
    ctx.save();
    ctx.translate(x, y);
    const eh = h * (1 + widen * 0.42) * Math.max(0.08, 1 - blink);
    if (blink > 0.82) {
      ctx.beginPath();
      ctx.moveTo(-w, 2);
      ctx.quadraticCurveTo(0, 6, w, 2);
      inkOutline(ctx, 5);
      ctx.restore();
      return;
    }
    const p = () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, w, eh, 0, 0, Math.PI * 2);
    };
    p();
    ctx.fillStyle = '#E8ECE6';
    ctx.fill();
    ctx.save(); p(); ctx.clip();
    // Upper eyelid shadow
    ctx.fillStyle = 'rgba(16,17,22,0.22)';
    ctx.fillRect(-w - 2, -eh - 2, w * 2 + 4, eh * 0.55);
    // Iris/pupil
    const pr = Math.min(w * 0.52, eh * 0.72) * (1 - widen * 0.25);
    ctx.beginPath();
    ctx.arc(lookX * w * 0.36, lookY * eh * 0.28, pr, 0, Math.PI * 2);
    ctx.fillStyle = C.ink;
    ctx.fill();
    // Specular catchlight (can reflect red signal lamp!)
    ctx.beginPath();
    ctx.arc(lookX * w * 0.36 + pr * 0.35, lookY * eh * 0.28 - pr * 0.3, Math.max(2, pr * 0.32), 0, Math.PI * 2);
    ctx.fillStyle = rimColor || '#FFFFFF';
    ctx.fill();
    ctx.restore();
    p(); inkOutline(ctx, 4.5);
    // Bold upper comic lash line
    ctx.beginPath();
    ctx.moveTo(-w - 2, -eh * 0.15);
    ctx.quadraticCurveTo(0, -eh - 3, w + 2, -eh * 0.1);
    inkOutline(ctx, 6.5);
    ctx.restore();
  }

  // Draw Noah's articulated head (usable in full-body, OTS, AND close-up reaction panels!)
  function drawNoahHead(ctx, opts = {}) {
    const {
      yaw = 0,       // -1..1 head turn
      tilt = 0,
      blink = 0,
      lookX = 0,
      lookY = 0,
      widen = 0,
      brow = 0,      // -1 furrowed suspicious/fear, 0 neutral, +1 raised shocked
      browAsym = 0,  // -1..1 one-brow lift for suspicious acting!
      sweat = 0,     // 0..1 tension bead
      jitter = 0,    // subtle trembling iris offset
      mouth = 'neutral', // neutral | tight | gasp | open
      redReflect = 0,    // 0..1 red signal light reflecting on face/eyes!
      backView = false,
    } = opts;

    ctx.save();
    ctx.rotate(tilt);

    if (backView) {
      // Neck + back of head + loose dark fringe silhouette
      ctx.fillStyle = C.skinNSh;
      ctx.beginPath(); ctx.roundRect(-24, 34, 48, 42, 10); ctx.fill(); inkOutline(ctx, 6);
      const hp = () => {
        ctx.beginPath();
        ctx.moveTo(-48, -10);
        ctx.bezierCurveTo(-54, -76, 54, -76, 48, -10);
        ctx.bezierCurveTo(46, 36, 28, 56, 0, 56);
        ctx.bezierCurveTo(-28, 56, -46, 36, -48, -10);
        ctx.closePath();
      };
      hp(); ctx.fillStyle = C.hairN; ctx.fill();
      htClip(ctx, hp, 0.35, 7, 2.0);
      // Warm rim edge on right side of hair
      ctx.save(); hp(); ctx.clip();
      ctx.strokeStyle = redReflect > 0.2 ? C.red : C.amber;
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(8, -16, 48, -1.0, 0.7); ctx.stroke();
      ctx.restore();
      hp(); inkOutline(ctx, 6.5);
      // Ears
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(s * 48, 8, 10, 16, s * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = C.skinNSh; ctx.fill(); inkOutline(ctx, 5);
      }
      ctx.restore();
      return;
    }

    // Neck
    ctx.fillStyle = C.skinNSh;
    ctx.beginPath(); ctx.roundRect(-24, 40, 48, 44, 8); ctx.fill(); inkOutline(ctx, 5.5);
    // Ear back/front shifted by yaw
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 48 + yaw * 6, 4, 9, 17, s * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = s === -1 ? C.skinNSh : C.skinN; ctx.fill(); inkOutline(ctx, 5);
    }

    // Narrow jawed graphic-novel face
    const fp = () => {
      ctx.beginPath();
      ctx.moveTo(-48, -32);
      ctx.bezierCurveTo(-50, 22, -36, 52, yaw * 6, 62);
      ctx.bezierCurveTo(36, 52, 50, 22, 48, -32);
      ctx.bezierCurveTo(46, -68, -46, -68, -48, -32);
      ctx.closePath();
    };
    fp(); ctx.fillStyle = C.skinN; ctx.fill();

    // Chiaroscuro left cheek shadow + halftone + subtle stubble
    ctx.save(); fp(); ctx.clip();
    ctx.fillStyle = C.skinNSh;
    ctx.beginPath(); ctx.moveTo(-58, -70); ctx.lineTo(-4 + yaw * 14, -70);
    ctx.lineTo(-14 + yaw * 14, 70); ctx.lineTo(-58, 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.20)', 6, 1.5);
    ctx.fillRect(-58, -70, 52 + yaw * 14, 140);
    // Light stubble dots along chin
    ctx.fillStyle = makeHalftone(ctx, 'rgba(28,22,18,0.24)', 5, 1.1);
    ctx.beginPath(); ctx.ellipse(yaw * 6, 48, 36, 22, 0, 0, Math.PI * 2); ctx.fill();
    // Red emergency rim light when train arrives!
    if (redReflect > 0.05) {
      ctx.strokeStyle = `rgba(200,59,53,${0.88 * redReflect})`;
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.arc(6, 4, 46, -0.7, 1.0); ctx.stroke();
    } else {
      // Cool cyan/blue comic rim
      ctx.strokeStyle = 'rgba(82,109,131,0.55)';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(6, 4, 46, -0.6, 0.85); ctx.stroke();
    }
    ctx.restore();
    fp(); inkOutline(ctx, 6);

    // Features offset by head yaw!
    const fx = yaw * 13;
    const eyeRim = redReflect > 0.3 ? '#FF7068' : '#FFFFFF';
    drawEye(ctx, -19 + fx, -3, 11.5, 6.2, blink, lookX + jitter, lookY, widen * 0.78, eyeRim);
    drawEye(ctx,  19 + fx, -3, 11.5, 6.2, blink, lookX + jitter, lookY, widen * 0.78, eyeRim);

    // Subtle lower-lid tension / tired dark circles (Noah's signature sleepless look!)
    ctx.strokeStyle = redReflect > 0.3 ? 'rgba(200,59,53,0.45)' : 'rgba(16,17,22,0.34)';
    ctx.lineWidth = 2.6;
    for (const sx of [-19, 19]) {
      ctx.beginPath();
      ctx.moveTo(sx - 8 + fx, 7 + widen * 2.5);
      ctx.quadraticCurveTo(sx + fx, 10 + widen * 3.0, sx + 8 + fx, 6.5 + widen * 2.5);
      ctx.stroke();
    }

    // Eyebrows (with asymmetry option!) + Noah's signature faint scar through outer edge of LEFT eyebrow!
    const bLift = brow * 7.8;
    const bAs = browAsym * 6.5;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-34 + fx, -17 - bLift * 0.4 + bAs * 0.5 + (brow < 0 ? 3.5 : -3));
    ctx.lineTo(-8 + fx,  -17.5 - bLift - bAs * 0.3 + (brow < 0 ? -4 : 1.5));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8 + fx,   -17.5 - bLift + bAs * 0.8 + (brow < 0 ? -4 : 1.5));
    ctx.lineTo(34 + fx,  -17 - bLift * 0.4 + bAs * 0.4 + (brow < 0 ? 3.5 : -3));
    ctx.stroke();
    // Glabella worry crease between brows when tense/shocked
    if (brow < -0.25 || widen > 0.4) {
      ctx.strokeStyle = 'rgba(16,17,22,0.45)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-3 + fx, -22); ctx.lineTo(-2 + fx, -13); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3 + fx, -22); ctx.lineTo(2 + fx, -13); ctx.stroke();
    }
    // Signature scar notch on viewer's right (Noah's left brow!)
    ctx.strokeStyle = '#E6C6A8'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(27 + fx, -26 - bLift * 0.4 + bAs * 0.4); ctx.lineTo(23 + fx, -13 - bLift * 0.4 + bAs * 0.4); ctx.stroke();

    // Nose wedge + shadow
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(fx, -6); ctx.lineTo(fx + 5, 19); ctx.lineTo(fx - 5, 22); ctx.stroke();

    // Mouth (expressive comic gasp w/ teeth & tongue arc!)
    if (mouth === 'gasp') {
      const mp = () => {
        ctx.beginPath();
        ctx.ellipse(fx, 39, 13.5, 10.5, 0, 0, Math.PI * 2);
      };
      mp(); ctx.fillStyle = '#221014'; ctx.fill();
      ctx.save(); mp(); ctx.clip();
      ctx.fillStyle = '#E6ECE6'; ctx.fillRect(fx - 12, 28, 24, 5.5); // Upper teeth flash
      ctx.fillStyle = '#9E3338'; ctx.beginPath(); ctx.arc(fx, 49, 8.5, Math.PI, 0); ctx.fill(); // Tongue arc
      ctx.restore();
      mp(); inkOutline(ctx, 4.4);
    } else if (mouth === 'tight') {
      ctx.beginPath(); ctx.moveTo(-15 + fx, 38.5); ctx.quadraticCurveTo(fx, 36.5, 15 + fx, 38);
      inkOutline(ctx, 4.6);
      // Slight jaw tension tick below lower lip
      ctx.strokeStyle = 'rgba(16,17,22,0.38)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-7 + fx, 46); ctx.lineTo(7 + fx, 46); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-15 + fx, 37); ctx.quadraticCurveTo(fx, 40, 15 + fx, 36);
      inkOutline(ctx, 4.2);
    }

    // Subtle cheekbone sweat bead on intense reaction!
    if (sweat > 0.1) {
      ctx.save();
      ctx.globalAlpha = sweat;
      ctx.translate(34 + fx * 0.4, 2 + sweat * 6);
      ctx.beginPath();
      ctx.moveTo(0, -8); ctx.quadraticCurveTo(6.5, 2, 0, 8); ctx.quadraticCurveTo(-6.5, 2, 0, -8);
      ctx.closePath();
      ctx.fillStyle = redReflect > 0.3 ? '#FFB0AA' : '#D8E0D9'; ctx.fill();
      inkOutline(ctx, 2.6);
      ctx.restore();
    }

    // Short dark-brown hair with loose fringe!
    const hp = () => {
      ctx.beginPath();
      ctx.moveTo(-52, -16);
      ctx.bezierCurveTo(-58, -76, -16, -86, 8, -82);
      ctx.bezierCurveTo(42, -80, 58, -56, 52, -14);
      ctx.lineTo(44, -26); ctx.lineTo(36, -16);
      ctx.lineTo(24, -36); ctx.lineTo(12, -14);
      ctx.lineTo(-2, -32); ctx.lineTo(-16, -12);
      ctx.lineTo(-30, -34); ctx.lineTo(-42, -18);
      ctx.closePath();
    };
    hp(); ctx.fillStyle = C.hairN; ctx.fill();
    ctx.save(); hp(); ctx.clip();
    ctx.fillStyle = C.hairNHi;
    ctx.beginPath(); ctx.moveTo(2, -84); ctx.lineTo(48, -68); ctx.lineTo(32, -32); ctx.lineTo(4, -50); ctx.closePath(); ctx.fill();
    ctx.restore();
    hp(); inkOutline(ctx, 6);

    ctx.restore();
  }

  // Draw Mr. Rook's articulated head (narrow lined face, silver hair, grey moustache, talking mouth!)
  function drawRookHead(ctx, opts = {}) {
    const {
      yaw = 0, tilt = 0, blink = 0, lookX = 0, lookY = 0,
      brow = -0.3, talk = 0, // 0 closed .. 1 open syllable
    } = opts;
    ctx.save();
    ctx.rotate(tilt);

    // Neck + white shirt collar peek
    ctx.fillStyle = C.skinRSh;
    ctx.beginPath(); ctx.roundRect(-24, 42, 48, 44, 8); ctx.fill(); inkOutline(ctx, 5.5);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 48 + yaw * 5, 4, 9, 17, 0, 0, Math.PI * 2);
      ctx.fillStyle = s === -1 ? C.skinRSh : C.skinR; ctx.fill(); inkOutline(ctx, 5);
    }

    const fp = () => {
      ctx.beginPath();
      ctx.moveTo(-48, -32);
      ctx.bezierCurveTo(-50, 28, -34, 58, yaw * 6, 66);
      ctx.bezierCurveTo(34, 58, 50, 28, 48, -32);
      ctx.bezierCurveTo(46, -68, -46, -68, -48, -32);
      ctx.closePath();
    };
    fp(); ctx.fillStyle = C.skinR; ctx.fill();
    ctx.save(); fp(); ctx.clip();
    ctx.fillStyle = C.skinRSh;
    ctx.fillRect(-56, -70, 52 + yaw * 12, 145);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.22)', 6, 1.6);
    ctx.fillRect(-56, -70, 48 + yaw * 12, 145);
    // Warm amber rim light on Rook's lit side!
    ctx.strokeStyle = 'rgba(217,154,66,0.72)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(4, 2, 46, -0.6, 0.9); ctx.stroke();
    ctx.restore();
    fp(); inkOutline(ctx, 6);

    const fx = yaw * 12;
    // Age lines / sunken hollows
    ctx.strokeStyle = 'rgba(16,17,22,0.38)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-30 + fx, 8); ctx.lineTo(-14 + fx, 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14 + fx, 14); ctx.lineTo(30 + fx, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22 + fx, -36); ctx.lineTo(22 + fx, -36); ctx.stroke();

    drawEye(ctx, -19 + fx, -6, 11, 7.5, blink, lookX, lookY, 0, '#FFFFFF');
    drawEye(ctx,  19 + fx, -6, 11, 7.5, blink, lookX, lookY, 0, '#FFFFFF');

    // Heavy stern silver-grey brows
    ctx.strokeStyle = '#5D636B'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-35 + fx, -20); ctx.lineTo(-8 + fx, -17 + brow * -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8 + fx, -17 + brow * -6); ctx.lineTo(35 + fx, -20); ctx.stroke();

    // Narrow sharp nose
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(fx, -8); ctx.lineTo(fx + 5, 21); ctx.lineTo(fx - 6, 23); ctx.stroke();

    // Talking mouth under moustache
    if (talk > 0.15) {
      ctx.beginPath(); ctx.ellipse(fx, 43, 14, 4 + talk * 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1E1113'; ctx.fill(); inkOutline(ctx, 3.5);
    } else {
      ctx.beginPath(); ctx.moveTo(-14 + fx, 44); ctx.lineTo(14 + fx, 43); inkOutline(ctx, 4);
    }

    // Close-cropped grey moustache!
    ctx.beginPath();
    ctx.moveTo(-26 + fx, 36);
    ctx.quadraticCurveTo(fx, 24, 26 + fx, 36);
    ctx.lineTo(22 + fx, 42);
    ctx.quadraticCurveTo(fx, 33, -22 + fx, 42);
    ctx.closePath();
    ctx.fillStyle = '#8F959D'; ctx.fill(); inkOutline(ctx, 4.5);

    // Silver hair neatly combed back
    const hp = () => {
      ctx.beginPath();
      ctx.moveTo(-50, -18);
      ctx.bezierCurveTo(-56, -78, 56, -78, 50, -18);
      ctx.lineTo(44, -36);
      ctx.quadraticCurveTo(0, -56, -44, -36);
      ctx.closePath();
    };
    hp(); ctx.fillStyle = C.hairR; ctx.fill();
    ctx.save(); hp(); ctx.clip();
    ctx.fillStyle = C.hairRDark;
    ctx.fillRect(-56, -80, 48, 70);
    ctx.strokeStyle = 'rgba(16,17,22,0.32)'; ctx.lineWidth = 3;
    for (let x = -30; x <= 30; x += 14) {
      ctx.beginPath(); ctx.moveTo(x, -45); ctx.lineTo(x * 0.85, -72); ctx.stroke();
    }
    ctx.restore();
    hp(); inkOutline(ctx, 6);

    ctx.restore();
  }

  // Full articulated Noah Vale rig drawn into a canvas!
  function drawNoahRig(ctx, w, h, p = {}) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.94);
    const sc = h / 780;
    ctx.scale(sc, sc);

    const {
      breath = 0, sway = 0, armRAng = 0.08, armLAng = -0.1,
      backView = false, flashlight = false, head = {},
    } = p;

    // Legs (with subtle weight shift!)
    ctx.save();
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(s * 34 - 24, -270, 48, 240, 12);
      ctx.fillStyle = s === -1 ? C.pantsDark : C.pants;
      ctx.fill(); inkOutline(ctx, 6.5);
      // Boots
      ctx.beginPath(); ctx.roundRect(s * 34 - 28, -42, 58, 36, 10);
      ctx.fillStyle = C.ink; ctx.fill();
    }
    ctx.restore();

    // Torso pivot at hips (y=-265)
    ctx.save();
    ctx.translate(sway * 8, -265);
    ctx.rotate(sway * 0.03);

    const by = breath * 4;

    // Back arm (left side of screen)
    ctx.save();
    ctx.translate(-74, -215 + by);
    ctx.rotate(armLAng);
    ctx.beginPath(); ctx.roundRect(-22, -10, 44, 155, 18);
    ctx.fillStyle = C.navyDark; ctx.fill(); inkOutline(ctx, 6.5);
    ctx.beginPath(); ctx.roundRect(-19, 130, 38, 95, 16);
    ctx.fillStyle = C.navyDark; ctx.fill(); inkOutline(ctx, 6);
    ctx.beginPath(); ctx.arc(0, 232, 20, 0, Math.PI * 2);
    ctx.fillStyle = C.skinNSh; ctx.fill(); inkOutline(ctx, 5.5);
    ctx.restore();

    // Jacket torso
    const tp = () => {
      ctx.beginPath();
      ctx.roundRect(-78, -238 + by, 156, 250 - by, 24);
    };
    tp(); ctx.fillStyle = C.navy; ctx.fill();
    htClip(ctx, () => { ctx.beginPath(); ctx.rect(-82, -242, 82, 260); }, 0.36, 8, 2.2);
    ctx.save(); tp(); ctx.clip();
    if (!backView) {
      // Muted grey crew-neck tee inside open jacket!
      ctx.fillStyle = C.tee;
      ctx.fillRect(-30, -240 + by, 60, 250);
      inkOutline(ctx, 5);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-30, -238 + by); ctx.lineTo(-30, 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, -238 + by); ctx.lineTo(30, 14); ctx.stroke();
      // Chest pockets
      for (const s of [-1, 1]) {
        ctx.fillStyle = C.navyDark;
        ctx.beginPath(); ctx.roundRect(s * 52 - 18, -162 + by, 36, 20, 4); ctx.fill(); inkOutline(ctx, 4.5);
      }
      // Belt + tiny brass key hanging on hip!
      ctx.fillStyle = '#2B221D'; ctx.fillRect(-74, -18, 148, 22);
      ctx.fillStyle = '#B8B2A4'; ctx.fillRect(-14, -16, 28, 18);
      // Key glint on belt!
      ctx.strokeStyle = C.brass; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(-44, 16, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-44, 24); ctx.lineTo(-44, 52); ctx.stroke();
    } else {
      // Back jacket yoke seam
      ctx.strokeStyle = C.ink; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(-74, -165 + by); ctx.lineTo(74, -165 + by); ctx.stroke();
      ctx.strokeStyle = C.cold; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(70, -225 + by); ctx.lineTo(70, 0); ctx.stroke();
    }
    ctx.restore();
    tp(); inkOutline(ctx, 7);

    // Front arm (right side) — can sweep flashlight!
    ctx.save();
    ctx.translate(74, -215 + by);
    ctx.rotate(armRAng);
    ctx.beginPath(); ctx.roundRect(-22, -10, 44, 150, 18);
    ctx.fillStyle = C.navyLit; ctx.fill(); inkOutline(ctx, 6.5);
    // Forearm joint
    ctx.translate(0, 132);
    ctx.rotate(flashlight ? -0.65 : -0.15);
    ctx.beginPath(); ctx.roundRect(-19, -8, 38, 98, 16);
    ctx.fillStyle = C.navy; ctx.fill(); inkOutline(ctx, 6);
    ctx.beginPath(); ctx.arc(0, 96, 20, 0, Math.PI * 2);
    ctx.fillStyle = C.skinN; ctx.fill(); inkOutline(ctx, 5.5);
    if (flashlight) {
      // Classic heavy comic flashlight prop!
      ctx.save();
      ctx.translate(8, 98);
      ctx.rotate(-0.4);
      ctx.fillStyle = '#333A42';
      ctx.beginPath(); ctx.roundRect(-12, -12, 58, 24, 5); ctx.fill(); inkOutline(ctx, 5);
      ctx.fillStyle = '#FFD166';
      ctx.beginPath(); ctx.roundRect(42, -17, 14, 34, 4); ctx.fill(); inkOutline(ctx, 4.5);
      ctx.restore();
    }
    ctx.restore();

    // Head joint!
    ctx.save();
    ctx.translate(0, -310 + by);
    drawNoahHead(ctx, { ...head, backView });
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // Full articulated Mr. Rook rig!
  function drawRookRig(ctx, w, h, p = {}) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.94);
    const sc = h / 820;
    ctx.scale(sc, sc);

    const { breath = 0, sway = 0, armReach = 0, head = {} } = p;
    const by = breath * 3.5;

    // Legs & black dress shoes
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.roundRect(s * 32 - 22, -260, 44, 232, 10);
      ctx.fillStyle = C.coatRDark; ctx.fill(); inkOutline(ctx, 6.5);
      ctx.beginPath(); ctx.roundRect(s * 32 - 28, -38, 60, 32, 10);
      ctx.fillStyle = C.ink; ctx.fill();
    }

    // Long charcoal overcoat + sway!
    ctx.save();
    ctx.translate(sway * 6, -265);
    const coat = () => {
      ctx.beginPath();
      ctx.moveTo(-82, -262 + by);
      ctx.lineTo(82, -262 + by);
      ctx.lineTo(106 + sway * 10, 128);
      ctx.lineTo(-104 + sway * 10, 128);
      ctx.closePath();
    };
    coat(); ctx.fillStyle = C.coatR; ctx.fill();
    htClip(ctx, () => { ctx.beginPath(); ctx.rect(-120, -270, 122, 410); }, 0.38, 9, 2.5);
    ctx.save(); coat(); ctx.clip();
    // Burgundy waistcoat + white shirt + dark tie!
    ctx.fillStyle = C.vestR;
    ctx.beginPath(); ctx.moveTo(-42, -262 + by); ctx.lineTo(42, -262 + by); ctx.lineTo(48, -28); ctx.lineTo(-48, -28); ctx.closePath(); ctx.fill(); inkOutline(ctx, 5);
    ctx.fillStyle = C.shirt;
    ctx.beginPath(); ctx.moveTo(-26, -264 + by); ctx.lineTo(26, -264 + by); ctx.lineTo(0, -182 + by); ctx.closePath(); ctx.fill(); inkOutline(ctx, 4.5);
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.moveTo(-8, -252 + by); ctx.lineTo(8, -252 + by); ctx.lineTo(12, -162 + by); ctx.lineTo(0, -145 + by); ctx.lineTo(-12, -162 + by); ctx.closePath(); ctx.fill();
    // Waistcoat buttons
    for (const y of [-130, -98, -66]) {
      ctx.beginPath(); ctx.arc(0, y, 4.5, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();
    }
    ctx.restore();
    coat(); inkOutline(ctx, 7.5);

    // Left arm holding black folder
    ctx.save();
    ctx.translate(-78, -238 + by);
    ctx.rotate(0.14);
    ctx.beginPath(); ctx.roundRect(-22, -8, 44, 175, 18);
    ctx.fillStyle = C.coatRDark; ctx.fill(); inkOutline(ctx, 6.5);
    ctx.fillStyle = '#141519';
    ctx.beginPath(); ctx.roundRect(-48, 128, 72, 108, 6); ctx.fill(); inkOutline(ctx, 6);
    ctx.beginPath(); ctx.arc(4, 182, 20, 0, Math.PI * 2);
    ctx.fillStyle = C.skinRSh; ctx.fill(); inkOutline(ctx, 5.5);
    ctx.restore();

    // Right arm extending brass key forward toward Noah!
    ctx.save();
    ctx.translate(78, -238 + by);
    ctx.rotate(-0.18 - armReach * 0.92);
    ctx.beginPath(); ctx.roundRect(-22, -8, 44, 168, 18);
    ctx.fillStyle = C.coatRLit; ctx.fill(); inkOutline(ctx, 6.5);
    ctx.beginPath(); ctx.arc(0, 174, 21, 0, Math.PI * 2);
    ctx.fillStyle = C.skinR; ctx.fill(); inkOutline(ctx, 5.5);
    // Silver wristwatch glint
    ctx.fillStyle = '#B8B2A4'; ctx.fillRect(-19, 146, 38, 14);
    if (armReach > 0.25) {
      // Brass key hanging from Rook's fingers!
      ctx.save(); ctx.translate(0, 198); ctx.rotate(armReach * 0.65);
      ctx.strokeStyle = C.brass; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 56); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Head joint
    ctx.save();
    ctx.translate(0, -335 + by);
    drawRookHead(ctx, head);
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // Connected comic handoff panel with individual inked fingers, thumbs, knuckles & two distinct framing modes!
  // mode='transfer' (Panel 5a): Rook lowers key onto Noah's open receiving palm.
  // mode='macro0'   (Panel 5b): Tight 1.44x dramatic zoom onto the stamped `0` bow inside Noah's closing fingers + CLINK!
  function drawKeyHandoffPanel(ctx, w, h, progress, mode = 'transfer') {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.46, 30, w * 0.5, h * 0.46, w * 0.72);
    grad.addColorStop(0, mode === 'macro0' ? '#4C3922' : '#3A2E21');
    grad.addColorStop(0.55, '#1B2330');
    grad.addColorStop(1, '#101116');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    htClip(ctx, () => { ctx.beginPath(); ctx.rect(0, 0, w, h); }, 0.30, 14, 3.6);

    const k = Math.max(0, Math.min(1, progress));
    const ease = k * k * (3 - 2 * k);

    // Subtle graphic burst rays strictly in macro0 reveal!
    if (mode === 'macro0') {
      ctx.save();
      ctx.translate(w * 0.50, h * 0.46);
      ctx.strokeStyle = 'rgba(217,154,66,0.22)';
      ctx.lineWidth = 7;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + 0.1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 185, Math.sin(a) * 185);
        ctx.lineTo(Math.cos(a) * 580, Math.sin(a) * 580);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    if (mode === 'macro0') {
      ctx.translate(w * 0.50, h * 0.46);
      const z = 1.38 + Math.sin(Math.min(1, (k - 0.55) / 0.45) * Math.PI * 0.5) * 0.08;
      ctx.scale(z, z);
      ctx.translate(-w * 0.50, -h * 0.46);
    }

    // Physical transfer coordinates: Rook pinches ring (0..0.46), drops cleanly into Noah's palm (0.46..0.60), fingers curl (0.58..1)!
    const dropK = Math.max(0, Math.min(1, (k - 0.34) / 0.26));
    const curl = Math.max(0, Math.min(1, (k - 0.58) / 0.38));

    // ---- NOAH'S OPEN RECEIVING HAND (bottom-left, real fingers + thumb + palm crease!) ----
    ctx.save();
    ctx.translate(w * 0.34, h * 0.53 - dropK * 12);
    ctx.rotate(-0.14);
    // Navy utility jacket sleeve + button cuff
    ctx.fillStyle = C.navy;
    ctx.beginPath(); ctx.roundRect(-340, -48, 250, 128, 16); ctx.fill(); inkOutline(ctx, 9);
    ctx.fillStyle = C.navyDark;
    ctx.fillRect(-135, -44, 42, 120); inkOutline(ctx, 7);
    ctx.fillStyle = C.tee;
    ctx.fillRect(-100, -36, 20, 104); inkOutline(ctx, 5);
    // Palm base
    ctx.fillStyle = C.skinN;
    ctx.beginPath();
    ctx.moveTo(-88, -32); ctx.lineTo(42, -30);
    ctx.quadraticCurveTo(92, -26, 98, 16);
    ctx.quadraticCurveTo(92, 62, 42, 66);
    ctx.lineTo(-88, 60); ctx.closePath();
    ctx.fill(); inkOutline(ctx, 8);
    // Palm crease ink line
    ctx.strokeStyle = 'rgba(16,17,22,0.42)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-32, 6); ctx.quadraticCurveTo(22, 18, 66, 2); ctx.stroke();
    // 4 Individually inked fingers curling upward as key lands!
    const fyList = [-24, -4, 16, 36];
    const fLen = [84, 96, 86, 68];
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(82, fyList[i]);
      ctx.rotate(-curl * (0.48 + i * 0.05) + 0.06);
      ctx.fillStyle = i >= 2 ? C.skinNSh : C.skinN;
      ctx.beginPath(); ctx.roundRect(-10, -13, fLen[i], 26, 12); ctx.fill(); inkOutline(ctx, 6.5);
      // Knuckle crease tick
      ctx.strokeStyle = 'rgba(16,17,22,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(fLen[i] * 0.48, -9); ctx.lineTo(fLen[i] * 0.48, 9); ctx.stroke();
      ctx.restore();
    }
    // Thumb angled up along wrist side!
    ctx.save();
    ctx.translate(10, -32);
    ctx.rotate(-0.62 + curl * 0.24);
    ctx.fillStyle = C.skinN;
    ctx.beginPath(); ctx.roundRect(-14, -18, 86, 34, 15); ctx.fill(); inkOutline(ctx, 7);
    ctx.restore();
    ctx.restore();

    // ---- BRASS STATION KEY STAMPED `0` ----
    ctx.save();
    const keyX = w * 0.50 - ease * 8;
    const keyY = h * 0.34 + (dropK * dropK * (3 - 2 * dropK)) * (h * 0.145);
    ctx.translate(keyX, keyY);
    ctx.rotate(0.24 - dropK * 0.46 + (mode === 'macro0' ? 0.10 : 0));

    // Dark metal keyring
    ctx.strokeStyle = '#6C757D'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(0, -68, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -68, 48, 0, Math.PI * 2); ctx.stroke();
    // Brass shaft & cut teeth
    ctx.fillStyle = C.brass;
    ctx.beginPath(); ctx.roundRect(-16, 18, 32, 152, 6); ctx.fill(); inkOutline(ctx, 8);
    ctx.fillStyle = C.brassDark;
    ctx.fillRect(14, 106, 36, 22);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.strokeRect(14, 106, 36, 22);
    ctx.fillRect(14, 138, 28, 20); ctx.strokeRect(14, 138, 28, 20);
    // Brass bow stamped with crisp `0`!
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fillStyle = C.brass; ctx.fill(); inkOutline(ctx, 9);
    ctx.beginPath(); ctx.arc(0, 0, 41, 0, Math.PI * 2);
    ctx.strokeStyle = C.brassDark; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.font = '900 62px Impact, Arial Black, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('0', 0, 4);
    // Highlight spark glint!
    if (k > 0.48) {
      ctx.strokeStyle = '#FFF4C8'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(46, -54); ctx.lineTo(84, -90); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(60, -28); ctx.lineTo(100, -32); ctx.stroke();
    }
    ctx.restore();

    // ---- ROOK'S RELEASING HAND (top-right, pinching ring then withdrawing cleanly!) ----
    const rookLift = Math.max(0, (k - 0.34) / 0.66);
    ctx.save();
    ctx.translate(w * 0.59 + rookLift * 95, h * 0.25 - rookLift * 115);
    ctx.rotate(0.42 - rookLift * 0.14);
    // Charcoal overcoat sleeve + silver watch cuff
    ctx.fillStyle = C.coatR;
    ctx.beginPath(); ctx.roundRect(62, -52, 300, 128, 18); ctx.fill(); inkOutline(ctx, 9);
    ctx.fillStyle = '#B8B2A4';
    ctx.fillRect(46, -42, 24, 108); inkOutline(ctx, 6);
    // Wrist & palm
    ctx.fillStyle = C.skinR;
    ctx.beginPath(); ctx.roundRect(-24, -34, 80, 76, 20); ctx.fill(); inkOutline(ctx, 8);
    // Pinching index & middle fingers + lower thumb releasing the keyring!
    const spread = rookLift * 0.36;
    ctx.save(); ctx.translate(-16, -18); ctx.rotate(-spread - 0.12);
    ctx.fillStyle = C.skinR;
    ctx.beginPath(); ctx.roundRect(-84, -14, 92, 28, 13); ctx.fill(); inkOutline(ctx, 7);
    ctx.restore();
    ctx.save(); ctx.translate(-12, 6); ctx.rotate(-spread * 0.6 + 0.04);
    ctx.fillStyle = C.skinRSh;
    ctx.beginPath(); ctx.roundRect(-78, -12, 86, 26, 12); ctx.fill(); inkOutline(ctx, 6.5);
    ctx.restore();
    ctx.save(); ctx.translate(-10, 26); ctx.rotate(spread + 0.36);
    ctx.fillStyle = C.skinR;
    ctx.beginPath(); ctx.roundRect(-64, -12, 74, 28, 13); ctx.fill(); inkOutline(ctx, 7);
    ctx.restore();
    ctx.restore();

    ctx.restore(); // End macro zoom!

    // Diegetic comic SFX lettering `*CLINK!*` right beside key inside Panel 5b!
    if (mode === 'macro0' || k > 0.56) {
      const sk = mode === 'macro0' ? 1.0 : Math.min(1, (k - 0.56) / 0.16);
      ctx.save();
      ctx.translate(w * 0.72, h * 0.35);
      ctx.rotate(-0.14);
      ctx.scale(0.85 + sk * 0.30, 0.85 + sk * 0.30);
      ctx.font = '900 84px Impact, Arial Black, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.strokeText('CLINK!', 0, 0);
      ctx.fillStyle = C.amber; ctx.fillText('CLINK!', 0, 0);
      ctx.restore();
    }
  }

  window.PZ_RIGS = {
    drawNoahRig,
    drawRookRig,
    drawNoahHead,
    drawRookHead,
    drawKeyHandoffPanel,
  };
})();
