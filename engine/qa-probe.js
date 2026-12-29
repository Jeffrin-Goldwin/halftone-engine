// Reusable VideoGen 2.5D Comic Animation Spatial & Overlay QA Telemetry Hook
// Load via <script src="../../shared/qa-probe.js"></script> (zero external deps, file:// safe).
(function () {
  const surfaces = new Map();
  const actors = new Map();
  let lastState = null;

  const DEFAULT_OVERLAY_SELECTORS = [
    { id: 'hud', sel: '#hud', criticalOverlap: ['caption-bar', 'speaker-tag'] },
    { id: 'caption-bar', sel: '#caption-bar > span', criticalOverlap: ['hud', 'rules-card', 'choice-modal', 'follow-pill', 'logbook-card'] },
    { id: 'speaker-tag', sel: '#speaker-tag > span', criticalOverlap: ['hud', 'caption-bar', 'rules-card', 'choice-modal'] },
    { id: 'rules-card', sel: '#rules-card', criticalOverlap: ['caption-bar'] },
    { id: 'logbook-card', sel: '#logbook-card', criticalOverlap: ['caption-bar'] },
    { id: 'choice-modal', sel: '#choice-modal', criticalOverlap: ['caption-bar', 'follow-pill'] },
    { id: 'follow-pill', sel: '#follow-pill > span', criticalOverlap: ['caption-bar', 'choice-modal'] },
    { id: 'pill', sel: '#pill > span', criticalOverlap: ['hud'] },
    { id: 'cmy-title', sel: '.cmy-title', criticalOverlap: ['caption-bar'] },
    { id: 'clock-readout', sel: '#clock-readout', criticalOverlap: ['caption-bar', 'speaker-tag'] },
  ];

  function registerSurface(name, y, opts = {}) {
    surfaces.set(name, {
      name,
      y: Number(y),
      minX: opts.minX ?? -Infinity,
      maxX: opts.maxX ?? Infinity,
      minZ: opts.minZ ?? -Infinity,
      maxZ: opts.maxZ ?? Infinity,
    });
  }

  function registerActor(id, object3d, opts = {}) {
    actors.set(id, {
      id,
      object: object3d,
      surface: opts.surface ?? null,
      shadow: opts.shadow ?? null,
      role: opts.role || 'character',
      allowFloating: Boolean(opts.allowFloating),
      attachedTo: opts.attachedTo ?? null,
      checkCrop: opts.checkCrop !== false,
      checkShadow: opts.checkShadow !== false,
      heightHint: opts.heightHint ?? null,
    });
  }

  function clearRegistry() {
    surfaces.clear();
    actors.clear();
    lastState = null;
  }

  function setFrameState(state) {
    lastState = {
      t: Number(state.t ?? 0),
      shotId: state.shotId ?? 'unknown',
      label: state.label ?? '',
      mode: state.mode || 'threejs_3d',
      camera: state.camera || null,
      scene: state.scene || null,
      forbiddenVisibleIds: Array.isArray(state.forbiddenVisibleIds) ? state.forbiddenVisibleIds : [],
      expectedVisibleIds: Array.isArray(state.expectedVisibleIds) ? state.expectedVisibleIds : [],
      captionText: state.captionText || '',
      motionDigest: state.motionDigest ?? null,
      allowStatic: Boolean(state.allowStatic),
      groundTolerance: state.groundTolerance ?? 0.04,
      overlaySelectors: state.overlaySelectors || DEFAULT_OVERLAY_SELECTORS,
    };
  }

  function isEffectivelyVisible(obj) {
    let cur = obj;
    while (cur) {
      if (cur.visible === false) return false;
      cur = cur.parent;
    }
    return true;
  }

  function computeCleanBox3(rootObj, shadowObj) {
    if (!window.THREE || !rootObj) return null;
    rootObj.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const tmp = new THREE.Box3();
    let hasMesh = false;

    rootObj.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      if (child.visible === false) return;
      if (child.userData && child.userData.isOutline) return;
      if (shadowObj && (child === shadowObj || (shadowObj.children && shadowObj.children.includes(child)))) return;
      if (child.userData && child.userData.isContactShadow) return;
      // Skip meshes with transparent zero opacity
      if (child.material && child.material.transparent && child.material.opacity <= 0.01) return;

      child.geometry.computeBoundingBox();
      if (!child.geometry.boundingBox) return;
      tmp.copy(child.geometry.boundingBox);
      tmp.applyMatrix4(child.matrixWorld);
      if (!hasMesh) {
        box.copy(tmp);
        hasMesh = true;
      } else {
        box.union(tmp);
      }
    });
    return hasMesh ? box : null;
  }

  function projectBoxToScreen(box, camera, viewW, viewH) {
    const corners = [
      new THREE.Vector3(box.min.x, box.min.y, box.min.z),
      new THREE.Vector3(box.min.x, box.min.y, box.max.z),
      new THREE.Vector3(box.min.x, box.max.y, box.min.z),
      new THREE.Vector3(box.min.x, box.max.y, box.max.z),
      new THREE.Vector3(box.max.x, box.min.y, box.min.z),
      new THREE.Vector3(box.max.x, box.min.y, box.max.z),
      new THREE.Vector3(box.max.x, box.max.y, box.min.z),
      new THREE.Vector3(box.max.x, box.max.y, box.max.z),
    ];
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    let anyBehindCamera = false;
    let anyInFront = false;
    for (const c of corners) {
      c.project(camera);
      if (c.z > 1 || c.z < -1) {
        if (c.z > 1) anyBehindCamera = true;
      } else {
        anyInFront = true;
      }
      const sx = (c.x * 0.5 + 0.5) * viewW;
      const sy = (-c.y * 0.5 + 0.5) * viewH;
      left = Math.min(left, sx);
      right = Math.max(right, sx);
      top = Math.min(top, sy);
      bottom = Math.max(bottom, sy);
    }
    return {
      left: round2(left),
      top: round2(top),
      right: round2(right),
      bottom: round2(bottom),
      width: round2(Math.max(0, right - left)),
      height: round2(Math.max(0, bottom - top)),
      anyBehindCamera,
      anyInFront,
    };
  }

  function rectsOverlap(a, b, pad = 2) {
    return (
      a.right - pad > b.left &&
      a.left + pad < b.right &&
      a.bottom - pad > b.top &&
      a.top + pad < b.bottom
    );
  }

  function boxOverlapVolume(a, b, shrink = 0.04) {
    const ox = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x) - shrink * 2;
    const oy = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y) - shrink * 2;
    const oz = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z) - shrink * 2;
    if (ox > 0 && oy > 0 && oz > 0) return ox * oy * oz;
    return 0;
  }

  function round2(v) {
    return Number.isFinite(v) ? Math.round(v * 100) / 100 : null;
  }

  function getOverlayOpacity(el) {
    let cur = el;
    let op = 1;
    while (cur && cur.nodeType === 1) {
      const cs = window.getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      op *= parseFloat(cs.opacity || '1');
      if (op <= 0.05) return 0;
      cur = cur.parentElement;
    }
    return op;
  }

  function measureOverlays(defs) {
    const list = [];
    for (const def of defs) {
      const el = document.querySelector(def.sel);
      if (!el) continue;
      const op = getOverlayOpacity(el);
      if (op <= 0.05) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      list.push({
        id: def.id,
        sel: def.sel,
        left: round2(r.left),
        top: round2(r.top),
        right: round2(r.right),
        bottom: round2(r.bottom),
        width: round2(r.width),
        height: round2(r.height),
        opacity: round2(op),
        text: (el.innerText || '').trim().slice(0, 80),
        criticalOverlap: def.criticalOverlap || [],
      });
    }
    return list;
  }

  function probe() {
    const st = lastState;
    if (!st) {
      return { error: 'ComicQA.setFrameState() was not called before probe()', issues: [] };
    }
    const viewW = window.innerWidth || 1080;
    const viewH = window.innerHeight || 1920;
    const issues = [];
    const overlays = measureOverlays(st.overlaySelectors);

    // 1. DOM overlay-to-overlay overlap checks (works in ALL modes!)
    for (let i = 0; i < overlays.length; i++) {
      for (let j = i + 1; j < overlays.length; j++) {
        const a = overlays[i];
        const b = overlays[j];
        if (!a.criticalOverlap.includes(b.id) && !b.criticalOverlap.includes(a.id)) continue;
        if (rectsOverlap(a, b, 4)) {
          issues.push({
            type: 'hud_or_caption_overlap',
            severity: 'critical',
            target: `${a.id} x ${b.id}`,
            metric: { a: [a.left, a.top, a.right, a.bottom], b: [b.left, b.top, b.right, b.bottom] },
            message: `Overlay "${a.id}" overlaps "${b.id}" at t=${st.t.toFixed(2)}s.`,
            whatToChange: `Adjust vertical offset of #${a.id} or #${b.id} inside 9:16 safe zones.`,
          });
        }
      }
    }

    // 2. Caption nested-box CSS bug guard (#caption-bar span vs #caption-bar > span)
    const nestedSpans = document.querySelectorAll('#caption-bar > span span');
    for (const sp of nestedSpans) {
      const cs = window.getComputedStyle(sp);
      const hasBg = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent';
      const hasBorder = parseFloat(cs.borderTopWidth || '0') > 0;
      if (hasBg || hasBorder) {
        issues.push({
          type: 'hud_or_caption_overlap',
          severity: 'major',
          target: '#caption-bar nested span',
          metric: { bg: cs.backgroundColor, border: cs.borderTopWidth },
          message: 'Nested caption <span> inherited background/border box.',
          whatToChange: 'Use direct-child selector "#caption-bar > span" in CSS.',
        });
        break;
      }
    }

    // 3. 3D scene checks (grounding, shadows, clipping, framing, premature reveals)
    const actorReports = [];
    const visibleBoxes = [];
    const prematureReveals = [];

    if (st.mode === 'threejs_3d' && st.camera && window.THREE) {
      st.camera.updateMatrixWorld(true);
      st.camera.updateProjectionMatrix();

      // Premature reveal guard
      for (const fid of st.forbiddenVisibleIds) {
        const entry = actors.get(fid);
        const obj = entry ? entry.object : (st.scene ? st.scene.getObjectByName(fid) : null);
        if (!obj || !isEffectivelyVisible(obj)) continue;
        const box = computeCleanBox3(obj, entry ? entry.shadow : null);
        if (!box) continue;
        const sr = projectBoxToScreen(box, st.camera, viewW, viewH);
        const onScreen = sr.anyInFront && sr.right > 0 && sr.left < viewW && sr.bottom > 0 && sr.top < viewH;
        if (onScreen) {
          prematureReveals.push({ id: fid, screenRect: sr });
          issues.push({
            type: 'premature_reveal',
            severity: 'critical',
            target: fid,
            metric: { screenRect: sr },
            message: `Forbidden early asset "${fid}" is visible on screen at t=${st.t.toFixed(2)}s.`,
            whatToChange: `Set "${fid}".visible = false outside its reveal shot window or park further off-camera.`,
          });
        }
      }

      // Grounding, shadow, crop & actor-vs-HUD checks
      for (const entry of actors.values()) {
        if (!entry.object || !isEffectivelyVisible(entry.object)) continue;
        const box = computeCleanBox3(entry.object, entry.shadow);
        if (!box) continue;

        const sr = projectBoxToScreen(box, st.camera, viewW, viewH);
        const onScreen = sr.anyInFront && sr.right > 0 && sr.left < viewW && sr.bottom > 0 && sr.top < viewH;
        const wp = new THREE.Vector3();
        entry.object.getWorldPosition(wp);

        const rep = {
          id: entry.id,
          role: entry.role,
          surface: entry.surface,
          onScreen,
          worldPos: [round2(wp.x), round2(wp.y), round2(wp.z)],
          minY: round2(box.min.y),
          maxY: round2(box.max.y),
          screenRect: sr,
          deltaY: null,
          shadowOk: null,
        };

        // Grounding check against declared support surface
        if (entry.surface && surfaces.has(entry.surface) && !entry.allowFloating && !entry.attachedTo) {
          const surf = surfaces.get(entry.surface);
          const dy = box.min.y - surf.y;
          rep.surfaceY = surf.y;
          rep.deltaY = round2(dy);
          if (onScreen && dy > st.groundTolerance) {
            issues.push({
              type: 'floating_character',
              severity: 'critical',
              target: entry.id,
              metric: { minY: round2(box.min.y), surfaceY: surf.y, deltaY: round2(dy), surface: surf.name },
              message: `"${entry.id}" floats +${dy.toFixed(3)} above "${surf.name}" (y=${surf.y}) at t=${st.t.toFixed(2)}s.`,
              whatToChange: `Anchor ${entry.id}.position.y to SURFACES.${surf.name} (${surf.y}) with feet-pivoted geometry (translate(0, h/2, 0)).`,
            });
          } else if (onScreen && dy < -st.groundTolerance) {
            issues.push({
              type: 'sinking_character',
              severity: 'major',
              target: entry.id,
              metric: { minY: round2(box.min.y), surfaceY: surf.y, deltaY: round2(dy), surface: surf.name },
              message: `"${entry.id}" sinks ${dy.toFixed(3)} below "${surf.name}" (y=${surf.y}) at t=${st.t.toFixed(2)}s.`,
              whatToChange: `Raise ${entry.id}.position.y to SURFACES.${surf.name} (${surf.y}) so bottom sits flush.`,
            });
          }

          // Contact shadow check
          if (entry.checkShadow && entry.shadow && entry.role === 'character' && onScreen) {
            entry.shadow.updateMatrixWorld(true);
            const sp = new THREE.Vector3();
            entry.shadow.getWorldPosition(sp);
            const sVisible = isEffectivelyVisible(entry.shadow);
            const sDy = Math.abs(sp.y - surf.y);
            const sDistXZ = Math.hypot(sp.x - wp.x, sp.z - wp.z);
            rep.shadowOk = sVisible && sDy <= 0.08 && sDistXZ <= 0.2;
            if (!rep.shadowOk) {
              issues.push({
                type: 'floating_character',
                severity: 'major',
                target: `${entry.id}.shadow`,
                metric: { sVisible, shadowY: round2(sp.y), surfaceY: surf.y, sDy: round2(sDy), sDistXZ: round2(sDistXZ) },
                message: `Contact shadow for "${entry.id}" is hidden or detached from "${surf.name}".`,
                whatToChange: `Parent contact shadow to ${entry.id} feet group at local y=0.015 (depthWrite: false).`,
              });
            }
          }
        }

        // Screen-space crop check (heads cut off at top edge of 9:16 frame)
        if (entry.checkCrop && entry.role === 'character' && onScreen) {
          if (sr.top < -12 && sr.height > 200) {
            issues.push({
              type: 'out_of_frame_crop',
              severity: 'major',
              target: entry.id,
              metric: { topPx: sr.top, bottomPx: sr.bottom, heightPx: sr.height },
              message: `Character "${entry.id}" top/head is cropped (${sr.top}px) at t=${st.t.toFixed(2)}s.`,
              whatToChange: 'Pull camera back, raise target Y, or lower character scale slightly.',
            });
          }
        }

        if (onScreen && !entry.attachedTo) {
          visibleBoxes.push({ id: entry.id, role: entry.role, box });
        }
        actorReports.push(rep);
      }

      // Unexpected prop/actor clipping check
      for (let i = 0; i < visibleBoxes.length; i++) {
        for (let j = i + 1; j < visibleBoxes.length; j++) {
          const a = visibleBoxes[i];
          const b = visibleBoxes[j];
          // Only flag prop vs prop or character vs solid prop clipping when substantial
          const vol = boxOverlapVolume(a.box, b.box, 0.08);
          if (vol > 0.08) {
            issues.push({
              type: 'prop_clipping',
              severity: 'minor',
              target: `${a.id} x ${b.id}`,
              metric: { overlapVolume: round2(vol) },
              message: `"${a.id}" intersects "${b.id}" (overlap ~${vol.toFixed(2)}m^3) at t=${st.t.toFixed(2)}s.`,
              whatToChange: 'Verify spacing visually in full-res frame and nudge XZ position if unintentional.',
            });
          }
        }
      }
    }

    return {
      t: round2(st.t),
      shotId: st.shotId,
      label: st.label,
      mode: st.mode,
      captionText: st.captionText,
      motionDigest: st.motionDigest,
      allowStatic: st.allowStatic,
      actorCount: actorReports.length,
      actors: actorReports,
      prematureReveals,
      overlays,
      issues,
    };
  }

  function getMotionSignature() {
    const st = lastState;
    if (!st) return '';
    const parts = [`d:${st.motionDigest}`];
    if (st.camera) {
      parts.push(`c:${st.camera.position.x.toFixed(3)},${st.camera.position.y.toFixed(3)},${st.camera.position.z.toFixed(3)}`);
      parts.push(`r:${st.camera.rotation.x.toFixed(3)},${st.camera.rotation.y.toFixed(3)},${st.camera.rotation.z.toFixed(3)}`);
    }
    for (const entry of actors.values()) {
      if (!entry.object || !isEffectivelyVisible(entry.object)) continue;
      parts.push(`${entry.id}:${entry.object.position.x.toFixed(3)},${entry.object.position.y.toFixed(3)},${entry.object.position.z.toFixed(3)},${entry.object.scale.y.toFixed(3)}`);
    }
    return parts.join('|');
  }

  // Test helper: temporarily shift an actor's Y position for fault-injection verification
  function debugOffsetActorY(id, dy) {
    const entry = actors.get(id);
    if (!entry || !entry.object) return false;
    entry.object.position.y += dy;
    entry.object.updateMatrixWorld(true);
    return true;
  }

  window.ComicQA = {
    registerSurface,
    registerActor,
    clearRegistry,
    setFrameState,
    probe,
    getMotionSignature,
    debugOffsetActorY,
  };
  window.__qaProbeAt = (t) => {
    if (typeof window.renderAt === 'function') window.renderAt(t);
    return probe();
  };
})();
