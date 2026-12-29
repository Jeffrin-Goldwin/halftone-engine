// Reusable Spider-Verse-inspired GLSL Halftone Toon Shader + Ink Outlines for Synergy City
(function () {
  const DEFAULT_LIGHT_DIR = new THREE.Vector3(0.55, 0.78, 0.62).normalize();

  function createComicMaterial(hexColor, opts = {}) {
    const base = new THREE.Color(hexColor);
    const shadowTint = new THREE.Color(opts.shadowColor || '#1A1E36');
    const rimColor = new THREE.Color(opts.rimColor || '#3CE6F0');
    const dotColor = new THREE.Color(opts.dotColor || '#0D0D12');

    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: base },
        uShadowColor: { value: shadowTint },
        uRimColor: { value: rimColor },
        uDotColor: { value: dotColor },
        uLightDir: { value: (opts.lightDir || DEFAULT_LIGHT_DIR).clone().normalize() },
        uRimStrength: { value: opts.rimStrength ?? 0.65 },
        uDotScale: { value: opts.dotScale ?? 10.5 },
        uDotStrength: { value: opts.dotStrength ?? 0.42 },
        uMidDotStrength: { value: opts.midDotStrength ?? 0.16 },
        uEmissive: { value: new THREE.Color(opts.emissive || '#000000') },
        uEmissiveStrength: { value: opts.emissiveStrength ?? 0.0 },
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
        uniform vec3 uEmissive;
        uniform float uEmissiveStrength;
        uniform float uOpacity;

        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec2 vUv;

        // Rotated Ben-Day halftone screen in screen-space pixels (45 deg comic angle)
        float halftone(vec2 fragPos, float scale, float radius) {
          float s = 0.70710678;
          mat2 rot = mat2(s, -s, s, s);
          vec2 p = rot * fragPos / scale;
          vec2 cell = fract(p) - 0.5;
          float d = length(cell);
          return 1.0 - smoothstep(radius - 0.07, radius + 0.07, d);
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndl = dot(N, normalize(uLightDir));

          // 3-step quantized comic cel shading
          vec3 col = uColor;
          float dotMask = 0.0;

          if (ndl < 0.08) {
            // Deep shadow band: mix toward cool ink shadow + heavy Ben-Day dots
            col = mix(uColor * 0.52, uShadowColor, 0.55);
            dotMask = halftone(gl_FragCoord.xy, uDotScale, 0.34) * uDotStrength;
            col = mix(col, uDotColor, dotMask);
          } else if (ndl < 0.42) {
            // Midtone band: subtle comic dot ramp
            col = mix(uColor * 0.84, uShadowColor, 0.12);
            dotMask = halftone(gl_FragCoord.xy, uDotScale * 1.15, 0.21) * uMidDotStrength;
            col = mix(col, uDotColor, dotMask);
          } else {
            // Crisp warm highlight pop
            col = min(uColor * 1.08, vec3(1.0));
          }

          // Sharp hard-edged comic rim highlight
          float rim = 1.0 - max(dot(N, V), 0.0);
          float rimBand = smoothstep(0.60, 0.68, rim) * smoothstep(-0.35, 0.25, ndl + 0.35);
          col = mix(col, uRimColor, rimBand * uRimStrength);

          // Optional crisp emissive boost (screens, badges, speech puffs)
          col += uEmissive * uEmissiveStrength;

          gl_FragColor = vec4(col, uOpacity);
        }
      `,
    });
  }

  function addInkOutline(mesh, thickness = 0.025, colorHex = '#0D0D12') {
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

  function makeOutlinedMesh(geometry, mat, outlineThickness = 0.032, outlineColor = '#0D0D12') {
    const mesh = new THREE.Mesh(geometry, mat);
    if (outlineThickness > 0) addInkOutline(mesh, outlineThickness, outlineColor);
    return mesh;
  }

  window.ComicShader = { createComicMaterial, addInkOutline, makeOutlinedMesh };
})();
