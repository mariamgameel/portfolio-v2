import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createHaloTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.32, midColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createMoonSurfaceTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(92, 92, 16, 128, 128, 132);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.6, '#e6e0f8');
    grad.addColorStop(1, '#a99ec9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(130, 120, 170, 0.2)';
    ctx.beginPath();
    ctx.arc(105, 110, 28, 0, Math.PI * 2);
    ctx.arc(152, 146, 22, 0, Math.PI * 2);
    ctx.arc(140, 88, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function CelestialOrb({
  isMorning,
  calmMode,
  isMobile,
}: {
  isMorning: boolean;
  calmMode: boolean;
  isMobile: boolean;
}) {
  const anchorRef = useRef<THREE.Group>(null);
  const moonGroupRef = useRef<THREE.Group>(null);
  const sunGroupRef = useRef<THREE.Group>(null);
  const moonMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const moonHaloMatRef = useRef<THREE.SpriteMaterial>(null);
  const sunMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const sunHaloMatRef = useRef<THREE.SpriteMaterial>(null);

  const progressRef = useRef(isMorning ? 1 : 0);

  const moonTex = useMemo(() => createMoonSurfaceTexture(), []);
  const moonHaloTex = useMemo(
    () => createHaloTexture('rgba(232, 228, 255, 0.8)', 'rgba(176, 166, 214, 0.3)'),
    [],
  );
  const sunHaloTex = useMemo(
    () => createHaloTexture('rgba(255, 242, 200, 0.96)', 'rgba(244, 198, 126, 0.45)'),
    [],
  );

  const moonX = isMobile ? 2.8 : -2.2;
  const moonY = isMobile ? 7.6 : 4.6;
  const sunX = isMobile ? 2.8 : 0.35;
  const sunY = isMobile ? 7.6 : 4.8;

  useFrame(({ camera, clock }, delta) => {
    // Keep celestial sky layer anchored at horizon distance ahead of camera during flight
    if (anchorRef.current) {
      anchorRef.current.position.set(camera.position.x * 0.55, camera.position.y * 0.5, camera.position.z - 29);
    }

    const target = isMorning ? 1 : 0;
    if (calmMode) {
      progressRef.current = target;
    } else {
      progressRef.current = THREE.MathUtils.lerp(
        progressRef.current,
        target,
        Math.min(1, delta * 2.4),
      );
    }

    const p = progressRef.current;
    const t = clock.getElapsedTime();
    const bob = calmMode ? 0 : Math.sin(t * 0.4) * 0.1;

    if (moonGroupRef.current && moonMatRef.current && moonHaloMatRef.current) {
      const moonVis = Math.max(0, 1 - p * 1.35);
      moonGroupRef.current.visible = moonVis > 0.01;
      moonGroupRef.current.position.set(
        THREE.MathUtils.lerp(moonX, moonX - 3.2, p),
        THREE.MathUtils.lerp(moonY, -2.5, p) + bob,
        0,
      );
      moonMatRef.current.opacity = moonVis;
      moonMatRef.current.emissiveIntensity = 0.62 * moonVis;
      moonHaloMatRef.current.opacity = 0.82 * moonVis;
    }

    if (sunGroupRef.current && sunMatRef.current && sunHaloMatRef.current) {
      const sunVis = Math.max(0, (p - 0.12) / 0.88);
      sunGroupRef.current.visible = sunVis > 0.01;
      sunGroupRef.current.position.set(
        THREE.MathUtils.lerp(sunX + 3.0, sunX, p),
        THREE.MathUtils.lerp(-2.5, sunY, p) + bob * 0.8,
        0,
      );
      sunMatRef.current.opacity = sunVis;
      sunHaloMatRef.current.opacity = 0.94 * sunVis;
    }
  });

  return (
    <group ref={anchorRef} position={[0, 0, -24]}>
      <group ref={moonGroupRef} position={[moonX, moonY, 0]}>
        <sprite scale={[10.2, 10.2, 1]}>
          <spriteMaterial
            ref={moonHaloMatRef}
            map={moonHaloTex}
            transparent
            depthWrite={false}
            opacity={0.82}
          />
        </sprite>
        <mesh rotation={[0, -0.35, 0]}>
          <sphereGeometry args={[1.38, 32, 32]} />
          <meshStandardMaterial
            ref={moonMatRef}
            map={moonTex}
            color="#f5f2ff"
            emissive="#cfc7f0"
            emissiveIntensity={0.62}
            roughness={0.75}
            transparent
            opacity={1}
          />
        </mesh>
      </group>

      <group ref={sunGroupRef} position={[sunX, sunY, 0]} visible={false}>
        <sprite scale={[13.2, 13.2, 1]}>
          <spriteMaterial
            ref={sunHaloMatRef}
            map={sunHaloTex}
            transparent
            depthWrite={false}
            opacity={0}
          />
        </sprite>
        <mesh>
          <sphereGeometry args={[1.48, 32, 32]} />
          <meshBasicMaterial ref={sunMatRef} color="#fff4d2" transparent opacity={0} />
        </mesh>
      </group>
    </group>
  );
}
