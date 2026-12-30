// ASHLINE — Reusable 3D Three.js Firewatch Valley Vista (r147 UMD + halftone-shader-v2.js)
// Faithfully translates the iconic Firewatch layered sunset palette into 2.5D Ben-Day halftone
// + 45 deg ink cross-hatched parallax mountains, X-braced timber lookout towers, sagging copper
// catenary wire, pine silhouettes, wheeling birds, and Earth-65-style color-script moods!
(function () {
  const { createComicMaterial, makeOutlinedMesh, setMood } = window.ComicShader;

    const SURFACES = {
    valleyFloor: 0.0,
    ridgeNear: 1.6,
    ridgeMid: 3.1,
    ridgeFar: 4.8,
    towerTwoPeak: 9.15,
  };

  const MOODS = {
    sunset: {
      skyTop: '#FFF0D4',
      skyMid: '#FF9E5E',
      skyBot: '#E84D3D',
      fog: '#D94B38',
      fogNear: 24,
      fogFar: 92,
      sunY: 16.5,
      sunOpacity: 0.9,
      starsOpacity: 0.0,
      ridgeColors: ['#FFB07A', '#FF7E4A', '#DC3E3C', '#9E1D3B', '#5A102F', '#23091F'],
      pineColors: ['#7D1836', '#4E0E2C', '#24081E'],
      towerColor: '#3A0C24',
      towerRim: '#FFD166',
      shadowColor: '#2B081B',
      rimColor: '#FFB36B',
      windowGlow: '#FFE38E',
      windowGlowStrength: 0.95,
      emberGlow: 0.0,
      misreg: 0.14,
      dotStrength: 0.44,
      hatchStrength: 0.34,
    },
    night: {
      skyTop: '#0E1022',
      skyMid: '#1C1A38',
      skyBot: '#2D2146',
      fog: '#14152B',
      fogNear: 20,
      fogFar: 78,
      sunY: 22.0,
      sunOpacity: 0.0,
      starsOpacity: 0.95,
      ridgeColors: ['#2F2852', '#261F42', '#1F1836', '#18122B', '#120D22', '#0B0917'],
      pineColors: ['#1C1633', '#130F25', '#0B0816'],
      towerColor: '#161126',
      towerRim: '#3CE6F0',
      shadowColor: '#090913',
      rimColor: '#3CE6F0',
      windowGlow: '#FFD166',
      windowGlowStrength: 1.0,
      emberGlow: 0.0,
      misreg: 0.24,
      dotStrength: 0.56,
      hatchStrength: 0.44,
    },
    dawn: {
      skyTop: '#262E3B',
      skyMid: '#585F6B',
      skyBot: '#9B8582',
      fog: '#4F525C',
      fogNear: 22,
      fogFar: 86,
      sunY: 12.0,
      sunOpacity: 0.25,
      starsOpacity: 0.04,
      ridgeColors: ['#8A7C7E', '#6C6066', '#524952', '#3B343E', '#29242E', '#19161E'],
      pineColors: ['#36303B', '#231F28', '#151218'],
      towerColor: '#1E1A22',
      towerRim: '#B9C0CC',
      shadowColor: '#110F15',
      rimColor: '#B4BAC4',
      windowGlow: '#4B4C54',
      windowGlowStrength: 0.08,
      emberGlow: 0.0,
      poleInsColor: '#5B646E',
      ashColor: '#D6D9E0',
      misreg: 0.14,
      dotStrength: 0.44,
      hatchStrength: 0.34,
    },
    ember: {
      skyTop: '#241028',
      skyMid: '#641F32',
      skyBot: '#F26430',
      fog: '#68202D',
      fogNear: 20,
      fogFar: 82,
      sunY: 11.0,
      sunOpacity: 0.0,
      starsOpacity: 0.35,
      ridgeColors: ['#8A2B3B', '#641F32', '#441326', '#2F0D20', '#210918', '#140611'],
      pineColors: ['#441324', '#2A0B1B', '#14050F'],
      towerColor: '#260A1B',
      towerRim: '#FF9452',
      shadowColor: '#0E050D',
      rimColor: '#FF8A4C',
      windowGlow: '#FF6B52',
      windowGlowStrength: 0.3,
      emberGlow: 1.0,
      misreg: 0.25,
      dotStrength: 0.48,
      hatchStrength: 0.32,
    },
  };

  function makeSkyBackdrop() {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTop: { value: new THREE.Color(MOODS.sunset.skyTop) },
        uMid: { value: new THREE.Color(MOODS.sunset.skyMid) },
        uBot: { value: new THREE.Color(MOODS.sunset.skyBot) },
        uSunOpacity: { value: 0.9 },
        uStarsOpacity: { value: 0.0 },
        uEmberGlow: { value: 0.0 },
        uTime: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBot;
        uniform float uSunOpacity;
        uniform float uStarsOpacity;
        uniform float uEmberGlow;
        uniform float uTime;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          float y = vUv.y;
          vec3 col = mix(uBot, uMid, smoothstep(0.08, 0.56, y));
          col = mix(col, uTop, smoothstep(0.52, 0.96, y));

          // Graphic flat sun glow & subtle comic cloud bands (sunset)
          vec2 sunPos = vec2(0.52, 0.50);
          float sd = distance(vUv, sunPos);
          float sunHalo = smoothstep(0.36, 0.02, sd) * uSunOpacity;
          col = mix(col, vec3(1.0, 0.94, 0.80), sunHalo * 0.45);
          // Crisp low cloud stripes
          float band1 = smoothstep(0.015, 0.0, abs(y - (0.58 + sin(vUv.x * 7.0) * 0.015)));
          float band2 = smoothstep(0.012, 0.0, abs(y - (0.64 + cos(vUv.x * 5.0 + 1.0) * 0.012)));
          col = mix(col, vec3(1.0, 0.96, 0.88), (band1 * 0.30 + band2 * 0.22) * uSunOpacity);

          // Bold subtle printed Ben-Day sky gradient near top edge
          float rot = 0.70710678;
          vec2 dp = mat2(rot, -rot, rot, rot) * gl_FragCoord.xy / 22.0;
          float dotD = length(fract(dp) - 0.5);
          float dotM = 1.0 - smoothstep(0.16, 0.24, dotD);
          col = mix(col, col * 0.86, dotM * smoothstep(0.68, 1.0, y) * 0.38);

          // Night stars
          vec2 cell = floor(vUv * vec2(70.0, 90.0));
          vec2 local = fract(vUv * vec2(70.0, 90.0)) - 0.5;
          float rnd = hash21(cell);
          float star = step(0.986, rnd) * (1.0 - smoothstep(0.06, 0.16, length(local)));
          float tw = 0.65 + 0.35 * sin(uTime * 2.4 + rnd * 40.0);
          col += vec3(0.95, 0.92, 0.82) * star * tw * uStarsOpacity * smoothstep(0.32, 0.62, y);

          // Stylized crescent moon on night sky
          vec2 mp = (vUv - vec2(0.76, 0.76)) * vec2(1.0, 1.77);
          float m1 = 1.0 - smoothstep(0.048, 0.052, length(mp));
          float m2 = 1.0 - smoothstep(0.041, 0.045, length(mp - vec2(-0.018, 0.010)));
          float moon = max(0.0, m1 - m2);
          col = mix(col, vec3(0.97, 0.93, 0.80), moon * uStarsOpacity);

          // Climbing wildfire ember glow pulse at ridge base
          float em = smoothstep(0.45, 0.05, y) * (0.78 + 0.22 * sin(uTime * 5.2 + vUv.x * 9.0));
          col += vec3(1.0, 0.38, 0.12) * em * uEmberGlow * 0.55;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), mat);
    plane.position.set(0, 16, -54);
    plane.renderOrder = -10;
    return { mesh: plane, mat };
  }

  function makeRidgeMesh(points, z, depth, hexColor, shadowColor, rimColor, dotScale = 14) {
    const shape = new THREE.Shape();
    shape.moveTo(-48, -14);
    for (const [x, y] of points) shape.lineTo(x, y);
    shape.lineTo(48, -14);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    const mat = createComicMaterial(hexColor, {
      shadowColor,
      rimColor,
      dotScale,
      dotStrength: 0.42,
      midDotStrength: 0.18,
      hatchStrength: 0.30,
      rimStrength: 0.48,
      misregStrength: 0.14,
    });
    const mesh = makeOutlinedMesh(geo, mat, 0.0, '#0D0D12');
    mesh.position.z = z;
    return { mesh, mat };
  }

  function makePineTree(h, w, mat) {
    const g = new THREE.Group();
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const f = i / (tiers - 1);
      const th = h * (0.31 - f * 0.11);
      const tr = w * (1.28 - f * 0.72);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(tr, th, 7), mat);
      cone.position.y = h * (0.20 + f * 0.62);
      cone.rotation.y = i * 0.45;
      g.add(cone);
    }
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.12, w * 0.22, h * 0.28, 6), mat);
    trunk.position.y = h * 0.12;
    g.add(trunk);
    return g;
  }

  function makeLookoutTower(opts = {}) {
    const s = opts.scale ?? 1.0;
    const g = new THREE.Group();
    const bodyMat = createComicMaterial(opts.color || '#3A0C24', {
      shadowColor: '#12050E',
      rimColor: opts.rimColor || '#FFB36B',
      dotScale: 12,
      dotStrength: 0.52,
      hatchStrength: 0.42,
      rimStrength: 0.72,
      misregStrength: 0.18,
    });
    const winMat = new THREE.MeshBasicMaterial({ color: opts.windowColor || '#FFE38E' });
    const darkMat = new THREE.MeshBasicMaterial({ color: '#140812' });
    const ink = '#0D0D12';

    const legH = 8.4 * s;
    const bot = 1.65 * s;
    const top = 1.02 * s;

    // 4 tapered timber stilts + grounded concrete footing plinths with bold ink outlines
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const padMat = createComicMaterial('#5C4E52', { shadowColor: '#1E1418', rimColor: opts.rimColor || '#FFB36B', dotScale: 16, dotStrength: 0.35, hatchStrength: 0.25, rimStrength: 0.28, misregStrength: 0.08 });
    corners.forEach(([cx, cz]) => {
      const p0 = new THREE.Vector3(cx * bot, 0, cz * bot);
      const p1 = new THREE.Vector3(cx * top, legH, cz * top);
      const len = p0.distanceTo(p1);
      const leg = makeOutlinedMesh(new THREE.BoxGeometry(0.18 * s, len, 0.18 * s), bodyMat, 0.08, ink);
      leg.position.copy(p0).add(p1).multiplyScalar(0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      g.add(leg);
      const pad = makeOutlinedMesh(new THREE.BoxGeometry(0.52 * s, 0.46 * s, 0.52 * s), padMat, 0.05, ink);
      pad.position.set(cx * bot, 0.23 * s, cz * bot);
      g.add(pad);
    });

    // Horizontal beams + iconic X-bracing (3 bays)
    const addStrut = (a, b, r = 0.095) => {
      const len = a.distanceTo(b);
      const m = makeOutlinedMesh(new THREE.BoxGeometry(r * s, len, r * s), bodyMat, 0.05, ink);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      g.add(m);
    };
    const levels = [0.08, 0.34, 0.64, 0.94];
    const at = (cx, cz, f) => new THREE.Vector3(cx * (bot + (top - bot) * f), legH * f, cz * (bot + (top - bot) * f));
    for (let i = 0; i < levels.length - 1; i++) {
      const f0 = levels[i], f1 = levels[i + 1];
      for (let e = 0; e < 4; e++) {
        const [ax, az] = corners[e], [bx, bz] = corners[(e + 1) % 4];
        addStrut(at(ax, az, f0), at(bx, bz, f0), 0.10);
        addStrut(at(ax, az, f0), at(bx, bz, f1), 0.08);
        addStrut(at(bx, bz, f0), at(ax, az, f1), 0.08);
      }
    }

    // Catwalk deck + railings
    const deck = makeOutlinedMesh(new THREE.BoxGeometry(3.45 * s, 0.24 * s, 3.45 * s), bodyMat, 0.03, ink);
    deck.position.y = legH + 0.12 * s;
    g.add(deck);
    const railH = 0.85 * s;
    const hr = 1.66 * s;
    [
      [new THREE.Vector3(-hr, legH + railH, hr), new THREE.Vector3(hr, legH + railH, hr)],
      [new THREE.Vector3(-hr, legH + railH, -hr), new THREE.Vector3(hr, legH + railH, -hr)],
      [new THREE.Vector3(-hr, legH + railH, -hr), new THREE.Vector3(-hr, legH + railH, hr)],
      [new THREE.Vector3(hr, legH + railH, -hr), new THREE.Vector3(hr, legH + railH, hr)],
    ].forEach(([a, b]) => addStrut(a, b, 0.08));
    for (let p = -1; p <= 1; p++) {
      addStrut(new THREE.Vector3(p * hr, legH + 0.2 * s, hr), new THREE.Vector3(p * hr, legH + railH, hr), 0.07);
      addStrut(new THREE.Vector3(p * hr, legH + 0.2 * s, -hr), new THREE.Vector3(p * hr, legH + railH, -hr), 0.07);
      addStrut(new THREE.Vector3(hr, legH + 0.2 * s, p * hr), new THREE.Vector3(hr, legH + railH, p * hr), 0.07);
      addStrut(new THREE.Vector3(-hr, legH + 0.2 * s, p * hr), new THREE.Vector3(-hr, legH + railH, p * hr), 0.07);
    }

    // Cab box + glowing panoramic windows
    const cab = makeOutlinedMesh(new THREE.BoxGeometry(2.38 * s, 1.88 * s, 2.38 * s), bodyMat, 0.035, ink);
    cab.position.y = legH + 1.16 * s;
    g.add(cab);

    const winGroup = new THREE.Group();
    const wGeo = new THREE.PlaneGeometry(1.96 * s, 0.88 * s);
    const addWin = (x, y, z, ry) => {
      const m = new THREE.Mesh(wGeo, winMat);
      m.position.set(x, y, z); m.rotation.y = ry;
      winGroup.add(m);
      // Window mullions
      for (let mx = -0.52; mx <= 0.52; mx += 0.52) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.065 * s, 0.96 * s, 0.05 * s), darkMat);
        bar.position.set(x + (ry === 0 || ry === Math.PI ? mx * s : 0), y, z + (Math.abs(ry) > 0.1 && Math.abs(ry) < 3.0 ? mx * s : 0));
        bar.rotation.y = ry;
        winGroup.add(bar);
      }
    };
    addWin(0, legH + 1.40 * s, 1.205 * s, 0);
    addWin(0, legH + 1.40 * s, -1.205 * s, Math.PI);
    addWin(1.205 * s, legH + 1.40 * s, 0, Math.PI / 2);
    addWin(-1.205 * s, legH + 1.40 * s, 0, -Math.PI / 2);
    g.add(winGroup);

    // Classic hipped lookout roof + lightning rod
    const roof = makeOutlinedMesh(new THREE.ConeGeometry(2.22 * s, 1.22 * s, 4), bodyMat, 0.03, ink);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = legH + 2.66 * s;
    g.add(roof);
    const rod = makeOutlinedMesh(new THREE.CylinderGeometry(0.04 * s, 0.06 * s, 1.15 * s, 6), bodyMat, 0.06, ink);
    rod.position.y = legH + 3.45 * s;
    g.add(rod);

    return { group: g, bodyMat, winMat, winGroup, wireAnchor: new THREE.Vector3(-1.68 * s, legH + 0.55 * s, 0.25 * s), wireAnchorRight: new THREE.Vector3(1.68 * s, legH + 0.55 * s, 0.25 * s) };
  }

  function makeBirdFlock(count = 14) {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: '#1F081E', side: THREE.DoubleSide });
    const birds = [];
    for (let i = 0; i < count; i++) {
      const b = new THREE.Group();
      const s = 0.28 + (i % 4) * 0.10;
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0);
      wingShape.quadraticCurveTo(s * 0.7, s * 0.42, s * 1.45, s * 0.10);
      wingShape.quadraticCurveTo(s * 0.75, -s * 0.08, 0, -s * 0.12);
      wingShape.closePath();
      const wingGeo = new THREE.ShapeGeometry(wingShape);
      const wl = new THREE.Mesh(wingGeo, mat);
      const wr = new THREE.Mesh(wingGeo, mat);
      wr.scale.x = -1;
      b.add(wl, wr);
      b.userData = {
        wl, wr,
        bx: -9.0 + (i % 7) * 0.58 + Math.sin(i * 3.1) * 0.25,
        by: 12.2 + (i % 5) * 0.42,
        bz: -16.5 - (i % 3) * 2.5,
        sp: 0.16 + (i % 3) * 0.06,
        ph: i * 0.9,
      };
      group.add(b);
      birds.push(b);
    }
    return {
      group,
      update(t) {
        for (const b of birds) {
          const d = b.userData;
          b.position.x = d.bx + Math.sin(t * 0.32 + d.ph) * 0.7 + (t * 0.28 * d.sp);
          b.position.y = d.by + 1.15 + Math.sin(t * 0.9 + d.ph) * 0.26;
          b.position.z = d.bz;
          const flap = 0.18 + Math.sin(t * 6.8 + d.ph) * 0.48;
          d.wl.rotation.z = flap;
          d.wr.rotation.z = -flap;
        }
      },
    };
  }

  function makeSoftEmberTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    rg.addColorStop(0, 'rgba(255,235,160,1)');
    rg.addColorStop(0.38, 'rgba(255,140,60,0.92)');
    rg.addColorStop(0.75, 'rgba(232,77,45,0.35)');
    rg.addColorStop(1, 'rgba(232,77,45,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function makeEmberParticles(count = 48) {
    const pos = new Float32Array(count * 3);
    const seeds = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.sin(i * 17.3) * 0.5) * 16;
      pos[i * 3 + 1] = ((i * 1.37) % 14);
      pos[i * 3 + 2] = -2 - (i % 10) * 1.8;
      seeds.push(i * 1.73);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: '#FFA858',
      map: makeSoftEmberTexture(),
      size: 0.44,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    return {
      pts, mat,
      update(t, opacity) {
        mat.opacity = opacity;
        if (opacity <= 0.01) return;
        const arr = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          arr[i * 3 + 1] = ((seeds[i] * 3.1 + t * (1.2 + (i % 4) * 0.35)) % 15);
          arr[i * 3] += Math.sin(t * 1.8 + seeds[i]) * 0.008;
        }
        geo.attributes.position.needsUpdate = true;
      },
    };
  }

  function createValleyWorld() {
    const group = new THREE.Group();
    const sky = makeSkyBackdrop();
    group.add(sky.mesh);

    // 6 layered Firewatch mountain silhouettes fading front-to-back!
    const ridges = [
      makeRidgeMesh([[-48, 12], [-34, 15.8], [-22, 13.4], [-10, 17.4], [-2, 19.6], [8, 14.8], [21, 16.4], [34, 13.8], [48, 15.2]], -46, 0.8, MOODS.sunset.ridgeColors[0], '#5E1A2A', '#FFE1B0', 18),
      makeRidgeMesh([[-48, 10], [-36, 12.6], [-24, 11.2], [-14, 14.6], [-4, 13.0], [10, 16.0], [22, 12.2], [35, 13.8], [48, 11.4]], -38, 0.8, MOODS.sunset.ridgeColors[1], '#4A1228', '#FFB36B', 16),
      makeRidgeMesh([[-48, 8.6], [-32, 10.6], [-18, 9.0], [-8, 11.8], [2, 10.2], [14, 13.4], [26, 9.8], [38, 11.0], [48, 9.2]], -30, 0.8, MOODS.sunset.ridgeColors[2], '#3B0D24', '#FF7E4A', 15),
      makeRidgeMesh([[-48, 6.2], [-30, 8.0], [-16, 6.8], [-6, 8.8], [6, 7.2], [18, 9.4], [32, 6.6], [48, 7.8]], -22, 0.8, MOODS.sunset.ridgeColors[3], '#2B081B', '#E84D3D', 13),
      makeRidgeMesh([[-48, 4.0], [-28, 5.4], [-12, 4.4], [0, 5.8], [14, 4.6], [30, 5.8], [48, 4.2]], -14, 0.8, MOODS.sunset.ridgeColors[4], '#1B0615', '#B02840', 12),
      makeRidgeMesh([[-48, 2.2], [-22, 3.0], [-8, 2.0], [6, 2.9], [20, 2.1], [48, 3.2]], -6.5, 0.8, MOODS.sunset.ridgeColors[5], '#10030E', '#611131', 11),
    ];
    ridges.forEach((r) => group.add(r.mesh));
    // Dim foreground ridge bevel rim so it never slices neon across Tower One's X-bracing
    if (ridges[5] && ridges[5].mat && ridges[5].mat.uniforms && ridges[5].mat.uniforms.uRimStrength) {
      ridges[5].mat.uniforms.uRimStrength.value = 0.06;
    }

    // Grounded Pine Forests across 3 depth tiers — pure crisp Firewatch silhouettes (ZERO diagonal facet shards!)
    const pineMats = MOODS.sunset.pineColors.map((c) => new THREE.MeshBasicMaterial({ color: c }));
    const forestGroup = new THREE.Group();
    const layers = [
      { z: -18.5, y: 4.5, count: 28, spread: 24, hMin: 3.4, hMax: 6.2, mat: pineMats[0] },
      { z: -10.5, y: 2.3, count: 24, spread: 19, hMin: 3.8, hMax: 7.0, mat: pineMats[1] },
      { z: -2.2,  y: 0.2, count: 16, spread: 14, hMin: 4.0, hMax: 7.6, mat: pineMats[2] },
    ];
    layers.forEach((L, li) => {
      for (let i = 0; i < L.count; i++) {
        const fx = -L.spread * 0.5 + (i / (L.count - 1)) * L.spread + Math.sin(i * 5.7 + li) * 0.55;
        // Leave clear view gap in front of Tower One's X-bracing
        if (li === 2 && fx > -0.4 && fx < 3.6) continue;
        const th = L.hMin + (Math.abs(Math.sin(i * 3.1 + li * 2)) * (L.hMax - L.hMin));
        const p = makePineTree(th, th * 0.22, L.mat);
        p.position.set(fx, L.y - 0.5, L.z + Math.cos(i * 4.3) * 0.9);
        forestGroup.add(p);
      }
    });
    group.add(forestGroup);

    // HERO TOWER ONE (foreground right — seated on dark grounded ridge mound so ALL 4 footings embed cleanly!)
    const towerOne = makeLookoutTower({ scale: 0.88, color: '#3A0C24', rimColor: '#FFD166', windowColor: '#FFE38E' });
    towerOne.group.position.set(1.45, SURFACES.ridgeNear, -5.2);
    towerOne.group.rotation.y = -0.34;
    const t1Mound = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 14, 10),
      createComicMaterial('#23091F', { shadowColor: '#10030E', rimColor: '#611131', dotScale: 14, dotStrength: 0.25, hatchStrength: 0.0, rimStrength: 0.06, misregStrength: 0.0 })
    );
    t1Mound.scale.set(1.68, 0.62, 1.58);
    t1Mound.position.set(1.45, SURFACES.ridgeNear - 0.96, -5.2);
    group.add(t1Mound);
    group.add(towerOne.group);

    // DISTANT TOWER TWO (grounded firmly on rounded ridge slope y=9.15!)
    const towerTwo = makeLookoutTower({ scale: 0.28, color: '#7D1B3B', rimColor: '#FF9E5E', windowColor: '#FFE38E' });
    towerTwo.group.position.set(-4.35, SURFACES.towerTwoPeak, -24.5);
    towerTwo.group.rotation.y = 0.24;
    const footingMat = createComicMaterial('#9E1D3B', { shadowColor: '#2B081B', rimColor: '#FF7E4A', dotScale: 16, dotStrength: 0.28, hatchStrength: 0.0, rimStrength: 0.08, misregStrength: 0.0 });
    const footing = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 12, 8),
      footingMat
    );
    footing.scale.set(1.6, 0.55, 1.0);
    footing.position.set(-4.35, SURFACES.towerTwoPeak - 1.15, -24.5);
    group.add(footing);
    group.add(towerTwo.group);

    // Mid-valley wooden utility pole + crossarm + diagonal knee braces + glass pin insulator!
    const poleMat = createComicMaterial('#2B091D', { shadowColor: '#10030C', rimColor: '#FF9E5E', dotScale: 12, dotStrength: 0.35, rimStrength: 0.22, misregStrength: 0.0 });
    const pole = makeOutlinedMesh(new THREE.CylinderGeometry(0.08, 0.12, 7.6, 6), poleMat, 0.06, '#0D0D12');
    pole.position.set(-1.35, 5.2, -11.5);
    group.add(pole);
    const poleArm = makeOutlinedMesh(new THREE.BoxGeometry(1.15, 0.12, 0.12), poleMat, 0.04, '#0D0D12');
    poleArm.position.set(-1.35, 8.75, -11.5);
    group.add(poleArm);
    [-1, 1].forEach((side) => {
      const brace = makeOutlinedMesh(new THREE.BoxGeometry(0.07, 0.68, 0.07), poleMat, 0.03, '#0D0D12');
      brace.position.set(-1.35 + side * 0.24, 8.48, -11.5);
      brace.rotation.z = side * -0.78;
      group.add(brace);
    });
    const poleIns = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.11, 0.22, 8),
      new THREE.MeshBasicMaterial({ color: '#7BD4D4' })
    );
    poleIns.position.set(-1.35, 8.95, -11.5);
    group.add(poleIns);

    // Continuous unbroken sagging catenary copper wire raised cleanly above treeline (Tower 1 -> Pole -> Tower 2!)
    const wireStart = towerOne.wireAnchor.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(-0.34)).add(towerOne.group.position);
    const wireMidPole = new THREE.Vector3(-1.35, 9.0, -11.5);
    const wireEnd = towerTwo.wireAnchorRight.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(0.24)).add(towerTwo.group.position);

    const curve = new THREE.CatmullRomCurve3([
      wireStart,
      wireStart.clone().lerp(wireMidPole, 0.5).add(new THREE.Vector3(0, -0.25, 0)),
      wireMidPole,
      wireMidPole.clone().lerp(wireEnd, 0.5).add(new THREE.Vector3(0, -0.35, 0)),
      wireEnd,
    ]);
    const wireMat = new THREE.MeshBasicMaterial({ color: '#A85F34' });
    const intactWire = new THREE.Mesh(new THREE.TubeGeometry(curve, 44, 0.036, 6, false), wireMat);
    group.add(intactWire);

    // Subtle fire spark glow sphere parked at base of utility pole (hidden unless anomaly/ember!)
    const fireGlowMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#FF7B29', transparent: true, opacity: 0.0 })
    );
    fireGlowMesh.position.set(-1.35, 2.2, -11.4);
    group.add(fireGlowMesh);

    const birds = makeBirdFlock(14);
    group.add(birds.group);

    const embers = makeEmberParticles(52);
    group.add(embers.pts);

    function applyMood(name, t = 0) {
      const m = MOODS[name] || MOODS.sunset;
      sky.mat.uniforms.uTop.value.set(m.skyTop);
      sky.mat.uniforms.uMid.value.set(m.skyMid);
      sky.mat.uniforms.uBot.value.set(m.skyBot);
      sky.mat.uniforms.uSunOpacity.value = m.sunOpacity;
      sky.mat.uniforms.uStarsOpacity.value = m.starsOpacity;
      sky.mat.uniforms.uEmberGlow.value = m.emberGlow;
      sky.mat.uniforms.uTime.value = t;

      ridges.forEach((r, idx) => {
        r.mat.uniforms.uColor.value.set(m.ridgeColors[idx]);
        r.mat.uniforms.uShadowColor.value.set(m.shadowColor);
        r.mat.uniforms.uRimColor.value.set(m.rimColor);
        r.mat.uniforms.uDotStrength.value = m.dotStrength;
        r.mat.uniforms.uHatchStrength.value = m.hatchStrength;
        r.mat.uniforms.uMisregStrength.value = m.misreg;
      });
      pineMats.forEach((pm, idx) => {
        if (pm.uniforms && pm.uniforms.uColor) {
          pm.uniforms.uColor.value.set(m.pineColors[idx]);
          pm.uniforms.uShadowColor.value.set(m.shadowColor);
          pm.uniforms.uRimColor.value.set(m.rimColor);
          pm.uniforms.uDotStrength.value = m.dotStrength;
          pm.uniforms.uMisregStrength.value = m.misreg;
        } else if (pm.color) {
          pm.color.set(m.pineColors[idx]);
        }
      });
      setMood(towerOne.group, { shadowColor: m.shadowColor, rimColor: m.towerRim, misregStrength: m.misreg, dotStrength: m.dotStrength, hatchStrength: m.hatchStrength });
      setMood(towerTwo.group, { shadowColor: m.shadowColor, rimColor: m.towerRim, misregStrength: m.misreg, dotStrength: m.dotStrength, hatchStrength: m.hatchStrength });
      towerOne.bodyMat.uniforms.uColor.value.set(m.towerColor);
      towerTwo.bodyMat.uniforms.uColor.value.set(name === 'sunset' ? '#6D1838' : m.towerColor);
      towerTwo.winMat.color.set(m.windowGlow);
      if (towerOne.winMat && towerOne.winMat.color) towerOne.winMat.color.set(name === 'dawn' ? '#6F6A68' : m.windowGlow);
      // Match Tower Two ridge footing + utility pole glass insulator + ash color to active mood!
      footingMat.uniforms.uColor.value.set(m.ridgeColors[3]);
      footingMat.uniforms.uShadowColor.value.set(m.shadowColor);
      footingMat.uniforms.uRimColor.value.set(m.rimColor);
      if (poleIns.material && poleIns.material.color) poleIns.material.color.set(m.poleInsColor || '#7BD4D4');
      if (embers.pts.material && embers.pts.material.color) embers.pts.material.color.set(m.ashColor || '#FF8A3D');
      if (name === 'dawn') {
        t1Mound.material.uniforms.uColor.value.set(m.ridgeColors[5]);
        t1Mound.material.uniforms.uShadowColor.value.set(m.shadowColor);
        t1Mound.material.uniforms.uRimColor.value.set(m.rimColor);
        poleMat.uniforms.uColor.value.set(m.towerColor);
        poleMat.uniforms.uShadowColor.value.set(m.shadowColor);
        poleMat.uniforms.uRimColor.value.set(m.rimColor);
      }
      return m;
    }

    return {
      group,
      SURFACES,
      MOODS,
      sky,
      towerOne,
      towerTwo,
      intactWire,
      fireGlowMesh,
      birds,
      embers,
      applyMood,
    };
  }

  window.ASHLINE_WORLD = { createValleyWorld, MOODS, SURFACES };
})();
