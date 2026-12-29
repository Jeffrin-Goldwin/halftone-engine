// Reusable 3D Halftone 2.5D Lobby Set for "The Bellview" (Three.js r147 UMD)
// Palette: Ink #0E0F14 | Midnight #141C2B | Mahogany #4A2B20 | Blotter #C8CEB8 | Brass #D8A84E | Cyan #3CE6F0 | Alert Red #D83A34
(function () {
  const { createComicMaterial, makeOutlinedMesh } = window.ComicShader;

  const SURFACES = {
    lobbyFloor: 0.0,
    deskTop: 1.12,
  };

  function makeGlowTex(r, g, b, innerA = 0.85) {
    const gc = document.createElement('canvas'); gc.width = 256; gc.height = 256;
    const gctx = gc.getContext('2d');
    const gr = gctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    gr.addColorStop(0, `rgba(${r},${g},${b},${innerA})`);
    gr.addColorStop(0.38, `rgba(${r},${g},${b},${innerA * 0.38})`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0.0)`);
    gctx.fillStyle = gr; gctx.fillRect(0, 0, 256, 256);
    const tx = new THREE.CanvasTexture(gc); tx.needsUpdate = true;
    return tx;
  }

  function makeCanvasTex(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); fn(ctx, w, h);
    const tx = new THREE.CanvasTexture(c);
    tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter;
    tx.needsUpdate = true;
    return { canvas: c, ctx, tex: tx };
  }

  function createLobbyWorld() {
    const group = new THREE.Group();

    const wallMat = createComicMaterial('#2C3546', { shadowColor: '#101521', rimColor: '#3CE6F0', dotScale: 12, dotStrength: 0.44, rimStrength: 0.30 });
    const woodMat = createComicMaterial('#4A2B20', { shadowColor: '#1A0E0A', rimColor: '#D8A84E', dotScale: 10, dotStrength: 0.40, rimStrength: 0.32 });
    const woodDark = createComicMaterial('#2A1711', { shadowColor: '#0E0F14', rimColor: '#3CE6F0', dotScale: 10, dotStrength: 0.45, rimStrength: 0.28 });
    const brassMat = createComicMaterial('#D8A84E', { shadowColor: '#5B4014', rimColor: '#FFF3C4', dotScale: 9, dotStrength: 0.26, rimStrength: 0.55 });
    const blotterMat = createComicMaterial('#C8CEB8', { shadowColor: '#697260', rimColor: '#3CE6F0', dotScale: 10, dotStrength: 0.22, rimStrength: 0.25 });
    const glassMat = new THREE.MeshBasicMaterial({ color: '#1F3147', transparent: true, opacity: 0.52 });

    // Checkered 1974 marble lobby floor
    const floorTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const sq = 64;
      for (let y = 0; y < h; y += sq) {
        for (let x = 0; x < w; x += sq) {
          ctx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? '#3A404D' : '#1E2430';
          ctx.fillRect(x, y, sq, sq);
        }
      }
      ctx.strokeStyle = 'rgba(14,15,20,0.45)'; ctx.lineWidth = 3;
      for (let i = 0; i <= w; i += sq) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
    });
    floorTex.tex.wrapS = floorTex.tex.wrapT = THREE.RepeatWrapping;
    floorTex.tex.repeat.set(4, 4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), new THREE.MeshBasicMaterial({ map: floorTex.tex }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, SURFACES.lobbyFloor, -2);
    group.add(floor);

    // Back paneled Art-Deco wall + ceiling molding
    const backWall = makeOutlinedMesh(new THREE.BoxGeometry(12, 6.2, 0.3), wallMat, 0.015);
    backWall.position.set(0, 3.1, -3.4);
    group.add(backWall);

    // Revolving glass front door (left-back alcove with rain glow)
    const doorFrame = makeOutlinedMesh(new THREE.BoxGeometry(2.4, 3.3, 0.25), brassMat, 0.02);
    doorFrame.position.set(-2.65, 1.65, -3.18);
    group.add(doorFrame);
    const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.95), glassMat);
    doorGlass.position.set(-2.65, 1.62, -3.02);
    group.add(doorGlass);
    const doorMullion = makeOutlinedMesh(new THREE.BoxGeometry(0.12, 3.05, 0.20), woodDark, 0.04);
    doorMullion.position.set(-2.65, 1.62, -2.98);
    group.add(doorMullion);

    // Bronze elevator alcove + Art-Deco semi-circular floor dial (right-back)
    const elevFrame = makeOutlinedMesh(new THREE.BoxGeometry(2.2, 3.2, 0.25), brassMat, 0.02);
    elevFrame.position.set(2.65, 1.6, -3.18);
    group.add(elevFrame);
    const elevDoors = makeOutlinedMesh(new THREE.BoxGeometry(1.85, 2.95, 0.14), woodDark, 0.02);
    elevDoors.position.set(2.65, 1.5, -3.04);
    group.add(elevDoors);
    const dialPlate = makeOutlinedMesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 18, 1, false, 0, Math.PI), brassMat, 0.03);
    dialPlate.rotation.z = Math.PI / 2; dialPlate.rotation.y = Math.PI / 2;
    dialPlate.position.set(2.65, 3.28, -3.0);
    group.add(dialPlate);

    // Center mahogany 12-key brass board — strictly CLEAR of door left & elevator right!
    const keyBoard = makeOutlinedMesh(new THREE.BoxGeometry(2.38, 1.65, 0.16), woodDark, 0.025);
    keyBoard.position.set(0, 2.68, -3.08);
    group.add(keyBoard);
    const keyBoardRim = makeOutlinedMesh(new THREE.BoxGeometry(2.52, 1.78, 0.10), brassMat, 0.02);
    keyBoardRim.position.set(0, 2.68, -3.13);
    group.add(keyBoardRim);

    const keyMeshes = [];
    for (let i = 0; i < 12; i++) {
      const col = i % 6, row = Math.floor(i / 6);
      // Evenly spaced inside [-0.88, +0.88] (well inside board edges [-1.19, +1.19]!)
      const kx = -0.88 + col * 0.352;
      const ky = row === 0 ? 3.05 : 2.38;
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 8), brassMat);
      hook.rotation.x = Math.PI / 2; hook.position.set(kx, ky, -2.94);
      group.add(hook);
      const kTag = makeOutlinedMesh(new THREE.BoxGeometry(0.14, 0.28, 0.04), brassMat, 0.06);
      kTag.position.set(kx, ky - 0.18, -2.88);
      group.add(kTag);
      keyMeshes.push(kTag);
    }

    // Hero front concierge mahogany desk (top surface strictly at SURFACES.deskTop = 1.12!)
    const deskBase = makeOutlinedMesh(new THREE.BoxGeometry(4.4, 1.0, 1.45), woodMat, 0.02);
    deskBase.position.set(0, 0.5, 0.0);
    group.add(deskBase);
    const deskTop = makeOutlinedMesh(new THREE.BoxGeometry(4.65, 0.12, 1.62), woodDark, 0.025);
    deskTop.position.set(0, SURFACES.deskTop - 0.06, 0.0);
    group.add(deskTop);
    const blotter = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.025, 0.92), blotterMat);
    blotter.position.set(0.05, SURFACES.deskTop + 0.012, 0.08);
    group.add(blotter);

    // Brass service bell (visible right edge of desk in wide b01!)
    const bellGroup = new THREE.Group();
    bellGroup.position.set(0.95, SURFACES.deskTop, 0.36);
    const bellBase = makeOutlinedMesh(new THREE.CylinderGeometry(0.18, 0.20, 0.05, 16), woodDark, 0.04);
    bellBase.position.y = 0.025; bellGroup.add(bellBase);
    const bellDome = makeOutlinedMesh(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), brassMat, 0.04);
    bellDome.position.y = 0.05; bellGroup.add(bellDome);
    const bellPin = makeOutlinedMesh(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 10), brassMat, 0.05);
    bellPin.position.y = 0.21; bellGroup.add(bellPin);
    group.add(bellGroup);

    // Amber brass banker's lamp — light cone starts cleanly INSIDE bottom lip of shade (zero floating apex!)
    const lampBase = makeOutlinedMesh(new THREE.CylinderGeometry(0.16, 0.20, 0.07, 14), brassMat, 0.04);
    lampBase.position.set(-0.92, SURFACES.deskTop + 0.035, 0.14); group.add(lampBase);
    const lampStem = makeOutlinedMesh(new THREE.CylinderGeometry(0.032, 0.038, 0.62, 10), brassMat, 0.05);
    lampStem.position.set(-0.92, SURFACES.deskTop + 0.34, 0.14); group.add(lampStem);
    const lampShade = makeOutlinedMesh(new THREE.BoxGeometry(0.46, 0.16, 0.28), createComicMaterial('#2C6E58', { shadowColor: '#102B22', rimColor: '#FFD166', dotScale: 9, dotStrength: 0.25 }), 0.04);
    lampShade.position.set(-0.92, SURFACES.deskTop + 0.64, 0.18); group.add(lampShade);
    // Warm inner bulb strip glowing directly under the shade!
    const lampBulbStrip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.20), new THREE.MeshBasicMaterial({ color: '#FFE6A0' }));
    lampBulbStrip.position.set(-0.92, SURFACES.deskTop + 0.555, 0.18); group.add(lampBulbStrip);
    // Frustum cone anchored flush from shade bottom (y = deskTop + 0.56) down to deskTop (y = deskTop)!
    const lampConeMat = new THREE.MeshBasicMaterial({ color: '#D8A84E', transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const lampCone = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.88, 0.56, 18, 1, true), lampConeMat);
    lampCone.position.set(-0.92, SURFACES.deskTop + 0.28, 0.18);
    group.add(lampCone);
    // Warm pool disc resting squarely on desk surface right beneath the lamp
    const deskPoolMat = new THREE.MeshBasicMaterial({ map: makeGlowTex(255, 214, 120, 0.52), transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending });
    const deskPool = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.35), deskPoolMat);
    deskPool.rotation.x = -Math.PI / 2;
    deskPool.position.set(-0.92, SURFACES.deskTop + 0.028, 0.18);
    group.add(deskPool);

    const lampGlowSprite = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.2),
      new THREE.MeshBasicMaterial({ map: makeGlowTex(255, 224, 140, 0.45), transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    lampGlowSprite.position.set(-0.92, SURFACES.deskTop + 0.40, 0.34);
    group.add(lampGlowSprite);

    // Closed leather guest ledger (center blotter)
    const ledger = makeOutlinedMesh(new THREE.BoxGeometry(0.80, 0.08, 0.58), createComicMaterial('#5C221E', { shadowColor: '#220A08', rimColor: '#D8A84E', dotScale: 10, dotStrength: 0.30 }), 0.04);
    ledger.position.set(-0.08, SURFACES.deskTop + 0.055, 0.12);
    ledger.rotation.y = -0.08;
    group.add(ledger);

    // Sculpted rotary desk phone silhouette (back-right on desk)
    const phoneBody = makeOutlinedMesh(new THREE.BoxGeometry(0.38, 0.20, 0.32), createComicMaterial('#1B1F27', { shadowColor: '#0E0F14', rimColor: '#3CE6F0', dotScale: 10, dotStrength: 0.35 }), 0.04);
    phoneBody.position.set(0.68, SURFACES.deskTop + 0.10, -0.22);
    group.add(phoneBody);
    const phoneHandset = makeOutlinedMesh(new THREE.BoxGeometry(0.46, 0.08, 0.11), createComicMaterial('#12151B', { shadowColor: '#0E0F14', rimColor: '#3CE6F0', dotScale: 10, dotStrength: 0.35 }), 0.04);
    phoneHandset.position.set(0.68, SURFACES.deskTop + 0.23, -0.22);
    group.add(phoneHandset);

    // Foreground sculpted brass key '407' hanging inside b01 hook-push frame!
    const fgKeyGroup = new THREE.Group();
    const keyTagTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#D8A84E'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#0E0F14'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, w - 18, h - 18);
      ctx.fillStyle = '#0E0F14'; ctx.font = '900 108px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('407', w / 2, h / 2 + 8);
    });
    const fgTag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshBasicMaterial({ map: keyTagTex.tex, side: THREE.DoubleSide }));
    fgKeyGroup.add(fgTag);
    const fgRing = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 16), brassMat);
    fgRing.position.set(0, -0.18, 0); fgKeyGroup.add(fgRing);
    const fgShaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.02), brassMat);
    fgShaft.position.set(0, -0.34, 0); fgKeyGroup.add(fgShaft);
    fgKeyGroup.position.set(-0.55, 2.25, 2.95);
    group.add(fgKeyGroup);

    // Revolving door shifted cleanly LEFT — ZERO overlap with mahogany key board!
    doorFrame.position.set(-2.34, 1.85, -3.22);
    doorFrame.scale.set(0.62, 1.0, 1.0);
    doorGlass.position.set(-2.34, 1.82, -3.07);
    doorGlass.scale.set(0.62, 1.0, 1.0);
    doorMullion.position.set(-2.34, 1.82, -3.04);

    return {
      group,
      SURFACES,
      keyMeshes,
      bellGroup,
      fgKeyGroup,
      lampConeMat,
      lampGlowSprite,
      lampBulbStrip,
      deskPoolMat,
      setNightMood(lampOn) {
        lampConeMat.opacity = lampOn ? 0.26 : 0.0;
        lampGlowSprite.material.opacity = lampOn ? 0.42 : 0.0;
        deskPoolMat.opacity = lampOn ? 0.72 : 0.0;
        lampBulbStrip.visible = lampOn;
      },
    };
  }

  window.BELLVIEW_WORLD = { createLobbyWorld, SURFACES };
})();
