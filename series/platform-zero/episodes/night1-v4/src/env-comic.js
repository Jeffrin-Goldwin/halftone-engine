// Living Animated 3D Comic-Book Subway Station & Approaching Train Engine (Three.js r147)
// Uses window.ComicShader (3-band toon + 45° Ben-Day halftone dots + #101116 ink outlines)
// Restrained Platform Zero palette: Ink #101116, Navy #172338, Cold Blue #526D83, Concrete #B8B2A4,
// Sodium Amber #D99A42, Emergency Red #C83B35, Pale Fluorescent #D8E0D9.
(function () {
  const { createComicMaterial, makeOutlinedMesh } = window.ComicShader;

  function makeGlowTex(r, g, b, innerA = 0.9) {
    const gc = document.createElement('canvas'); gc.width = 256; gc.height = 256;
    const gctx = gc.getContext('2d');
    const gr = gctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    gr.addColorStop(0, `rgba(${r},${g},${b},${innerA})`);
    gr.addColorStop(0.35, `rgba(${r},${g},${b},${innerA * 0.42})`);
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

  function createSubwayWorld() {
    const group = new THREE.Group();

    const tileMat   = createComicMaterial('#6F6C64', { shadowColor: '#172338', rimColor: '#526D83', dotScale: 12, dotStrength: 0.45, rimStrength: 0.28 });
    const wallMat   = createComicMaterial('#8C887D', { shadowColor: '#172338', rimColor: '#526D83', dotScale: 11, dotStrength: 0.42, rimStrength: 0.25 });
    const pillarMat = createComicMaterial('#6E6A61', { shadowColor: '#101116', rimColor: '#D8E0D9', dotScale: 10, dotStrength: 0.48, rimStrength: 0.45 });
    const darkSteel = createComicMaterial('#1F2630', { shadowColor: '#101116', rimColor: '#526D83', dotScale: 10, dotStrength: 0.44, rimStrength: 0.50 });
    const railMat   = createComicMaterial('#48505A', { shadowColor: '#101116', rimColor: '#D8E0D9', dotScale: 10, dotStrength: 0.30, rimStrength: 0.65 });
    const yellowMat = createComicMaterial('#B9923B', { shadowColor: '#3A2B12', rimColor: '#D8E0D9', dotScale: 10, dotStrength: 0.32 });
    const roofMat   = createComicMaterial('#172338', { shadowColor: '#101116', rimColor: '#526D83', dotScale: 12, dotStrength: 0.48 });

    // Subtle dirty tile texture strips on walls!
    const wallTileData = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#9D978A'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(16,17,22,0.42)'; ctx.lineWidth = 4;
      for (let y = 0; y < h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const off = ((y / 32) % 2) * 32;
        for (let x = -32 + off; x < w + 32; x += 64) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
        }
      }
      // Subtle grime stains
      ctx.fillStyle = 'rgba(16,17,22,0.16)';
      ctx.fillRect(0, 0, w, 65);
      ctx.fillRect(0, h - 90, w, 90);
    });
    wallTileData.tex.wrapS = wallTileData.tex.wrapT = THREE.RepeatWrapping;
    wallTileData.tex.repeat.set(4, 1);
    const tileWallBasic = new THREE.MeshBasicMaterial({ map: wallTileData.tex, color: '#8A8D8E' });

    // Left platform deck (x: -4.2 to 0.0, y = 0.0)
    const plat = makeOutlinedMesh(new THREE.BoxGeometry(4.6, 1.0, 44), tileMat, 0.015);
    plat.position.set(-2.3, -0.5, -14);
    group.add(plat);

    // Worn yellow safety stripe along platform edge!
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 44), yellowMat);
    stripe.position.set(-0.22, 0.02, -14);
    group.add(stripe);

    // Track bed (x: 0.0 to 4.4, y = -1.1)
    const bed = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.4, 48), darkSteel);
    bed.position.set(2.2, -1.25, -16);
    group.add(bed);
    // Steel rails
    for (const rx of [1.15, 2.95]) {
      const rail = makeOutlinedMesh(new THREE.BoxGeometry(0.14, 0.18, 48), railMat, 0.04);
      rail.position.set(rx, -0.96, -16);
      group.add(rail);
    }
    // Cross ties
    for (let z = 6; z > -32; z -= 1.2) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.28), darkSteel);
      tie.position.set(2.05, -1.04, z);
      group.add(tie);
    }

    // Back tiled station wall (left) & far track wall (right)
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(44, 6.2), tileWallBasic);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-4.35, 3.0, -14);
    group.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(44, 6.2), new THREE.MeshBasicMaterial({ map: wallTileData.tex, color: '#58616B' }));
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(4.55, 2.2, -14);
    group.add(rightWall);

    // Ceiling slab & steel girder ribs!
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.5, 44), roofMat);
    ceiling.position.set(0.1, 5.75, -14);
    group.add(ceiling);
    for (let z = 4; z > -30; z -= 4.2) {
      const rib = makeOutlinedMesh(new THREE.BoxGeometry(9.6, 0.42, 0.42), darkSteel, 0.025);
      rib.position.set(0.1, 5.3, z);
      group.add(rib);
    }

    // Pitch-black tunnel portal wall at z = -22!
    const tunnelWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshBasicMaterial({ color: '#0A0B0F' }));
    tunnelWall.position.set(0.5, 2.5, -24.5);
    group.add(tunnelWall);

    // Recurring structural platform pillars (create dramatic parallax sweep!)
    const pillars = [];
    for (let z = 2.4; z > -24; z -= 5.2) {
      const p = makeOutlinedMesh(new THREE.BoxGeometry(0.68, 5.6, 0.68), pillarMat, 0.032);
      p.position.set(-1.35, 2.8, z);
      group.add(p);
      pillars.push(p);

      // Station sign plaque on foreground pillars
      if (z === 2.4 || z === -2.8) {
        const signData = makeCanvasTex(256, 128, (ctx, w, h) => {
          ctx.fillStyle = '#B8B2A4'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#101116'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
          ctx.fillStyle = '#101116'; ctx.font = '900 36px Impact, Arial Black, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('MERIDIAN', w / 2, 54);
          ctx.font = '900 30px Impact, Arial Black, sans-serif';
          ctx.fillText('STATION', w / 2, 98);
        });
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.44), new THREE.MeshBasicMaterial({ map: signData.tex }));
        sign.position.set(-1.35, 3.05, z + 0.38);
        group.add(sign);
      }
    }

    // Flickering overhead fluorescent tube strips + soft bloom!
    const fluoroGlowTex = makeGlowTex(216, 224, 217, 0.72);
    const fluoros = [];
    for (let z = 2.0; z > -22; z -= 4.2) {
      const tubeMat = new THREE.MeshBasicMaterial({ color: '#D8E0D9' });
      const tube = makeOutlinedMesh(new THREE.BoxGeometry(0.28, 0.09, 2.2), tubeMat, 0.05);
      tube.position.set(-0.2, 5.1, z);
      group.add(tube);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: fluoroGlowTex, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.position.set(-0.2, 4.75, z);
      group.add(glow);
      fluoros.push({ tubeMat, glowMat: glow.material, z });
    }

    // Emergency-Red Signal Lamp on right trackside pillar!
    const sigPost = makeOutlinedMesh(new THREE.BoxGeometry(0.26, 3.6, 0.26), darkSteel, 0.04);
    sigPost.position.set(3.85, 0.85, -5.2);
    group.add(sigPost);
    const sigHousing = makeOutlinedMesh(new THREE.BoxGeometry(0.55, 0.92, 0.38), darkSteel, 0.04);
    sigHousing.position.set(3.85, 2.6, -5.2);
    group.add(sigHousing);
    const sigBulbMat = new THREE.MeshBasicMaterial({ color: '#3A1414' });
    const sigBulb = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), sigBulbMat);
    sigBulb.position.set(3.85, 2.6, -4.99);
    group.add(sigBulb);
    const redBloomTex = makeGlowTex(215, 55, 48, 0.95);
    const sigBloom = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: redBloomTex, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending }));
    sigBloom.position.set(3.85, 2.6, -4.85);
    group.add(sigBloom);

    // Full-frame Crimson Wash positioned DEEP behind train so train stays crisp steel-grey!
    const redWash = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), new THREE.MeshBasicMaterial({ color: '#C83B35', transparent: true, opacity: 0.0, depthWrite: false }));
    redWash.position.set(0.5, 2.8, -19.0);
    group.add(redWash);

    // Overhead Dynamic Departure Board (`CLOSED 1998` -> `PLATFORM ZERO / 00:00`)
    const boardData = makeCanvasTex(512, 160, () => {});
    const updateBoard = (topText, subText, danger = false) => {
      const { ctx, canvas } = boardData;
      ctx.fillStyle = '#101116'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = danger ? '#C83B35' : '#B8B2A4'; ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
      ctx.textAlign = 'center';
      ctx.fillStyle = danger ? '#E2524C' : '#D99A42';
      ctx.font = '900 54px Impact, Arial Black, sans-serif';
      ctx.fillText(topText, canvas.width / 2, 76);
      ctx.fillStyle = danger ? '#D99A42' : '#B8B2A4';
      ctx.font = '900 28px Arial Black, sans-serif';
      ctx.fillText(subText, canvas.width / 2, 128);
      boardData.tex.needsUpdate = true;
    };
    updateBoard('CLOSED · 1998', 'NO SERVICE SCHEDULED', false);
    const boardMesh = makeOutlinedMesh(new THREE.BoxGeometry(2.5, 0.78, 0.16), new THREE.MeshBasicMaterial({ map: boardData.tex }), 0.03);
    boardMesh.position.set(1.92, 3.88, -6.2);
    group.add(boardMesh);

    // ========================
    // REAL APPROACHING 3D COMIC-BOOK SUBWAY TRAIN!
    // ========================
    const train = new THREE.Group();
    const steelMat = createComicMaterial('#6F7E89', { shadowColor: '#172338', rimColor: '#D8E0D9', dotScale: 10, dotStrength: 0.42, rimStrength: 0.52 });
    const steelDark = createComicMaterial('#3F4952', { shadowColor: '#101116', rimColor: '#526D83', dotScale: 10, dotStrength: 0.45 });
    const blackWin = new THREE.MeshBasicMaterial({ color: '#0B0D12' });

    // Main car body (3 cars receding deep!)
    const body = makeOutlinedMesh(new THREE.BoxGeometry(2.68, 2.85, 14.0), steelMat, 0.025);
    body.position.set(0, 1.45, -7.0);
    train.add(body);
    // Rounded iconic 1970s roof crown!
    const roof = makeOutlinedMesh(new THREE.CylinderGeometry(1.34, 1.34, 14.0, 16, 1, false, 0, Math.PI), steelDark, 0.025);
    roof.rotation.z = Math.PI / 2;
    roof.rotation.y = Math.PI / 2;
    roof.scale.set(1.0, 0.42, 1.0);
    roof.position.set(0, 2.86, -7.0);
    train.add(roof);
    // Front bulkhead center door + dark windows
    const frontDoor = makeOutlinedMesh(new THREE.BoxGeometry(0.76, 1.95, 0.14), steelDark, 0.04);
    frontDoor.position.set(0, 1.18, 0.04); train.add(frontDoor);
    const doorWin = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.78), blackWin);
    doorWin.position.set(0, 1.62, 0.12); train.add(doorWin);
    for (const wx of [-0.88, 0.88]) {
      const fWin = makeOutlinedMesh(new THREE.BoxGeometry(0.68, 0.82, 0.08), blackWin, 0.05);
      fWin.position.set(wx, 1.68, 0.04); train.add(fWin);
      // Subtle cyan-white glass slash reflection!
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.74), new THREE.MeshBasicMaterial({ color: '#526D83', transparent: true, opacity: 0.35 }));
      gl.position.set(wx - 0.16, 1.68, 0.10); gl.rotation.z = 0.25; train.add(gl);
    }
    // Side dark windows visible as train pulls forward
    for (let wz = -1.6; wz >= -12; wz -= 2.4) {
      const sWin = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.92), blackWin);
      sWin.rotation.y = -Math.PI / 2;
      sWin.position.set(-1.36, 1.72, wz);
      train.add(sWin);
    }
    // Front bumper/coupler guard bars
    const bumper = makeOutlinedMesh(new THREE.BoxGeometry(2.74, 0.34, 0.32), darkSteel, 0.04);
    bumper.position.set(0, 0.16, 0.12); train.add(bumper);

    // Unlit matte-dark headlights (Rule 4: train arrives with LIGHTS OFF — zero blinding white beams!)
    const hlBloomTex = makeGlowTex(240, 236, 198, 0.0);
    const spillTex = makeGlowTex(232, 220, 178, 0.0);
    const hlBlooms = [];
    const hlBeamMat = new THREE.MeshBasicMaterial({ color: '#E4E2CC', transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    for (const hx of [-0.95, 0.95]) {
      const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.18, 14), new THREE.MeshBasicMaterial({ color: '#181C22' }));
      bulb.position.set(hx, 0.72, 0.09); train.add(bulb);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.21, 14), new THREE.MeshBasicMaterial({ color: '#526D83', side: THREE.DoubleSide }));
      ring.position.set(hx, 0.72, 0.095); train.add(ring);
      const bloom = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshBasicMaterial({ map: hlBloomTex, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending }));
      bloom.position.set(hx, 0.72, 0.24); train.add(bloom);
      hlBlooms.push(bloom);

      const bCone = new THREE.ConeGeometry(1.75, 10.5, 14, 1, true);
      bCone.translate(0, -5.25, 0);
      bCone.rotateX(-Math.PI / 2);
      const beam = new THREE.Mesh(bCone, hlBeamMat);
      beam.position.set(hx, 0.72, 0.15);
      beam.visible = false;
      train.add(beam);
    }
    const railSpill = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 11.0), new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, opacity: 0.0, depthWrite: false }));
    railSpill.rotation.x = -Math.PI / 2;
    railSpill.position.set(-0.2, -0.05, 5.0);
    railSpill.visible = false;
    train.add(railSpill);
    const platSpill = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 8.5), new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, opacity: 0.0, depthWrite: false }));
    platSpill.rotation.x = -Math.PI / 2;
    platSpill.position.set(-2.5, 0.88, 3.2);
    platSpill.visible = false;
    train.add(platSpill);
    train.position.set(2.05, -0.82, -24.0);
    group.add(train);

    // Drifting comic fog/smoke puffs rolling along platform floor!
    const fogTex = makeGlowTex(130, 148, 162, 0.34);
    const fogPuffs = [];
    for (let i = 0; i < 14; i++) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.2), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: 0.28, depthWrite: false }));
      f.userData = { bx: -2.2 + (i % 5) * 1.4, by: 0.65 + (i % 3) * 0.45, bz: -12 + i * 1.15, p: i * 0.8 };
      group.add(f); fogPuffs.push(f);
    }

    return {
      group,
      train,
      fluoros,
      sigBulbMat,
      sigBloom,
      redWash,
      hlBlooms,
      hlBeamMat,
      fogPuffs,
      boardMesh,
      updateBoard,
    };
  }

  window.PZ_WORLD = { createSubwayWorld };
})();
