window.NGIEX = window.NGIEX || {};

window.NGIEX.initScrolly3D = function initScrolly3D(root) {
  const section = root.querySelector("#experiencia-3d");
  const canvas = root.querySelector("#scrolly-canvas");
  if (!section || !canvas || typeof window.THREE === "undefined") {
    return function () {};
  }

  const THREE = window.THREE;
  const mode = section.dataset.scrollyMode || "cloud";
  const steps = Array.from(section.querySelectorAll(".scrolly-step"));
  const pills = Array.from(section.querySelectorAll("[data-scrolly-pill]"));
  const hudPhase = section.querySelector("#scrolly-phase-label");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const PHASE_LABELS =
    mode === "cloud"
      ? ["01 · Núcleo", "02 · Velocidad", "03 · Protección", "04 · Red global"]
      : ["01 · Escaneo láser", "02 · Malla 3D", "03 · Pieza sólida", "04 · Óptica LED"];

  let width = 600;
  let height = 440;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch {
    return function () {};
  }

  const maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setClearColor(0x0d0d10, 1);
  renderer.setPixelRatio(maxPixelRatio);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
  camera.position.set(0, 0.55, 6.2);
  camera.lookAt(0, -0.05, 0);

  // Monochrome 3-point studio lighting
  const hemiLight = new THREE.HemisphereLight(0xfafafa, 0x16161b, 0.98);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
  keyLight.position.set(3.8, 4.5, 4.4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe4e4ec, 0.95);
  rimLight.position.set(-4.2, 2.2, -3.6);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xd4d4dc, 0.5);
  fillLight.position.set(0, -3.2, 2.8);
  scene.add(fillLight);

  // Subtle architectural studio floor grid
  const studioGrid = new THREE.GridHelper(11, 22, 0x2f2f38, 0x1b1b21);
  studioGrid.position.y = -1.48;
  studioGrid.material.transparent = true;
  studioGrid.material.opacity = 0.4;
  scene.add(studioGrid);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const trackedTextures = [];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function trackTexture(tex) {
    trackedTextures.push(tex);
    return tex;
  }

  // Procedural 2x2 Twill Carbon Fiber Color + Bump Maps
  function createCarbonTextures() {
    const size = 128;
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cctx = colorCanvas.getContext("2d");

    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext("2d");

    const cell = 16;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const ix = (x / cell) | 0;
        const iy = (y / cell) | 0;
        const phase = (ix + iy) % 4;
        const horizontal = phase < 2;

        const cGrad = horizontal
          ? cctx.createLinearGradient(x, y, x + cell, y)
          : cctx.createLinearGradient(x, y, x, y + cell);
        if (horizontal) {
          cGrad.addColorStop(0, "#121216");
          cGrad.addColorStop(0.5, "#32323a");
          cGrad.addColorStop(1, "#141418");
        } else {
          cGrad.addColorStop(0, "#0b0b0e");
          cGrad.addColorStop(0.5, "#24242c");
          cGrad.addColorStop(1, "#0d0d10");
        }
        cctx.fillStyle = cGrad;
        cctx.fillRect(x, y, cell, cell);

        const bGrad = horizontal
          ? bctx.createLinearGradient(x, y, x + cell, y)
          : bctx.createLinearGradient(x, y, x, y + cell);
        bGrad.addColorStop(0, "#444");
        bGrad.addColorStop(0.5, horizontal ? "#eee" : "#bbb");
        bGrad.addColorStop(1, "#444");
        bctx.fillStyle = bGrad;
        bctx.fillRect(x, y, cell, cell);
      }
    }

    const map = trackTexture(new THREE.CanvasTexture(colorCanvas));
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(9, 5);
    map.encoding = THREE.sRGBEncoding;

    const bumpMap = trackTexture(new THREE.CanvasTexture(bumpCanvas));
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(9, 5);

    return { map, bumpMap };
  }

  // Fan-shaped white optical laser sheet: u=0 (emitter slit) -> u=1 (wide scan line on surface)
  function createLaserBeamTexture() {
    const w = 256;
    const h = 256;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const halfSpan = lerp(0.03, 0.48, u) * h;
      const midY = h * 0.5;
      const intensity = lerp(0.95, 0.42, u);
      const colGrad = g.createLinearGradient(px, midY - halfSpan, px, midY + halfSpan);
      colGrad.addColorStop(0, "rgba(255,255,255,0)");
      colGrad.addColorStop(0.18, `rgba(255,255,255,${(intensity * 0.45).toFixed(3)})`);
      colGrad.addColorStop(0.5, `rgba(255,255,255,${intensity.toFixed(3)})`);
      colGrad.addColorStop(0.82, `rgba(255,255,255,${(intensity * 0.45).toFixed(3)})`);
      colGrad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = colGrad;
      g.fillRect(px, midY - halfSpan, 1, halfSpan * 2);
    }

    return trackTexture(new THREE.CanvasTexture(c));
  }

  // Precision optical table calibration plate texture
  function createMetrologyPlateTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#121216";
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#08080a";
    for (let y = 16; y < 128; y += 24) {
      for (let x = 16; x < 256; x += 24) {
        g.beginPath();
        g.arc(x, y, 2.2, 0, Math.PI * 2);
        g.fill();
      }
    }
    const tex = trackTexture(new THREE.CanvasTexture(c));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  }

  // Server rack 1U drive bay front texture
  function createRackFaceTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 64;
    const g = c.getContext("2d");
    g.fillStyle = "#16161b";
    g.fillRect(0, 0, 512, 64);

    for (let i = 0; i < 6; i++) {
      const bx = 28 + i * 74;
      g.fillStyle = "#0c0c0f";
      g.fillRect(bx, 10, 62, 44);
      g.strokeStyle = "#33333d";
      g.lineWidth = 2;
      g.strokeRect(bx, 10, 62, 44);
      g.fillStyle = "#26262f";
      g.fillRect(bx + 8, 26, 32, 6);
    }
    const tex = trackTexture(new THREE.CanvasTexture(c));
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Soft circular glow sprite/point texture
  function createGlowTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    const rad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    rad.addColorStop(0, "rgba(255,255,255,1)");
    rad.addColorStop(0.28, "rgba(255,255,255,0.48)");
    rad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, 128, 128);
    return trackTexture(new THREE.CanvasTexture(c));
  }

  // =====================================================================
  // SCENE 1: NGIEX CUSTOMS — Closed-Volume Headlight + Gantry Laser Scan
  // =====================================================================
  function buildCustomsScene() {
    const rootGroup = new THREE.Group();
    stageGroup.add(rootGroup);

    const { map: carbonMap, bumpMap: carbonBump } = createCarbonTextures();
    const beamTex = createLaserBeamTexture();
    const plateTex = createMetrologyPlateTexture();
    const glowTex = createGlowTexture();

    // 1. Sculpted Closed-Volume Parametric Headlight Helpers
    function evalBase(u, v) {
      const x = (u - 0.5) * 3.15;
      const heightSpan = 1.12 * (1 - 0.34 * Math.pow(u, 1.45));
      const browSweep = Math.sin(u * Math.PI * 0.85) * 0.14 - u * 0.12;
      const y = (v - 0.5) * heightSpan + browSweep;
      const wrapZ = -Math.pow(Math.abs(u - 0.36) * 1.38, 1.85) * 0.72;
      const browLip = Math.pow(v, 3.0) * 0.12;
      return { x, y, baseZ: 0.28 + wrapZ + browLip };
    }

    const projCavityCenter = evalBase(0.36, 0.52);
    const secCavityCenter = evalBase(0.72, 0.48);

    function evalFront(u, v) {
      const { x, y, baseZ } = evalBase(u, v);
      const dx1 = (x - projCavityCenter.x) / 0.58;
      const dy1 = (y - projCavityCenter.y) / 0.46;
      const pocket1 = Math.exp(-(dx1 * dx1 + dy1 * dy1) * 2.4) * -0.36;

      const dx2 = (x - secCavityCenter.x) / 0.44;
      const dy2 = (y - secCavityCenter.y) / 0.34;
      const pocket2 = Math.exp(-(dx2 * dx2 + dy2 * dy2) * 2.5) * -0.22;

      return new THREE.Vector3(x, y, baseZ + pocket1 + pocket2);
    }

    function evalBack(u, v) {
      const { x, y, baseZ } = evalBase(u, v);
      // Tapered deep automotive housing rear casing (~0.56 deep)
      const scaleX = 0.94;
      const scaleY = 0.88;
      const depthBack = 0.56 - Math.abs(u - 0.4) * 0.12;
      return new THREE.Vector3(x * scaleX, y * scaleY, baseZ - depthBack);
    }

    // Closed watertight 3D BufferGeometry (Front + Back + 4 Side Walls with clean creases)
    function buildClosedHeadlightGeometry(segsU, segsV) {
      const positions = [];
      const uvs = [];
      const indices = [];

      function pushGrid(evalFn, flipWinding) {
        const start = positions.length / 3;
        for (let j = 0; j <= segsV; j++) {
          const v = j / segsV;
          for (let i = 0; i <= segsU; i++) {
            const u = i / segsU;
            const pt = evalFn(u, v);
            positions.push(pt.x, pt.y, pt.z);
            uvs.push(u, v);
          }
        }
        for (let j = 0; j < segsV; j++) {
          for (let i = 0; i < segsU; i++) {
            const a = start + j * (segsU + 1) + i;
            const b = a + 1;
            const c = a + (segsU + 1);
            const d = c + 1;
            if (!flipWinding) {
              indices.push(a, b, d, a, d, c);
            } else {
              indices.push(a, d, b, a, c, d);
            }
          }
        }
      }

      // Strip wall builder: samples front/back along parameter array for crisp edge normals
      function pushSideWall(steps, paramAt, flipWinding) {
        const start = positions.length / 3;
        for (let k = 0; k <= steps; k++) {
          const t = k / steps;
          const { u, v } = paramAt(t);
          const f = evalFront(u, v);
          const b = evalBack(u, v);
          positions.push(f.x, f.y, f.z);
          uvs.push(t, 1);
          positions.push(b.x, b.y, b.z);
          uvs.push(t, 0);
        }
        for (let k = 0; k < steps; k++) {
          const f0 = start + k * 2;
          const b0 = f0 + 1;
          const f1 = f0 + 2;
          const b1 = f0 + 3;
          if (!flipWinding) {
            indices.push(f0, b0, b1, f0, b1, f1);
          } else {
            indices.push(f0, f1, b1, f0, b1, b0);
          }
        }
      }

      pushGrid(evalFront, false); // Front (+Z)
      pushGrid(evalBack, true); // Rear (-Z)
      pushSideWall(segsU, (t) => ({ u: t, v: 0 }), false); // Bottom (-Y)
      pushSideWall(segsU, (t) => ({ u: t, v: 1 }), true); // Top (+Y)
      pushSideWall(segsV, (t) => ({ u: 0, v: t }), true); // Left (-X)
      pushSideWall(segsV, (t) => ({ u: 1, v: t }), false); // Right (+X)

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    const headlightGroup = new THREE.Group();
    headlightGroup.position.set(0, -0.06, 0.04);
    rootGroup.add(headlightGroup);

    const shellGeo = buildClosedHeadlightGeometry(32, 18);

    // Base dark matte clay/primer target (Stage 1 scan)
    const rawMatteMat = new THREE.MeshStandardMaterial({
      color: 0x16161b,
      roughness: 0.78,
      metalness: 0.14,
      transparent: true,
      opacity: 0.96
    });
    const shellRawMesh = new THREE.Mesh(shellGeo, rawMatteMat);
    headlightGroup.add(shellRawMesh);

    // Final solid PBR woven carbon housing (Stages 3 & 4)
    const carbonMat = new THREE.MeshStandardMaterial({
      map: carbonMap,
      bumpMap: carbonBump,
      bumpScale: 0.015,
      color: 0xd4d4dc,
      roughness: 0.34,
      metalness: 0.32,
      transparent: true,
      opacity: 0
    });
    const shellSolidMesh = new THREE.Mesh(shellGeo, carbonMat);
    shellSolidMesh.scale.set(1.003, 1.003, 1.003);
    headlightGroup.add(shellSolidMesh);

    // Stage 2 CAD Wireframe Overlay (front shell only for crisp CAD lines without messy back bleed)
    function buildFrontWireGeometry(segsU, segsV) {
      const pos = [];
      const idx = [];
      for (let j = 0; j <= segsV; j++) {
        for (let i = 0; i <= segsU; i++) {
          const pt = evalFront(i / segsU, j / segsV);
          pos.push(pt.x, pt.y, pt.z + 0.008);
        }
      }
      for (let j = 0; j < segsV; j++) {
        for (let i = 0; i < segsU; i++) {
          const a = j * (segsU + 1) + i;
          const b = a + 1;
          const c = a + (segsU + 1);
          const d = c + 1;
          idx.push(a, b, d, a, d, c);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      return g;
    }

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xf4f4f6,
      wireframe: true,
      transparent: true,
      opacity: 0
    });
    const shellWireMesh = new THREE.Mesh(buildFrontWireGeometry(28, 16), wireMat);
    headlightGroup.add(shellWireMesh);

    // 2. Optical Metrology Fixture Table, Overhead Gantry Rail & Seated U-Cradle Clamps
    const fixtureGroup = new THREE.Group();
    rootGroup.add(fixtureGroup);

    const plateY = -1.16;
    const plateTopY = plateY + 0.07;

    const plateMat = new THREE.MeshStandardMaterial({
      map: plateTex,
      color: 0x222228,
      roughness: 0.55,
      metalness: 0.45
    });
    const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 2.5), plateMat);
    plateMesh.position.set(0, plateY, 0.05);
    fixtureGroup.add(plateMesh);

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xa4a4b0,
      roughness: 0.3,
      metalness: 0.84
    });

    // Two seated fixture posts + U-cradle brackets built directly up to evalFront(u, 0)
    [0.24, 0.76].forEach((uPos) => {
      const fBot = evalFront(uPos, 0);
      const bBot = evalBack(uPos, 0);
      const wx = fBot.x;
      const wz = (fBot.z + bBot.z) * 0.5 + headlightGroup.position.z;
      const saddleY = Math.min(fBot.y, bBot.y) + headlightGroup.position.y;
      const postHeight = Math.max(0.18, saddleY - plateTopY);

      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.06, 18), metalMat);
      foot.position.set(wx, plateTopY + 0.03, wz);
      fixtureGroup.add(foot);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.064, postHeight, 16), metalMat);
      post.position.set(wx, plateTopY + postHeight * 0.5, wz);
      fixtureGroup.add(post);

      // Machined U-cradle cradling bottom bezel + rear housing edge
      const cradleBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.42), metalMat);
      cradleBase.position.set(wx, saddleY - 0.02, wz);
      fixtureGroup.add(cradleBase);

      const cradleFrontJaw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.06), metalMat);
      cradleFrontJaw.position.set(wx, saddleY + 0.03, wz + 0.19);
      fixtureGroup.add(cradleFrontJaw);

      const cradleRearJaw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.06), metalMat);
      cradleRearJaw.position.set(wx, saddleY + 0.03, wz - 0.19);
      fixtureGroup.add(cradleRearJaw);
    });

    // Fixed Overhead Horizontal Linear Scanner Rail & Side Uprights (visible in Stage 1)
    const railGroup = new THREE.Group();
    rootGroup.add(railGroup);
    const railY = 1.06;
    const railZ = 1.02;
    const railSpan = 4.1;

    const railBeamMat = new THREE.MeshStandardMaterial({
      color: 0x8e8e9a,
      roughness: 0.34,
      metalness: 0.78,
      transparent: true,
      opacity: 1
    });
    const railBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, railSpan, 14),
      railBeamMat
    );
    railBeam.rotation.z = Math.PI * 0.5;
    railBeam.position.set(0, railY, railZ);
    railGroup.add(railBeam);

    [-railSpan * 0.5, railSpan * 0.5].forEach((ux) => {
      const h = railY - plateTopY;
      const upright = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, h, 14), railBeamMat);
      upright.position.set(ux, plateTopY + h * 0.5, railZ);
      railGroup.add(upright);
    });

    // 3. Physically Integrated OEM Mounting Tabs (flush with front/back housing rim)
    const tabAnchors = [
      { u: 0.18, v: 1, dirY: 1, zOff: -0.18 },
      { u: 0.62, v: 1, dirY: 1, zOff: -0.18 },
      { u: 0.84, v: 0, dirY: -1, zOff: -0.18 }
    ];
    const tabSolidMat = new THREE.MeshStandardMaterial({
      color: 0x26262e,
      roughness: 0.48,
      metalness: 0.38,
      transparent: true,
      opacity: 0
    });
    const anchorRingGeo = new THREE.RingGeometry(0.055, 0.08, 28);
    const anchorRings = [];
    const tabCenters = [];

    tabAnchors.forEach((cfg) => {
      const rimFront = evalFront(cfg.u, cfg.v);
      const rimBack = evalBack(cfg.u, cfg.v);
      const midZ = (rimFront.z + rimBack.z) * 0.5 + cfg.zOff * 0.25;
      // Overlap directly into the housing edge so there is zero floating gap
      const tabCenter = new THREE.Vector3(rimFront.x, rimFront.y + cfg.dirY * 0.035, midZ);
      tabCenters.push(tabCenter);

      const tabFlange = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.28), tabSolidMat);
      tabFlange.position.copy(tabCenter);
      headlightGroup.add(tabFlange);

      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.13, 18), tabSolidMat);
      boss.position.set(tabCenter.x, tabCenter.y + cfg.dirY * 0.02, tabCenter.z);
      headlightGroup.add(boss);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0
      });
      const ring = new THREE.Mesh(anchorRingGeo, ringMat);
      ring.position.set(tabCenter.x, tabCenter.y + cfg.dirY * 0.095, tabCenter.z);
      ring.rotation.x = Math.PI * 0.5;
      headlightGroup.add(ring);
      anchorRings.push(ring);
    });

    // 4. Flush Bi-LED Projector Assembly + Secondary Ring + Smooth DRL
    const projectorFront = evalFront(0.36, 0.52);
    const projectorGroup = new THREE.Group();
    projectorGroup.position.set(projectorFront.x, projectorFront.y, projectorFront.z + 0.14);
    headlightGroup.add(projectorGroup);

    const shroudPts = [
      new THREE.Vector2(0.22, 0.14),
      new THREE.Vector2(0.3, 0.11),
      new THREE.Vector2(0.38, 0.0),
      new THREE.Vector2(0.41, -0.14),
      new THREE.Vector2(0.34, -0.22),
      new THREE.Vector2(0.22, -0.2)
    ];
    const shroudGeo = new THREE.LatheGeometry(shroudPts, 28);
    shroudGeo.rotateX(Math.PI * 0.5);
    const shroudMat = new THREE.MeshStandardMaterial({
      color: 0xc2c2cc,
      roughness: 0.24,
      metalness: 0.78,
      transparent: true,
      opacity: 0
    });
    projectorGroup.add(new THREE.Mesh(shroudGeo, shroudMat));

    const barrelMat = new THREE.MeshStandardMaterial({
      color: 0x202026,
      roughness: 0.48,
      metalness: 0.52,
      transparent: true,
      opacity: 0
    });
    const barrelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.34, 20), barrelMat);
    barrelMesh.rotation.x = Math.PI * 0.5;
    barrelMesh.position.z = -0.06;
    projectorGroup.add(barrelMesh);

    const lensGeo = new THREE.SphereGeometry(0.21, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
    lensGeo.rotateX(Math.PI * 0.5);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xdcdce6,
      roughness: 0.08,
      metalness: 0.2,
      emissive: 0xffffff,
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0
    });
    const lensMesh = new THREE.Mesh(lensGeo, lensMat);
    lensMesh.scale.set(1, 1, 0.52);
    lensMesh.position.z = 0.09;
    projectorGroup.add(lensMesh);

    const ledHaloMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ledHalo = new THREE.Sprite(ledHaloMat);
    ledHalo.scale.set(1.38, 1.38, 1);
    ledHalo.position.z = 0.22;
    projectorGroup.add(ledHalo);

    // Flush secondary high-beam ring seated cleanly in secondary pocket
    const secFront = evalFront(0.72, 0.48);
    const secondaryRingMat = new THREE.MeshStandardMaterial({
      color: 0xa4a4b2,
      roughness: 0.26,
      metalness: 0.74,
      transparent: true,
      opacity: 0
    });
    const secondaryRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.024, 10, 24),
      secondaryRingMat
    );
    secondaryRing.position.set(secFront.x, secFront.y, secFront.z + 0.075);
    secondaryRing.rotation.y = 0.24;
    headlightGroup.add(secondaryRing);

    // Smooth curved DRL blade hugging sculpted lower bezel
    const drlSamples = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const u = 0.06 + t * 0.88;
      // Smooth continuous automotive sweeping arch (no sharp kink)
      const outerWingLift = Math.pow(Math.max(0, 1 - t / 0.34), 2.0) * 0.48;
      const arch = Math.sin(t * Math.PI) * 0.05;
      const v = clamp(0.17 + outerWingLift + arch, 0.14, 0.78);
      const pt = evalFront(u, v);
      pt.z += 0.032;
      drlSamples.push(pt);
    }
    const drlCurve = new THREE.CatmullRomCurve3(drlSamples);
    const drlCoreMat = new THREE.MeshStandardMaterial({
      color: 0xe6e6ec,
      emissive: 0xffffff,
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0
    });
    headlightGroup.add(new THREE.Mesh(new THREE.TubeGeometry(drlCurve, 44, 0.024, 8, false), drlCoreMat));

    const drlGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    headlightGroup.add(new THREE.Mesh(new THREE.TubeGeometry(drlCurve, 44, 0.064, 8, false), drlGlowMat));

    // 5. Live Accumulating 3D Point Cloud (GLSL ShaderMaterial)
    function buildPointCloud() {
      const count = 1800;
      const posArr = new Float32Array(count * 3);
      const randArr = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        let p;
        if (i < 1380) {
          const u = (i % 60) / 59 + (Math.random() - 0.5) * 0.014;
          const v = Math.floor(i / 60) / 22 + (Math.random() - 0.5) * 0.032;
          p = evalFront(clamp(u, 0, 1), clamp(v, 0, 1));
          p.z += 0.016;
        } else if (i < 1620) {
          const ang = Math.random() * Math.PI * 2;
          const rad = 0.15 + Math.random() * 0.24;
          p = new THREE.Vector3(
            projectorFront.x + Math.cos(ang) * rad,
            projectorFront.y + Math.sin(ang) * rad,
            projectorFront.z + 0.14 - rad * 0.28 + (Math.random() - 0.5) * 0.025
          );
        } else {
          const idx = i - 1620;
          if (idx < 120) {
            p = drlCurve.getPoint(idx / 120).clone();
            p.x += (Math.random() - 0.5) * 0.022;
            p.y += (Math.random() - 0.5) * 0.022;
            p.z += (Math.random() - 0.5) * 0.022;
          } else {
            const tc = tabCenters[idx % tabCenters.length];
            p = new THREE.Vector3(
              tc.x + (Math.random() - 0.5) * 0.28,
              tc.y + (Math.random() - 0.5) * 0.1,
              tc.z + (Math.random() - 0.5) * 0.22
            );
          }
        }
        posArr[i * 3] = p.x;
        posArr[i * 3 + 1] = p.y;
        posArr[i * 3 + 2] = p.z;
        randArr[i] = Math.random();
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      geo.setAttribute("aRand", new THREE.BufferAttribute(randArr, 1));

      const uniforms = {
        uScanX: { value: -1.65 },
        uRevealAll: { value: 0 },
        uPointAlpha: { value: 1 },
        uPixelRatio: { value: maxPixelRatio }
      };

      const shaderMat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute float aRand;
          uniform float uScanX;
          uniform float uRevealAll;
          uniform float uPixelRatio;
          varying float vHeat;
          varying float vCaptured;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            float dist = abs(position.x - uScanX);
            float heat = 1.0 - smoothstep(0.0, 0.13, dist);
            float swept = smoothstep(uScanX + 0.03, uScanX - 0.05, position.x);
            float captured = max(swept, uRevealAll);
            vHeat = heat;
            vCaptured = captured * (0.62 + 0.38 * aRand);
            float size = (1.6 + heat * 1.9) * uPixelRatio;
            gl_PointSize = min(14.0, size * (5.2 / max(1.2, -mvPosition.z)));
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform float uPointAlpha;
          varying float vHeat;
          varying float vCaptured;
          void main() {
            vec2 uv = gl_PointCoord - vec2(0.5);
            float d = length(uv);
            if (d > 0.5) discard;
            float soft = 1.0 - smoothstep(0.18, 0.5, d);
            float alpha = max(vCaptured * 0.68, vHeat) * soft * uPointAlpha;
            vec3 col = mix(vec3(0.76, 0.76, 0.81), vec3(1.0), vHeat);
            gl_FragColor = vec4(col, alpha);
          }
        `
      });

      const points = new THREE.Points(geo, shaderMat);
      headlightGroup.add(points);
      return { uniforms };
    }

    const { uniforms: pointUniforms } = buildPointCloud();

    // 6. Sliding Gantry Carriage + Properly Oriented +Z Scanner Pod & Volumetric Laser Fan
    const carriageGroup = new THREE.Group();
    rootGroup.add(carriageGroup);

    const scannerBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1b1b20,
      roughness: 0.4,
      metalness: 0.7,
      transparent: true,
      opacity: 1
    });
    const scannerEyeMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4dc,
      roughness: 0.2,
      metalness: 0.86,
      transparent: true,
      opacity: 1
    });

    // Sliding rail collar & short vertical drop spindle (never tilts or clips)
    const carriageCollar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.14), railBeamMat);
    carriageCollar.position.set(0, 0, 0);
    carriageGroup.add(carriageCollar);

    const dropSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 12), railBeamMat);
    dropSpindle.position.set(0, -0.14, 0);
    carriageGroup.add(dropSpindle);

    // scannerPod pivots cleanly toward the headlight along its local +Z axis
    const scannerPod = new THREE.Group();
    scannerPod.position.set(0, -0.26, 0);
    carriageGroup.add(scannerPod);

    scannerPod.add(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.2), scannerBodyMat));

    // Stereo optical cameras + laser slit on +Z face (facing headlight!)
    [-0.18, 0.18].forEach((ox) => {
      const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.05, 18), scannerEyeMat);
      eye.rotation.x = Math.PI * 0.5;
      eye.position.set(ox, 0, 0.11);
      scannerPod.add(eye);
    });

    const emitterSlitMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1
    });
    const emitterSlit = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 0.03), emitterSlitMat);
    emitterSlit.position.set(0, 0, 0.115);
    scannerPod.add(emitterSlit);

    // Volumetric laser fan extending from emitter (+Z) directly into the headlight surface
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beamLength = 1.32;
    const beamHeight = 1.38;
    const beamFan = new THREE.Mesh(new THREE.PlaneGeometry(beamLength, beamHeight), beamMat);
    // Rotate -90deg around Y so u=0 aligns at z = +0.12 (slit) and u=1 reaches z = +1.44 (headlight!)
    beamFan.rotation.y = -Math.PI * 0.5;
    beamFan.position.set(0, 0, 0.12 + beamLength * 0.5);
    scannerPod.add(beamFan);

    const lookTarget = new THREE.Vector3();

    function updateCustoms(p, t, rotY, rotX) {
      const scanPhase = 1 - smoothstep(0.45, 0.95, p);
      const meshPhase = smoothstep(0.45, 0.95, p) * (1 - smoothstep(1.38, 1.88, p));
      const solidPhase = smoothstep(1.42, 1.92, p);
      const ledPhase = smoothstep(2.25, 2.85, p);

      const cycle = prefersReducedMotion.matches ? 0.62 : (t * 0.3) % 1.28;
      const sweepT = clamp(cycle, 0, 1);
      const sweepX = lerp(-1.52, 1.52, sweepT);

      pointUniforms.uScanX.value = sweepX;
      pointUniforms.uRevealAll.value = smoothstep(0.42, 0.95, p);
      pointUniforms.uPointAlpha.value = clamp(1 - smoothstep(1.35, 2.05, p), 0, 1);

      // Gantry carriage slides cleanly along the horizontal rail; only the pod aims at the scan line
      const railSlideX = sweepX * 0.88;
      carriageGroup.position.set(railSlideX, railY + (1 - scanPhase) * 0.4, railZ);
      lookTarget.set(sweepX, -0.06, 0.14);
      rootGroup.localToWorld(lookTarget);
      scannerPod.lookAt(lookTarget);

      const railOpacity = scanPhase;
      railGroup.visible = railOpacity > 0.02;
      carriageGroup.visible = railOpacity > 0.02;
      railBeamMat.opacity = railOpacity;
      scannerBodyMat.opacity = railOpacity;
      scannerEyeMat.opacity = railOpacity;
      emitterSlitMat.opacity = railOpacity;
      beamMat.opacity =
        railOpacity * (prefersReducedMotion.matches ? 0.68 : 0.64 + 0.14 * Math.sin(t * 7));

      // Cross-fade raw clay -> wireframe -> solid PBR carbon + shroud + DRL
      rawMatteMat.opacity = clamp((1 - solidPhase) * 0.96, 0, 1);
      shellRawMesh.visible = rawMatteMat.opacity > 0.01;

      wireMat.opacity = meshPhase * 0.56;
      shellWireMesh.visible = wireMat.opacity > 0.01;

      anchorRings.forEach((ring, idx) => {
        const pulse = prefersReducedMotion.matches ? 1 : 0.65 + 0.35 * Math.sin(t * 4.2 + idx * 1.3);
        ring.material.opacity = meshPhase * pulse * 0.95;
        ring.visible = meshPhase > 0.02;
      });

      carbonMat.opacity = solidPhase;
      shellSolidMesh.visible = solidPhase > 0.01;
      tabSolidMat.opacity = solidPhase;
      shroudMat.opacity = clamp(0.18 * meshPhase + solidPhase, 0, 1);
      barrelMat.opacity = solidPhase;
      lensMat.opacity = clamp(0.15 * meshPhase + solidPhase * 0.92, 0, 1);
      secondaryRingMat.opacity = clamp(0.2 * meshPhase + solidPhase, 0, 1);
      drlCoreMat.opacity = clamp(0.18 * meshPhase + solidPhase, 0, 1);

      // Stage 4: Bi-LED & DRL optical ignition
      lensMat.emissiveIntensity = ledPhase * 2.1;
      drlCoreMat.emissiveIntensity = ledPhase * 2.4;
      drlGlowMat.opacity =
        ledPhase * (prefersReducedMotion.matches ? 0.24 : 0.22 + 0.05 * Math.sin(t * 3.5));
      ledHaloMat.opacity = ledPhase * 0.42;

      const autoYaw = prefersReducedMotion.matches ? -0.18 : Math.sin(t * 0.35) * 0.14 - 0.16 + p * 0.09;
      const autoPitch = prefersReducedMotion.matches ? 0.08 : Math.sin(t * 0.25) * 0.03 + 0.08;
      rootGroup.rotation.y = rotY + autoYaw;
      rootGroup.rotation.x = rotX + autoPitch;

      const targetCamZ = lerp(6.35, 5.75, smoothstep(1.8, 3.0, p));
      camera.position.z = lerp(camera.position.z, targetCamZ, 0.08);
    }

    return updateCustoms;
  }

  // =====================================================================
  // SCENE 2: NGIEX CLOUD — 4U Server Stack + NVMe + Shield + Global Net
  // =====================================================================
  function buildCloudScene() {
    const rootGroup = new THREE.Group();
    stageGroup.add(rootGroup);

    const rackFaceTex = createRackFaceTexture();
    const glowTex = createGlowTexture();

    const rackGroup = new THREE.Group();
    rootGroup.add(rackGroup);

    const bladeUnits = [];
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x16161b,
      roughness: 0.44,
      metalness: 0.65,
      transparent: true,
      opacity: 1
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: rackFaceTex,
      color: 0xd0d0da,
      roughness: 0.4,
      metalness: 0.55,
      transparent: true,
      opacity: 1
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x9e9eaa,
      roughness: 0.28,
      metalness: 0.82,
      transparent: true,
      opacity: 1
    });
    const edgeWireMat = new THREE.LineBasicMaterial({
      color: 0xf4f4f6,
      transparent: true,
      opacity: 0.28
    });

    const bladeMaterials = [bodyMat, bodyMat, bodyMat, bodyMat, frontMat, bodyMat];
    const bladeGeo = new THREE.BoxGeometry(2.75, 0.24, 1.65);
    const bladeEdgesGeo = new THREE.EdgesGeometry(bladeGeo);

    for (let i = 0; i < 4; i++) {
      const unit = new THREE.Group();
      unit.add(new THREE.Mesh(bladeGeo, bladeMaterials));
      unit.add(new THREE.LineSegments(bladeEdgesGeo, edgeWireMat));

      [-1.44, 1.44].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.08), trimMat);
        ear.position.set(ex, 0, 0.82);
        unit.add(ear);
      });

      // Internal heatsink module (revealed cleanly ONLY when rack blades expand in Stage 2)
      const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.8), trimMat);
      heatsink.position.set(0, 0.14, 0);
      heatsink.visible = false;
      unit.add(heatsink);

      const leds = [];
      for (let b = 0; b < 4; b++) {
        const lMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.9
        });
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), lMat);
        led.position.set(-1.12 + b * 0.16, 0.05, 0.835);
        unit.add(led);
        leds.push(led);
      }

      rackGroup.add(unit);
      bladeUnits.push({ unit, heatsink, leds });
    }

    // NVMe Data Backplane & Flowing Packets (Stage 2)
    const nvmeGroup = new THREE.Group();
    rackGroup.add(nvmeGroup);

    const railMat = new THREE.LineBasicMaterial({
      color: 0xd4d4dc,
      transparent: true,
      opacity: 0
    });
    [-1.2, 1.2].forEach((rx) => {
      const railGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(rx, -1.35, -0.6),
        new THREE.Vector3(rx, 1.35, -0.6)
      ]);
      nvmeGroup.add(new THREE.Line(railGeo, railMat));
    });

    const packetCount = 48;
    const packetPos = new Float32Array(packetCount * 3);
    for (let i = 0; i < packetCount; i++) {
      packetPos[i * 3] = i % 2 === 0 ? -1.2 : 1.2;
      packetPos[i * 3 + 1] = ((i / packetCount) * 2 - 1) * 1.3;
      packetPos[i * 3 + 2] = -0.6;
    }
    const packetGeo = new THREE.BufferGeometry();
    packetGeo.setAttribute("position", new THREE.BufferAttribute(packetPos, 3));
    const packetMat = new THREE.PointsMaterial({
      map: glowTex,
      color: 0xffffff,
      size: 0.16,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    nvmeGroup.add(new THREE.Points(packetGeo, packetMat));

    // Geodesic Anti-DDoS Shield Dome (Stage 3)
    const shieldGroup = new THREE.Group();
    rootGroup.add(shieldGroup);

    const shieldWireMat = new THREE.MeshBasicMaterial({
      color: 0xfafafa,
      wireframe: true,
      transparent: true,
      opacity: 0
    });
    const shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(2.15, 1), shieldWireMat);
    shieldGroup.add(shieldDome);

    const shieldRingMat = new THREE.MeshBasicMaterial({
      color: 0xd4d4dc,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(2.26, 2.285, 64), shieldRingMat);
    ring1.rotation.x = Math.PI * 0.42;
    shieldGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.26, 2.285, 64), shieldRingMat);
    ring2.rotation.y = Math.PI * 0.35;
    ring2.rotation.x = -Math.PI * 0.25;
    shieldGroup.add(ring2);

    // 3D Global Network Sphere (Stage 4)
    const globeGroup = new THREE.Group();
    rootGroup.add(globeGroup);

    const globeRadius = 1.62;
    const globeWireMat = new THREE.MeshBasicMaterial({
      color: 0xd4d4dc,
      wireframe: true,
      transparent: true,
      opacity: 0
    });
    globeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(globeRadius, 24, 16), globeWireMat));

    const dotCount = 420;
    const dotPositions = new Float32Array(dotCount * 3);
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < dotCount; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / dotCount);
      dotPositions[i * 3] = globeRadius * Math.sin(phi) * Math.cos(theta);
      dotPositions[i * 3 + 1] = globeRadius * Math.cos(phi);
      dotPositions[i * 3 + 2] = globeRadius * Math.sin(phi) * Math.sin(theta);
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.BufferAttribute(dotPositions, 3));
    const dotMat = new THREE.PointsMaterial({
      color: 0xe4e4ec,
      size: 0.045,
      transparent: true,
      opacity: 0
    });
    globeGroup.add(new THREE.Points(dotGeo, dotMat));

    const hubCoords = [
      [38, -95],
      [-15, -55],
      [50, 10],
      [35, 135],
      [-28, 25]
    ].map(([latDeg, lonDeg]) => {
      const lat = THREE.MathUtils.degToRad(latDeg);
      const lon = THREE.MathUtils.degToRad(lonDeg);
      return new THREE.Vector3(
        globeRadius * Math.cos(lat) * Math.cos(lon),
        globeRadius * Math.sin(lat),
        globeRadius * Math.cos(lat) * Math.sin(lon)
      );
    });

    const hubMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0
    });
    const hubSphereGeo = new THREE.SphereGeometry(0.068, 14, 14);
    hubCoords.forEach((pt) => {
      const marker = new THREE.Mesh(hubSphereGeo, hubMat);
      marker.position.copy(pt);
      globeGroup.add(marker);
    });

    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xfafafa,
      transparent: true,
      opacity: 0
    });
    const arcPulses = [];
    for (let i = 0; i < hubCoords.length; i++) {
      const a = hubCoords[i];
      const b = hubCoords[(i + 1) % hubCoords.length];
      const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(globeRadius * 1.32);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      globeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.014, 8, false), arcMat));

      const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), hubMat);
      globeGroup.add(pulse);
      arcPulses.push({ mesh: pulse, curve, offset: i * 0.22 });
    }

    function updateCloud(p, t, rotY, rotX) {
      const explode = smoothstep(0.5, 1.25, p) * (1 - smoothstep(2.15, 2.55, p));
      const shieldAlpha = smoothstep(1.42, 1.9, p) * (1 - smoothstep(2.22, 2.6, p));
      const globeAlpha = smoothstep(2.45, 2.88, p);
      const bladeAlpha = clamp(1 - globeAlpha, 0, 1);

      rackGroup.visible = bladeAlpha > 0.02;
      bodyMat.opacity = bladeAlpha;
      frontMat.opacity = bladeAlpha;
      trimMat.opacity = bladeAlpha;
      edgeWireMat.opacity = bladeAlpha * 0.28;

      const spacing = 0.34 + explode * 0.44;
      bladeUnits.forEach((entry, i) => {
        const idxOffset = i - 1.5;
        entry.unit.position.y = idxOffset * spacing;
        entry.heatsink.visible = explode > 0.12 && bladeAlpha > 0.05;
        entry.heatsink.scale.y = clamp(explode, 0.01, 1);
        entry.leds.forEach((led, b) => {
          const pulse = prefersReducedMotion.matches ? 0.85 : 0.45 + 0.55 * Math.sin(t * 3.5 + i + b);
          led.material.opacity = bladeAlpha * pulse;
        });
      });

      nvmeGroup.visible = explode > 0.05 && bladeAlpha > 0.05;
      railMat.opacity = explode * bladeAlpha * 0.38;
      packetMat.opacity = explode * bladeAlpha * 0.92;
      if (nvmeGroup.visible && !prefersReducedMotion.matches) {
        const arr = packetGeo.attributes.position.array;
        for (let i = 0; i < packetCount; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          const phase = (t * 0.55 + i / packetCount) % 1;
          arr[i * 3 + 1] = (phase * 2 - 1) * dir * 1.32;
        }
        packetGeo.attributes.position.needsUpdate = true;
      }

      shieldGroup.visible = shieldAlpha > 0.02;
      shieldWireMat.opacity = shieldAlpha * 0.26;
      shieldRingMat.opacity = shieldAlpha * 0.42;
      if (!prefersReducedMotion.matches) {
        shieldDome.rotation.y = t * 0.28;
        ring1.rotation.z = t * 0.4;
        ring2.rotation.z = -t * 0.32;
      }

      globeGroup.visible = globeAlpha > 0.02;
      globeWireMat.opacity = globeAlpha * 0.16;
      dotMat.opacity = globeAlpha * 0.65;
      hubMat.opacity = globeAlpha;
      arcMat.opacity = globeAlpha * 0.58;
      if (!prefersReducedMotion.matches) {
        arcPulses.forEach((item) => {
          const prog = (t * 0.42 + item.offset) % 1;
          item.mesh.position.copy(item.curve.getPoint(prog));
        });
      }

      const autoYaw = prefersReducedMotion.matches ? 0.35 : Math.sin(t * 0.42) * 0.15 + 0.35 + p * 0.28;
      const autoPitch = prefersReducedMotion.matches ? 0.18 : Math.sin(t * 0.3) * 0.04 + 0.18;
      rootGroup.rotation.y = rotY + autoYaw;
      rootGroup.rotation.x = rotX + autoPitch;
    }

    return updateCloud;
  }

  const updateScene = mode === "cloud" ? buildCloudScene() : buildCustomsScene();

  // =====================================================================
  // Lifecycle, Resize, Pointer Orbit, Exact Pill Sync & WebGL Disposal
  // =====================================================================
  let targetProgress = 0;
  let currentProgress = 0;
  let activeStepIndex = 0;
  let pillLockUntil = 0;

  let userRotY = 0;
  let userRotX = 0;
  let targetRotY = 0;
  let targetRotX = 0;
  let dragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;

  let inView = true;
  let paused = false;
  let rafId = null;
  let destroyed = false;
  let scrollTicking = false;
  let time = 0;

  function resizeCanvas() {
    if (!canvas.parentElement || destroyed) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(280, Math.floor(rect.width));
    height = Math.max(240, Math.floor(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(resizeCanvas);
  ro.observe(canvas.parentElement);
  resizeCanvas();

  function applyStepUI(idx) {
    activeStepIndex = idx;
    steps.forEach((s, i) => s.classList.toggle("is-active", i === activeStepIndex));
    pills.forEach((p, i) => p.classList.toggle("is-active", i === activeStepIndex));
    if (hudPhase && PHASE_LABELS[activeStepIndex]) {
      hudPhase.textContent = PHASE_LABELS[activeStepIndex];
    }
  }

  function updateScrollProgress() {
    if (destroyed) return;
    if (performance.now() < pillLockUntil) return;

    const viewMid = window.innerHeight * 0.46;
    let bestIdx = 0;
    let bestDist = Infinity;

    steps.forEach((step, idx) => {
      const rect = step.getBoundingClientRect();
      const mid = rect.top + rect.height * 0.5;
      const dist = Math.abs(mid - viewMid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    if (steps.length > 1) {
      const rFirst = steps[0].getBoundingClientRect();
      const rLast = steps[steps.length - 1].getBoundingClientRect();
      const firstMid = rFirst.top + rFirst.height * 0.5;
      const lastMid = rLast.top + rLast.height * 0.5;
      const span = lastMid - firstMid;
      if (span > 1) {
        targetProgress = clamp(((viewMid - firstMid) / span) * (steps.length - 1), 0, steps.length - 1);
      } else {
        targetProgress = bestIdx;
      }
    }

    if (bestIdx !== activeStepIndex) {
      applyStepUI(bestIdx);
    }
  }

  function drawFrame() {
    if (destroyed || paused || document.hidden) {
      rafId = null;
      return;
    }
    if (!inView && !dragging) {
      rafId = null;
      return;
    }

    time += 0.016;
    const damp = prefersReducedMotion.matches ? 1 : 0.1;
    currentProgress = lerp(currentProgress, targetProgress, damp);
    userRotY = lerp(userRotY, targetRotY, prefersReducedMotion.matches ? 1 : 0.12);
    userRotX = lerp(userRotX, targetRotX, prefersReducedMotion.matches ? 1 : 0.12);

    updateScene(currentProgress, time, userRotY, userRotX);
    renderer.render(scene, camera);

    if (prefersReducedMotion.matches) {
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  function startLoop() {
    if (!destroyed && !paused && !document.hidden && !rafId) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  function onPointerDown(e) {
    dragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    startLoop();
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    targetRotY += dx * 0.008;
    targetRotX = clamp(targetRotX + dy * 0.006, -0.65, 0.85);
    if (prefersReducedMotion.matches) drawFrame();
  }

  function stopDrag() {
    dragging = false;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const idx = Number(pill.getAttribute("data-scrolly-pill"));
      const targetStep = steps[idx];
      if (!targetStep || Number.isNaN(idx)) return;

      pillLockUntil = performance.now() + 950;
      targetProgress = idx;
      applyStepUI(idx);
      targetStep.scrollIntoView({
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        block: "center"
      });
      if (prefersReducedMotion.matches) drawFrame();
      else startLoop();
    });
  });

  function cancelPillLock() {
    pillLockUntil = 0;
  }

  window.addEventListener("wheel", cancelPillLock, { passive: true });
  window.addEventListener("touchmove", cancelPillLock, { passive: true });

  function onScroll() {
    if (scrollTicking || destroyed || paused) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      if (destroyed || paused) return;
      updateScrollProgress();
      if (prefersReducedMotion.matches) drawFrame();
      else startLoop();
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });

  function onVisibilityChange() {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (inView && !paused && !destroyed) {
      startLoop();
    }
  }
  document.addEventListener("visibilitychange", onVisibilityChange);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        if (inView) {
          updateScrollProgress();
          startLoop();
        }
      });
    },
    { threshold: 0.05 }
  );
  io.observe(section);

  updateScrollProgress();
  drawFrame();

  function cleanupScrolly3D() {
    destroyed = true;
    paused = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("wheel", cancelPillLock);
    window.removeEventListener("touchmove", cancelPillLock);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", stopDrag);
    canvas.removeEventListener("pointercancel", stopDrag);
    ro.disconnect();
    io.disconnect();

    scene.traverse((obj) => {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });

    trackedTextures.forEach((tex) => tex.dispose());
    renderer.dispose();
  }

  cleanupScrolly3D.pause = function pauseScrolly3D() {
    paused = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  return cleanupScrolly3D;
};
