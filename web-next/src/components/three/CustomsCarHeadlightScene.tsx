"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { VisorMaterialKey } from "@/data/customsCatalog";
import {
  clamp,
  createCarBodyAssets,
  createCarbonTextures,
  createGlowTexture,
  createHeadlightAssets,
  createLaserBeamTexture,
  INNER_POD_CENTER,
  lerp,
  OUTER_POD_CENTER,
  smoothstep
} from "@/lib/cad/coupeHeadlightCad";

interface CustomsSceneProps {
  progressRef: React.MutableRefObject<number>;
  rotYRef: React.MutableRefObject<number>;
  rotXRef: React.MutableRefObject<number>;
  selectedMaterial: VisorMaterialKey;
  turnSignalActive: boolean;
  reducedMotion: boolean;
  customGlbUrl?: string;
}

function CustomGlbPart({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} />;
}

export function CustomsCarHeadlightScene({
  progressRef,
  rotYRef,
  rotXRef,
  selectedMaterial,
  turnSignalActive,
  reducedMotion,
  customGlbUrl
}: CustomsSceneProps) {
  const assemblyRef = useRef<THREE.Group>(null);
  const headlightGroupRef = useRef<THREE.Group>(null);
  const alignGroupRef = useRef<THREE.Group>(null);
  const railGroupRef = useRef<THREE.Group>(null);
  const carriageGroupRef = useRef<THREE.Group>(null);
  const scannerPodRef = useRef<THREE.Group>(null);
  const pointCloudRef = useRef<THREE.Points>(null);

  const wireMeshRef = useRef<THREE.Mesh>(null);
  const solidShellGroupRef = useRef<THREE.Group>(null);
  const clearLensRef = useRef<THREE.Mesh>(null);
  const ledHaloRef = useRef<THREE.Sprite>(null);
  const drlGlowMeshRef = useRef<THREE.Mesh>(null);

  const assets = useMemo(() => {
    const car = createCarBodyAssets();
    const headlight = createHeadlightAssets();
    const { map: carbonMap, bumpMap: carbonBump } = createCarbonTextures();
    const beamTex = createLaserBeamTexture();
    const glowTex = createGlowTexture();

    const tireGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.34, 24);
    tireGeo.rotateZ(Math.PI * 0.5);
    const rimGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.35, 18);
    rimGeo.rotateZ(Math.PI * 0.5);
    const hubCapGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.37, 14);
    hubCapGeo.rotateZ(Math.PI * 0.5);
    const spokeGeo = new THREE.BoxGeometry(0.36, 0.045, 0.54);

    const lensDomeGeo = new THREE.SphereGeometry(0.155, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
    lensDomeGeo.rotateX(Math.PI * 0.5);

    const alignLineGeos = headlight.tabPositions.map((t) =>
      new THREE.BufferGeometry().setFromPoints([t.bracketCenter.clone(), t.center.clone()])
    );
    const ringGeo = new THREE.RingGeometry(0.055, 0.082, 24);
    const hoodEdgeGeo = new THREE.EdgesGeometry(car.hoodGeo, 24);
    const bumperEdgeGeo = new THREE.EdgesGeometry(car.bumperGeo, 24);
    const fenderEdgeGeo = new THREE.EdgesGeometry(car.fenderGeo, 24);

    return {
      car,
      headlight,
      carbonMap,
      carbonBump,
      beamTex,
      glowTex,
      tireGeo,
      rimGeo,
      hubCapGeo,
      spokeGeo,
      lensDomeGeo,
      alignLineGeos,
      ringGeo,
      hoodEdgeGeo,
      bumperEdgeGeo,
      fenderEdgeGeo
    };
  }, []);

  const materials = useMemo(() => {
    const carBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x525664,
      roughness: 0.4,
      metalness: 0.46,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      side: THREE.DoubleSide
    });

    const carEdgeMat = new THREE.LineBasicMaterial({
      color: 0xbec2d0,
      transparent: true,
      opacity: 0.24
    });

    const carCavityMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0e,
      roughness: 0.88,
      metalness: 0.2,
      side: THREE.DoubleSide
    });

    const grilleMat = new THREE.MeshStandardMaterial({
      color: 0x383a44,
      roughness: 0.56,
      metalness: 0.48
    });

    const bracketMat = new THREE.MeshStandardMaterial({
      color: 0xb0b0bc,
      roughness: 0.28,
      metalness: 0.85
    });

    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x111114,
      roughness: 0.88,
      metalness: 0.08
    });

    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0xb4b7c4,
      roughness: 0.24,
      metalness: 0.86
    });

    const housingMat = new THREE.MeshPhysicalMaterial({
      color: 0x101014,
      roughness: 0.24,
      metalness: 0.25,
      clearcoat: 0.75,
      clearcoatRoughness: 0.16,
      transparent: true,
      opacity: 0
    });

    const shroudMat = new THREE.MeshStandardMaterial({
      color: 0x8e8fa0,
      roughness: 0.24,
      metalness: 0.78,
      transparent: true,
      opacity: 0
    });

    const barrelMat = new THREE.MeshStandardMaterial({
      color: 0x1b1b21,
      roughness: 0.48,
      metalness: 0.45,
      transparent: true,
      opacity: 0
    });

    const highReflectorMat = new THREE.MeshStandardMaterial({
      color: 0xb6b6c2,
      roughness: 0.14,
      metalness: 0.92,
      transparent: true,
      opacity: 0
    });

    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xd8d8e2,
      roughness: 0.08,
      metalness: 0.2,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0
    });

    // Single-pass clear polycarbonate lens (zero heavy multi-pass transmission in Firefox)
    const clearCoverMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f4f8,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });

    const drlCoreMat = new THREE.MeshStandardMaterial({
      color: 0xe8e8ee,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0
    });

    const drlGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const sideMarkerMat = new THREE.MeshStandardMaterial({
      color: 0x45454e,
      emissive: new THREE.Color(0xff9b1a),
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.35,
      transparent: true,
      opacity: 0
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xfafafa,
      wireframe: true,
      transparent: true,
      opacity: 0
    });

    const alignLineMat = new THREE.LineBasicMaterial({
      color: 0xd4d4dc,
      transparent: true,
      opacity: 0
    });

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });

    const ledHaloMat = new THREE.SpriteMaterial({
      map: assets.glowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const railMat = new THREE.MeshStandardMaterial({
      color: 0x8c8c98,
      roughness: 0.34,
      metalness: 0.78,
      transparent: true,
      opacity: 1
    });

    const scannerBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1b1b20,
      roughness: 0.4,
      metalness: 0.7,
      transparent: true,
      opacity: 1
    });

    const scannerEyeMat = new THREE.MeshStandardMaterial({
      color: 0xd8d8e0,
      roughness: 0.2,
      metalness: 0.85,
      transparent: true,
      opacity: 1
    });

    const slitMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1
    });

    const beamMat = new THREE.MeshBasicMaterial({
      map: assets.beamTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const pointShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uScanX: { value: -1.1 },
        uRevealAll: { value: 0 },
        uPointAlpha: { value: 1 },
        uPixelRatio: { value: 1.5 }
      },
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
          float heat = 1.0 - smoothstep(0.0, 0.14, dist);
          float swept = smoothstep(uScanX + 0.03, uScanX - 0.06, position.x);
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

    return {
      carBodyMat,
      carEdgeMat,
      carCavityMat,
      grilleMat,
      bracketMat,
      tireMat,
      alloyMat,
      housingMat,
      shroudMat,
      barrelMat,
      highReflectorMat,
      lensMat,
      clearCoverMat,
      drlCoreMat,
      drlGlowMat,
      sideMarkerMat,
      wireMat,
      alignLineMat,
      ringMat,
      ledHaloMat,
      railMat,
      scannerBodyMat,
      scannerEyeMat,
      slitMat,
      beamMat,
      pointShaderMat
    };
  }, [assets]);

  // Apply live material finish preset cleanly without reallocating geometry
  useEffect(() => {
    const { housingMat, shroudMat, sideMarkerMat } = materials;
    if (selectedMaterial === "asa") {
      housingMat.map = null;
      housingMat.bumpMap = null;
      housingMat.color.setHex(0x1b1b20);
      housingMat.roughness = 0.58;
      housingMat.metalness = 0.08;
      housingMat.clearcoat = 0.05;
      shroudMat.map = null;
      shroudMat.color.setHex(0x2d2d35);
      shroudMat.roughness = 0.52;
      shroudMat.metalness = 0.14;
    } else if (selectedMaterial === "carbono") {
      housingMat.map = assets.carbonMap;
      housingMat.bumpMap = assets.carbonBump;
      housingMat.bumpScale = 0.016;
      housingMat.color.setHex(0xd4d4dc);
      housingMat.roughness = 0.24;
      housingMat.metalness = 0.28;
      housingMat.clearcoat = 0.86;
      shroudMat.map = assets.carbonMap;
      shroudMat.color.setHex(0xb8b8c4);
      shroudMat.roughness = 0.26;
      shroudMat.metalness = 0.32;
    } else if (selectedMaterial === "frp") {
      housingMat.map = null;
      housingMat.bumpMap = null;
      housingMat.color.setHex(0x5a5c68);
      housingMat.roughness = 0.38;
      housingMat.metalness = 0.1;
      housingMat.clearcoat = 0.2;
      shroudMat.map = null;
      shroudMat.color.setHex(0x6e707c);
      shroudMat.roughness = 0.34;
      shroudMat.metalness = 0.18;
    } else {
      // OEM+ Smoked Black + Gunmetal Octagonal Shrouds (matches uploaded reference headlight)
      housingMat.map = null;
      housingMat.bumpMap = null;
      housingMat.color.setHex(0x0f0f13);
      housingMat.roughness = 0.18;
      housingMat.metalness = 0.32;
      housingMat.clearcoat = 0.92;
      shroudMat.map = null;
      shroudMat.color.setHex(0x9092a4);
      shroudMat.roughness = 0.22;
      shroudMat.metalness = 0.8;
    }
    sideMarkerMat.color.setHex(selectedMaterial === "oem" || turnSignalActive ? 0x6b451c : 0x35353d);
    housingMat.needsUpdate = true;
    shroudMat.needsUpdate = true;
  }, [selectedMaterial, turnSignalActive, materials, assets]);

  // Explicit GPU resource disposal on unmount
  useEffect(() => {
    return () => {
      Object.values(assets.car).forEach((g) => g.dispose());
      assets.headlight.housingGeo.dispose();
      assets.headlight.wireGeo.dispose();
      assets.headlight.clearLensGeo.dispose();
      assets.headlight.outerShroudGeo.dispose();
      assets.headlight.innerShroudGeo.dispose();
      assets.headlight.drlCoreGeo.dispose();
      assets.headlight.drlGlowGeo.dispose();
      assets.headlight.markerGeo.dispose();
      assets.tireGeo.dispose();
      assets.rimGeo.dispose();
      assets.hubCapGeo.dispose();
      assets.spokeGeo.dispose();
      assets.lensDomeGeo.dispose();
      assets.alignLineGeos.forEach((g) => g.dispose());
      assets.ringGeo.dispose();
      assets.hoodEdgeGeo.dispose();
      assets.bumperEdgeGeo.dispose();
      assets.fenderEdgeGeo.dispose();
      assets.carbonMap.dispose();
      assets.carbonBump.dispose();
      assets.beamTex.dispose();
      assets.glowTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [assets, materials]);

  const smoothProgressRef = useRef(0);
  const lookTargetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const damp = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
    smoothProgressRef.current = lerp(smoothProgressRef.current, progressRef.current, damp);
    const p = smoothProgressRef.current;

    const scanPhase = 1 - smoothstep(0.45, 0.92, p);
    const meshPhase = smoothstep(0.45, 0.92, p) * (1 - smoothstep(1.42, 1.88, p));
    const solidPhase = smoothstep(1.42, 1.88, p);
    const seatT = smoothstep(2.35, 2.86, p);
    const ledPhase = smoothstep(2.58, 2.98, p);

    // Laser Sweep along empty headlight bay on car
    const cycle = reducedMotion ? 0.58 : (t * 0.34) % 1.24;
    const sweepT = clamp(cycle, 0, 1);
    const sweepX = lerp(-1.05, 1.08, sweepT);

    materials.pointShaderMat.uniforms.uScanX.value = sweepX;
    materials.pointShaderMat.uniforms.uRevealAll.value = smoothstep(0.38, 0.86, p);
    materials.pointShaderMat.uniforms.uPointAlpha.value = clamp(1 - smoothstep(1.3, 1.85, p), 0, 1);
    materials.pointShaderMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 1.5);

    if (pointCloudRef.current) {
      pointCloudRef.current.visible = materials.pointShaderMat.uniforms.uPointAlpha.value > 0.01;
    }

    if (railGroupRef.current && carriageGroupRef.current && scannerPodRef.current && assemblyRef.current) {
      railGroupRef.current.visible = scanPhase > 0.02;
      carriageGroupRef.current.visible = scanPhase > 0.02;
      carriageGroupRef.current.position.set(sweepX * 0.85, 1.06 + (1 - scanPhase) * 0.32, 1.38);

      lookTargetVec.set(sweepX, -0.02, -0.08);
      assemblyRef.current.localToWorld(lookTargetVec);
      scannerPodRef.current.lookAt(lookTargetVec);

      materials.railMat.opacity = scanPhase;
      materials.scannerBodyMat.opacity = scanPhase;
      materials.scannerEyeMat.opacity = scanPhase;
      materials.slitMat.opacity = scanPhase;
      materials.beamMat.opacity = scanPhase * (reducedMotion ? 0.68 : 0.62 + 0.14 * Math.sin(t * 7));
    }

    // Headlight visibility & diagonal exploded separation:
    // Stage 01: hidden (empty car cavity!) -> Stage 02: wireframe forward/diagonal -> Stage 03: solid -> Stage 04: mounts flush (0,0,0)
    const explodeOut = smoothstep(0.5, 1.05, p);
    const hoverZ = lerp(1.08, 0.78, smoothstep(1.35, 1.95, p));
    const currentExplode = explodeOut * hoverZ * (1 - seatT);
    const hx = currentExplode * 0.24;
    const hy = currentExplode * 0.05;
    const hz = currentExplode * 1.08;

    const anyHeadlight = meshPhase > 0.01 || solidPhase > 0.01;
    if (headlightGroupRef.current) {
      headlightGroupRef.current.visible = anyHeadlight;
      headlightGroupRef.current.position.set(hx, hy, hz);
    }

    if (wireMeshRef.current) {
      wireMeshRef.current.visible = meshPhase > 0.01;
      materials.wireMat.opacity = meshPhase * 0.64;
    }

    if (alignGroupRef.current) {
      alignGroupRef.current.visible = meshPhase > 0.02 && currentExplode > 0.12;
      materials.alignLineMat.opacity = meshPhase * 0.68;
      materials.ringMat.opacity =
        meshPhase * (reducedMotion ? 0.85 : 0.6 + 0.35 * Math.sin(t * 4.5));
      if (alignGroupRef.current.visible) {
        assets.headlight.tabPositions.forEach((tab, idx) => {
          const lineGeo = assets.alignLineGeos[idx];
          const posAttr = lineGeo?.attributes.position as THREE.BufferAttribute | undefined;
          if (posAttr) {
            posAttr.setXYZ(1, tab.center.x + hx, tab.center.y + hy, tab.center.z + hz);
            posAttr.needsUpdate = true;
          }
        });
      }
    }

    if (solidShellGroupRef.current) {
      solidShellGroupRef.current.visible = solidPhase > 0.01 || meshPhase > 0.05;
    }

    materials.housingMat.opacity = solidPhase;
    materials.shroudMat.opacity = clamp(0.18 * meshPhase + solidPhase, 0, 1);
    materials.barrelMat.opacity = solidPhase;
    materials.highReflectorMat.opacity = clamp(0.2 * meshPhase + solidPhase, 0, 1);
    materials.lensMat.opacity = clamp(0.2 * meshPhase + solidPhase * 0.94, 0, 1);
    materials.drlCoreMat.opacity = clamp(0.25 * meshPhase + solidPhase, 0, 1);
    materials.sideMarkerMat.opacity = clamp(0.15 * meshPhase + solidPhase * 0.92, 0, 1);

    if (clearLensRef.current) {
      clearLensRef.current.visible = solidPhase > 0.1;
      materials.clearCoverMat.opacity = solidPhase * 0.22;
    }

    // Stage 04 Optical Ignition (Bi-LED White + Boomerang DRL White or Optional Switchback Amber Pulse)
    materials.lensMat.emissiveIntensity = ledPhase * 2.2;
    if (ledHaloRef.current) {
      ledHaloRef.current.visible = ledPhase > 0.02;
      materials.ledHaloMat.opacity = ledPhase * 0.44;
    }

    if (turnSignalActive && ledPhase > 0.05) {
      const blink = reducedMotion ? 1 : smoothstep(0.15, 0.85, 0.5 + 0.5 * Math.sin(t * 6.5));
      materials.drlCoreMat.color.setHex(0xffd28a);
      materials.drlCoreMat.emissive.setHex(0xffa616);
      materials.drlCoreMat.emissiveIntensity = ledPhase * (0.4 + blink * 2.4);
      materials.drlGlowMat.color.setHex(0xffa616);
      materials.drlGlowMat.opacity = ledPhase * blink * 0.3;
      materials.sideMarkerMat.emissiveIntensity = ledPhase * (0.5 + blink * 1.4);
    } else {
      const drlBright = lerp(0x7c / 255, 0xf4 / 255, ledPhase);
      materials.drlCoreMat.color.setRGB(drlBright, drlBright, drlBright + 0.02 * ledPhase);
      materials.drlCoreMat.emissive.setHex(0xffffff);
      materials.drlCoreMat.emissiveIntensity = ledPhase * 2.5;
      materials.drlGlowMat.color.setHex(0xffffff);
      materials.drlGlowMat.opacity =
        ledPhase * (reducedMotion ? 0.24 : 0.2 + 0.05 * Math.sin(t * 3.5));
      materials.sideMarkerMat.emissiveIntensity = selectedMaterial === "oem" ? ledPhase * 0.35 : 0;
    }

    if (drlGlowMeshRef.current) {
      drlGlowMeshRef.current.visible = ledPhase > 0.02;
    }

    // Responsive full-bleed framing: desktop shifts right alongside left editorial column;
    // portrait scales FOV distance cleanly and floats above bottom text scrim
    const aspect = state.size.width / Math.max(1, state.size.height);
    const isWide = aspect >= 1.1;

    if (assemblyRef.current) {
      const baseYaw = lerp(-0.48, -0.34, smoothstep(2.1, 2.9, p));
      const autoYaw = reducedMotion ? baseYaw : baseYaw + Math.sin(t * 0.32) * 0.05;
      const autoPitch = reducedMotion ? 0.09 : 0.1 + Math.sin(t * 0.22) * 0.02;
      assemblyRef.current.rotation.y = rotYRef.current + autoYaw;
      assemblyRef.current.rotation.x = rotXRef.current + autoPitch;

      const targetPosX = isWide ? lerp(1.26, 1.12, smoothstep(2.0, 3.0, p)) : 0.12;
      const targetPosY = isWide ? 0.04 : 0.62;
      const posDamp = clamp(dt * 8, 0, 1);
      assemblyRef.current.position.x = lerp(assemblyRef.current.position.x, targetPosX, posDamp);
      assemblyRef.current.position.y = lerp(assemblyRef.current.position.y, targetPosY, posDamp);
      assemblyRef.current.position.z = -0.15;
    }

    const baseCamZ = lerp(6.15, 5.48, smoothstep(2.1, 3.0, p));
    const portraitZoom = isWide ? 1 : clamp(1.12 / Math.max(0.46, aspect), 1, 2.05);
    const targetCamZ = baseCamZ * portraitZoom;
    state.camera.position.z = lerp(state.camera.position.z, targetCamZ, clamp(dt * 5, 0, 1));
  });

  const wheelPos: [number, number, number] = [1.02, -0.78, -1.24];

  return (
    <group ref={assemblyRef} position={[1.26, 0.04, -0.15]}>
      {/* 1. CAR FRONT QUARTER BODYWORK + EMPTY HEADLIGHT CAVITY & OEM BRACKETS */}
      <group name="car-front-quarter">
        <mesh geometry={assets.car.hoodGeo} material={materials.carBodyMat} />
        <mesh geometry={assets.car.bumperGeo} material={materials.carBodyMat} />
        <mesh geometry={assets.car.splitterGeo} material={materials.grilleMat} />
        <mesh geometry={assets.car.grilleGeo} material={materials.grilleMat} />
        <mesh geometry={assets.car.fenderGeo} material={materials.carBodyMat} />
        <mesh geometry={assets.car.cavityGeo} material={materials.carCavityMat} />
        <lineSegments geometry={assets.hoodEdgeGeo} material={materials.carEdgeMat} />
        <lineSegments geometry={assets.bumperEdgeGeo} material={materials.carEdgeMat} />
        <lineSegments geometry={assets.fenderEdgeGeo} material={materials.carEdgeMat} />

        {/* Horizontal center grille slats for instant automotive silhouette recognition */}
        {[-0.08, 0.04, 0.16].map((gy, idx) => (
          <mesh key={idx} position={[-1.62, gy, 0.25]} material={materials.grilleMat}>
            <boxGeometry args={[1.24, 0.032, 0.06]} />
          </mesh>
        ))}

        {/* Tucked Front-Right Tire + 7-Spoke Alloy Rim in Wheel Arch */}
        <group position={wheelPos}>
          <mesh geometry={assets.tireGeo} material={materials.tireMat} />
          <mesh geometry={assets.rimGeo} material={materials.carCavityMat} />
          <mesh geometry={assets.hubCapGeo} material={materials.alloyMat} />
          {[0, 1, 2, 3].map((idx) => (
            <mesh
              key={idx}
              geometry={assets.spokeGeo}
              material={materials.alloyMat}
              rotation={[idx * (Math.PI / 4), 0, 0]}
            />
          ))}
        </group>

        {/* 3 OEM Chassis Mounting Brackets inside the empty bay */}
        {assets.headlight.tabPositions.map((tab, idx) => (
          <group key={idx} position={[tab.bracketCenter.x, tab.bracketCenter.y, tab.bracketCenter.z]}>
            <mesh material={materials.bracketMat}>
              <boxGeometry args={[0.24, 0.08, 0.24]} />
            </mesh>
            <mesh position={[0, tab.dirY * 0.055, 0.04]} material={materials.bracketMat}>
              <cylinderGeometry args={[0.035, 0.035, 0.08, 12]} />
            </mesh>
          </group>
        ))}

        {/* 1,800-Point Laser Scan Cloud on the Empty Bay */}
        <points
          ref={pointCloudRef}
          geometry={assets.car.pointCloudGeo}
          material={materials.pointShaderMat}
        />
      </group>

      {/* 2. ALIGNMENT GUIDE LINES & PULSING TARGET RINGS (Stage 02) */}
      <group ref={alignGroupRef} visible={false}>
        {assets.alignLineGeos.map((geo, idx) => (
          <lineSegments key={idx} geometry={geo} material={materials.alignLineMat} />
        ))}
        {assets.headlight.tabPositions.map((tab, idx) => (
          <mesh
            key={idx}
            geometry={assets.ringGeo}
            material={materials.ringMat}
            position={[tab.bracketCenter.x, tab.bracketCenter.y + tab.dirY * 0.095, tab.bracketCenter.z + 0.04]}
            rotation={[Math.PI * 0.5, 0, 0]}
          />
        ))}
      </group>

      {/* 3. OVERHEAD LINEAR LASER SCANNER BAR + END-CAPS + +Z CARRIAGE (Beat 1) */}
      <group ref={railGroupRef}>
        <mesh position={[0, 1.06, 1.38]} rotation={[0, 0, Math.PI * 0.5]} material={materials.railMat}>
          <cylinderGeometry args={[0.03, 0.03, 2.7, 14]} />
        </mesh>
        {[-1.36, 1.36].map((ux, idx) => (
          <mesh key={idx} position={[ux, 1.06, 1.38]} material={materials.railMat}>
            <boxGeometry args={[0.08, 0.09, 0.09]} />
          </mesh>
        ))}
      </group>

      <group ref={carriageGroupRef} position={[0, 1.06, 1.38]}>
        <mesh material={materials.railMat}>
          <boxGeometry args={[0.22, 0.1, 0.14]} />
        </mesh>
        <mesh position={[0, -0.14, 0]} material={materials.railMat}>
          <cylinderGeometry args={[0.022, 0.022, 0.22, 12]} />
        </mesh>
        <group ref={scannerPodRef} position={[0, -0.25, 0]}>
          <mesh material={materials.scannerBodyMat}>
            <boxGeometry args={[0.58, 0.13, 0.18]} />
          </mesh>
          {[-0.16, 0.16].map((ox, idx) => (
            <mesh
              key={idx}
              position={[ox, 0, 0.1]}
              rotation={[Math.PI * 0.5, 0, 0]}
              material={materials.scannerEyeMat}
            >
              <cylinderGeometry args={[0.038, 0.038, 0.05, 16]} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.105]} material={materials.slitMat}>
            <boxGeometry args={[0.028, 0.056, 0.028]} />
          </mesh>
          <mesh
            position={[0, 0, 0.11 + 1.52 * 0.5]}
            rotation={[0, -Math.PI * 0.5, 0]}
            material={materials.beamMat}
          >
            <planeGeometry args={[1.52, 1.22]} />
          </mesh>
        </group>
      </group>

      {/* 4. RECONSTRUCTED TEARDROP DUAL-POD BOOMERANG-DRL HEADLIGHT (Stages 02–04) */}
      <group ref={headlightGroupRef} visible={false}>
        {customGlbUrl ? (
          <Suspense fallback={null}>
            <CustomGlbPart url={customGlbUrl} />
          </Suspense>
        ) : (
          <>
            {/* CAD Wireframe Shell (Stage 02) */}
            <mesh
              ref={wireMeshRef}
              geometry={assets.headlight.wireGeo}
              material={materials.wireMat}
            />

            {/* Solid Housing + Octagonal Pods + Boomerang DRL + Tabs */}
            <group ref={solidShellGroupRef}>
              <mesh geometry={assets.headlight.housingGeo} material={materials.housingMat} />

              {/* Outer Octagonal Bi-LED Projector Pod */}
              <group position={[OUTER_POD_CENTER.x, OUTER_POD_CENTER.y, OUTER_POD_CENTER.z - 0.11]}>
                <mesh geometry={assets.headlight.outerShroudGeo} material={materials.shroudMat} />
                <mesh
                  position={[0, 0, -0.05]}
                  rotation={[Math.PI * 0.5, 0, 0]}
                  material={materials.barrelMat}
                >
                  <cylinderGeometry args={[0.165, 0.165, 0.24, 18]} />
                </mesh>
                <mesh
                  geometry={assets.lensDomeGeo}
                  material={materials.lensMat}
                  position={[0, 0, 0.04]}
                  scale={[1, 1, 0.56]}
                />
                <sprite
                  ref={ledHaloRef}
                  material={materials.ledHaloMat}
                  position={[0, 0, 0.16]}
                  scale={[1.18, 1.18, 1]}
                />
              </group>

              {/* Inner Octagonal High-Beam Reflector Pod */}
              <group
                position={[INNER_POD_CENTER.x, INNER_POD_CENTER.y, INNER_POD_CENTER.z - 0.09]}
                rotation={[0, -0.14, 0]}
              >
                <mesh geometry={assets.headlight.innerShroudGeo} material={materials.shroudMat} />
                <mesh position={[0, 0, -0.04]} material={materials.highReflectorMat}>
                  <cylinderGeometry args={[0.12, 0.08, 0.14, 14]} />
                </mesh>
                <mesh position={[0, 0, 0.01]} material={materials.lensMat}>
                  <sphereGeometry args={[0.06, 12, 10]} />
                </mesh>
              </group>

              {/* Continuous L / Boomerang LED DRL Blade */}
              <mesh geometry={assets.headlight.drlCoreGeo} material={materials.drlCoreMat} />
              <mesh
                ref={drlGlowMeshRef}
                geometry={assets.headlight.drlGlowGeo}
                material={materials.drlGlowMat}
              />

              {/* Outer Corner Side Marker Reflector */}
              <mesh geometry={assets.headlight.markerGeo} material={materials.sideMarkerMat} />

              {/* 3 Rear OEM Mounting Tabs aligning directly onto ChassisBrackets */}
              {assets.headlight.tabPositions.map((tab, idx) => (
                <mesh
                  key={idx}
                  position={[tab.center.x, tab.center.y, tab.center.z]}
                  material={materials.housingMat}
                >
                  <boxGeometry args={[0.24, 0.08, 0.22]} />
                </mesh>
              ))}
            </group>

            {/* Clear Polycarbonate Lens Cover (Single-pass PBR) */}
            <mesh
              ref={clearLensRef}
              geometry={assets.headlight.clearLensGeo}
              material={materials.clearCoverMat}
            />
          </>
        )}
      </group>
    </group>
  );
}
