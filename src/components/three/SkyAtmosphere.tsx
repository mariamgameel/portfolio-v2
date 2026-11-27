import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const NIGHT_TOP = new THREE.Color('#272d4a');
const NIGHT_MID = new THREE.Color('#5d5882');
const NIGHT_HORIZON = new THREE.Color('#a893a6');
const NIGHT_GLOW = new THREE.Color('#dfcabf');

const MORNING_TOP = new THREE.Color('#6a82b5');
const MORNING_MID = new THREE.Color('#aea5cf');
const MORNING_HORIZON = new THREE.Color('#ebd5c3');
const MORNING_GLOW = new THREE.Color('#ffe5b4');

export function SkyAtmosphere({
  isMorning,
  calmMode,
}: {
  isMorning: boolean;
  calmMode: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTopColor: { value: NIGHT_TOP.clone() },
          uMidColor: { value: NIGHT_MID.clone() },
          uHorizonColor: { value: NIGHT_HORIZON.clone() },
          uGlowColor: { value: NIGHT_GLOW.clone() },
          uGlowDir: { value: new THREE.Vector3(0.48, 0.12, -0.87).normalize() },
        },
        vertexShader: `
          varying vec3 vLocalDir;
          void main() {
            vLocalDir = normalize(position);
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uMidColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uGlowColor;
          uniform vec3 uGlowDir;
          varying vec3 vLocalDir;

          void main() {
            vec3 dir = normalize(vLocalDir);
            float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.38, 0.62, h));
            col = mix(col, uTopColor, smoothstep(0.58, 0.90, h));

            float horizonBand = exp(-pow((h - 0.48) * 6.5, 2.0));
            float sunHalo = pow(max(dot(dir, uGlowDir), 0.0), 3.2);
            col = mix(col, uGlowColor, clamp(sunHalo * 0.52 + horizonBand * 0.22, 0.0, 0.72));

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [],
  );

  useFrame(({ camera }, delta) => {
    if (meshRef.current) {
      meshRef.current.position.copy(camera.position);
    }
    const speed = calmMode ? 1 : Math.min(1, delta * 2.4);
    material.uniforms.uTopColor.value.lerp(isMorning ? MORNING_TOP : NIGHT_TOP, speed);
    material.uniforms.uMidColor.value.lerp(isMorning ? MORNING_MID : NIGHT_MID, speed);
    material.uniforms.uHorizonColor.value.lerp(isMorning ? MORNING_HORIZON : NIGHT_HORIZON, speed);
    material.uniforms.uGlowColor.value.lerp(isMorning ? MORNING_GLOW : NIGHT_GLOW, speed);
  });

  return (
    <mesh ref={meshRef} material={material} scale={160}>
      <sphereGeometry args={[1, 32, 24]} />
    </mesh>
  );
}
