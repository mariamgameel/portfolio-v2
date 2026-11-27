import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createSoftCloudPuffTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const puffs = [
      { x: 128, y: 138, r: 96, a: 0.72 },
      { x: 84, y: 146, r: 74, a: 0.58 },
      { x: 172, y: 146, r: 74, a: 0.58 },
      { x: 128, y: 98, r: 68, a: 0.55 },
    ];
    for (const p of puffs) {
      const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(255, 251, 248, ${p.a})`);
      grad.addColorStop(0.5, `rgba(220, 212, 235, ${p.a * 0.58})`);
      grad.addColorStop(1, 'rgba(170, 162, 196, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

interface CloudClusterSeed {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
}

const NIGHT_CLOUD_LIT = new THREE.Color('#c8bfd9');
const MORNING_CLOUD_LIT = new THREE.Color('#fff5ea');

export function CloudLayer({
  calmMode,
  isMobile,
  isMorning,
}: {
  calmMode: boolean;
  isMobile: boolean;
  isMorning: boolean;
}) {
  const spriteGroupRef = useRef<THREE.Group>(null);
  const meshGroupRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => createSoftCloudPuffTexture(), []);
  const tintRef = useRef(NIGHT_CLOUD_LIT.clone());

  // Sculpted 3D cloud banks extending across all 7 island waypoints
  const volumetricClusters = useMemo<CloudClusterSeed[]>(() => {
    const banks: CloudClusterSeed[] = [
      // Explore hero sea
      { x: -7.5, y: -3.15, z: -7.5, scale: 1.45, speed: 0.05 },
      { x: -3.4, y: -3.4, z: -6.2, scale: 1.6, speed: 0.04 },
      { x: 5.8, y: -3.3, z: -8.6, scale: 1.5, speed: 0.038 },
      // About & Skills waypoints
      { x: -7.8, y: -2.4, z: -23, scale: 1.8, speed: 0.034 },
      { x: -1.5, y: -2.6, z: -29, scale: 1.9, speed: 0.036 },
      { x: 6.2, y: -2.2, z: -42, scale: 1.85, speed: 0.032 },
      // Projects & Journey waypoints
      { x: -3.0, y: -2.5, z: -58, scale: 1.9, speed: 0.035 },
      { x: 4.5, y: -2.7, z: -68, scale: 1.8, speed: 0.03 },
      { x: -6.5, y: -2.2, z: -85, scale: 1.9, speed: 0.034 },
      // Certifications & Contact horizon
      { x: 4.8, y: -1.8, z: -105, scale: 1.85, speed: 0.031 },
      { x: -2.0, y: -2.5, z: -124, scale: 2.0, speed: 0.028 },
      { x: 3.5, y: -2.6, z: -128, scale: 1.9, speed: 0.03 },
    ];
    return isMobile ? banks.filter((_, i) => i % 2 === 0) : banks;
  }, [isMobile]);

  const mistSprites = useMemo(() => {
    const count = isMobile ? 20 : 36;
    return Array.from({ length: count }, (_, i) => {
      const zStep = i * 3.8;
      const side = (i % 3) - 1;
      return {
        x: side * 6.2 + Math.sin(i * 1.9) * 2.5,
        y: -2.45 + Math.cos(i * 1.3) * 0.7,
        z: -5 - zStep,
        scale: 7.4 + (i % 4) * 2.2,
        speed: 0.035 + (i % 4) * 0.01,
        opacity: 0.56 + (i % 3) * 0.1,
      };
    });
  }, [isMobile]);

  const puffColor = isMorning ? '#f8efe8' : '#b7afd0';

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    tintRef.current.lerp(
      isMorning ? MORNING_CLOUD_LIT : NIGHT_CLOUD_LIT,
      calmMode ? 1 : Math.min(1, delta * 2.4),
    );

    if (spriteGroupRef.current) {
      spriteGroupRef.current.children.forEach((child, idx) => {
        const sprite = child as THREE.Sprite;
        if (sprite.material) sprite.material.color.copy(tintRef.current);
        if (!calmMode) {
          const seed = mistSprites[idx];
          if (seed) sprite.position.x = seed.x + Math.sin(t * seed.speed + idx) * 1.05;
        }
      });
    }

    if (meshGroupRef.current && !calmMode) {
      meshGroupRef.current.children.forEach((child, idx) => {
        const seed = volumetricClusters[idx];
        if (seed) child.position.x = seed.x + Math.sin(t * seed.speed + idx * 1.4) * 0.8;
      });
    }
  });

  return (
    <group>
      <group ref={meshGroupRef}>
        {volumetricClusters.map((c, idx) => (
          <group key={idx} position={[c.x, c.y, c.z]} scale={c.scale}>
            <mesh position={[0, 0.25, 0]} scale={[1.45, 0.72, 0.95]}>
              <icosahedronGeometry args={[1.05, 2]} />
              <meshStandardMaterial color={puffColor} roughness={0.95} metalness={0.0} />
            </mesh>
            <mesh position={[-1.1, 0.08, 0.2]} scale={[1.15, 0.65, 0.85]}>
              <icosahedronGeometry args={[0.92, 2]} />
              <meshStandardMaterial color={puffColor} roughness={0.95} metalness={0.0} />
            </mesh>
            <mesh position={[1.15, 0.05, -0.15]} scale={[1.2, 0.62, 0.88]}>
              <icosahedronGeometry args={[0.95, 2]} />
              <meshStandardMaterial color={puffColor} roughness={0.95} metalness={0.0} />
            </mesh>
          </group>
        ))}
      </group>

      <group ref={spriteGroupRef}>
        {mistSprites.map((cloud, idx) => (
          <sprite
            key={idx}
            position={[cloud.x, cloud.y, cloud.z]}
            scale={[cloud.scale * 1.75, cloud.scale * 0.9, 1]}
          >
            <spriteMaterial
              map={texture}
              color="#c8bfd9"
              transparent
              opacity={cloud.opacity}
              depthWrite={false}
            />
          </sprite>
        ))}
      </group>
    </group>
  );
}
