// Spider-Verse Comic-Book GLSL Shader v2 (Three.js r147 UMD, file:// safe)
// Upgrades halftone-shader.js with:
//   - Bold print-locked Ben-Day halftone dots in BOTH shadows and midtones
//   - 45 deg ink cross-hatching inside deep shadows (ndl < -0.10)
//   - Chromatic print-plate rim misregistration (magenta / cyan edge split)
//   - Dynamic color-script mood control (setMood) for Earth-65-style emotional shifts
(function () {
  const DEFAULT_LIGHT_DIR = new THREE.Vector3(0.55, 0.78, 0.62).normalize();

  function createComicMaterial(hexColor, opts = {}) {
    const base = new THREE.Color(hexColor);
    const shadowTint = new THREE.Color(opts.shadowColor || '#151A2C');
    const rimColor = new THREE.Color(opts.rimColor || '#3CE6F0');
    const dotColor = new THREE.Color(opts.dotColor || '#0D0D12');

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: base },
        uShadowColor: { value: shadowTint },
        uRimColor: { value: rimColor },
        uDotColor: { value: dotColor },
        uLightDir: { value: (opts.lightDir || DEFAULT_LIGHT_DIR).clone().normalize() },
        uRimStrength: { value: opts.rimStrength ?? 0.72 },
        uDotScale: { value: opts.dotScale ?? 11.5 },
        uDotStrength: { value: opts.dotStrength ?? 0.56 },
        uMidDotStrength: { value: opts.midDotStrength ?? 0.24 },
        uHatchStrength: { value: opts.hatchStrength ?? 0.42 },
        uHatchScale: { value: opts.hatchScale ?? 12.0 },
        uMisregStrength: { value: opts.misregStrength ?? 0.32 },
        uEmissive: { value: new THREE.Color(opts.emissive || '#000000') },
        uEmissiveStrength: { value: opts.emissiveStrength ?? 0.0 },
        uPosterize: { value: opts.posterize ?? 0.0 }, // 0 = normal, 1 = coral/ink impact flash!
        uOpacity: { value: opts.opacity ?? 1.0 },
      },
      transparent: (opts.opacity ?? 1.0) < 1.0,
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uShadowColor;
        uniform vec3 uRimColor;
        uniform vec3 uDotColor;
        uniform vec3 uLightDir;
        uniform float uRimStrength;
        uniform float uDotScale;
        uniform float uDotStrength;
        uniform float uMidDotStrength;
        uniform float uHatchStrength;
        uniform float uHatchScale;
        uniform float uMisregStrength;
        uniform vec3 uEmissive;
        uniform float uEmissiveStrength;
        uniform float uPosterize;
        uniform float uOpacity;

        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec2 vUv;

        float halftone(vec2 fragPos, float scale, float radius) {
          float s = 0.70710678;
          mat2 rot = mat2(s, -s, s, s);
          vec2 p = rot * fragPos / scale;
          vec2 cell = fract(p) - 0.5;
          float d = length(cell);
          return 1.0 - smoothstep(radius - 0.07, radius + 0.07, d);
        }

        float hatch(vec2 fragPos, float scale, float width) {
          float s = 0.70710678;
          mat2 rot = mat2(s, -s, s, s);
          vec2 p = rot * fragPos / scale;
          float stripe = abs(fract(p.x) - 0.5);
          return 1.0 - smoothstep(width - 0.05, width + 0.05, stripe);
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndl = dot(N, normalize(uLightDir));

          // Posterized 3-tone Spider-Verse impact mode (Coral #E8746D + Ink #0E0F14 + Mint #2BD98A + Yellow #FFD166)
          if (uPosterize > 0.5) {
            vec3 inkCol = vec3(0.055, 0.059, 0.078);
            vec3 coralCol = vec3(0.910, 0.455, 0.427);
            vec3 mintCol = vec3(0.169, 0.851, 0.541);
            vec3 yellCol = vec3(1.000, 0.820, 0.400);
            float rimP = smoothstep(0.56, 0.64, 1.0 - max(dot(N, V), 0.0));
            vec3 pCol = coralCol;
            if (ndl < 0.08) {
              float d = halftone(gl_FragCoord.xy, 14.0, 0.36);
              pCol = mix(inkCol, coralCol, d * 0.65);
            } else if (ndl > 0.68) {
              pCol = yellCol;
            }
            pCol = mix(pCol, mintCol, rimP * 0.9);
            gl_FragColor = vec4(pCol, uOpacity);
            return;
          }

          // 3-band quantized comic cel shading w/ bold Ben-Day dots + cross-hatching
          vec3 col = uColor;
          if (ndl < 0.08) {
            col = mix(uColor * 0.48, uShadowColor, 0.58);
            float d = halftone(gl_FragCoord.xy, uDotScale, 0.36) * uDotStrength;
            col = mix(col, uDotColor, d);
            if (ndl < -0.10) {
              float h1 = hatch(gl_FragCoord.xy, uHatchScale, 0.14);
              float h2 = hatch(gl_FragCoord.xy + vec2(3.0, 5.0), uHatchScale * 1.15, 0.10);
              col = mix(col, uDotColor, max(h1, h2 * 0.6) * uHatchStrength);
            }
          } else if (ndl < 0.44) {
            col = mix(uColor * 0.86, uShadowColor, 0.12);
            float d = halftone(gl_FragCoord.xy, uDotScale * 1.08, 0.24) * uMidDotStrength;
            col = mix(col, uDotColor, d);
          } else {
            col = min(uColor * 1.08, vec3(1.0));
          }

          // Hard-edged comic rim light + subtle cyan/magenta print-plate misregistration
          float rim = 1.0 - max(dot(N, V), 0.0);
          float rimBand = smoothstep(0.60, 0.68, rim) * smoothstep(-0.35, 0.25, ndl + 0.35);
          col = mix(col, uRimColor, rimBand * uRimStrength);

          // Offset magenta/cyan misregistration edge band on silhouettes
          float rimLag = smoothstep(0.70, 0.78, rim);
          vec3 fringe = mix(vec3(1.0, 0.12, 0.56), vec3(0.0, 0.90, 1.0), step(0.0, dot(N.xy, vec2(1.0, 0.35))));
          col = mix(col, fringe, rimLag * uMisregStrength);

          col += uEmissive * uEmissiveStrength;
          gl_FragColor = vec4(col, uOpacity);
        }
      `,
    });

    mat.userData.comicMat = true;
    return mat;
  }

  function addInkOutline(mesh, thickness = 0.032, colorHex = '#0D0D12') {
    const outlineMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex),
      side: THREE.BackSide,
    });
    const outline = new THREE.Mesh(mesh.geometry, outlineMat);
    outline.scale.setScalar(1 + thickness);
    outline.renderOrder = -1;
    outline.userData.isOutline = true;
    mesh.add(outline);
    return outline;
  }

  function makeOutlinedMesh(geometry, mat, outlineThickness = 0.036, outlineColor = '#0D0D12') {
    const mesh = new THREE.Mesh(geometry, mat);
    if (outlineThickness > 0) addInkOutline(mesh, outlineThickness, outlineColor);
    return mesh;
  }

  // Dynamic color-script helper (updates one material or traverses a whole Three.js Group)
  function setMood(target, mood = {}) {
    const apply = (mat) => {
      if (!mat || !mat.uniforms || !mat.userData || !mat.userData.comicMat) return;
      if (mood.shadowColor) mat.uniforms.uShadowColor.value.set(mood.shadowColor);
      if (mood.rimColor) mat.uniforms.uRimColor.value.set(mood.rimColor);
      if (mood.dotScale !== undefined) mat.uniforms.uDotScale.value = mood.dotScale;
      if (mood.dotStrength !== undefined) mat.uniforms.uDotStrength.value = mood.dotStrength;
      if (mood.midDotStrength !== undefined) mat.uniforms.uMidDotStrength.value = mood.midDotStrength;
      if (mood.hatchStrength !== undefined) mat.uniforms.uHatchStrength.value = mood.hatchStrength;
      if (mood.misregStrength !== undefined) mat.uniforms.uMisregStrength.value = mood.misregStrength;
      if (mood.posterize !== undefined) mat.uniforms.uPosterize.value = mood.posterize;
    };
    if (target && target.isMaterial) apply(target);
    else if (target && target.traverse) target.traverse((c) => { if (c.isMesh) apply(c.material); });
  }

  window.ComicShader = { createComicMaterial, addInkOutline, makeOutlinedMesh, setMood };
})();
