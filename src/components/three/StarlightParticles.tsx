import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function StarlightParticles({
  calmMode,
  isMobile,
  isMorning,
}: {
  calmMode: boolean;
  isMobile: boolean;
  isMorning: boolean;
}) {
  const starsRef = useRef<THREE.Points>(null);
  const starsMatRef = useRef<THREE.PointsMaterial>(null);
  const motesRef = useRef<THREE.Points>(null);

  const starCount = isMobile ? 110 : 240;
  const moteCount = isMobile ? 80 : 180;

  const starPositions = useMemo(() => {
    const arr = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const s3 = Math.sin(i * 39.425) * 18432.1923;
      arr[i * 3] = (s1 - Math.floor(s1) - 0.5) * 56;
      arr[i * 3 + 1] = (s2 - Math.floor(s2)) * 20 - 2.0;
      arr[i * 3 + 2] = -14 - (s3 - Math.floor(s3)) * 24;
    }
    return arr;
  }, [starCount]);

  // Distribute drifting motes along the full 135-unit island journey
  const motePositions = useMemo(() => {
    const arr = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const s1 = Math.sin((i + 300) * 19.13) * 32145.123;
      const s2 = Math.sin((i + 300) * 61.71) * 19453.723;
      const s3 = Math.sin((i + 300) * 43.29) * 28134.513;
      arr[i * 3] = (s1 - Math.floor(s1) - 0.5) * 24;
      arr[i * 3 + 1] = (s2 - Math.floor(s2) - 0.35) * 10;
      arr[i * 3 + 2] = 2 - (s3 - Math.floor(s3)) * 135;
    }
    return arr;
  }, [moteCount]);

  useFrame(({ camera, clock }, delta) => {
    const t = clock.getElapsedTime();
    if (starsRef.current) {
      starsRef.current.position.z = camera.position.z - 5;
      starsRef.current.position.x = camera.position.x * 0.4;
      if (!calmMode) starsRef.current.rotation.y = t * 0.008;
    }

    if (starsMatRef.current) {
      const targetOpacity = isMorning ? 0.06 : 0.85;
      starsMatRef.current.opacity = THREE.MathUtils.lerp(
        starsMatRef.current.opacity,
        targetOpacity,
        calmMode ? 1 : Math.min(1, delta * 2.2),
      );
    }

    if (!calmMode && motesRef.current) {
      motesRef.current.position.y = Math.sin(t * 0.3) * 0.16;
    }
  });

  return (
    <group>
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={starsMatRef}
          color="#f6f2ff"
          size={isMobile ? 0.12 : 0.11}
          transparent
          opacity={isMorning ? 0.06 : 0.85}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <points ref={motesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[motePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={isMorning ? '#fff2d1' : '#f1e5ce'}
          size={isMobile ? 0.085 : 0.075}
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
