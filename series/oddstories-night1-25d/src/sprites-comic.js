// High-res 2D Comic-Book Illustrated Character Standees (Canvas -> THREE.CanvasTexture)
// Bold #0D0D12 ink outlines, angled Ben-Day halftone shadow screens, Synergy City palette lock.
(function () {
  const INK = '#0D0D12';
  const HAT_YEL = '#FFD166';
  const HAT_SH = '#D99B26';
  const COAT_TEAL = '#184E68';
  const COAT_DARK = '#0F2E40';
  const COAT_RIM = '#3CE6F0';
  const SKIN = '#F4EFE6';
  const SKIN_SH = '#D6CCBE';
  const SCARF_RED = '#E63946';
  const ORANGE_VEST = '#F4722B';

  function makeHalftonePattern(ctx, color = 'rgba(13,13,18,0.28)', spacing = 10, radius = 2.6) {
    const p = document.createElement('canvas');
    p.width = spacing * 2; p.height = spacing * 2;
    const pc = p.getContext('2d');
    pc.fillStyle = color;
    for (const [x, y] of [[spacing * 0.5, spacing * 0.5], [spacing * 1.5, spacing * 1.5]]) {
      pc.beginPath(); pc.arc(x, y, radius, 0, Math.PI * 2); pc.fill();
    }
    return ctx.createPattern(p, 'repeat');
  }

  function newCanvas(w = 600, h = 900) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return { c, ctx };
  }

  function drawHalftoneOverlay(ctx, drawClip, alpha = 0.34, spacing = 10, radius = 2.8) {
    ctx.save();
    drawClip();
    ctx.clip();
    ctx.fillStyle = makeHalftonePattern(ctx, `rgba(13,13,18,${alpha})`, spacing, radius);
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }

  function drawHat(ctx, cx, cy, scale = 1, back = false, tilt = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    // Wide sou'wester brim
    ctx.beginPath();
    ctx.moveTo(-128, 12);
    ctx.quadraticCurveTo(-136, 36, -60, 40);
    ctx.lineTo(68, 40);
    ctx.quadraticCurveTo(138, 36, 126, 8);
    ctx.quadraticCurveTo(0, -14, -128, 12);
    ctx.closePath();
    ctx.fillStyle = HAT_SH;
    ctx.fill();
    drawHalftoneOverlay(ctx, () => {
      ctx.beginPath(); ctx.rect(-140, 12, 160, 50);
    }, 0.25, 9, 2.3);
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();

    // Crown dome
    ctx.beginPath();
    ctx.moveTo(-88, 10);
    ctx.quadraticCurveTo(-84, -82, 0, -90);
    ctx.quadraticCurveTo(84, -82, 88, 10);
    ctx.quadraticCurveTo(0, 26, -88, 10);
    ctx.closePath();
    ctx.fillStyle = HAT_YEL;
    ctx.fill();

    // Shadow half + halftone
    drawHalftoneOverlay(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(-88, 10);
      ctx.quadraticCurveTo(-84, -82, -10, -88);
      ctx.quadraticCurveTo(-34, -20, -18, 16);
      ctx.closePath();
    }, 0.28, 9, 2.6);

    // Crisp comic specular highlight arc
    ctx.beginPath();
    ctx.moveTo(22, -70);
    ctx.quadraticCurveTo(60, -56, 68, -14);
    ctx.lineWidth = 10; ctx.strokeStyle = '#FFF5CC'; ctx.stroke();

    // Center stitched seam band
    ctx.beginPath();
    ctx.moveTo(0, -86);
    ctx.quadraticCurveTo(back ? 0 : 8, -32, 0, 16);
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(13,13,18,0.35)'; ctx.stroke();

    // Hat outline
    ctx.beginPath();
    ctx.moveTo(-88, 10);
    ctx.quadraticCurveTo(-84, -82, 0, -90);
    ctx.quadraticCurveTo(84, -82, 88, 10);
    ctx.quadraticCurveTo(0, 26, -88, 10);
    ctx.closePath();
    ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();

    // Hat strap button
    if (!back) {
      ctx.beginPath(); ctx.arc(0, -5, 7, 0, Math.PI * 2);
      ctx.fillStyle = INK; ctx.fill();
    }
    ctx.restore();
  }

  function drawKeeperHead(ctx, cx, cy, expr = 'neutral', lookDir = 0) {
    // Chin strap behind jaw
    ctx.beginPath();
    ctx.moveTo(-70 + cx, cy - 22);
    ctx.quadraticCurveTo(cx, cy + 104, 70 + cx, cy - 22);
    ctx.lineWidth = 8; ctx.strokeStyle = '#B88322'; ctx.stroke();

    // Face oval (slightly boxy comic chin)
    const facePath = () => {
      ctx.beginPath();
      ctx.moveTo(cx - 72, cy - 42);
      ctx.bezierCurveTo(cx - 78, cy + 48, cx - 44, cy + 84, cx, cy + 86);
      ctx.bezierCurveTo(cx + 44, cy + 84, cx + 78, cy + 48, cx + 72, cy - 42);
      ctx.bezierCurveTo(cx + 68, cy - 92, cx - 68, cy - 92, cx - 72, cy - 42);
      ctx.closePath();
    };
    facePath();
    ctx.fillStyle = SKIN;
    ctx.fill();

    // Shadow crescent on left cheek
    ctx.save();
    facePath(); ctx.clip();
    ctx.fillStyle = SKIN_SH;
    ctx.beginPath(); ctx.ellipse(cx - 64, cy + 18, 46, 95, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = makeHalftonePattern(ctx, 'rgba(13,13,18,0.16)', 8, 2.0);
    ctx.fillRect(cx - 90, cy - 90, 62, 185);
    // Crisp cyan rim on right cheek (storm night vibe!)
    ctx.strokeStyle = COAT_RIM; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx + 4, cy + 4, 72, -0.5, 0.9); ctx.stroke();
    ctx.restore();

    facePath(); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();

    // Messy dark hair tufts peeking beneath hat brim
    ctx.fillStyle = '#181E2E';
    ctx.beginPath();
    ctx.moveTo(cx - 72, cy - 26);
    ctx.lineTo(cx - 56, cy - 46);
    ctx.lineTo(cx - 42, cy - 28);
    ctx.lineTo(cx - 24, cy - 52);
    ctx.lineTo(cx + 2, cy - 30);
    ctx.lineTo(cx + 28, cy - 50);
    ctx.lineTo(cx + 50, cy - 26);
    ctx.lineTo(cx + 72, cy - 34);
    ctx.lineTo(cx + 72, cy - 66);
    ctx.lineTo(cx - 72, cy - 66);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();

    // Eyes shifted by lookDir (-1 left, 0 center, +1 right)
    const exOff = lookDir * 16;
    const eyeY = cy + 6;
    for (const side of [-1, 1]) {
      const ex = cx + side * 31 + exOff * 0.45;
      if (expr === 'shock' || expr === 'worried') {
        // Big wide expressive comic eyes!
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, expr === 'shock' ? 17 : 15, expr === 'shock' ? 22 : 18, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
        ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
        // Tiny trembling pupil
        ctx.beginPath();
        ctx.arc(ex + lookDir * 5, eyeY + (expr === 'shock' ? -1 : 2), expr === 'shock' ? 6 : 7.5, 0, Math.PI * 2);
        ctx.fillStyle = INK; ctx.fill();
        // Specular dot
        ctx.beginPath();
        ctx.arc(ex + lookDir * 5 + 2.5, eyeY - 3, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
      } else {
        // Alert determined dark eyes
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 13, 15, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
        ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex + lookDir * 4, eyeY + 1, 7, 0, Math.PI * 2);
        ctx.fillStyle = INK; ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + lookDir * 4 + 2.5, eyeY - 2, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
      }
    }

    // Eyebrows
    ctx.lineWidth = 8; ctx.strokeStyle = INK;
    if (expr === 'worried') {
      ctx.beginPath(); ctx.moveTo(cx - 42, cy - 18); ctx.lineTo(cx - 12, cy - 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 12, cy - 26); ctx.lineTo(cx + 42, cy - 18); ctx.stroke();
    } else if (expr === 'shock') {
      ctx.beginPath(); ctx.moveTo(cx - 44, cy - 30); ctx.quadraticCurveTo(cx - 26, cy - 42, cx - 10, cy - 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 10, cy - 30); ctx.quadraticCurveTo(cx + 26, cy - 42, cx + 44, cy - 30); ctx.stroke();
    } else if (expr === 'determined') {
      ctx.beginPath(); ctx.moveTo(cx - 42, cy - 26); ctx.lineTo(cx - 10, cy - 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 10, cy - 16); ctx.lineTo(cx + 42, cy - 26); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(cx - 40, cy - 20); ctx.lineTo(cx - 14, cy - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 14, cy - 22); ctx.lineTo(cx + 40, cy - 20); ctx.stroke();
    }

    // Small comic nose tick
    ctx.lineWidth = 5; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(cx + exOff * 0.4, cy + 20); ctx.lineTo(cx + exOff * 0.4 + 4, cy + 31); ctx.lineTo(cx + exOff * 0.4 - 4, cy + 33); ctx.stroke();

    // Mouth
    if (expr === 'shock') {
      ctx.beginPath(); ctx.ellipse(cx + exOff * 0.35, cy + 54, 15, 19, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#2A1118'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      // Tongue hint
      ctx.beginPath(); ctx.arc(cx + exOff * 0.35, cy + 63, 9, Math.PI, 0);
      ctx.fillStyle = '#E63946'; ctx.fill();
    } else if (expr === 'worried') {
      ctx.beginPath(); ctx.moveTo(cx - 20, cy + 56); ctx.quadraticCurveTo(cx, cy + 43, cx + 20, cy + 56);
      ctx.lineWidth = 6.5; ctx.strokeStyle = INK; ctx.stroke();
    } else if (expr === 'determined') {
      ctx.beginPath(); ctx.moveTo(cx - 22, cy + 53); ctx.lineTo(cx + 22, cy + 50);
      ctx.lineWidth = 6.5; ctx.strokeStyle = INK; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(cx - 16, cy + 52); ctx.quadraticCurveTo(cx, cy + 56, cx + 18, cy + 51);
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    }

    // Comic sweat drop on shock!
    if (expr === 'shock') {
      ctx.save();
      ctx.translate(cx + 88, cy - 12);
      ctx.rotate(0.2);
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(18, 6, 0, 20);
      ctx.quadraticCurveTo(-18, 6, 0, -24);
      ctx.closePath();
      ctx.fillStyle = COAT_RIM; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
    }
  }

  function buildKeeperPose(pose) {
    const { c, ctx } = newCanvas(600, 900);

    if (pose === 'topDown') {
      // Top-down POV climbing stairs (Steps 98 -> 99)
      const cx = 300, cy = 470;
      // Reaching arms & shoulders
      ctx.fillStyle = COAT_TEAL;
      for (const s of [-1, 1]) {
        const yOff = s === -1 ? -95 : -45;
        ctx.beginPath();
        ctx.roundRect(cx + s * 102 - 36, cy + yOff - 120, 72, 165, 32);
        ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
        // Hand
        ctx.beginPath(); ctx.arc(cx + s * 102, cy + yOff - 130, 30, 0, Math.PI * 2);
        ctx.fillStyle = SKIN; ctx.fill(); ctx.stroke();
      }
      // Shoulders oval
      ctx.beginPath(); ctx.ellipse(cx, cy, 148, 86, 0, 0, Math.PI * 2);
      ctx.fillStyle = COAT_TEAL; ctx.fill();
      drawHalftoneOverlay(ctx, () => { ctx.beginPath(); ctx.rect(cx - 160, cy, 160, 100); }, 0.34);
      ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
      // Giant yellow rain hat from above!
      ctx.beginPath(); ctx.ellipse(cx, cy - 8, 128, 118, 0, 0, Math.PI * 2);
      ctx.fillStyle = HAT_SH; ctx.fill();
      ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy - 10, 88, 80, 0, 0, Math.PI * 2);
      ctx.fillStyle = HAT_YEL; ctx.fill();
      drawHalftoneOverlay(ctx, () => { ctx.beginPath(); ctx.arc(cx - 28, cy + 8, 82, 0, Math.PI * 2); }, 0.25);
      ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      // Highlight wedge
      ctx.beginPath(); ctx.arc(cx + 22, cy - 32, 34, -1.2, 0.2);
      ctx.lineWidth = 12; ctx.strokeStyle = '#FFF5CC'; ctx.stroke();
      return c;
    }

    const cx = 300;
    const isBack = pose === 'back';
    const isReach = pose === 'switchReach';
    const isClimb = pose === 'climbSide';
    const isWrite = pose === 'write';

    // Boots & legs (anchored cleanly at y = 885!)
    ctx.fillStyle = '#151822';
    ctx.lineWidth = 10; ctx.strokeStyle = INK;
    if (isClimb) {
      // Dynamic striding legs
      ctx.beginPath(); ctx.roundRect(cx - 72, 665, 58, 195, 16); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx + 16, 625, 58, 200, 16); ctx.fill(); ctx.stroke();
      // Boots
      ctx.beginPath(); ctx.roundRect(cx - 78, 825, 86, 54, 18); ctx.fillStyle = HAT_SH; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx + 10, 790, 88, 54, 18); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.roundRect(cx - 66, 675, 52, 180, 14); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx + 14, 675, 52, 180, 14); ctx.fill(); ctx.stroke();
      // Yellow-trim storm boots!
      ctx.beginPath(); ctx.roundRect(cx - 78, 822, 76, 56, 16); ctx.fillStyle = '#1A1E2B'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx + 6, 822, 76, 56, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = HAT_YEL;
      ctx.fillRect(cx - 74, 862, 68, 12);
      ctx.fillRect(cx + 10, 862, 68, 12);
    }

    // Oversized flared raincoat torso
    const coatPath = () => {
      ctx.beginPath();
      ctx.moveTo(cx - 88, 345);
      ctx.quadraticCurveTo(cx - 128, 520, cx - 140, 725);
      ctx.quadraticCurveTo(cx, 748, cx + 140, 725);
      ctx.quadraticCurveTo(cx + 128, 520, cx + 88, 345);
      ctx.closePath();
    };
    coatPath();
    ctx.fillStyle = COAT_TEAL;
    ctx.fill();

    // Halftone shadow fold on left half + dark hem
    drawHalftoneOverlay(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(cx - 150, 340); ctx.lineTo(cx - 8, 340);
      ctx.lineTo(cx - 42, 748); ctx.lineTo(cx - 150, 748); ctx.closePath();
    }, 0.36, 10, 3.0);
    ctx.save(); coatPath(); ctx.clip();
    ctx.fillStyle = COAT_DARK;
    ctx.beginPath(); ctx.moveTo(cx - 150, 340); ctx.lineTo(cx - 26, 340); ctx.lineTo(cx - 56, 745); ctx.lineTo(cx - 150, 745); ctx.closePath(); ctx.fill();
    // Cyan comic rim light along right shoulder & edge!
    ctx.strokeStyle = COAT_RIM; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(cx + 84, 355); ctx.quadraticCurveTo(cx + 122, 520, cx + 132, 718); ctx.stroke();
    ctx.restore();

    coatPath(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();

    // Front buttons / seam
    if (!isBack) {
      ctx.beginPath(); ctx.moveTo(cx, 375); ctx.lineTo(cx, 725);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      for (const by of [445, 520, 595, 670]) {
        ctx.beginPath(); ctx.arc(cx - 16, by, 10, 0, Math.PI * 2);
        ctx.fillStyle = HAT_YEL; ctx.fill();
        ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      }
      // Pocket flaps
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.roundRect(cx + s * 66 - 28, 565, 56, 26, 6);
        ctx.fillStyle = COAT_DARK; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
      }
    } else {
      // Back center rain cape vent + subtle horizontal seam
      ctx.beginPath(); ctx.moveTo(cx - 98, 465); ctx.quadraticCurveTo(cx, 488, cx + 98, 465);
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    }

    // Arms
    if (isReach) {
      // Reaching straight LEFT toward the red lever switch!
      ctx.beginPath();
      ctx.moveTo(cx - 60, 390);
      ctx.lineTo(cx - 235, 345);
      ctx.lineTo(cx - 225, 412);
      ctx.lineTo(cx - 60, 455);
      ctx.closePath();
      ctx.fillStyle = COAT_TEAL; ctx.fill(); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx - 246, 376, 32, 0, Math.PI * 2);
      ctx.fillStyle = SKIN; ctx.fill(); ctx.stroke();
      // Right arm relaxed
      ctx.beginPath(); ctx.roundRect(cx + 76, 390, 56, 175, 24);
      ctx.fillStyle = COAT_TEAL; ctx.fill(); ctx.stroke();
    } else if (isWrite) {
      // Both forearms forward holding pen on desk logbook
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.roundRect(cx + s * 86 - 26, 405, 52, 155, 22);
        ctx.fillStyle = COAT_TEAL; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx - 56, 565, 25, 0, Math.PI * 2); ctx.fillStyle = SKIN; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 56, 565, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Pen in right hand!
      ctx.beginPath(); ctx.moveTo(cx + 56, 562); ctx.lineTo(cx + 12, 608);
      ctx.lineWidth = 9; ctx.strokeStyle = SCARF_RED; ctx.stroke();
    } else {
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + s * 98, 405);
        ctx.rotate(s * (isClimb ? -0.35 : 0.14));
        ctx.beginPath(); ctx.roundRect(-26, -10, 52, 185, 24);
        ctx.fillStyle = s === -1 ? COAT_DARK : COAT_TEAL; ctx.fill();
        ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 186, 25, 0, Math.PI * 2);
        ctx.fillStyle = SKIN; ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    // Pop of Alert-Red scarf at collar!
    ctx.beginPath();
    ctx.ellipse(cx, 355, 86, 32, 0, 0, Math.PI * 2);
    ctx.fillStyle = SCARF_RED; ctx.fill();
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    if (!isBack) {
      ctx.beginPath(); ctx.moveTo(cx + 22, 368); ctx.lineTo(cx + 42, 472); ctx.lineTo(cx + 6, 466); ctx.lineTo(cx - 2, 372); ctx.closePath();
      ctx.fillStyle = SCARF_RED; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
    }

    // Head + sou'wester hat!
    if (isBack) {
      // Back of head
      ctx.beginPath(); ctx.arc(cx, 252, 76, 0, Math.PI * 2);
      ctx.fillStyle = '#181E2E'; ctx.fill();
      ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
      drawHat(ctx, cx, 214, 1.08, true, 0);
    } else {
      const exprMap = {
        neutral: 'neutral', worried: 'worried', shock: 'shock',
        write: 'determined', switchReach: 'determined', climbSide: 'determined',
      };
      const lookMap = { neutral: 0, worried: -0.7, shock: -1.0, write: 0, switchReach: -0.9, climbSide: 0.7 };
      drawKeeperHead(ctx, cx, 258, exprMap[pose] || 'neutral', lookMap[pose] ?? 0);
      drawHat(ctx, cx, 200, 1.08, false, pose === 'shock' ? 0.06 : pose === 'worried' ? -0.04 : 0);
    }

    return c;
  }

  function buildMossSprite() {
    // Rugged fisherman Captain Moss waving on the boat deck!
    const { c, ctx } = newCanvas(420, 620);
    const cx = 210;
    // Legs
    ctx.fillStyle = '#1B2230'; ctx.lineWidth = 9; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.roundRect(cx - 52, 430, 44, 160, 12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(cx + 8, 430, 44, 160, 12); ctx.fill(); ctx.stroke();
    // Orange life vest torso
    ctx.beginPath(); ctx.roundRect(cx - 76, 232, 152, 224, 30);
    ctx.fillStyle = ORANGE_VEST; ctx.fill();
    drawHalftoneOverlay(ctx, () => { ctx.beginPath(); ctx.rect(cx - 80, 230, 75, 230); }, 0.3);
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    // Reflective tape stripes
    ctx.fillStyle = '#FFF5CC';
    ctx.fillRect(cx - 68, 360, 136, 18);
    ctx.fillRect(cx - 68, 396, 136, 14);
    // Waving megaphone arm raised high!
    ctx.save(); ctx.translate(cx - 68, 255); ctx.rotate(-0.65);
    ctx.beginPath(); ctx.roundRect(-24, -145, 48, 160, 22);
    ctx.fillStyle = '#1F5D6B'; ctx.fill(); ctx.stroke();
    // Yellow megaphone
    ctx.beginPath(); ctx.moveTo(-18, -140); ctx.lineTo(-56, -210); ctx.lineTo(36, -220); ctx.lineTo(18, -140); ctx.closePath();
    ctx.fillStyle = HAT_YEL; ctx.fill(); ctx.stroke();
    ctx.restore();
    // Bearded head
    ctx.beginPath(); ctx.arc(cx, 162, 62, 0, Math.PI * 2);
    ctx.fillStyle = SKIN; ctx.fill(); ctx.stroke();
    // Thick white-grey sea beard
    ctx.beginPath(); ctx.arc(cx, 182, 60, 0.1, Math.PI - 0.1);
    ctx.fillStyle = '#CED4DA'; ctx.fill(); ctx.stroke();
    // Captain beanie
    ctx.beginPath(); ctx.arc(cx, 136, 62, Math.PI, 0);
    ctx.fillStyle = '#2B3A4E'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = SCARF_RED;
    ctx.fillRect(cx - 64, 122, 128, 22); ctx.strokeRect(cx - 64, 122, 128, 22);
    // Eyes
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(cx - 18, 158, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 18, 158, 7, 0, Math.PI * 2); ctx.fill();
    return c;
  }

  function buildHarlanPortraitCanvas() {
    // Framed sepia/teal comic halftone portrait for Shot #3 ("Harlan vanished.")
    const { c, ctx } = newCanvas(520, 640);
    // Outer thick comic frame
    ctx.fillStyle = '#F4EFE6'; ctx.fillRect(0, 0, 520, 640);
    ctx.fillStyle = '#1C2A3B'; ctx.fillRect(36, 36, 448, 490);
    // Halftone sky inside portrait
    drawHalftoneOverlay(ctx, () => { ctx.beginPath(); ctx.rect(36, 36, 448, 490); }, 0.35, 14, 4.0);
    // Shoulders
    ctx.beginPath(); ctx.moveTo(76, 526); ctx.quadraticCurveTo(260, 360, 444, 526); ctx.closePath();
    ctx.fillStyle = '#0F2E40'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    // Head
    ctx.beginPath(); ctx.arc(260, 275, 96, 0, Math.PI * 2);
    ctx.fillStyle = '#D6CCBE'; ctx.fill(); ctx.stroke();
    // Shadow across eyes (ominous mystery!)
    ctx.fillStyle = 'rgba(13,13,18,0.68)';
    ctx.fillRect(160, 228, 200, 56);
    // Grey beard
    ctx.beginPath(); ctx.arc(260, 305, 86, 0.15, Math.PI - 0.15);
    ctx.fillStyle = '#ADB5BD'; ctx.fill(); ctx.stroke();
    // Old dark keeper cap
    ctx.beginPath(); ctx.moveTo(156, 232); ctx.quadraticCurveTo(260, 142, 364, 232); ctx.closePath();
    ctx.fillStyle = '#182433'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(148, 224, 224, 26, 8); ctx.fillStyle = '#0D0D12'; ctx.fill();
    // Label bar
    ctx.fillStyle = INK; ctx.font = '900 42px Impact, Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HARLAN · 1994–2024', 260, 588);
    // Red MISSING stamp diagonal!
    ctx.save(); ctx.translate(260, 340); ctx.rotate(-0.26);
    ctx.strokeStyle = '#E63946'; ctx.lineWidth = 11;
    ctx.strokeRect(-165, -48, 330, 96);
    ctx.fillStyle = '#E63946'; ctx.font = '900 66px Impact, Arial Black, sans-serif';
    ctx.fillText('VANISHED', 0, 24);
    ctx.restore();
    // Heavy outer border
    ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.strokeRect(9, 9, 502, 622);
    return c;
  }

  window.ComicSprites = {
    createTextures() {
      const wrap = (canvas) => {
        const tx = new THREE.CanvasTexture(canvas);
        tx.minFilter = THREE.LinearFilter;
        tx.magFilter = THREE.LinearFilter;
        tx.needsUpdate = true;
        return tx;
      };
      return {
        keeperBack: wrap(buildKeeperPose('back')),
        keeperNeutral: wrap(buildKeeperPose('neutral')),
        keeperWorried: wrap(buildKeeperPose('worried')),
        keeperShock: wrap(buildKeeperPose('shock')),
        keeperWrite: wrap(buildKeeperPose('write')),
        keeperReach: wrap(buildKeeperPose('switchReach')),
        keeperClimb: wrap(buildKeeperPose('climbSide')),
        keeperTopDown: wrap(buildKeeperPose('topDown')),
        moss: wrap(buildMossSprite()),
        harlanPortrait: wrap(buildHarlanPortraitCanvas()),
      };
    },
  };
})();
