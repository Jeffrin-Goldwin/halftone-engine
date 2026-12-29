// Reusable 3D Three.js Ben-Day Halftone Lighthouse Environments for Night 1 ("Greywick Rock")
// Uses window.ComicShader from halftone-shader.js (3-band toon + 45° Ben-Day dots + #0D0D12 ink outlines)
(function () {
  const { createComicMaterial, makeOutlinedMesh } = window.ComicShader;

  function makeCanvasTex(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tx = new THREE.CanvasTexture(c);
    tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter;
    tx.needsUpdate = true;
    return { canvas: c, ctx, tex: tx };
  }

  function makeStandee(tex, heightWorld) {
    const aspect = (tex.image ? tex.image.width / tex.image.height : 0.66);
    const w = heightWorld * aspect;
    const geo = new THREE.PlaneGeometry(w, heightWorld);
    geo.translate(0, heightWorld / 2, 0); // pivot strictly at feet y = 0!
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);

    const shGeo = new THREE.CircleGeometry(w * 0.42, 18);
    shGeo.rotateX(-Math.PI / 2);
    const shMat = new THREE.MeshBasicMaterial({ color: '#0D0D12', transparent: true, opacity: 0.40 });
    const shadow = new THREE.Mesh(shGeo, shMat);
    shadow.position.y = 0.02;
    shadow.scale.set(1.0, 1.0, 0.5);

    const group = new THREE.Group();
    group.add(shadow);
    group.add(mesh);
    return { group, mesh, shadow, mat };
  }

  function createAllSets(sprites) {
    // ========================
    // 1. EXTERIOR PIER + LIGHTHOUSE + BOAT
    // ========================
    const ext = new THREE.Group();

    // Stormy ocean surface with vertex-displaced wave ridges
    const seaGeo = new THREE.PlaneGeometry(54, 48, 36, 28);
    seaGeo.rotateX(-Math.PI / 2);
    const seaBaseY = new Float32Array(seaGeo.attributes.position.count);
    for (let i = 0; i < seaBaseY.length; i++) seaBaseY[i] = seaGeo.attributes.position.getY(i);
    const seaMat = createComicMaterial('#16324A', { shadowColor: '#0A1320', rimColor: '#3CE6F0', dotScale: 13, dotStrength: 0.46, rimStrength: 0.55 });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.position.set(0, 0.0, -8);
    ext.add(sea);

    // Foam crests / stylized comic wave stripes
    const waveMat = new THREE.MeshBasicMaterial({ color: '#3CE6F0', transparent: true, opacity: 0.25 });
    const waveBars = [];
    for (let i = 0; i < 14; i++) {
      const wb = new THREE.Mesh(new THREE.BoxGeometry(1.6 + (i % 4) * 0.9, 0.05, 0.16), waveMat);
      wb.position.set(-9 + (i % 6) * 3.6, 0.12, -2 - Math.floor(i / 6) * 4.5 - (i % 3) * 1.4);
      ext.add(wb);
      waveBars.push({ m: wb, baseX: wb.position.x, phase: i * 0.9 });
    }

    // Wooden pier receding from foreground camera toward rock island
    const woodMat = createComicMaterial('#5C3E2E', { shadowColor: '#22150E', rimColor: '#FFD166', dotScale: 11, dotStrength: 0.38, rimStrength: 0.28 });
    const postMat = createComicMaterial('#3E281D', { shadowColor: '#170E0A', rimColor: '#3CE6F0', dotScale: 10, dotStrength: 0.42, rimStrength: 0.25 });
    const pierGroup = new THREE.Group();
    for (let i = 0; i < 16; i++) {
      const plank = makeOutlinedMesh(new THREE.BoxGeometry(2.6, 0.14, 0.52), woodMat, 0.025);
      plank.position.set(0, 0.72, 4.6 - i * 0.58);
      pierGroup.add(plank);
    }
    for (const pz of [4.2, 2.2, 0.2, -1.8, -3.8]) {
      for (const px of [-1.18, 1.18]) {
        const post = makeOutlinedMesh(new THREE.CylinderGeometry(0.11, 0.12, 1.55, 8), postMat, 0.05);
        post.position.set(px, 0.22, pz);
        pierGroup.add(post);
      }
    }
    ext.add(pierGroup);

    // Jagged 3D halftone rock island
    const rockMat = createComicMaterial('#273242', { shadowColor: '#0D0D12', rimColor: '#3CE6F0', dotScale: 11, dotStrength: 0.48, rimStrength: 0.45 });
    const rockSpecs = [
      { p: [0.0, 0.65, -7.2], s: [5.4, 2.2, 4.0], r: 0.1 },
      { p: [-2.4, 0.45, -6.2], s: [2.8, 1.5, 2.5], r: -0.3 },
      { p: [2.5, 0.40, -6.4], s: [2.6, 1.4, 2.6], r: 0.4 },
      { p: [0.2, 1.4, -7.6], s: [3.6, 1.3, 3.0], r: 0.0 },
    ];
    for (const rk of rockSpecs) {
      const rm = makeOutlinedMesh(new THREE.DodecahedronGeometry(1, 0), rockMat, 0.032);
      rm.scale.set(rk.s[0] * 0.55, rk.s[1] * 0.55, rk.s[2] * 0.55);
      rm.position.set(...rk.p); rm.rotation.y = rk.r;
      ext.add(rm);
    }

    // Iconic Striped 3D Lighthouse Tower!
    const lhGroup = new THREE.Group();
    lhGroup.position.set(0.0, 1.85, -7.8);
    const whiteMat = createComicMaterial('#F4EFE6', { shadowColor: '#566478', rimColor: '#3CE6F0', dotScale: 10, dotStrength: 0.38, rimStrength: 0.55 });
    const redMat = createComicMaterial('#E63946', { shadowColor: '#4A121C', rimColor: '#FFD166', dotScale: 10, dotStrength: 0.40, rimStrength: 0.45 });
    const darkMetalMat = createComicMaterial('#1B2230', { shadowColor: '#0D0D12', rimColor: '#3CE6F0', dotScale: 9, dotStrength: 0.42, rimStrength: 0.58 });
    const glassOffMat = createComicMaterial('#304D66', { emissive: '#143045', emissiveStrength: 0.35, rimColor: '#3CE6F0' });
    const glassOnMat = new THREE.MeshBasicMaterial({ color: '#FFF4C2' });

    // 7 tapered striped rings
    const bandCount = 7;
    const bandH = 1.05;
    for (let i = 0; i < bandCount; i++) {
      const rBot = 1.52 - i * 0.095;
      const rTop = 1.52 - (i + 1) * 0.095;
      const b = makeOutlinedMesh(new THREE.CylinderGeometry(rTop, rBot, bandH, 16), i % 2 === 0 ? whiteMat : redMat, 0.025);
      b.position.y = i * bandH + bandH / 2;
      lhGroup.add(b);
    }
    // Small yellow lit doorway window on front base
    const door = makeOutlinedMesh(new THREE.BoxGeometry(0.46, 0.85, 0.25), darkMetalMat, 0.05);
    door.position.set(0, 0.52, 1.38); lhGroup.add(door);

    // Gallery deck & railing
    const galleryY = bandCount * bandH;
    const deck = makeOutlinedMesh(new THREE.CylinderGeometry(1.18, 1.04, 0.26, 18), darkMetalMat, 0.03);
    deck.position.y = galleryY + 0.12; lhGroup.add(deck);
    const railRing = makeOutlinedMesh(new THREE.TorusGeometry(1.12, 0.04, 6, 20), darkMetalMat, 0.05);
    railRing.rotation.x = Math.PI / 2; railRing.position.y = galleryY + 0.56; lhGroup.add(railRing);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.44, 6), darkMetalMat);
      rp.position.set(Math.cos(a) * 1.12, galleryY + 0.36, Math.sin(a) * 1.12);
      lhGroup.add(rp);
    }

    // Lantern glass room
    const lanternGlass = makeOutlinedMesh(new THREE.CylinderGeometry(0.68, 0.68, 1.08, 14), glassOffMat, 0.025);
    lanternGlass.position.y = galleryY + 0.78; lhGroup.add(lanternGlass);

    // Dome roof & lightning finial
    const roof = makeOutlinedMesh(new THREE.SphereGeometry(0.76, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), redMat, 0.032);
    roof.position.y = galleryY + 1.28; lhGroup.add(roof);
    const spire = makeOutlinedMesh(new THREE.CylinderGeometry(0.02, 0.07, 0.7, 6), darkMetalMat, 0.05);
    spire.position.y = galleryY + 2.25; lhGroup.add(spire);

    // Volumetric rotating lighthouse beams!
    const beamPivot = new THREE.Group();
    beamPivot.position.y = galleryY + 0.78;
    const beamMat = new THREE.MeshBasicMaterial({ color: '#FFE88A', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
    const coneGeo = new THREE.ConeGeometry(2.8, 17, 16, 1, true);
    coneGeo.translate(0, -8.5, 0);
    coneGeo.rotateZ(Math.PI / 2);
    const beamR = new THREE.Mesh(coneGeo, beamMat);
    const beamL = new THREE.Mesh(coneGeo, beamMat);
    beamL.rotation.y = Math.PI;
    beamPivot.add(beamR, beamL);
    beamPivot.visible = false;
    lhGroup.add(beamPivot);
    ext.add(lhGroup);

    // Giant Comic Halftone Full Moon + Clouds
    const moonMat = new THREE.MeshBasicMaterial({ color: '#F4EFE6' });
    const moon = makeOutlinedMesh(new THREE.CircleGeometry(1.55, 24), moonMat, 0.04, '#0D0D12');
    moon.position.set(2.8, 11.4, -17.5);
    ext.add(moon);
    const moonHalo = new THREE.Mesh(new THREE.CircleGeometry(2.15, 24), new THREE.MeshBasicMaterial({ color: '#3CE6F0', transparent: true, opacity: 0.14 }));
    moonHalo.position.set(2.8, 11.4, -17.7);
    ext.add(moonHalo);

    const cloudMat = createComicMaterial('#1F2D42', { shadowColor: '#0D0D12', rimColor: '#3CE6F0', dotScale: 14, dotStrength: 0.45, rimStrength: 0.30 });
    const clouds = [];
    for (const [cx, cy, cz, sx] of [[-3.4, 9.8, -16.5, 2.2], [1.2, 8.6, -15.8, 1.8], [-1.5, 11.8, -17.0, 2.6]]) {
      const cg = new THREE.Group();
      for (const [ox, oy, r] of [[-0.6, 0, 0.48], [0, 0.18, 0.62], [0.68, -0.05, 0.44]]) {
        const puff = makeOutlinedMesh(new THREE.SphereGeometry(r, 10, 8), cloudMat, 0.04);
        puff.position.set(ox, oy, 0); cg.add(puff);
      }
      cg.scale.set(sx, sx * 0.62, 0.4);
      cg.position.set(cx, cy, cz);
      ext.add(cg);
      clouds.push({ g: cg, baseX: cx });
    }

    // Captain Moss's 3D Fishing Boat + Green Beacon + 2D Moss standee!
    const boat = new THREE.Group();
    const hull = makeOutlinedMesh(new THREE.BoxGeometry(2.6, 0.56, 1.05), createComicMaterial('#2B3A4E', { rimColor: '#3CE6F0' }), 0.03);
    hull.position.y = 0.28; boat.add(hull);
    const cabin = makeOutlinedMesh(new THREE.BoxGeometry(0.95, 0.85, 0.82), whiteMat, 0.035);
    cabin.position.set(0.55, 0.96, 0); boat.add(cabin);
    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.34, 0.86), new THREE.MeshBasicMaterial({ color: '#FFD166' }));
    cabWin.position.set(0.55, 1.05, 0); boat.add(cabWin);
    const mast = makeOutlinedMesh(new THREE.CylinderGeometry(0.05, 0.06, 2.0, 8), darkMetalMat, 0.06);
    mast.position.set(-0.35, 1.48, 0); boat.add(mast);
    const greenLamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshBasicMaterial({ color: '#3CE6F0' }));
    greenLamp.position.set(-0.35, 2.48, 0); boat.add(greenLamp);
    const greenHalo = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: '#2AF598', transparent: true, opacity: 0.45 }));
    greenHalo.position.set(-0.35, 2.48, 0.2); boat.add(greenHalo);
    const mossStandee = makeStandee(sprites.moss, 1.25);
    mossStandee.group.position.set(-0.55, 0.56, 0.08);
    boat.add(mossStandee.group);
    boat.position.set(1.6, 0.05, -2.5);
    ext.add(boat);

    // 2D Keeper standee on pier!
    const extKeeper = makeStandee(sprites.keeperBack, 1.65);
    extKeeper.group.position.set(0.32, 0.80, 2.25);
    ext.add(extKeeper.group);

    // Harlan Framed Portrait Floating Card (Shot #3 backstory reveal!)
    const harlanCard = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 3.2),
      new THREE.MeshBasicMaterial({ map: sprites.harlanPortrait, side: THREE.DoubleSide })
    );
    harlanCard.position.set(0, 3.2, 2.6);
    harlanCard.visible = false;
    ext.add(harlanCard);

    // 3D Diagonal Rain Streaks
    const rainCount = 90;
    const rainMat = new THREE.MeshBasicMaterial({ color: '#A8DADC', transparent: true, opacity: 0.48 });
    const rainDrops = [];
    for (let i = 0; i < rainCount; i++) {
      const drop = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.03), rainMat);
      const rx = (Math.random() - 0.5) * 14;
      const ry = Math.random() * 14;
      const rz = -12 + Math.random() * 18;
      drop.position.set(rx, ry, rz);
      drop.rotation.z = 0.22;
      ext.add(drop);
      rainDrops.push({ m: drop, rx, baseY: ry, rz, spd: 8 + Math.random() * 4 });
    }

    // ========================
    // 2. INTERIOR STAIRWELL (Shots #6, #7, #9)
    // ========================
    const stairs = new THREE.Group();
    const stoneWallMat = createComicMaterial('#2D3849', { shadowColor: '#10141E', rimColor: '#3CE6F0', dotScale: 12, dotStrength: 0.48, rimStrength: 0.35 });
    const stepMat = createComicMaterial('#4B5568', { shadowColor: '#161C28', rimColor: '#FFD166', dotScale: 11, dotStrength: 0.35, rimStrength: 0.38 });
    const backStone = makeOutlinedMesh(new THREE.BoxGeometry(10, 14, 0.4), stoneWallMat, 0.01);
    backStone.position.set(0, 5, -2.5); stairs.add(backStone);

    // Slit storm window glowing deep blue
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.8, 0.2), new THREE.MeshBasicMaterial({ color: '#1F4B6E' }));
    slit.position.set(-2.1, 4.8, -2.28); stairs.add(slit);
    const slitGlow = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.8, 0.22), new THREE.MeshBasicMaterial({ color: '#FFD166', transparent: true, opacity: 0.16 }));
    slitGlow.position.set(-2.1, 4.8, -2.27); stairs.add(slitGlow);

    // Diagonal ascending steps
    for (let i = 0; i < 10; i++) {
      const st = makeOutlinedMesh(new THREE.BoxGeometry(1.4, 0.38, 2.0), stepMat, 0.03);
      st.position.set(-3.2 + i * 0.72, 0.2 + i * 0.46, -0.4);
      stairs.add(st);
    }
    // Handrail bar
    const rail = makeOutlinedMesh(new THREE.BoxGeometry(8.5, 0.10, 0.10), redMat, 0.06);
    rail.position.set(0.0, 2.95, 0.45); rail.rotation.z = 0.56; stairs.add(rail);

    // Dynamic plaque canvas (`94`, `96`, `99`)
    const plaqueData = makeCanvasTex(320, 220, () => {});
    const updatePlaque = (num) => {
      const { ctx, canvas } = plaqueData;
      ctx.fillStyle = '#FFD166'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#0D0D12'; ctx.lineWidth = 22; ctx.strokeRect(11, 11, canvas.width - 22, canvas.height - 22);
      ctx.fillStyle = '#0D0D12'; ctx.font = '900 34px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('STEP', canvas.width / 2, 58);
      ctx.font = '900 130px Impact, Arial Black, sans-serif';
      ctx.fillText(String(num), canvas.width / 2, 184);
      plaqueData.tex.needsUpdate = true;
    };
    updatePlaque(94);
    const plaque = makeOutlinedMesh(new THREE.BoxGeometry(1.55, 1.05, 0.12), new THREE.MeshBasicMaterial({ map: plaqueData.tex }), 0.04);
    plaque.position.set(1.2, 5.2, -2.15); stairs.add(plaque);

    const stairKeeper = makeStandee(sprites.keeperClimb, 2.35);
    stairs.add(stairKeeper.group);

    // ========================
    // 3. TOP-DOWN STAIR POV (Shot #8 — 98 -> 99)
    // ========================
    const pov = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const s = makeOutlinedMesh(new THREE.BoxGeometry(7.2, 0.35, 1.05), i % 2 === 0 ? stepMat : stoneWallMat, 0.025);
      s.position.set(0, -i * 0.25, -4 + i * 1.0);
      pov.add(s);
    }
    const topKeeper = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 3.9),
      new THREE.MeshBasicMaterial({ map: sprites.keeperTopDown, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })
    );
    topKeeper.rotation.x = -Math.PI / 2;
    topKeeper.position.set(0, 0.55, 1.2);
    pov.add(topKeeper);

    // ========================
    // 4. LAMP ROOM + FRESNEL LENS + SWITCH (Shots #10, #11a)
    // ========================
    const lamp = new THREE.Group();
    const lampFloor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 14), darkMetalMat);
    lampFloor.position.set(0, -0.2, 0); lamp.add(lampFloor);
    // Stormy night panoramic windows behind lens
    const paneBg = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 0.2), createComicMaterial('#0D1B2E', { dotScale: 13, dotStrength: 0.35 }));
    paneBg.position.set(0, 4.8, -3.6); lamp.add(paneBg);
    for (const wx of [-3.4, -1.1, 1.1, 3.4]) {
      const mullion = makeOutlinedMesh(new THREE.BoxGeometry(0.18, 10, 0.28), darkMetalMat, 0.04);
      mullion.position.set(wx, 4.8, -3.45); lamp.add(mullion);
    }
    // Giant faceted Fresnel lens assembly!
    const brassMat = createComicMaterial('#D99B26', { shadowColor: '#5C3A06', rimColor: '#FFF5CC', dotScale: 10, dotStrength: 0.34, rimStrength: 0.65 });
    const prismOffMat = createComicMaterial('#6088A8', { emissive: '#163854', emissiveStrength: 0.35, rimColor: '#3CE6F0', dotScale: 8, dotStrength: 0.25 });
    const prismOnMat = new THREE.MeshBasicMaterial({ color: '#FFF6C8' });
    const lensGroup = new THREE.Group();
    lensGroup.position.set(-0.95, 0.0, -0.9);
    const lensBase = makeOutlinedMesh(new THREE.CylinderGeometry(1.05, 1.25, 0.65, 12), brassMat, 0.03);
    lensBase.position.y = 0.32; lensGroup.add(lensBase);
    const prismMeshes = [];
    for (let i = 0; i < 9; i++) {
      const k = Math.sin(((i + 0.5) / 9) * Math.PI);
      const r = 0.52 + k * 0.68;
      const tier = makeOutlinedMesh(new THREE.CylinderGeometry(r * 0.96, r, 0.36, 12), prismOffMat, 0.03);
      tier.position.y = 0.85 + i * 0.38;
      lensGroup.add(tier);
      prismMeshes.push(tier);
    }
    const lensCap = makeOutlinedMesh(new THREE.CylinderGeometry(0.32, 0.62, 0.5, 12), brassMat, 0.03);
    lensCap.position.y = 4.45; lensGroup.add(lensCap);
    // Bullseye glow disc
    const bullseye = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ color: '#86BBD8' }));
    bullseye.position.set(0, 2.35, 1.18); lensGroup.add(bullseye);
    lamp.add(lensGroup);

    // Lever control box (`OFF` / `ON`!)
    const boxStand = makeOutlinedMesh(new THREE.BoxGeometry(0.14, 1.65, 0.14), darkMetalMat, 0.05);
    boxStand.position.set(0.68, 0.82, 0.2); lamp.add(boxStand);
    const switchBox = makeOutlinedMesh(new THREE.BoxGeometry(0.68, 0.92, 0.35), createComicMaterial('#4A5568', { rimColor: '#FFD166' }), 0.04);
    switchBox.position.set(0.68, 1.98, 0.2); lamp.add(switchBox);
    const leverPivot = new THREE.Group();
    leverPivot.position.set(0.68, 1.98, 0.42);
    const leverArm = makeOutlinedMesh(new THREE.BoxGeometry(0.10, 0.68, 0.10), brassMat, 0.06);
    leverArm.position.y = 0.28; leverPivot.add(leverArm);
    const leverKnob = makeOutlinedMesh(new THREE.SphereGeometry(0.16, 12, 10), redMat, 0.06);
    leverKnob.position.y = 0.62; leverPivot.add(leverKnob);
    lamp.add(leverPivot);

    const lampKeeper = makeStandee(sprites.keeperReach, 2.85);
    lampKeeper.group.position.set(1.52, 0.0, 0.72);
    lamp.add(lampKeeper.group);

    // ========================
    // 5. WATCHROOM DESK (Shots #12, #16, #17 bg)
    // ========================
    const watch = new THREE.Group();
    const brickWall = makeOutlinedMesh(new THREE.BoxGeometry(12, 10, 0.4), createComicMaterial('#364152', { shadowColor: '#121824', rimColor: '#3CE6F0', dotScale: 12, dotStrength: 0.44, rimStrength: 0.28 }), 0.01);
    brickWall.position.set(0, 4.2, -1.8); watch.add(brickWall);
    // Subtle brick stripe lines
    const brickTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#333F52'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(13,13,18,0.45)'; ctx.lineWidth = 4;
      for (let r = 0; r < 12; r++) {
        const y = r * (h / 12);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const off = (r % 2) * 42;
        for (let x = -42 + off; x < w + 42; x += 84) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h / 12); ctx.stroke();
        }
      }
    });
    const brickOverlay = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshBasicMaterial({ map: brickTex.tex, transparent: true, opacity: 0.45 }));
    brickOverlay.position.set(0, 4.1, -1.58); watch.add(brickOverlay);

    // Porthole window on left showing storm sky!
    const portFrame = makeOutlinedMesh(new THREE.TorusGeometry(0.92, 0.14, 10, 24), darkMetalMat, 0.04);
    portFrame.position.set(-1.35, 3.85, -1.48); watch.add(portFrame);
    const portSky = new THREE.Mesh(new THREE.CircleGeometry(0.88, 22), new THREE.MeshBasicMaterial({ color: '#0C1A2B' }));
    portSky.position.set(-1.35, 3.85, -1.52); watch.add(portSky);
    // Pinned paper note on right brick wall
    const wallNote = makeOutlinedMesh(new THREE.BoxGeometry(0.95, 1.18, 0.04), new THREE.MeshBasicMaterial({ color: '#F4EFE6' }), 0.06);
    wallNote.position.set(1.22, 3.92, -1.50); wallNote.rotation.z = -0.05; watch.add(wallNote);

    // Thick wood desk
    const deskTop = makeOutlinedMesh(new THREE.BoxGeometry(6.8, 0.28, 2.2), createComicMaterial('#6D4532', { shadowColor: '#261710', rimColor: '#FFD166', dotScale: 11, dotStrength: 0.36, rimStrength: 0.32 }), 0.025);
    deskTop.position.set(0, 1.15, 0.9); watch.add(deskTop);
    const deskFront = makeOutlinedMesh(new THREE.BoxGeometry(6.6, 1.4, 0.25), createComicMaterial('#4A2E20', { shadowColor: '#190F0A', rimColor: '#3CE6F0', dotScale: 12, dotStrength: 0.44 }), 0.02);
    deskFront.position.set(0, 0.35, 1.88); watch.add(deskFront);

    // Shared live animated Radio Dial Canvas (`CH 16` + oscilloscope waveform!)
    const dialData = makeCanvasTex(380, 180, () => {});
    const updateRadioDial = (t, active, amp) => {
      const { ctx, canvas } = dialData;
      ctx.fillStyle = active ? '#FFD166' : '#C68C32';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#0D0D12'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
      ctx.fillStyle = '#0D0D12'; ctx.font = '900 48px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('CH 16', canvas.width / 2, 62);
      ctx.strokeStyle = active ? '#E63946' : '#2D200E'; ctx.lineWidth = active ? 8 : 4;
      ctx.beginPath();
      for (let x = 28; x <= canvas.width - 28; x += 6) {
        const k = (x - 28) / (canvas.width - 56);
        const env = Math.sin(k * Math.PI);
        const wave = active ? (Math.sin(t * 28 + x * 0.22) * 0.6 + Math.sin(t * 47 + x * 0.45) * 0.4) * amp * env * 44 : 0;
        const y = 122 + wave;
        if (x === 28) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      dialData.tex.needsUpdate = true;
    };
    updateRadioDial(0, false, 0);

    // Build reusable vintage radio box helper!
    function buildRadioBox() {
      const rg = new THREE.Group();
      const body = makeOutlinedMesh(new THREE.BoxGeometry(1.45, 0.96, 0.68), createComicMaterial('#5E5348', { shadowColor: '#211C17', rimColor: '#FFD166', dotScale: 10, dotStrength: 0.40 }), 0.032);
      body.position.y = 0.48; rg.add(body);
      const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.36), new THREE.MeshBasicMaterial({ map: dialData.tex }));
      dial.position.set(0.24, 0.62, 0.355); rg.add(dial);
      const grill = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshBasicMaterial({ color: '#1F1B18' }));
      grill.position.set(-0.42, 0.48, 0.352); rg.add(grill);
      for (const kx of [0.06, 0.42]) {
        const knob = makeOutlinedMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12), darkMetalMat, 0.06);
        knob.rotation.x = Math.PI / 2; knob.position.set(kx, 0.25, 0.38); rg.add(knob);
      }
      const ant = makeOutlinedMesh(new THREE.CylinderGeometry(0.015, 0.025, 1.05, 6), darkMetalMat, 0.06);
      ant.position.set(0.56, 1.38, -0.1); ant.rotation.z = -0.18; rg.add(ant);
      return rg;
    }

    const deskRadio = buildRadioBox();
    deskRadio.position.set(-1.18, 1.29, 0.72);
    deskRadio.rotation.y = 0.32;
    watch.add(deskRadio);

    // Warm yellow comic desk lamp + glowing cone
    const lampBase = makeOutlinedMesh(new THREE.CylinderGeometry(0.20, 0.26, 0.16, 12), brassMat, 0.05);
    lampBase.position.set(1.28, 1.37, 0.85); watch.add(lampBase);
    const lampPole = makeOutlinedMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.78, 8), brassMat, 0.06);
    lampPole.position.set(1.28, 1.80, 0.85); watch.add(lampPole);
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshBasicMaterial({ color: '#FFF4B8' }));
    lampBulb.position.set(1.28, 2.22, 0.85); watch.add(lampBulb);
    const lampGlow = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.6, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#FFD166', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    lampGlow.position.set(1.28, 1.48, 0.85); watch.add(lampGlow);

    // Open logbook on desk
    const logbook = makeOutlinedMesh(new THREE.BoxGeometry(0.95, 0.08, 0.65), new THREE.MeshBasicMaterial({ color: '#F4EFE6' }), 0.06);
    logbook.position.set(0.08, 1.33, 1.15); watch.add(logbook);

    // 2D Keeper standee sitting behind the desk!
    const watchKeeper = makeStandee(sprites.keeperNeutral, 2.75);
    watchKeeper.group.position.set(0.18, 0.45, 0.22);
    watch.add(watchKeeper.group);

    // ========================
    // 6. ANALOG 3:00 AM CLOCK MACRO (Shot #13)
    // ========================
    const clockSet = new THREE.Group();
    const clockData = makeCanvasTex(600, 600, () => {});
    const updateClock = (hour, min, sec, isDanger) => {
      const { ctx, canvas } = clockData;
      const cx = 300, cy = 300;
      ctx.clearRect(0, 0, 600, 600);
      // Outer rim
      ctx.beginPath(); ctx.arc(cx, cy, 276, 0, Math.PI * 2);
      ctx.fillStyle = isDanger ? '#E63946' : '#5C3E2E'; ctx.fill();
      ctx.lineWidth = 22; ctx.strokeStyle = '#0D0D12'; ctx.stroke();
      // Cream dial
      ctx.beginPath(); ctx.arc(cx, cy, 240, 0, Math.PI * 2);
      ctx.fillStyle = '#F4EFE6'; ctx.fill();
      ctx.lineWidth = 10; ctx.strokeStyle = '#0D0D12'; ctx.stroke();
      // Tick marks
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const major = i % 5 === 0;
        const r1 = major ? 185 : 210, r2 = 228;
        ctx.strokeStyle = '#0D0D12'; ctx.lineWidth = major ? 12 : 4;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
      }
      // Hour hand (pointing to 3!)
      const ha = ((hour + min / 60) / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = '#0D0D12'; ctx.lineWidth = 20; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 125, cy + Math.sin(ha) * 125); ctx.stroke();
      // Minute hand
      const ma = ((min + sec / 60) / 60) * Math.PI * 2 - Math.PI / 2;
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * 188, cy + Math.sin(ma) * 188); ctx.stroke();
      // Red second hand
      const sa = (sec / 60) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = '#E63946'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(cx - Math.cos(sa) * 35, cy - Math.sin(sa) * 35);
      ctx.lineTo(cx + Math.cos(sa) * 204, cy + Math.sin(sa) * 204); ctx.stroke();
      // Center cap
      ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fillStyle = '#0D0D12'; ctx.fill();
      clockData.tex.needsUpdate = true;
    };
    updateClock(2, 59, 55, false);
    const clockBg = new THREE.Mesh(new THREE.PlaneGeometry(14, 22), createComicMaterial('#182436', { dotScale: 12, dotStrength: 0.45 }));
    clockBg.position.z = -1.2; clockSet.add(clockBg);
    const clockPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: clockData.tex, transparent: true }));
    clockPlane.position.y = 0.25; clockSet.add(clockPlane);

    // ========================
    // 7. RADIO MACRO (Shot #14 — Mayday CH 16!)
    // ========================
    const radioMacro = new THREE.Group();
    const rmBg = new THREE.Mesh(new THREE.PlaneGeometry(14, 22), createComicMaterial('#1C2636', { dotScale: 11, dotStrength: 0.45, rimColor: '#E63946' }));
    rmBg.position.set(0, 1.0, -2.2); radioMacro.add(rmBg);
    const rmDesk = makeOutlinedMesh(new THREE.BoxGeometry(10, 0.4, 4), woodMat, 0.02);
    rmDesk.position.set(0, -0.2, 0.2); radioMacro.add(rmDesk);
    const heroRadio = buildRadioBox();
    heroRadio.scale.setScalar(1.95);
    heroRadio.position.set(0, 0.0, 0.2);
    radioMacro.add(heroRadio);

    return {
      ext, stairs, pov, lamp, watch, clockSet, radioMacro,
      refs: {
        sea, seaBaseY, waveBars, clouds, boat, mossStandee, extKeeper, harlanCard, rainDrops,
        beamPivot, lanternGlass, glassOffMat, glassOnMat,
        stairKeeper, updatePlaque,
        topKeeper,
        lampKeeper, leverPivot, prismMeshes, prismOffMat, prismOnMat, bullseye,
        watchKeeper, deskRadio, lampGlow, lampBulb,
        updateRadioDial, updateClock, clockPlane,
        heroRadio,
      },
    };
  }

  window.LighthouseSets = { createAllSets };
})();
