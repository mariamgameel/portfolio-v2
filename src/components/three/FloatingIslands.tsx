import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IslandBillboard } from './IslandBillboard';

export function FloatingIslands({
  calmMode,
  isMobile,
  isMorning,
}: {
  calmMode: boolean;
  isMobile: boolean;
  isMorning: boolean;
}) {
  const orbitalGroupRef = useRef<THREE.Group>(null);

  // Sweeping luminous golden/lavender light ribbons running gracefully below the camera path
  const mainRibbonGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-14, -2.6, -9),
        new THREE.Vector3(-4.5, -2.2, -6.2),
        new THREE.Vector3(3.2, -1.9, -10.5),
        new THREE.Vector3(-8.0, -1.6, -26),
        new THREE.Vector3(4.5, -1.4, -44),
        new THREE.Vector3(0.5, -1.6, -63),
        new THREE.Vector3(-4.2, -1.5, -86),
        new THREE.Vector3(3.4, -1.2, -106),
        new THREE.Vector3(0, -1.4, -126),
      ],
      false,
    );
    return new THREE.TubeGeometry(curve, isMobile ? 72 : 140, 0.018, 6, false);
  }, [isMobile]);

  const heroSweepGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-12, -2.9, -11),
        new THREE.Vector3(-2.8, -2.4, -7.8),
        new THREE.Vector3(4.8, -1.8, -6.8),
        new THREE.Vector3(10.5, 0.9, -13),
      ],
      false,
    );
    return new THREE.TubeGeometry(curve, isMobile ? 32 : 64, 0.016, 6, false);
  }, [isMobile]);

  useFrame(({ clock }) => {
    if (calmMode || !orbitalGroupRef.current) return;
    orbitalGroupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.25) * 0.04;
  });

  const ringColor = isMorning ? '#ffe8bf' : '#f1e5ce';

  return (
    <group>
      {/* ====================================================================
          DESTINATION 01 — EXPLORE (Exact Inspiration Composition)
         ==================================================================== */}
      {/* Foreground-Right Sanctuary Dais right under Hero Glass Card */}
      <IslandBillboard
        src="/env/island-dais.jpg"
        position={isMobile ? [1.2, -2.4, -5.6] : [2.55, -2.05, -4.9]}
        scale={isMobile ? [5.4, 3.6] : [6.8, 4.5]}
        floatSpeed={0.28}
        floatOffset={0.3}
        calmMode={calmMode}
        isMorning={isMorning}
      />

      {/* Upper-Right Grand Classical Temple Ruin Island */}
      <IslandBillboard
        src="/env/island-temple.jpg"
        position={isMobile ? [2.8, 3.3, -16.5] : [5.25, 2.15, -12.2]}
        scale={isMobile ? [4.4, 4.4] : [7.2, 7.2]}
        floatSpeed={0.34}
        floatOffset={1.2}
        calmMode={calmMode}
        isMorning={isMorning}
      />

      {/* Orbital Champagne Rings encircling the Hero Upper-Right Temple */}
      <group ref={orbitalGroupRef} position={isMobile ? [2.8, 3.6, -15.6] : [5.25, 2.45, -12.3]}>
        <mesh rotation={[Math.PI / 2.6, 0.32, 0]}>
          <torusGeometry args={[3.4, 0.022, 8, 72]} />
          <meshBasicMaterial color={ringColor} transparent opacity={0.46} />
        </mesh>
        <mesh rotation={[Math.PI / 2.25, -0.38, 0.18]}>
          <torusGeometry args={[4.1, 0.015, 8, 72]} />
          <meshBasicMaterial color="#e0d8f2" transparent opacity={0.32} />
        </mesh>
      </group>

      {/* Lower-Left Ruin Island emerging softly from clouds below CTA */}
      <IslandBillboard
        src="/env/island-temple.jpg"
        flipX
        position={isMobile ? [-3.4, -3.8, -12.5] : [-7.25, -2.75, -10.5]}
        scale={isMobile ? [3.6, 3.6] : [5.2, 5.2]}
        floatSpeed={0.38}
        floatOffset={2.6}
        calmMode={calmMode}
        isMorning={isMorning}
      />

      {/* ====================================================================
          DESTINATION 02 — ABOUT (Story Sanctuary)
         ==================================================================== */}
      <IslandBillboard
        src="/env/island-temple.jpg"
        flipX
        position={[-11.2, 0.3, -31.5]}
        scale={[6.8, 6.8]}
        floatSpeed={0.32}
        floatOffset={1.8}
        fadeStart={16}
        fadeEnd={26}
        calmMode={calmMode}
        isMorning={isMorning}
      />

      {/* ====================================================================
          DESTINATION 03 — SKILLS (Colonnade Bridge & Domed Observatory)
         ==================================================================== */}
      <IslandBillboard
        src="/env/island-colonnade.jpg"
        position={[5.6, 0.8, -46.5]}
        scale={[9.4, 5.4]}
        floatSpeed={0.3}
        floatOffset={3.1}
        fadeStart={18}
        fadeEnd={30}
        calmMode={calmMode}
        isMorning={isMorning}
      />
      <mesh position={[6.5, 1.35, -46.6]} rotation={[Math.PI / 2.5, 0.25, 0]}>
        <torusGeometry args={[3.6, 0.022, 8, 64]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.4} />
      </mesh>

      {/* ====================================================================
          DESTINATION 04 — PROJECTS (Creations Citadel + Mirror Dais)
         ==================================================================== */}
      <IslandBillboard
        src="/env/island-dais.jpg"
        position={[1.4, -1.25, -64.5]}
        scale={[7.2, 4.8]}
        floatSpeed={0.28}
        floatOffset={0.9}
        calmMode={calmMode}
        isMorning={isMorning}
      />
      <IslandBillboard
        src="/env/island-temple.jpg"
        position={[-1.4, 1.7, -70.5]}
        scale={[7.0, 7.0]}
        floatSpeed={0.33}
        floatOffset={2.2}
        calmMode={calmMode}
        isMorning={isMorning}
      />

      {/* ====================================================================
          DESTINATION 05 — JOURNEY (Ancient Cloud-Draped Crossing)
         ==================================================================== */}
      <IslandBillboard
        src="/env/island-colonnade.jpg"
        flipX
        position={[-5.4, 0.75, -89.5]}
        scale={[9.6, 5.5]}
        floatSpeed={0.31}
        floatOffset={4.0}
        calmMode={calmMode}
        isMorning={isMorning}
      />

      {/* ====================================================================
          DESTINATION 06 — CERTIFICATIONS (Constellation Temple)
         ==================================================================== */}
      <IslandBillboard
        src="/env/island-temple.jpg"
        position={[4.3, 1.4, -109.5]}
        scale={[7.2, 7.2]}
        floatSpeed={0.35}
        floatOffset={1.1}
        calmMode={calmMode}
        isMorning={isMorning}
      />
      <mesh position={[4.3, 1.75, -109.6]} rotation={[Math.PI / 2.4, -0.35, 0]}>
        <torusGeometry args={[3.8, 0.024, 8, 64]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.44} />
      </mesh>

      {/* ====================================================================
          DESTINATION 07 — CONTACT (Horizon Mirror Pavilion)
         ==================================================================== */}
      <IslandBillboard
        src="/env/island-dais.jpg"
        position={[0, -0.85, -127.5]}
        scale={[8.0, 5.3]}
        floatSpeed={0.26}
        floatOffset={0.5}
        calmMode={calmMode}
        isMorning={isMorning}
      />

      {/* Sweeping Luminous Light Ribbons across the Cloud Sea */}
      <mesh geometry={mainRibbonGeo}>
        <meshBasicMaterial color={ringColor} transparent opacity={0.52} />
      </mesh>
      <mesh geometry={heroSweepGeo}>
        <meshBasicMaterial color="#e8dff7" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}
