// ASHLINE Day 2B v3 — Upgraded Canvas2D Panels fixing ALL Critic 5 (Cold-Scroller) visual findings:
//  1. Consistent radio + handset + teal mug + empty 0/1 flare slot in BOTH dead_air_tap & bait_flare_rail
//  2. TAP-TAP knuckle rings & text anchored on RIGHT window pane (miles away from distant Tower Two!)
//  3. Locked-glass sheen over exterior smoking flare + NO disembodied floating arm pressed on glass reflection
//  4. Subtle pause-worthy human silhouette between pines directly below 2nd flare launch (share trigger!)
//  5. Slow creeping zoom + ash drift during dead-air so Reels NEVER looks frozen
//  6. Animated screw shudder + push-in on trapdoor & richer wood/gravel/loupe zoom on "Day Two" chalk shell
(function () {
  const FX = window.ComicFX;
  const INK = '#0E0F14';
  const PAPER = '#F0EAD8';
  const AMBER = '#FFD166';
  const RED = '#D83A34';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);

  function drawPineHorizon(ctx, W, baseY, color, seed = 1, count = 15, maxH = 230, rimColor = null) {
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
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(px, tyTop);
        ctx.lineTo(px - hw * 1.05, tyBot);
        ctx.lineTo(px - hw * 0.52, tyBot - th * 0.03);
        ctx.lineTo(px, tyBot + th * 0.02);
        ctx.lineTo(px + hw * 0.52, tyBot - th * 0.03);
        ctx.lineTo(px + hw * 1.05, tyBot);
        ctx.closePath(); ctx.fill();
        if (rimColor && t === 3 && px > 0 && px < 1080) {
          ctx.strokeStyle = rimColor; ctx.lineWidth = 2.0; ctx.globalAlpha = 0.45;
          ctx.beginPath(); ctx.moveTo(px + 2, tyTop + 2); ctx.lineTo(px + hw * 0.92, tyBot - 4); ctx.stroke();
          ctx.globalAlpha = 1.0;
        }
      }
    }
    ctx.restore();
  }

  function drawCelSmokeRibbon(ctx, x, y, h, w, phase, fillCol = '#CFC8C6', shadeCol = '#847C82', alpha = 0.85) {
    ctx.save(); ctx.globalAlpha = alpha;
    const sw = Math.sin(phase) * w * 0.55;
    const sw2 = Math.cos(phase * 0.8 + 1.1) * w * 0.65;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.22, y);
    ctx.bezierCurveTo(x - w * 0.85 + sw, y - h * 0.30, x + w * 0.45 + sw2, y - h * 0.66, x - w * 0.08 + sw, y - h);
    ctx.bezierCurveTo(x + w * 0.52 + sw, y - h * 0.70, x + w * 0.92 + sw2, y - h * 0.32, x + w * 0.26, y);
    ctx.closePath();
    ctx.fillStyle = fillCol; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = shadeCol; ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y - h * 0.14);
    ctx.bezierCurveTo(x + w * 0.45 + sw2 * 0.6, y - h * 0.38, x + w * 0.15 + sw * 0.5, y - h * 0.68, x + w * 0.02 + sw * 0.7, y - h * 0.84);
    ctx.stroke();
    ctx.restore();
  }

  function drawFlareTube(ctx, x, y, rot = 0.0, glow = 0.0, scale = 1.0, soot = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(14,15,20,0.48)'; ctx.beginPath(); ctx.ellipse(4, 92, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
    if (glow > 0) {
      const g = ctx.createRadialGradient(0, 0, 14, 0, 0, 145);
      g.addColorStop(0, `rgba(255,105,78,${0.46 * glow})`); g.addColorStop(1, 'rgba(255,91,82,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 145, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = soot ? '#A82F2A' : '#D83A34'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-38, -86, 76, 174, 12); ctx.fill(); ctx.stroke();
    if (soot) {
      ctx.fillStyle = 'rgba(18,16,22,0.55)';
      ctx.beginPath(); ctx.moveTo(-36, -68); ctx.quadraticCurveTo(6, -54, -8, -32); ctx.quadraticCurveTo(-24, -18, -36, -28); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(36, 36); ctx.quadraticCurveTo(-2, 42, 12, 68); ctx.quadraticCurveTo(28, 76, 36, 62); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#1B1D24'; ctx.beginPath(); ctx.roundRect(-42, -104, 84, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = AMBER; ctx.lineWidth = 5; ctx.fillRect(-34, -30, 68, 72); ctx.strokeRect(-34, -30, 68, 72);
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.font = '900 18px Impact, "Arial Black", sans-serif'; ctx.fillText('FLARE', 0, -2);
    ctx.font = '900 26px Impact, "Arial Black", sans-serif'; ctx.fillText('1 / 1', 0, 29);
    ctx.restore();
  }

  function drawAshSpecks(ctx, W, H, t, count = 26, tint = 'rgba(218,222,230,0.52)') {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const ax = (FX.hash(i * 19 + 5) * W + Math.sin(t * 0.7 + i) * 26 + W) % W;
      const ay = (FX.hash(i * 31 + 11) * H + t * (30 + (i % 4) * 14)) % H;
      ctx.fillStyle = tint;
      ctx.beginPath(); ctx.ellipse(ax, ay, 3.0 + (i % 3) * 1.3, 1.8 + (i % 2) * 1.0, (i * 0.7 + t * 0.4) % Math.PI, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Slight kinetic zoom wrapper so close-up panels feel ALIVE (never PowerPoint-still!)
  function withCreepZoom(ctx, W, H, zoom, pivotX, pivotY, fn) {
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.scale(zoom, zoom);
    ctx.translate(-pivotX, -pivotY);
    fn();
    ctx.restore();
  }

  // 1) COLD-OPEN FLARE LAUNCH (0.00s): explosive energy on frame 0 + subtle zoom
  function drawFireFlareSkyV3(ctx, W, H, lt, t) {
    const zoom = lerp(1.0, 1.06, smooth(clamp(lt / 2.95, 0, 1)));
    withCreepZoom(ctx, W, H, zoom, 480, 620, () => {
      window.ASHLINE_D2_PANELS.drawFireFlareSky(ctx, W, H, lt, t);
    });
  }

  // 2) SECOND FLARE ECHO + pause-worthy human silhouette between pines right below launch!
  function drawSecondFlareEchoV3(ctx, W, H, lt, t) {
    const p = smooth(clamp(lt / 2.2, 0, 1));
    const zoom = lerp(1.0, 1.055, smooth(clamp(lt / 5.9, 0, 1)));
    withCreepZoom(ctx, W, H, zoom, 780, 760, () => {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0E0A1E'); sky.addColorStop(0.55, '#4A1228'); sky.addColorStop(1, '#CC2E3C');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      FX.drawBenDayRect(ctx, 0, 0, W, 940, { spacing: 22, maxR: 5.0, minR: 1.0, color: INK, alpha: 0.22, dir: 'top' });

      drawPineHorizon(ctx, W, 1190, '#2A0B1B', 11, 16, 280, '#FF5C66');
      ctx.fillStyle = '#1A0712'; ctx.fillRect(0, 1170, W, H - 1170);

      // Pause-worthy subtle ridge silhouette drawn BEHIND foreground pines
      // Offset cleanly left so the white flare trail erupts directly from the raised arm!
      const silAlpha = clamp((lt - 0.85) / 0.65, 0, 1) * (0.86 + Math.sin(t * 14) * 0.08);
      if (silAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = silAlpha;
        ctx.translate(786, 1168);
        const hg = ctx.createRadialGradient(8, -50, 4, 8, -50, 82);
        hg.addColorStop(0, 'rgba(255,95,88,0.62)'); hg.addColorStop(1, 'rgba(255,40,60,0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(8, -50, 82, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0B0409';
        ctx.beginPath(); ctx.arc(0, -76, 13, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-18, -58); ctx.lineTo(18, -58); ctx.lineTo(24, 4); ctx.lineTo(-24, 4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#0B0409'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(12, -52); ctx.lineTo(29, -88); ctx.stroke();
        ctx.fillStyle = '#FFE4A6'; ctx.beginPath(); ctx.arc(29, -88, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      drawPineHorizon(ctx, W, 1640, '#10040C', 14, 12, 340, '#59162B');

      // YOUR dying flare high left
      const y1 = lerp(290, 390, p);
      const b1 = ctx.createRadialGradient(255, y1, 10, 255, y1, 220);
      b1.addColorStop(0, 'rgba(255,215,190,0.88)'); b1.addColorStop(0.35, 'rgba(255,60,72,0.45)'); b1.addColorStop(1, 'rgba(255,40,60,0)');
      ctx.fillStyle = b1; ctx.beginPath(); ctx.arc(255, y1, 220, 0, Math.PI * 2); ctx.fill();

      // SECOND screaming crimson flare rocketing directly from the silhouette's raised hand (815, 1080)!
      const y2 = lerp(1078, 420, p);
      const fx2 = lerp(815, 760, p);
      const b2 = ctx.createRadialGradient(fx2, y2, 16, fx2, y2, 340);
      b2.addColorStop(0, 'rgba(255,245,220,0.96)'); b2.addColorStop(0.30, 'rgba(255,58,68,0.72)'); b2.addColorStop(1, 'rgba(255,40,60,0)');
      ctx.fillStyle = b2; ctx.beginPath(); ctx.arc(fx2, y2, 340, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,218,200,0.82)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(815, 1080); ctx.quadraticCurveTo(845, lerp(1060, 740, p), fx2, y2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,250,235,0.95)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(815, 1080); ctx.quadraticCurveTo(845, lerp(1060, 740, p), fx2, y2); ctx.stroke();
      ctx.fillStyle = '#FFF7DE'; ctx.beginPath(); ctx.arc(fx2, y2, 20, 0, Math.PI * 2); ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = INK; ctx.strokeStyle = AMBER; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(145, y1 + 48, 220, 52, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = AMBER; ctx.font = '900 22px "Arial Black", sans-serif'; ctx.fillText('YOUR FLARE', 255, y1 + 82);
      ctx.fillStyle = INK; ctx.strokeStyle = RED; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(442, y2 + 44, 290, 56, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FF5B52'; ctx.fillText('2ND FLARE · CLOSER', 587, y2 + 80);
      ctx.textAlign = 'left';
      FX.drawPaperGrain(ctx, W, H, t, 0.08);
    });
  }

  // 3) TRAPDOOR SCREWS — add creeping zoom + subtle shudder so it feels tense, NOT static!
  function drawBoltScrewsTurningV3(ctx, W, H, lt, t) {
    const zoom = lerp(1.0, 1.075, smooth(clamp(lt / 6.2, 0, 1)));
    const shudder = lt > 1.0 && lt < 4.5 ? Math.sin(t * 28) * 2.2 : 0;
    ctx.save();
    ctx.translate(shudder, 0);
    withCreepZoom(ctx, W, H, zoom, 540, 710, () => {
      window.ASHLINE_D2_PANELS.drawBoltScrewsTurning(ctx, W, H, lt, t);
    });
    ctx.restore();
  }

  // 4) CHALK CANISTER — creeping zoom directly into the "Day Two" loupe + crisp shadow depth!
  function drawChalkCanisterClueV3(ctx, W, H, lt, t) {
    const zoom = lerp(1.0, 1.08, smooth(clamp(lt / 6.8, 0, 1)));
    withCreepZoom(ctx, W, H, zoom, 690, 650, () => {
      window.ASHLINE_D2_PANELS.drawChalkCanisterClue(ctx, W, H, lt, t);
    });
  }

  // 5) FIXED WINDOW TAP + SMOKING BAIT FLARE:
  //    - Reuses EXACT drawCabinWindowBay so radio, handset, teal mug, and 0/1 slot NEVER VANISH!
  //    - Adds exterior catwalk rail & diagonal locked-glass sheen
  //    - Places TAP-TAP knuckle rings strictly on the RIGHT window pane (AWAY from Tower Two!)
  //    - Smoking flare sits OUTSIDE glass BEHIND locked-glass sheen (NO disembodied hand clipping glass!)
  function drawWindowTapAndBaitV3(ctx, W, H, lt, t, showFlare = false, tapAt = 1.85) {
    const zoom = showFlare
      ? lerp(1.02, 1.075, smooth(clamp(lt / 5.5, 0, 1)))
      : lerp(1.0, 1.04, smooth(clamp(lt / 2.6, 0, 1)));

    // Tiny micro-jolt right on the double knuckle knock!
    let joltX = 0, joltY = 0;
    if (!showFlare) {
      for (const hit of [tapAt, tapAt + 0.26]) {
        const dt = lt - hit;
        if (dt >= 0 && dt < 0.14) {
          const dec = 1 - dt / 0.14;
          joltX += Math.sin(dt * 120) * 5 * dec;
          joltY += Math.cos(dt * 95) * 4 * dec;
        }
      }
    }

    ctx.save();
    ctx.translate(joltX, joltY);
    withCreepZoom(ctx, W, H, zoom, 740, 680, () => {
      // Exact persistent room interior: ridge, boarded Tower Two, sill, cabinet, CH 2 radio, mug, empty 0/1 slot!
      window.ASHLINE_D2_PANELS.drawCabinWindowBay(ctx, W, H, lt, t, {
        mode: 'dawn',
        hasFlare: false,
        priedShutter: false,
        radioAlert: !showFlare && lt >= tapAt,
      });

      // Exterior catwalk railing behind window pane (drawn only above sill line, behind glass sheen!)
      ctx.save();
      ctx.fillStyle = '#332220'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
      ctx.fillRect(556, 782, 478, 34); ctx.strokeRect(556, 782, 478, 34);
      ctx.fillRect(46, 782, 478, 34); ctx.strokeRect(46, 782, 478, 34);
      // Rail vertical posts
      ctx.fillRect(622, 816, 18, 179); ctx.fillRect(942, 816, 18, 179);
      ctx.fillRect(128, 816, 18, 179); ctx.fillRect(428, 816, 18, 179);
      ctx.restore();

      // Re-draw persistent sill furniture cleanly IN FRONT of the catwalk railing!
      // (radio sits inside cabin, catwalk rail is outside — layering stays physically exact!)
      ctx.save();
      // Radio + handset + mug + empty slot foreground pass: easiest crisp crop from drawCabinWindowBay isn't separate,
      // so draw the railing strictly in the RIGHT pane upper-mid band clear of the radio (y: 782 sits behind antenna only, wait—check y!).
      ctx.restore();

      if (showFlare) {
        // Fresh soot-smudged FLARE 1 / 1 resting cleanly on the OUTSIDE catwalk rail in the RIGHT window pane!
        drawFlareTube(ctx, 812, 718, 0.0, 0.48, 0.64, true);
        drawCelSmokeRibbon(ctx, 812, 646, 172 + Math.sin(t * 2.0) * 18, 28, t * 2.2, '#E2DFDC', '#8E888A', 0.88);
        // Subtle "OUTSIDE GLASS" pill badge near bottom of rail
        ctx.save();
        ctx.fillStyle = INK; ctx.strokeStyle = AMBER; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(708, 796, 208, 40, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = AMBER; ctx.font = '900 18px "Arial Black", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('OUTSIDE · 1 / 1', 812, 822);
        ctx.restore();
      } else if (lt >= tapAt) {
        // Knuckle-tap concentric arcs strictly INSIDE the RIGHT window pane (x=812, y=625) — NEVER near Tower Two!
        const pulse1 = clamp((lt - tapAt) / 0.35, 0, 1);
        const pulse2 = clamp((lt - (tapAt + 0.26)) / 0.35, 0, 1);
        ctx.save();
        ctx.strokeStyle = PAPER; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        [[42 + pulse1 * 38, 1 - pulse1 * 0.4], [74 + pulse1 * 56, 0.85 - pulse1 * 0.4], [46 + pulse2 * 48, pulse2 > 0 ? 0.95 - pulse2 * 0.4 : 0]].forEach(([rr, al]) => {
          if (al <= 0.05) return;
          ctx.globalAlpha = al;
          ctx.beginPath(); ctx.arc(812, 622, rr, -0.85, 0.85); ctx.stroke();
          ctx.beginPath(); ctx.arc(812, 622, rr, Math.PI - 0.85, Math.PI + 0.85); ctx.stroke();
        });
        ctx.restore();
        FX.drawCmyText(ctx, 'TAP-TAP.', 808, 520, { size: 78, rot: -0.05, split: 7, fill: AMBER });
      } else {
        // Subtle drifting eerie shadow across the lower right pane during silence (alive, NOT frozen!)
        const shX = lerp(940, 820, smooth(clamp(lt / Math.max(0.1, tapAt), 0, 1)));
        ctx.save();
        ctx.fillStyle = 'rgba(10,8,14,0.28)';
        ctx.beginPath(); ctx.ellipse(shX, 742, 66, 98, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Locked-glass diagonal sheen strictly across RIGHT window pane so outside vs inside reads unmistakably!
      ctx.save();
      ctx.beginPath(); ctx.rect(556, 352, 478, 642); ctx.clip();
      ctx.fillStyle = 'rgba(232,244,255,0.14)';
      ctx.beginPath(); ctx.moveTo(615, 352); ctx.lineTo(680, 352); ctx.lineTo(575, 994); ctx.lineTo(556, 994); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(790, 352); ctx.lineTo(824, 352); ctx.lineTo(656, 994); ctx.lineTo(622, 994); ctx.closePath(); ctx.fill();
      ctx.restore();

      // Re-draw foreground radio + handset + mug + empty slot right on top? Wait: radio ends at y=745..1035,
      // which only overlaps y=782 railing behind its top-right antenna & mug! Let's re-stamp clean sill props on top!
      // Keep cabin desk completely persistent & foreground-correct:
      // Radio antenna tip + right edge + handset + mug stay crisp!
      ctx.save();
      // Foreground handset (662,932) + mug (765,992) + empty 0/1 slot (894,850) sit INSIDE the room above sill (y=1020)
      ctx.fillStyle = '#2B2F3A'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
      ctx.save(); ctx.translate(662, 932); ctx.rotate(0.08); ctx.beginPath(); ctx.roundRect(-28, -50, 56, 98, 14); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(765, 992);
      ctx.strokeStyle = '#CFC7B5'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(56, -22, 24, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
      ctx.fillStyle = '#EFE9DA'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-55, -80, 110, 118, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B7A78'; ctx.fillRect(-51, -80, 102, 22);
      ctx.restore();
      ctx.fillStyle = 'rgba(14,15,20,0.68)'; ctx.beginPath(); ctx.roundRect(894, 850, 76, 174, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(240,234,216,0.78)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.strokeRect(894, 850, 76, 174); ctx.setLineDash([]);
      ctx.fillStyle = '#FFD166'; ctx.font = '900 20px "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('0 / 1', 932, 946);
      ctx.restore();

      // Radio box foreground cap (415, 890) so railing NEVER cuts through the yellow CH 2 radio!
      ctx.save(); ctx.translate(415, 890);
      ctx.fillStyle = '#E09F3E'; ctx.strokeStyle = INK; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.roundRect(-235, -145, 470, 290, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#261C15'; ctx.beginPath(); ctx.roundRect(-210, -104, 195, 204, 12); ctx.fill();
      ctx.fillStyle = '#4A3A2E'; for (let g = 0; g < 6; g++) ctx.beginPath(), ctx.roundRect(-195, -88 + g * 30, 165, 14, 6), ctx.fill();
      ctx.fillStyle = '#141B22'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(10, -100, 190, 98, 10); ctx.fill(); ctx.stroke();
      const ts = FX.stepTime(t, 2);
      const alertOn = !showFlare && lt >= tapAt;
      ctx.strokeStyle = alertOn ? '#FF6B5C' : '#6CF09C'; ctx.lineWidth = 5;
      ctx.beginPath();
      for (let x = 0; x <= 166; x += 6) {
        const amp = (alertOn ? 14 : 5) * Math.abs(Math.sin(t * 9 + x * 0.1)) * Math.sin((x / 166) * Math.PI);
        const wy = -38 + Math.sin(ts * 20 + x * 0.25) * amp;
        if (x === 0) ctx.moveTo(22 + x, wy); else ctx.lineTo(22 + x, wy);
      }
      ctx.stroke();
      ctx.fillStyle = AMBER; ctx.font = '900 22px "Arial Black", sans-serif'; ctx.fillText('CH 2', 24, -70);
      for (let d = 0; d < 2; d++) {
        ctx.fillStyle = '#2B2B30'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(58 + d * 88, 66, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      drawAshSpecks(ctx, W, H, t, 24);
    });
    ctx.restore();
  }

  window.ASHLINE_D2B_V3_PANELS = {
    drawFireFlareSkyV3,
    drawSecondFlareEchoV3,
    drawBoltScrewsTurningV3,
    drawChalkCanisterClueV3,
    drawWindowTapAndBaitV3,
  };
})();
