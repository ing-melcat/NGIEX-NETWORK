"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, createGlowTexture, createRackFaceTexture, lerp, smoothstep } from "@/lib/cad/coupeHeadlightCad";

interface CloudSceneProps {
  progressRef: React.MutableRefObject<number>;
  rotYRef: React.MutableRefObject<number>;
  rotXRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const HUB_LL: Array<[number, number]> = [
  [38, -95],
  [-15, -55],
  [50, 10],
  [35, 135],
  [-28, 25]
];

export function CloudRackScene({
  progressRef,
  rotYRef,
  rotXRef,
  reducedMotion
}: CloudSceneProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const rackGroupRef = useRef<THREE.Group>(null);
  const nvmeGroupRef = useRef<THREE.Group>(null);
  const shieldGroupRef = useRef<THREE.Group>(null);
  const globeGroupRef = useRef<THREE.Group>(null);

  const bladeRefs = useRef<Array<THREE.Group | null>>([]);
  const heatsinkRefs = useRef<Array<THREE.Mesh | null>>([]);
  const ledRefs = useRef<Array<THREE.Mesh | null>>([]);
  const shieldDomeRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const arcPulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const smoothProgressRef = useRef(0);

  const assets = useMemo(() => {
    const rackFaceTex = createRackFaceTexture();
    const glowTex = createGlowTexture();

    const bladeGeo = new THREE.BoxGeometry(2.75, 0.24, 1.65);
    const bladeEdgesGeo = new THREE.EdgesGeometry(bladeGeo);
    const earGeo = new THREE.BoxGeometry(0.12, 0.24, 0.08);
    const heatsinkGeo = new THREE.BoxGeometry(0.9, 0.08, 0.8);
    const ledGeo = new THREE.SphereGeometry(0.022, 8, 8);

    const railGeos = [-1.2, 1.2].map((rx) =>
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(rx, -1.35, -0.6),
        new THREE.Vector3(rx, 1.35, -0.6)
      ])
    );

    const packetCount = 48;
    const packetPos = new Float32Array(packetCount * 3);
    for (let i = 0; i < packetCount; i++) {
      packetPos[i * 3] = i % 2 === 0 ? -1.2 : 1.2;
      packetPos[i * 3 + 1] = ((i / packetCount) * 2 - 1) * 1.3;
      packetPos[i * 3 + 2] = -0.6;
    }
    const packetGeo = new THREE.BufferGeometry();
    packetGeo.setAttribute("position", new THREE.BufferAttribute(packetPos, 3));

    const shieldGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const shieldRingGeo = new THREE.RingGeometry(2.26, 2.285, 64);

    const globeRadius = 1.62;
    const globeGeo = new THREE.SphereGeometry(globeRadius, 24, 16);
    const dotCount = 420;
    const dotPos = new Float32Array(dotCount * 3);
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < dotCount; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / dotCount);
      dotPos[i * 3] = globeRadius * Math.sin(phi) * Math.cos(theta);
      dotPos[i * 3 + 1] = globeRadius * Math.cos(phi);
      dotPos[i * 3 + 2] = globeRadius * Math.sin(phi) * Math.sin(theta);
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.BufferAttribute(dotPos, 3));

    const hubCoords = HUB_LL.map(([latDeg, lonDeg]) => {
      const lat = THREE.MathUtils.degToRad(latDeg);
      const lon = THREE.MathUtils.degToRad(lonDeg);
      return new THREE.Vector3(
        globeRadius * Math.cos(lat) * Math.cos(lon),
        globeRadius * Math.sin(lat),
        globeRadius * Math.cos(lat) * Math.sin(lon)
      );
    });

    const hubSphereGeo = new THREE.SphereGeometry(0.068, 14, 14);
    const arcPulseGeo = new THREE.SphereGeometry(0.042, 10, 10);
    const arcCurves = hubCoords.map((a, i) => {
      const b = hubCoords[(i + 1) % hubCoords.length];
      const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(globeRadius * 1.32);
      return new THREE.QuadraticBezierCurve3(a, mid, b);
    });
    const arcGeos = arcCurves.map((c) => new THREE.TubeGeometry(c, 32, 0.014, 8, false));

    return {
      rackFaceTex,
      glowTex,
      bladeGeo,
      bladeEdgesGeo,
      earGeo,
      heatsinkGeo,
      ledGeo,
      railGeos,
      packetCount,
      packetGeo,
      shieldGeo,
      shieldRingGeo,
      globeGeo,
      dotGeo,
      hubCoords,
      hubSphereGeo,
      arcPulseGeo,
      arcCurves,
      arcGeos
    };
  }, []);

  const materials = useMemo(() => {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x23252e,
      roughness: 0.38,
      metalness: 0.62,
      transparent: true,
      opacity: 1
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: assets.rackFaceTex,
      color: 0xd0d0da,
      roughness: 0.4,
      metalness: 0.55,
      transparent: true,
      opacity: 1
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xb6b8c4,
      roughness: 0.28,
      metalness: 0.82,
      transparent: true,
      opacity: 1
    });
    const edgeWireMat = new THREE.LineBasicMaterial({
      color: 0xf4f4f6,
      transparent: true,
      opacity: 0.46
    });
    const ledMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const railMat = new THREE.LineBasicMaterial({
      color: 0xd4d4dc,
      transparent: true,
      opacity: 0
    });
    const packetMat = new THREE.PointsMaterial({
      map: assets.glowTex,
      color: 0xffffff,
      size: 0.16,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const shieldWireMat = new THREE.MeshBasicMaterial({
      color: 0xfafafa,
      wireframe: true,
      transparent: true,
      opacity: 0
    });
    const shieldRingMat = new THREE.MeshBasicMaterial({
      color: 0xd4d4dc,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    const globeWireMat = new THREE.MeshBasicMaterial({
      color: 0xd4d4dc,
      wireframe: true,
      transparent: true,
      opacity: 0
    });
    const dotMat = new THREE.PointsMaterial({
      color: 0xe4e4ec,
      size: 0.045,
      transparent: true,
      opacity: 0
    });
    const hubMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0
    });
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xfafafa,
      transparent: true,
      opacity: 0
    });

    const bladeMaterials = [bodyMat, bodyMat, bodyMat, bodyMat, frontMat, bodyMat];

    return {
      bodyMat,
      frontMat,
      trimMat,
      edgeWireMat,
      ledMat,
      railMat,
      packetMat,
      shieldWireMat,
      shieldRingMat,
      globeWireMat,
      dotMat,
      hubMat,
      arcMat,
      bladeMaterials
    };
  }, [assets]);

  useEffect(() => {
    return () => {
      assets.rackFaceTex.dispose();
      assets.glowTex.dispose();
      assets.bladeGeo.dispose();
      assets.bladeEdgesGeo.dispose();
      assets.earGeo.dispose();
      assets.heatsinkGeo.dispose();
      assets.ledGeo.dispose();
      assets.railGeos.forEach((g) => g.dispose());
      assets.packetGeo.dispose();
      assets.shieldGeo.dispose();
      assets.shieldRingGeo.dispose();
      assets.globeGeo.dispose();
      assets.dotGeo.dispose();
      assets.hubSphereGeo.dispose();
      assets.arcPulseGeo.dispose();
      assets.arcGeos.forEach((g) => g.dispose());
      materials.bodyMat.dispose();
      materials.frontMat.dispose();
      materials.trimMat.dispose();
      materials.edgeWireMat.dispose();
      materials.ledMat.dispose();
      materials.railMat.dispose();
      materials.packetMat.dispose();
      materials.shieldWireMat.dispose();
      materials.shieldRingMat.dispose();
      materials.globeWireMat.dispose();
      materials.dotMat.dispose();
      materials.hubMat.dispose();
      materials.arcMat.dispose();
    };
  }, [assets, materials]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const damp = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
    smoothProgressRef.current = lerp(smoothProgressRef.current, progressRef.current, damp);
    const p = smoothProgressRef.current;

    const explode = smoothstep(0.5, 1.25, p) * (1 - smoothstep(2.15, 2.55, p));
    const shieldAlpha = smoothstep(1.42, 1.9, p) * (1 - smoothstep(2.22, 2.6, p));
    const globeAlpha = smoothstep(2.45, 2.88, p);
    const bladeAlpha = clamp(1 - globeAlpha, 0, 1);

    if (rackGroupRef.current) {
      rackGroupRef.current.visible = bladeAlpha > 0.02;
    }
    materials.bodyMat.opacity = bladeAlpha;
    materials.frontMat.opacity = bladeAlpha;
    materials.trimMat.opacity = bladeAlpha;
    materials.edgeWireMat.opacity = bladeAlpha * 0.46;
    materials.ledMat.opacity = bladeAlpha * (reducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(t * 3.5));

    const spacing = 0.34 + explode * 0.44;
    for (let i = 0; i < 4; i++) {
      const blade = bladeRefs.current[i];
      if (blade) blade.position.y = (i - 1.5) * spacing;
      const hs = heatsinkRefs.current[i];
      if (hs) {
        hs.visible = explode > 0.12 && bladeAlpha > 0.05;
        hs.scale.y = clamp(explode, 0.01, 1);
      }
    }

    if (nvmeGroupRef.current) {
      nvmeGroupRef.current.visible = explode > 0.05 && bladeAlpha > 0.05;
      materials.railMat.opacity = explode * bladeAlpha * 0.38;
      materials.packetMat.opacity = explode * bladeAlpha * 0.92;
      if (nvmeGroupRef.current.visible && !reducedMotion) {
        const attr = assets.packetGeo.attributes.position as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < assets.packetCount; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          const phase = (t * 0.55 + i / assets.packetCount) % 1;
          arr[i * 3 + 1] = (phase * 2 - 1) * dir * 1.32;
        }
        attr.needsUpdate = true;
      }
    }

    if (shieldGroupRef.current) {
      shieldGroupRef.current.visible = shieldAlpha > 0.02;
      materials.shieldWireMat.opacity = shieldAlpha * 0.26;
      materials.shieldRingMat.opacity = shieldAlpha * 0.42;
      if (!reducedMotion) {
        if (shieldDomeRef.current) shieldDomeRef.current.rotation.y = t * 0.28;
        if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.4;
        if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.32;
      }
    }

    if (globeGroupRef.current) {
      globeGroupRef.current.visible = globeAlpha > 0.02;
      materials.globeWireMat.opacity = globeAlpha * 0.16;
      materials.dotMat.opacity = globeAlpha * 0.65;
      materials.hubMat.opacity = globeAlpha;
      materials.arcMat.opacity = globeAlpha * 0.58;
      if (!reducedMotion) {
        assets.arcCurves.forEach((curve, i) => {
          const mesh = arcPulseRefs.current[i];
          if (mesh) {
            const prog = (t * 0.42 + i * 0.22) % 1;
            mesh.position.copy(curve.getPoint(prog));
          }
        });
      }
    }

    const aspect = state.size.width / Math.max(1, state.size.height);
    const isWide = aspect >= 1.1;

    if (rootGroupRef.current) {
      const autoYaw = reducedMotion ? 0.35 : Math.sin(t * 0.42) * 0.15 + 0.35 + p * 0.28;
      const autoPitch = reducedMotion ? 0.18 : Math.sin(t * 0.3) * 0.04 + 0.18;
      rootGroupRef.current.rotation.y = rotYRef.current + autoYaw;
      rootGroupRef.current.rotation.x = rotXRef.current + autoPitch;

      const targetX = isWide ? lerp(1.12, 1.0, smoothstep(2.0, 3.0, p)) : 0;
      const targetY = isWide ? 0.02 : 0.68;
      const posDamp = clamp(dt * 8, 0, 1);
      rootGroupRef.current.position.x = lerp(rootGroupRef.current.position.x, targetX, posDamp);
      rootGroupRef.current.position.y = lerp(rootGroupRef.current.position.y, targetY, posDamp);
    }

    const portraitZoom = isWide ? 1 : clamp(1.12 / Math.max(0.46, aspect), 1, 2.05);
    const targetCamZ = 6.1 * portraitZoom;
    state.camera.position.z = lerp(state.camera.position.z, targetCamZ, clamp(dt * 5, 0, 1));
  });

  return (
    <group ref={rootGroupRef} position={[1.12, 0.02, 0]}>
      {/* 4U Server Rack Blades */}
      <group ref={rackGroupRef}>
        {[0, 1, 2, 3].map((i) => (
          <group
            key={i}
            ref={(el) => {
              bladeRefs.current[i] = el;
            }}
          >
            <mesh geometry={assets.bladeGeo} material={materials.bladeMaterials} />
            <lineSegments geometry={assets.bladeEdgesGeo} material={materials.edgeWireMat} />
            {[-1.44, 1.44].map((ex, eIdx) => (
              <mesh
                key={eIdx}
                geometry={assets.earGeo}
                material={materials.trimMat}
                position={[ex, 0, 0.82]}
              />
            ))}
            <mesh
              ref={(el) => {
                heatsinkRefs.current[i] = el;
              }}
              geometry={assets.heatsinkGeo}
              material={materials.trimMat}
              position={[0, 0.14, 0]}
              visible={false}
            />
            {[0, 1, 2, 3].map((b) => (
              <mesh
                key={b}
                ref={(el) => {
                  ledRefs.current[i * 4 + b] = el;
                }}
                geometry={assets.ledGeo}
                material={materials.ledMat}
                position={[-1.12 + b * 0.16, 0.05, 0.835]}
              />
            ))}
          </group>
        ))}

        {/* NVMe Data Backplane */}
        <group ref={nvmeGroupRef} visible={false}>
          {assets.railGeos.map((geo, idx) => (
            <lineSegments key={idx} geometry={geo} material={materials.railMat} />
          ))}
          <points geometry={assets.packetGeo} material={materials.packetMat} />
        </group>
      </group>

      {/* Geodesic Anti-DDoS Shield Dome */}
      <group ref={shieldGroupRef} visible={false}>
        <mesh ref={shieldDomeRef} geometry={assets.shieldGeo} material={materials.shieldWireMat} />
        <mesh
          ref={ring1Ref}
          geometry={assets.shieldRingGeo}
          material={materials.shieldRingMat}
          rotation={[Math.PI * 0.42, 0, 0]}
        />
        <mesh
          ref={ring2Ref}
          geometry={assets.shieldRingGeo}
          material={materials.shieldRingMat}
          rotation={[-Math.PI * 0.25, Math.PI * 0.35, 0]}
        />
      </group>

      {/* 3D Global Network Sphere */}
      <group ref={globeGroupRef} visible={false}>
        <mesh geometry={assets.globeGeo} material={materials.globeWireMat} />
        <points geometry={assets.dotGeo} material={materials.dotMat} />
        {assets.hubCoords.map((pt, i) => (
          <mesh key={i} geometry={assets.hubSphereGeo} material={materials.hubMat} position={pt} />
        ))}
        {assets.arcGeos.map((geo, i) => (
          <mesh key={`arc-${i}`} geometry={geo} material={materials.arcMat} />
        ))}
        {assets.arcCurves.map((_, i) => (
          <mesh
            key={`pulse-${i}`}
            ref={(el) => {
              arcPulseRefs.current[i] = el;
            }}
            geometry={assets.arcPulseGeo}
            material={materials.hubMat}
          />
        ))}
      </group>
    </group>
  );
}
