// Reusable Platform Zero Night 1 Comic Panels & 3D Control Room Set
// Matches approved character sheets: June Vale (mustard cardigan, off-white dress, yellow star clip, paper star),
// Control Room (green CRT track diagrams, amber desk lamp, red-tipped OVERRIDE lever), Gate 4 padlock, PA horn.
(function () {
  const { createComicMaterial, makeOutlinedMesh } = window.ComicShader;
  const C = {
    ink: '#101116',
    navy: '#172338',
    cold: '#526D83',
    concrete: '#B8B2A4',
    amber: '#D99A42',
    red: '#C83B35',
    pale: '#D8E0D9',
    crt: '#6EE2A2',
    crtBg: '#0E241C',
    juneSkin: '#B68562',
    juneSkinSh: '#8B6043',
    juneHair: '#1D1819',
    cardigan: '#C7A149',
    cardiganDark: '#9A782C',
    dress: '#DDD7CA',
    starYellow: '#E5C65C',
  };

  function makeHalftone(ctx, color = 'rgba(16,17,22,0.32)', sp = 10, r = 2.6) {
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

  function makeCanvasTex(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); fn(ctx, w, h);
    const tx = new THREE.CanvasTexture(c);
    tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter;
    tx.needsUpdate = true;
    return { canvas: c, ctx, tex: tx };
  }

  // ===== 1. REUSABLE 3D HALFTONE CONTROL ROOM =====
  function createControlRoomSet() {
    const group = new THREE.Group();
    const wallMat = createComicMaterial('#5D6366', { shadowColor: '#172338', rimColor: '#526D83', dotScale: 12, dotStrength: 0.44, rimStrength: 0.30 });
    const deskMat = createComicMaterial('#4B372B', { shadowColor: '#18110C', rimColor: '#D99A42', dotScale: 11, dotStrength: 0.40, rimStrength: 0.34 });
    const metalMat = createComicMaterial('#262D35', { shadowColor: '#101116', rimColor: '#526D83', dotScale: 10, dotStrength: 0.44 });
    const brassMat = createComicMaterial('#CFA24E', { shadowColor: '#5C4318', rimColor: '#FFF4C8', dotScale: 9, dotStrength: 0.30 });
    const redMat = createComicMaterial('#C83B35', { shadowColor: '#4A1214', rimColor: '#FFD166', dotScale: 9, dotStrength: 0.32 });

    // Back wall framing reinforced observation window overlooking dark tunnel
    const wallL = makeOutlinedMesh(new THREE.BoxGeometry(3.2, 8.5, 0.3), wallMat, 0.015);
    wallL.position.set(-3.4, 3.8, -2.0); group.add(wallL);
    const wallR = makeOutlinedMesh(new THREE.BoxGeometry(3.2, 8.5, 0.3), wallMat, 0.015);
    wallR.position.set(3.4, 3.8, -2.0); group.add(wallR);
    const wallBot = makeOutlinedMesh(new THREE.BoxGeometry(4.2, 2.7, 0.3), wallMat, 0.015);
    wallBot.position.set(0, 1.35, -2.0); group.add(wallBot);
    const wallTop = makeOutlinedMesh(new THREE.BoxGeometry(4.2, 2.6, 0.3), wallMat, 0.015);
    wallTop.position.set(0, 6.75, -2.0); group.add(wallTop);
    // Dark tunnel backdrop seen through reinforced window!
    const winVoid = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4), new THREE.MeshBasicMaterial({ color: '#0C121D' }));
    winVoid.position.set(0, 4.0, -2.6); group.add(winVoid);
    const winFrame = makeOutlinedMesh(new THREE.BoxGeometry(3.85, 0.16, 0.36), metalMat, 0.04);
    winFrame.position.set(0, 2.7, -1.92); group.add(winFrame);

    // Pinned yellowed rules sheet pulled forward in Z above winFrame bar (zero clipping!)
    const pinnedSheet = makeOutlinedMesh(new THREE.BoxGeometry(1.12, 1.45, 0.05), new THREE.MeshBasicMaterial({ color: '#D8CFAF' }), 0.05);
    pinnedSheet.position.set(1.52, 3.12, -1.58); pinnedSheet.rotation.z = -0.04;
    group.add(pinnedSheet);
    const sheetPin = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), new THREE.MeshBasicMaterial({ color: '#C83B35' }));
    sheetPin.position.set(1.52, 3.75, -1.53); group.add(sheetPin);
    for (let li = 0; li < 6; li++) {
      const ruleLine = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.035), new THREE.MeshBasicMaterial({ color: '#2B3038' }));
      ruleLine.position.set(1.52, 3.53 - li * 0.16, -1.535); ruleLine.rotation.z = -0.04; group.add(ruleLine);
    }
    const r7Line = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.075), new THREE.MeshBasicMaterial({ color: '#101116' }));
    r7Line.position.set(1.52, 2.55, -1.535); r7Line.rotation.z = -0.02; group.add(r7Line);

    // Thick wood console desk
    const desk = makeOutlinedMesh(new THREE.BoxGeometry(7.2, 0.32, 2.4), deskMat, 0.025);
    desk.position.set(0, 1.15, 0.65); group.add(desk);
    const deskBase = makeOutlinedMesh(new THREE.BoxGeometry(7.0, 1.4, 0.28), metalMat, 0.02);
    deskBase.position.set(0, 0.35, 1.72); group.add(deskBase);

    // Live animated CRT monitor track diagram canvas!
    const crtData = makeCanvasTex(360, 240, () => {});
    const updateCRT = (t, alert = false, statusOverride = null) => {
      const { ctx, canvas } = crtData;
      ctx.fillStyle = alert ? '#2A0E10' : C.crtBg;
      ctx.fillRect(0, 0, 360, 240);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let y = 0; y < 240; y += 6) ctx.fillRect(0, y, 360, 2);
      ctx.strokeStyle = alert ? '#E2524C' : C.crt; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(20, 80); ctx.lineTo(340, 80); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 150); ctx.lineTo(340, 150); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(95, 80); ctx.lineTo(195, 150); ctx.stroke();
      const bx = alert ? (110 + ((t * 48) % 160)) : 280;
      ctx.fillStyle = alert ? '#FFD166' : C.crt;
      ctx.fillRect(bx, alert ? 140 : 72, 28, 18);
      ctx.font = '900 22px monospace';
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(alert ? 'PLAT 0 !!' : 'ALL CLEAR', 20, 38);
      ctx.fillText(statusOverride || (alert ? '00:00' : 'TEST 4/6'), 20, 212);
      crtData.tex.needsUpdate = true;
    };
    updateCRT(0, false);

    // Center & Left retro CRT monitors
    for (const [mx, ry, sc] of [[-1.15, 0.32, 0.92], [0.22, -0.05, 1.12]]) {
      const mg = new THREE.Group();
      mg.position.set(mx, 1.72, 0.15); mg.rotation.y = ry; mg.scale.setScalar(sc);
      const box = makeOutlinedMesh(new THREE.BoxGeometry(1.18, 0.88, 0.78), createComicMaterial('#6F726B', { shadowColor: '#212529' }), 0.035);
      mg.add(box);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.62), new THREE.MeshBasicMaterial({ map: crtData.tex }));
      scr.position.set(0, 0.03, 0.405); mg.add(scr);
      group.add(mg);
    }

    // Physical red-tipped OVERRIDE pass-through lever (Shot 13!)
    const leverBase = makeOutlinedMesh(new THREE.BoxGeometry(0.55, 0.24, 0.72), metalMat, 0.05);
    leverBase.position.set(1.48, 1.42, 0.92); group.add(leverBase);
    const leverPivot = new THREE.Group();
    leverPivot.position.set(1.48, 1.52, 0.92);
    const rod = makeOutlinedMesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), brassMat, 0.06);
    rod.position.y = 0.38; leverPivot.add(rod);
    const handle = makeOutlinedMesh(new THREE.SphereGeometry(0.16, 12, 10), redMat, 0.06);
    handle.position.y = 0.80; leverPivot.add(handle);
    group.add(leverPivot);

    // Warm sodium-amber desk lamp + translucent cone
    const lampStem = makeOutlinedMesh(new THREE.CylinderGeometry(0.04, 0.05, 0.92, 8), brassMat, 0.06);
    lampStem.position.set(-1.92, 1.72, 0.9); group.add(lampStem);
    const shade = makeOutlinedMesh(new THREE.ConeGeometry(0.32, 0.26, 12), brassMat, 0.05);
    shade.position.set(-1.92, 2.2, 0.9); group.add(shade);
    const lampCone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.6, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#D99A42', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    lampCone.position.set(-1.92, 1.35, 0.9); group.add(lampCone);

    return { group, leverPivot, updateCRT, winVoid };
  }

  // ===== 2. JUNE VALE WINDOW KNOCK CLOSE-UP (Shot 15 — Exact Character Lock!) =====
  function drawJuneWindowKnock(ctx, w, h, lt) {
    // Pitch-black carriage interior behind reflective glass
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, 40, w * 0.5, h * 0.44, w * 0.75);
    bg.addColorStop(0, '#222831'); bg.addColorStop(0.6, '#12151C'); bg.addColorStop(1, '#090A0E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Window frame border
    ctx.strokeStyle = '#384048'; ctx.lineWidth = 42; ctx.strokeRect(21, 21, w - 42, h - 42);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.strokeRect(42, 42, w - 84, h - 84);

    // Subtle knock ripple timings: 3 DISTINCT KNOCKS in dead silence (84.60, 85.90, 87.15s world time; shot starts @ 78.80s!)
    const knockTimes = [5.80, 7.10, 8.35];
    let hitPulse = 0;
    let activeKnock = -1;
    for (let i = 0; i < knockTimes.length; i++) {
      const d = lt - knockTimes[i];
      if (d >= 0 && d < 0.85) { hitPulse = 1 - d / 0.85; activeKnock = i; }
    }

    // Brief locked-door seam intro (lt < 1.15s: literally proves "The doors don't open.")
    if (lt < 1.15) {
      ctx.beginPath();
      ctx.fillStyle = '#1E252D'; ctx.fillRect(0, 0, w, h);
      // Twin closed steel subway doors with heavy center rubber gasket seam
      ctx.fillStyle = '#333C46'; ctx.fillRect(60, 220, w * 0.5 - 88, 1180);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.strokeRect(60, 220, w * 0.5 - 88, 1180);
      ctx.fillStyle = '#333C46'; ctx.fillRect(w * 0.5 + 28, 220, w * 0.5 - 88, 1180);
      ctx.strokeRect(w * 0.5 + 28, 220, w * 0.5 - 88, 1180);
      // Thick black rubber center seal vibrating slightly (sealed shut!)
      const j = Math.sin(lt * 40) * 1.8;
      ctx.fillStyle = '#0D0E12'; ctx.fillRect(w * 0.5 - 28 + j, 220, 56, 1180);
      // Dark upper door windows
      for (const wx of [150, w * 0.5 + 90]) {
        ctx.fillStyle = '#0A0D12'; ctx.beginPath(); ctx.roundRect(wx, 380, 300, 480, 26); ctx.fill(); ink(ctx, 10);
        ctx.fillStyle = 'rgba(82,109,131,0.18)';
        ctx.beginPath(); ctx.moveTo(wx + 40, 390); ctx.lineTo(wx + 110, 390); ctx.lineTo(wx + 20, 850); ctx.lineTo(wx, 850); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.0); ctx.fillRect(0, 0, w, h);
      // Crisp badge drawn AFTER halftone so white text stays pure & sharp!
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(w * 0.5 - 170, 956, 340, 68, 12); ctx.fill(); ink(ctx, 8);
      ctx.font = '900 34px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeText('DOORS SEALED', w * 0.5, 991);
      ctx.fillStyle = '#FFFFFF'; ctx.fillText('DOORS SEALED', w * 0.5, 991);
      return;
    }

    // Window pane frame & rubber gasket establishing "behind the dark glass"
    const wx0 = 86, wy0 = 260, ww = w - 172, wh = 875;
    ctx.fillStyle = '#2B323A'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#141820'; ctx.beginPath(); ctx.roundRect(wx0, wy0, ww, wh, 48); ctx.fill(); ink(ctx, 18);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(wx0 + 18, wy0 + 18, ww - 36, wh - 36, 36); ctx.clip();
    ctx.fillStyle = bg; ctx.fillRect(wx0, wy0, ww, wh);

    // June grounded behind bottom window sill, softly breathing + reacting to each knock!
    const cx = w * 0.43, cy = h * 0.44 + Math.sin(lt * 2.6) * 4 + hitPulse * 5;
    const headTilt = hitPulse > 0 ? (activeKnock === 0 ? -0.06 : activeKnock === 1 ? 0.05 : -0.08) * hitPulse : Math.sin(lt * 1.6) * 0.025;
    const eyeShift = activeKnock === 2 ? 0 : (hitPulse > 0 ? 5 : Math.sin(lt * 1.8) * 3);
    const browUrg = activeKnock === 2 ? 10 : (hitPulse > 0 ? 6 : 0);

    // June's ATTACHED mustard-cardigan arm rising cleanly FROM behind her shoulder seam to knocking hand!
    let pullBack = 0;
    for (const kt of knockTimes) {
      const pre = kt - lt;
      if (pre > 0 && pre < 0.35) pullBack = (1 - pre / 0.35);
    }
    const hx = w * 0.72 + pullBack * 20 - hitPulse * 8;
    const hy = h * 0.47 + pullBack * 24 - hitPulse * 14;
    const hScale = 1.0 - pullBack * 0.14 + hitPulse * 0.18;
    const hRot = -pullBack * 0.18 + hitPulse * 0.08;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1.08, 1.08);
    ctx.rotate(headTilt * 0.45);

    // Shoulders — muted mustard-yellow cardigan extending down behind window sill!
    ctx.fillStyle = C.cardigan;
    ctx.beginPath();
    ctx.moveTo(-195, 420); ctx.quadraticCurveTo(-185, 118, 0, 108); ctx.quadraticCurveTo(185, 118, 195, 420);
    ctx.closePath(); ctx.fill(); ink(ctx, 9);
    // Dress center V
    ctx.fillStyle = C.dress;
    ctx.beginPath(); ctx.moveTo(-58, 112); ctx.lineTo(58, 112); ctx.lineTo(44, 420); ctx.lineTo(-44, 420); ctx.closePath();
    ctx.fill(); ink(ctx, 7);
    // Small dark collar flaps
    ctx.fillStyle = '#252932';
    ctx.beginPath(); ctx.moveTo(-58, 112); ctx.lineTo(-10, 160); ctx.lineTo(-42, 178); ctx.closePath(); ctx.fill(); ink(ctx, 6);
    ctx.beginPath(); ctx.moveTo(58, 112); ctx.lineTo(10, 160); ctx.lineTo(42, 178); ctx.closePath(); ctx.fill(); ink(ctx, 6);
    // Folded paper star cradled against chest!
    ctx.save(); ctx.translate(-12, 232); ctx.rotate(-0.15);
    ctx.fillStyle = '#ECE6D8';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 48 : 22;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ink(ctx, 5.5);
    ctx.restore();

    // Chin-length dark bob hair back layer
    ctx.fillStyle = C.juneHair;
    ctx.beginPath();
    ctx.moveTo(-132, -32); ctx.bezierCurveTo(-148, -165, 148, -165, 132, -32);
    ctx.lineTo(148, 108); ctx.lineTo(-148, 108); ctx.closePath();
    ctx.fill(); ink(ctx, 9);

    // Warm medium-brown soft round child face!
    ctx.fillStyle = C.juneSkin;
    ctx.beginPath();
    ctx.ellipse(0, 6, 106, 112, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = C.juneSkinSh;
    ctx.fillRect(-120, -120, 74, 260);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.22)', 8, 2.0);
    ctx.fillRect(-120, -120, 78, 260);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 6, 106, 112, 0, 0, Math.PI * 2); ink(ctx, 8.5);

    // Large gentle dark-brown eyes (subtle blink + glance toward knocking hand!)
    const blk = ((lt + 0.5) % 2.4 < 0.12) ? 0.9 : 0.0;
    for (const sx of [-42, 42]) {
      if (blk > 0.5) {
        ctx.beginPath(); ctx.moveTo(sx - 20, 12); ctx.quadraticCurveTo(sx, 20, sx + 20, 12); ink(ctx, 7);
      } else {
        ctx.beginPath(); ctx.ellipse(sx, 12, 22, 25 + browUrg * 0.35, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#F0ECE2'; ctx.fill(); ink(ctx, 6.5);
        ctx.beginPath(); ctx.arc(sx + eyeShift, 14, 14 - browUrg * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = '#2A1912'; ctx.fill();
        ctx.beginPath(); ctx.arc(sx + eyeShift + 5, 8, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
      }
    }
    // Gentle worried brows (lift higher with desperation by knock 3!)
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-64, -22 - browUrg * 0.4); ctx.lineTo(-22, -32 - browUrg); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -32 - browUrg); ctx.lineTo(64, -22 - browUrg * 0.4); ctx.stroke();
    // Small frightened mouth (parts slightly on knock 3!)
    if (activeKnock === 2 && hitPulse > 0.15) {
      ctx.beginPath(); ctx.ellipse(0, 72, 16, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#2B1518'; ctx.fill(); ink(ctx, 5.5);
    } else {
      ctx.beginPath(); ctx.moveTo(-18, 72); ctx.quadraticCurveTo(0, 62 - browUrg * 0.4, 18, 72); ink(ctx, 5.5);
    }

    // Straight dark fringe + signature FADED YELLOW STAR HAIR CLIP on viewer's left (her right side)!
    ctx.fillStyle = C.juneHair;
    ctx.beginPath();
    ctx.moveTo(-114, -18); ctx.bezierCurveTo(-118, -142, 118, -142, 114, -18);
    ctx.lineTo(80, -48); ctx.lineTo(42, -26); ctx.lineTo(6, -54); ctx.lineTo(-28, -24); ctx.lineTo(-68, -48);
    ctx.closePath(); ctx.fill(); ink(ctx, 8);
    // Star hair clip!
    ctx.save(); ctx.translate(-74, -46); ctx.rotate(-0.2);
    ctx.fillStyle = C.starYellow;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 28 : 13;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ink(ctx, 5.5);
    ctx.restore();
    ctx.restore(); // end June scale

    // Diagonal glass reflection veil + halftone gloom
    ctx.save();
    ctx.fillStyle = 'rgba(10,14,22,0.34)'; ctx.fillRect(42, 42, w - 84, h - 84);
    ctx.fillStyle = 'rgba(216,224,217,0.10)';
    ctx.beginPath(); ctx.moveTo(120, 42); ctx.lineTo(310, 42); ctx.lineTo(90, h - 42); ctx.lineTo(42, h - 42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.28)', 14, 3.2);
    ctx.fillRect(42, 42, w - 84, h - 84);
    ctx.restore();

    // June's ATTACHED mustard-cardigan forearm rising naturally FROM her outer shoulder seam (cx+168, cy+210) -> wrist -> palm!
    ctx.save();
    const shX = cx + 168, shY = cy + 205;
    const elbX = cx + 258, elbY = cy + 165;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = C.ink; ctx.lineWidth = 76;
    ctx.beginPath(); ctx.moveTo(shX, shY); ctx.quadraticCurveTo(elbX, elbY, hx, hy + 28); ctx.stroke();
    ctx.strokeStyle = C.cardigan; ctx.lineWidth = 58;
    ctx.beginPath(); ctx.moveTo(shX, shY); ctx.quadraticCurveTo(elbX, elbY, hx, hy + 28); ctx.stroke();
    ctx.strokeStyle = C.cardiganDark; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(shX + 12, shY + 12); ctx.quadraticCurveTo(elbX + 12, elbY + 12, hx + 10, hy + 38); ctx.stroke();
    ctx.translate(hx - 4, hy + 30); ctx.rotate(hRot - 0.14);
    ctx.fillStyle = C.cardiganDark;
    ctx.beginPath(); ctx.roundRect(-34, -14, 68, 28, 8); ctx.fill(); ink(ctx, 6);
    ctx.restore();

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(hRot);
    ctx.scale(hScale, hScale);
    ctx.fillStyle = C.juneSkin;
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill(); ink(ctx, 8);
    for (const [fx, fy, r] of [[-42, -50, -0.35], [-14, -64, -0.1], [16, -62, 0.1], [42, -48, 0.35]]) {
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(r);
      ctx.beginPath(); ctx.roundRect(-13, -34, 26, 56, 12);
      ctx.fillStyle = C.juneSkin; ctx.fill(); ink(ctx, 6.5);
      ctx.restore();
    }
    ctx.save(); ctx.translate(-62, 4); ctx.rotate(-0.85);
    ctx.beginPath(); ctx.roundRect(-13, -26, 26, 48, 12);
    ctx.fillStyle = C.juneSkin; ctx.fill(); ink(ctx, 6.5);
    ctx.restore();
    ctx.restore();

    // End glass clip, draw bright inner rubber bezel & bottom sill!
    ctx.restore();
    ctx.strokeStyle = '#101116'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.roundRect(wx0 + 18, wy0 + 18, ww - 36, wh - 36, 36); ctx.stroke();
    ctx.fillStyle = '#3B424A'; ctx.fillRect(wx0 - 12, wy0 + wh - 18, ww + 24, 38); ink(ctx, 10);

    // Comic shock-ring ripples + bold `KNOCK.` lettering on each of the 3 knocks!
    if (hitPulse > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(216,224,217,${hitPulse * 0.92})`;
      ctx.lineWidth = 10 * hitPulse;
      ctx.beginPath(); ctx.arc(hx, hy, 70 + (1 - hitPulse) * 190, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(200,59,53,${hitPulse * 0.78})`;
      ctx.lineWidth = 6 * hitPulse;
      ctx.beginPath(); ctx.arc(hx, hy, 110 + (1 - hitPulse) * 260, 0, Math.PI * 2); ctx.stroke();

      ctx.translate(hx - 20, hy - 185 - activeKnock * 10);
      ctx.rotate(-0.10 + activeKnock * 0.08);
      ctx.font = '900 88px Impact, Arial Black, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.strokeText('KNOCK.', 0, 0);
      ctx.fillStyle = activeKnock === 2 ? '#E2524C' : '#D99A42'; ctx.fillText('KNOCK.', 0, 0);
      ctx.restore();
    }
  }

  // ===== 3. GATE 4 IRON PADLOCK PANEL (Shot 09 — Ritual 2) =====
  function drawGateLockPanel(ctx, w, h, k) {
    ctx.fillStyle = '#172338'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.42)', 16, 4.0);
    ctx.fillRect(0, 0, w, h);
    // Heavy steel bars
    for (let x = 90; x < w; x += 140) {
      ctx.fillStyle = '#2B323A'; ctx.fillRect(x, 0, 48, h); ink(ctx, 10);
      ctx.fillStyle = '#526D83'; ctx.fillRect(x + 34, 0, 8, h);
    }
    // Crossbar
    ctx.fillStyle = '#222830'; ctx.fillRect(0, h * 0.44, w, 92); ink(ctx, 12);
    // Giant brass padlock snapping shut!
    const snap = Math.min(1, k * 2.2);
    const shackleY = (1 - snap) * -45;
    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    ctx.strokeStyle = '#7C868F'; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.arc(0, -108 + shackleY, 76, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -108 + shackleY, 93, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#C99B3E';
    ctx.beginPath(); ctx.roundRect(-115, -75, 230, 198, 22); ctx.fill(); ink(ctx, 14);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 14, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-10, 22, 20, 44);
    if (k > 0.45) {
      ctx.font = '900 100px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.strokeText('CLANK!', 0, -230);
      ctx.fillStyle = C.amber; ctx.fillText('CLANK!', 0, -230);
    }
    ctx.restore();
  }

  // ===== 4. CRT 4-CAM EMPTY FEED PANEL (Shot 10 — Ritual 3) =====
  function drawCrtFeedPanel(ctx, w, h, t) {
    ctx.fillStyle = '#0B1612'; ctx.fillRect(0, 0, w, h);
    const labels = ['PLAT 1 · EMPTY', 'PLAT 2 · EMPTY', 'PLAT 3 · EMPTY', 'PLAT 4 · EMPTY'];
    const cw = (w - 90) / 2, ch = 330;
    for (let i = 0; i < 4; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 30 + col * (cw + 30), y = 420 + row * (ch + 34);
      ctx.fillStyle = '#0E261C'; ctx.fillRect(x, y, cw, ch);
      ctx.strokeStyle = C.crt; ctx.lineWidth = 8; ctx.strokeRect(x, y, cw, ch);
      // Perspective corridor lines
      ctx.strokeStyle = 'rgba(110,226,162,0.34)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y + ch); ctx.lineTo(x + cw * 0.4, y + ch * 0.45); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + cw, y + ch); ctx.lineTo(x + cw * 0.6, y + ch * 0.45); ctx.stroke();
      // Rolling scanbar
      const sy = y + ((t * 180 + i * 70) % ch);
      ctx.fillStyle = 'rgba(110,226,162,0.16)'; ctx.fillRect(x, sy, cw, 22);
      // Label + blinking dot (reset textAlign so labels NEVER clip across gutters!)
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = C.crt; ctx.font = '900 28px monospace'; ctx.fillText(labels[i], x + 18, y + 42);
      if (Math.floor(t * 3) % 2 === 0) {
        ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(x + cw - 28, y + 32, 10, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // ===== 5. VINTAGE CEILING PA HORN SPEAKER (Shot 16 — "Welcome back, Noah.") =====
  function drawPaSpeakerPanel(ctx, w, h, lt) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.36, w * 0.72);
    bg.addColorStop(0, '#3D1517'); bg.addColorStop(0.55, '#171A24'); bg.addColorStop(1, '#0E0F14');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.35)', 14, 3.6); ctx.fillRect(0, 0, w, h);

    const cx = w * 0.34, cy = h * 0.36;
    // Radiating comic sound-wave arcs!
    for (let i = 0; i < 4; i++) {
      const p = ((lt * 2.2 + i * 0.25) % 1.0);
      ctx.strokeStyle = `rgba(226,82,76,${(1 - p) * 0.9})`;
      ctx.lineWidth = 10 * (1 - p * 0.5);
      ctx.beginPath(); ctx.arc(cx, cy + 40, 120 + p * 340, 0.35, Math.PI - 0.35); ctx.stroke();
    }
    // Mount bracket + steel bell horn
    ctx.fillStyle = '#2B313A'; ctx.fillRect(cx - 28, 0, 56, cy - 80); ink(ctx, 10);
    ctx.fillStyle = '#6D7278';
    ctx.beginPath();
    ctx.moveTo(cx - 65, cy - 90); ctx.lineTo(cx + 65, cy - 90);
    ctx.lineTo(cx + 210, cy + 95); ctx.lineTo(cx - 210, cy + 95);
    ctx.closePath(); ctx.fill(); ink(ctx, 12);
    // Dark inner cone mouth
    ctx.fillStyle = '#181416';
    ctx.beginPath(); ctx.ellipse(cx, cy + 95, 208, 62, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 11);
    ctx.fillStyle = '#C83B35';
    ctx.beginPath(); ctx.arc(cx, cy + 92, 42 + Math.sin(lt * 40) * 8, 0, Math.PI * 2); ctx.fill();
  }

  // ===== 6. THREATENING RULE 1–6 COMIC INSERT MINI-PANELS (NO Rule 7 visual invented!) =====
  function drawRuleInsert(ctx, w, h, ruleNum, t) {
    ctx.fillStyle = '#141923'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = makeHalftone(ctx, 'rgba(16,17,22,0.40)', 12, 3.0); ctx.fillRect(0, 0, w, h);

    if (ruleNum === 1) {
      // Locked platform gate bars + red padlock glow
      for (let x = 42; x < w; x += 68) {
        ctx.fillStyle = '#2B323A'; ctx.fillRect(x, 0, 22, h); ink(ctx, 5);
      }
      ctx.fillStyle = '#1E232B'; ctx.fillRect(0, h * 0.44, w, 34); ink(ctx, 6);
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(w / 2 - 42, h * 0.40, 84, 72, 10); ctx.fill(); ink(ctx, 6);
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(w / 2, h * 0.52, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(w / 2 - 4, h * 0.54, 8, 18);
    } else if (ruleNum === 2) {
      // Subtle looming shadow behind Noah's silhouette!
      ctx.strokeStyle = 'rgba(82,109,131,0.35)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.42, h * 0.35); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w, h); ctx.lineTo(w * 0.58, h * 0.35); ctx.stroke();
      const creep = Math.sin(t * 2.5) * 6;
      // Tall dark shadow behind!
      ctx.fillStyle = '#090A0E';
      ctx.beginPath(); ctx.arc(w * 0.58 + creep, h * 0.36, 30, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(w * 0.58 - 38 + creep, h * 0.46, 76, 160, 24); ctx.fill();
      // Foreground Noah rimmed
      ctx.fillStyle = '#2A405C';
      ctx.beginPath(); ctx.arc(w * 0.40, h * 0.54, 24, 0, Math.PI * 2); ctx.fill(); ink(ctx, 5);
      ctx.beginPath(); ctx.roundRect(w * 0.40 - 30, h * 0.62, 60, 120, 18); ctx.fill(); ink(ctx, 5);
    } else if (ruleNum === 3) {
      // Flickering PA speaker + jagged red warning arcs
      const flick = Math.sin(t * 26) > 0.2 ? 1.0 : 0.25;
      ctx.fillStyle = '#2B313A'; ctx.fillRect(w / 2 - 12, 0, 24, 48); ink(ctx, 5);
      ctx.fillStyle = '#6D7278';
      ctx.beginPath(); ctx.moveTo(w / 2 - 28, 42); ctx.lineTo(w / 2 + 28, 42); ctx.lineTo(w / 2 + 92, 122); ctx.lineTo(w / 2 - 92, 122); ctx.closePath();
      ctx.fill(); ink(ctx, 6);
      ctx.strokeStyle = `rgba(226,82,76,${flick})`; ctx.lineWidth = 7;
      for (const r of [118, 152]) {
        ctx.beginPath(); ctx.arc(w / 2, 118, r, 0.35, Math.PI - 0.35); ctx.stroke();
      }
    } else if (ruleNum === 4) {
      // Dark-windowed train slicing past!
      const tx = ((t * 140) % (w + 300)) - 220;
      ctx.fillStyle = '#4B555E'; ctx.fillRect(tx, 68, 290, 134); ink(ctx, 6);
      for (let wx = tx + 22; wx < tx + 250; wx += 64) {
        ctx.fillStyle = '#090A0E'; ctx.fillRect(wx, 92, 46, 56);
        ctx.strokeStyle = '#526D83'; ctx.lineWidth = 3; ctx.strokeRect(wx, 92, 46, 56);
      }
    } else if (ruleNum === 5) {
      // Surveillance monitor bursting into CRT static snow!
      ctx.fillStyle = '#0E241C'; ctx.fillRect(18, 18, w - 36, h - 36);
      ctx.strokeStyle = C.crt; ctx.lineWidth = 8; ctx.strokeRect(18, 18, w - 36, h - 36);
      for (let i = 0; i < 65; i++) {
        const sx = 28 + ((i * 67 + Math.floor(t * 24) * 31) % (w - 64));
        const sy = 28 + ((i * 43 + Math.floor(t * 24) * 17) % (h - 56));
        ctx.fillStyle = i % 3 === 0 ? '#E2524C' : '#D8E0D9';
        ctx.fillRect(sx, sy, 18, 5);
      }
      ctx.fillStyle = '#E2524C'; ctx.font = '900 28px monospace'; ctx.fillText('CAM 4 · NO SIGNAL', 34, 62);
    } else if (ruleNum === 6) {
      // Departure board flashing `00:00` crimson!
      ctx.fillStyle = '#101116'; ctx.fillRect(24, 42, w - 48, h - 84);
      ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.strokeRect(24, 42, w - 48, h - 84);
      const on = Math.sin(t * 14) > -0.35;
      ctx.fillStyle = on ? '#E2524C' : '#4A1818';
      ctx.font = '900 108px Impact, Arial Black, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('00:00', w / 2, h / 2 + 4);
    }

    // Small rule badge tag
    ctx.fillStyle = C.amber; ctx.fillRect(14, h - 46, 128, 32);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.strokeRect(14, h - 46, 128, 32);
    ctx.fillStyle = C.ink; ctx.font = '900 20px Arial Black, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`RULE ${ruleNum}`, 26, h - 29);
  }

  window.PZ_NIGHT1_PANELS = {
    createControlRoomSet,
    drawJuneWindowKnock,
    drawGateLockPanel,
    drawCrtFeedPanel,
    drawPaSpeakerPanel,
    drawRuleInsert,
  };
})();
