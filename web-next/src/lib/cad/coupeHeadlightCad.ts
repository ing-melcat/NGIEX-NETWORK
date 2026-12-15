import * as THREE from "three";

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Shared parametric surface of the coupe teardrop/almond headlight bay.
 * u = 0 -> inner grille nose corner (-X)
 * u = 1 -> outer fender wraparound corner (+X, swept back -Z)
 * v = 0 -> lower bumper lip edge
 * v = 1 -> upper arched hood brow edge
 */
export function evalBayRim(u: number, v: number): THREE.Vector3 {
  const uu = clamp(u, 0, 1);
  const vv = clamp(v, 0, 1);

  const x = lerp(-0.96, 1.08, uu);
  const yBot = -0.35 + 0.05 * Math.sin(uu * Math.PI * 0.92) + 0.18 * Math.pow(uu, 2.25);
  const arch = 0.72 * Math.sin(Math.pow(uu, 0.7) * Math.PI * 0.93);
  const yTop = yBot + 0.14 + arch;
  const y = lerp(yBot, yTop, vv);

  const wrapOuter = -0.58 * Math.pow(uu, 2.15);
  const wrapInner = -0.14 * Math.pow(1 - uu, 2.6);
  const browRake = vv * (0.04 - 0.15 * Math.pow(uu, 1.45));
  const z = 0.26 + wrapOuter + wrapInner + browRake;

  return new THREE.Vector3(x, y, z);
}

export const OUTER_POD_CENTER = evalBayRim(0.64, 0.52);
export const INNER_POD_CENTER = evalBayRim(0.31, 0.48);

export const OEM_TAB_SPECS = [
  { u: 0.24, v: 0.97, dirY: 1, zBack: -0.36 },
  { u: 0.72, v: 0.97, dirY: 1, zBack: -0.38 },
  { u: 0.48, v: 0.03, dirY: -1, zBack: -0.35 }
];

function evalBezelFront(u: number, v: number): THREE.Vector3 {
  const base = evalBayRim(u, v);
  // Inset slightly from outer lens rim for realistic smoked inner housing depth
  const rimFade =
    smoothstep(0, 0.1, u) *
    smoothstep(1, 0.9, u) *
    smoothstep(0, 0.14, v) *
    smoothstep(1, 0.86, v);

  let zOffset = -0.09 * rimFade;

  // Octagonal recessed pocket for Outer Bi-LED Projector (matches photo dual-pod recess)
  const dx1 = Math.abs(base.x - OUTER_POD_CENTER.x) / 0.34;
  const dy1 = Math.abs(base.y - OUTER_POD_CENTER.y) / 0.27;
  const oct1 = Math.max(dx1, dy1, (dx1 + dy1) * 0.72);
  const pocket1 = 1 - smoothstep(0.45, 1.05, oct1);
  zOffset -= pocket1 * 0.26;

  // Octagonal recessed pocket for Inner High-Beam Reflector
  const dx2 = Math.abs(base.x - INNER_POD_CENTER.x) / 0.26;
  const dy2 = Math.abs(base.y - INNER_POD_CENTER.y) / 0.21;
  const oct2 = Math.max(dx2, dy2, (dx2 + dy2) * 0.72);
  const pocket2 = 1 - smoothstep(0.45, 1.05, oct2);
  zOffset -= pocket2 * 0.21;

  return new THREE.Vector3(base.x, base.y, base.z + zOffset);
}

function evalHousingBack(u: number, v: number): THREE.Vector3 {
  const base = evalBayRim(u, v);
  const cx = 0.04;
  const cy = -0.05;
  return new THREE.Vector3(
    cx + (base.x - cx) * 0.92,
    cy + (base.y - cy) * 0.86,
    base.z - (0.54 - Math.abs(u - 0.5) * 0.1)
  );
}

function buildGridWithWalls(
  segsU: number,
  segsV: number,
  evalFront: (u: number, v: number) => THREE.Vector3,
  evalBack: (u: number, v: number) => THREE.Vector3
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  function pushGrid(fn: (u: number, v: number) => THREE.Vector3, flipWinding: boolean) {
    const start = positions.length / 3;
    for (let j = 0; j <= segsV; j++) {
      const v = j / segsV;
      for (let i = 0; i <= segsU; i++) {
        const u = i / segsU;
        const pt = fn(u, v);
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

  function pushWall(
    steps: number,
    paramAt: (t: number) => { u: number; v: number },
    flipWinding: boolean
  ) {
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

  pushGrid(evalFront, false);
  pushGrid(evalBack, true);
  pushWall(segsU, (t) => ({ u: t, v: 0 }), false);
  pushWall(segsU, (t) => ({ u: t, v: 1 }), true);
  pushWall(segsV, (t) => ({ u: 0, v: t }), true);
  pushWall(segsV, (t) => ({ u: 1, v: t }), false);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildSurfaceGrid(
  segsU: number,
  segsV: number,
  evalFn: (u: number, v: number) => THREE.Vector3,
  flipWinding = false
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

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
      const a = j * (segsU + 1) + i;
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

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Chamfered octagonal shroud geometry matching the reference coupe projector & reflector pods.
 */
export function buildOctagonalShroudGeo(outerR: number, innerR: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const chamfer = 0.42;
  const pts: Array<[number, number]> = [
    [-outerR * chamfer, outerR],
    [outerR * chamfer, outerR],
    [outerR, outerR * chamfer],
    [outerR, -outerR * chamfer],
    [outerR * chamfer, -outerR],
    [-outerR * chamfer, -outerR],
    [-outerR, -outerR * chamfer],
    [-outerR, outerR * chamfer]
  ];
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.02
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
}

/**
 * Continuous L / boomerang DRL tube hugging bottom & inner brow rim (from reference photo).
 */
export function buildBoomerangCurve(): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];

  // Bottom bar from outer fender inward toward inner nose
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const u = lerp(0.88, 0.08, t);
    const v = 0.095 + Math.sin(t * Math.PI) * 0.015;
    const p = evalBayRim(u, v);
    p.z += 0.022;
    pts.push(p);
  }

  // Tight smooth corner bend around nose tip
  const cornerPts: Array<[number, number]> = [
    [0.045, 0.18],
    [0.055, 0.36],
    [0.11, 0.56]
  ];
  cornerPts.forEach(([u, v]) => {
    const p = evalBayRim(u, v);
    p.z += 0.024;
    pts.push(p);
  });

  // Upper inner brow sweep
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    const u = lerp(0.14, 0.46, t);
    const v = lerp(0.66, 0.905, t);
    const p = evalBayRim(u, v);
    p.z += 0.022;
    pts.push(p);
  }

  return new THREE.CatmullRomCurve3(pts);
}

/**
 * Side corner marker strip along outer fender rim (u ~ 0.93).
 */
export function buildSideMarkerCurve(): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const p = evalBayRim(0.935, lerp(0.22, 0.78, t));
    p.z += 0.018;
    pts.push(p);
  }
  return new THREE.CatmullRomCurve3(pts);
}

export interface HeadlightAssetPack {
  housingGeo: THREE.BufferGeometry;
  wireGeo: THREE.BufferGeometry;
  clearLensGeo: THREE.BufferGeometry;
  outerShroudGeo: THREE.ExtrudeGeometry;
  innerShroudGeo: THREE.ExtrudeGeometry;
  drlCurve: THREE.CatmullRomCurve3;
  drlCoreGeo: THREE.TubeGeometry;
  drlGlowGeo: THREE.TubeGeometry;
  markerGeo: THREE.TubeGeometry;
  tabPositions: Array<{ center: THREE.Vector3; bracketCenter: THREE.Vector3; dirY: number }>;
}

export function createHeadlightAssets(): HeadlightAssetPack {
  const housingGeo = buildGridWithWalls(34, 20, evalBezelFront, evalHousingBack);
  const wireGeo = buildSurfaceGrid(28, 16, (u, v) => {
    const p = evalBezelFront(u, v);
    p.z += 0.009;
    return p;
  });

  const clearLensGeo = buildSurfaceGrid(28, 16, (u, v) => {
    const p = evalBayRim(u, v);
    p.z += 0.048 + smoothstep(0, 0.25, u) * smoothstep(1, 0.75, u) * 0.032;
    return p;
  });

  const outerShroudGeo = buildOctagonalShroudGeo(0.27, 0.165, 0.14);
  const innerShroudGeo = buildOctagonalShroudGeo(0.21, 0.12, 0.12);

  const drlCurve = buildBoomerangCurve();
  const drlCoreGeo = new THREE.TubeGeometry(drlCurve, 52, 0.026, 8, false);
  const drlGlowGeo = new THREE.TubeGeometry(drlCurve, 52, 0.058, 8, false);

  const markerCurve = buildSideMarkerCurve();
  const markerGeo = new THREE.TubeGeometry(markerCurve, 16, 0.022, 6, false);

  const tabPositions = OEM_TAB_SPECS.map((spec) => {
    const rim = evalBayRim(spec.u, spec.v);
    const center = new THREE.Vector3(rim.x, rim.y + spec.dirY * 0.055, rim.z + spec.zBack * 0.55);
    const bracketCenter = new THREE.Vector3(
      rim.x,
      rim.y + spec.dirY * 0.095,
      rim.z + spec.zBack * 0.55 - 0.11
    );
    return { center, bracketCenter, dirY: spec.dirY };
  });

  return {
    housingGeo,
    wireGeo,
    clearLensGeo,
    outerShroudGeo,
    innerShroudGeo,
    drlCurve,
    drlCoreGeo,
    drlGlowGeo,
    markerGeo,
    tabPositions
  };
}

export interface CarBodyAssetPack {
  hoodGeo: THREE.BufferGeometry;
  bumperGeo: THREE.BufferGeometry;
  splitterGeo: THREE.BufferGeometry;
  grilleGeo: THREE.BufferGeometry;
  fenderGeo: THREE.BufferGeometry;
  cavityGeo: THREE.BufferGeometry;
  pointCloudGeo: THREE.BufferGeometry;
}

/**
 * Coupe front-right corner bodywork built directly around evalBayRim(u, v)
 * with a crisp empty headlight cutout + recessed OEM bay & fender wheel arch.
 */
export function createCarBodyAssets(): CarBodyAssetPack {
  const GAP = 0.028;

  // 1. C2-Continuous Sculpted Coupe Hood spanning grille bridge (t: 0..0.38) & upper bay brow (t: 0.38..1)
  const hoodGeo = buildSurfaceGrid(34, 16, (t, s) => {
    let frontX: number;
    let frontY: number;
    let frontZ: number;
    if (t <= 0.38) {
      const k = t / 0.38;
      const noseCorner = evalBayRim(0, 1);
      frontX = lerp(-2.25, noseCorner.x, k);
      frontY = lerp(0.18, noseCorner.y + GAP, smoothstep(0, 1, k));
      frontZ = lerp(0.28, noseCorner.z - 0.008, smoothstep(0, 1, k));
    } else {
      const u = (t - 0.38) / 0.62;
      const rim = evalBayRim(u, 1);
      frontX = rim.x;
      frontY = rim.y + GAP;
      frontZ = rim.z - 0.008;
    }
    const rearSweepZ = frontZ - s * 1.52;
    const crown = Math.sin(t * Math.PI * 0.95) * 0.055 * smoothstep(0, 0.5, s);
    const riseY = frontY + Math.pow(s, 0.86) * 0.36 + crown;
    const flareX = frontX + (t - 0.35) * 0.14 * s;
    return new THREE.Vector3(flareX, riseY, rearSweepZ);
  });

  // 2. Sculpted Front Bumper Fascia & Center Nose wrapping from inner grille across under bay
  const bumperGeo = buildSurfaceGrid(34, 14, (t, s) => {
    if (t <= 0.38) {
      const k = t / 0.38;
      const topX = lerp(-2.25, -0.96 - GAP, k);
      const topY = lerp(-0.14, evalBayRim(0, 0).y - GAP, k);
      const topZ = lerp(0.32, evalBayRim(0, 0).z, k);
      const dropY = lerp(topY, -0.92, s);
      const chinZ = topZ + Math.sin(s * Math.PI * 0.65) * 0.11 - s * 0.04;
      return new THREE.Vector3(topX, dropY, chinZ);
    }
    const u = (t - 0.38) / 0.62;
    const rim = evalBayRim(u, 0);
    const topY = rim.y - GAP;
    const dropY = lerp(topY, -0.92 + Math.pow(u, 1.8) * 0.08, s);
    const lipFlare = Math.pow(s, 1.8) * 0.09 - Math.pow(u, 2.2) * 0.04 * s;
    const wrapZ = rim.z + lipFlare - s * 0.16 * Math.pow(u, 1.6);
    return new THREE.Vector3(rim.x + u * 0.03, dropY, wrapZ);
  });

  // 2b. Aerodynamic Lower Chin Splitter Lip along bumper bottom edge
  const splitterGeo = buildSurfaceGrid(32, 4, (t, s) => {
    let bx: number;
    let by: number;
    let bz: number;
    if (t <= 0.38) {
      const k = t / 0.38;
      bx = lerp(-2.25, -0.96 - GAP, k);
      by = -0.92;
      bz = lerp(0.32, evalBayRim(0, 0).z, k) + Math.sin(Math.PI * 0.65) * 0.11 - 0.04;
    } else {
      const u = (t - 0.38) / 0.62;
      const rim = evalBayRim(u, 0);
      bx = rim.x + u * 0.03;
      by = -0.92 + Math.pow(u, 1.8) * 0.08;
      bz = rim.z + 0.09 - Math.pow(u, 2.2) * 0.04 - 0.16 * Math.pow(u, 1.6);
    }
    return new THREE.Vector3(bx, by - s * 0.035, bz + s * 0.1);
  });

  // 3. Center Nose & Upper Grille Frame Bridge (connects hood nose down to bumper)
  const grilleGeo = buildSurfaceGrid(14, 12, (u, v) => {
    const innerRim = evalBayRim(0, v);
    const x = lerp(-2.25, innerRim.x - GAP, u);
    const archY = lerp(lerp(-0.14, 0.32, v), innerRim.y, smoothstep(0.3, 1, u));
    const z = lerp(0.28 - v * 0.06, innerRim.z - 0.01, smoothstep(0.2, 1, u));
    return new THREE.Vector3(x, archY, z);
  });

  // 4. Sculpted Front-Right Fender + Flared Wheel Arch Cutout
  const archCenterZ = -1.24;
  const archCenterY = -0.82;
  const archRadius = 0.56;

  const fenderGeo = buildSurfaceGrid(24, 14, (s, v) => {
    // s = 0 hugs outer headlight corner evalBayRim(1, v); s = 1 extends rearward behind wheel arch
    const rim = evalBayRim(1, v);
    const z = lerp(rim.z - 0.015, -2.02, s);
    const topProfileY = lerp(rim.y + GAP, 0.56, Math.pow(s, 0.85));

    // Wheel arch clearance on bottom edge (v = 0)
    const dzArch = z - archCenterZ;
    let botProfileY = lerp(rim.y - GAP, -0.88, smoothstep(0, 0.4, s));
    if (Math.abs(dzArch) < archRadius) {
      const archCurve = Math.sqrt(Math.max(0, archRadius * archRadius - dzArch * dzArch));
      botProfileY = Math.max(botProfileY, archCenterY + archCurve);
    }

    const y = lerp(botProfileY, topProfileY, v);
    const flare =
      Math.sin(s * Math.PI * 0.9) * 0.14 +
      (Math.abs(dzArch) < archRadius * 1.15 ? 0.07 * (1 - v) : 0);
    const x = rim.x + GAP + flare;

    return new THREE.Vector3(x, y, z);
  });

  // 5. Recessed Empty Headlight Cavity Tub inside the car opening (visible when headlight is absent/exploded)
  const cavityGeo = buildSurfaceGrid(
    24,
    14,
    (u, v) => {
      const rim = evalBayRim(u, v);
      const edgeFade =
        smoothstep(0, 0.14, u) *
        smoothstep(1, 0.86, u) *
        smoothstep(0, 0.16, v) *
        smoothstep(1, 0.84, v);
      const cx = 0.04;
      const cy = -0.04;
      return new THREE.Vector3(
        lerp(rim.x, cx + (rim.x - cx) * 0.86, edgeFade),
        lerp(rim.y, cy + (rim.y - cy) * 0.82, edgeFade),
        rim.z - edgeFade * 0.62
      );
    },
    false
  );

  // 6. 1,800-Point Laser Scan Cloud over Empty Cavity + Cutout Edges + Fender/Hood Opening
  const count = 1800;
  const posArr = new Float32Array(count * 3);
  const randArr = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    let p: THREE.Vector3;
    if (i < 980) {
      // Cavity interior wall scan
      const u = (i % 49) / 48 + (Math.random() - 0.5) * 0.018;
      const v = Math.floor(i / 49) / 19 + (Math.random() - 0.5) * 0.036;
      const uu = clamp(u, 0, 1);
      const vv = clamp(v, 0, 1);
      const rim = evalBayRim(uu, vv);
      const edgeFade =
        smoothstep(0, 0.14, uu) *
        smoothstep(1, 0.86, uu) *
        smoothstep(0, 0.16, vv) *
        smoothstep(1, 0.84, vv);
      p = new THREE.Vector3(rim.x, rim.y, rim.z - edgeFade * 0.58 + 0.018);
    } else if (i < 1460) {
      // Exact cutout rim perimeter scan (hood edge, bumper edge, fender corner)
      const side = i % 4;
      const t = Math.random();
      if (side === 0) p = evalBayRim(t, 1).add(new THREE.Vector3(0, GAP, 0.015));
      else if (side === 1) p = evalBayRim(t, 0).add(new THREE.Vector3(0, -GAP, 0.015));
      else if (side === 2) p = evalBayRim(0, t).add(new THREE.Vector3(-GAP, 0, 0.015));
      else p = evalBayRim(1, t).add(new THREE.Vector3(GAP, 0, 0.015));
    } else {
      // 3 OEM chassis mounting bracket targets inside cavity
      const tab = OEM_TAB_SPECS[i % OEM_TAB_SPECS.length];
      const rim = evalBayRim(tab.u, tab.v);
      p = new THREE.Vector3(
        rim.x + (Math.random() - 0.5) * 0.24,
        rim.y + tab.dirY * 0.08 + (Math.random() - 0.5) * 0.1,
        rim.z + tab.zBack * 0.55 - 0.08 + (Math.random() - 0.5) * 0.18
      );
    }
    posArr[i * 3] = p.x;
    posArr[i * 3 + 1] = p.y;
    posArr[i * 3 + 2] = p.z;
    randArr[i] = Math.random();
  }

  const pointCloudGeo = new THREE.BufferGeometry();
  pointCloudGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
  pointCloudGeo.setAttribute("aRand", new THREE.BufferAttribute(randArr, 1));

  return {
    hoodGeo,
    bumperGeo,
    splitterGeo,
    grilleGeo,
    fenderGeo,
    cavityGeo,
    pointCloudGeo
  };
}

/**
 * Procedural 2x2 Twill Carbon Fiber PBR textures (Three.js r187 SRGBColorSpace).
 */
export function createCarbonTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 128;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d")!;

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
        cGrad.addColorStop(0.5, "#363640");
        cGrad.addColorStop(1, "#141418");
      } else {
        cGrad.addColorStop(0, "#0b0b0e");
        cGrad.addColorStop(0.5, "#262630");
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

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 5);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(9, 5);

  return { map, bumpMap };
}

export function createLaserBeamTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;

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

  return new THREE.CanvasTexture(c);
}

export function createGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const rad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  rad.addColorStop(0, "rgba(255,255,255,1)");
  rad.addColorStop(0.28, "rgba(255,255,255,0.48)");
  rad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createRackFaceTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const g = c.getContext("2d")!;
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
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
