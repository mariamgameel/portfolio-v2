import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface IslandBillboardProps {
  src: string;
  position: [number, number, number];
  scale: [number, number];
  rotationY?: number;
  flipX?: boolean;
  floatSpeed?: number;
  floatOffset?: number;
  fadeStart?: number;
  fadeEnd?: number;
  calmMode: boolean;
  isMorning: boolean;
}

const sharedTextureCache = new Map<string, THREE.Texture>();

export function IslandBillboard({
  src,
  position,
  scale,
  rotationY = 0,
  flipX = false,
  floatSpeed = 0.35,
  floatOffset = 0,
  fadeStart = 32,
  fadeEnd = 46,
  calmMode,
  isMorning,
}: IslandBillboardProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { invalidate } = useThree();
  const morningRef = useRef(isMorning ? 1 : 0);

  const texture = useMemo(() => {
    const existing = sharedTextureCache.get(src);
    if (existing) return existing;

    const loader = new THREE.TextureLoader();
    const tex = loader.load(src, () => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      invalidate();
    });
    sharedTextureCache.set(src, tex);
    return tex;
  }, [src, invalidate]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uMap: { value: texture },
          uMorning: { value: isMorning ? 1 : 0 },
          uFlipX: { value: flipX ? 1.0 : 0.0 },
          uDistanceOpacity: { value: 1.0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uMorning;
          uniform float uFlipX;
          uniform float uDistanceOpacity;
          varying vec2 vUv;

          void main() {
            vec2 sampleUv = vec2(uFlipX > 0.5 ? (1.0 - vUv.x) : vUv.x, vUv.y);
            vec4 tex = texture2D(uMap, sampleUv);

            // Sample solid sky backdrop color from top-left corner of asset
            vec3 bgColor = texture2D(uMap, vec2(0.02, 0.98)).rgb;
            float dist = distance(tex.rgb, bgColor);

            // Protect warm/neutral stone & green foliage while keying uniform blue-indigo sky
            float blueDominance = tex.b - max(tex.r, tex.g * 0.95);
            float skyAffinity = max(0.0, 0.048 - blueDominance) * 1.85;

            // Keep deep shaded underside crags near lower-center solid (eliminates shadow pinholes)
            float coreX = smoothstep(0.36, 0.20, abs(sampleUv.x - 0.5));
            float coreY = smoothstep(0.56, 0.36, sampleUv.y) * smoothstep(0.10, 0.24, sampleUv.y);
            float rockCoreProtect = coreX * coreY * 0.06;

            float keyMetric = dist + skyAffinity + rockCoreProtect;
            float alpha = smoothstep(0.068, 0.145, keyMetric);

            // Soft vignette feather at outer plane bounds
            float edgeX = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
            float edgeY = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
            alpha *= edgeX * edgeY * uDistanceOpacity;

            if (alpha < 0.01) discard;

            // Despill residual navy tint along soft antialiased silhouette edges
            float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
            vec3 col = mix(vec3(luma * 1.08, luma * 1.03, luma * 1.12), tex.rgb, smoothstep(0.18, 0.70, alpha));

            // Synchronized Night vs Morning atmospheric relighting
            vec3 nightTint = col * vec3(0.92, 0.90, 1.06);
            vec3 morningTint = col * vec3(1.14, 1.08, 0.98) + vec3(0.045, 0.032, 0.015);
            vec3 finalCol = mix(nightTint, morningTint, uMorning);

            gl_FragColor = vec4(finalCol, alpha);
          }
        `,
      }),
    [texture, flipX],
  );

  useEffect(() => {
    material.uniforms.uMap.value = texture;
  }, [material, texture]);

  useFrame(({ camera, clock }, delta) => {
    const target = isMorning ? 1 : 0;
    morningRef.current = calmMode
      ? target
      : THREE.MathUtils.lerp(morningRef.current, target, Math.min(1, delta * 2.4));
    material.uniforms.uMorning.value = morningRef.current;

    // Distance-based atmospheric mist reveal so distant journey islands emerge out of clouds cleanly
    const zDist = Math.abs(camera.position.z - position[2]);
    const distFade =
      fadeEnd > fadeStart
        ? 1 - THREE.MathUtils.smoothstep(zDist, fadeStart, fadeEnd)
        : 1;
    // Also fade cleanly when camera has passed well behind the island
    const passedBehind = camera.position.z < position[2] + 3.5 ? 0.15 : 1;
    material.uniforms.uDistanceOpacity.value = distFade * passedBehind;

    if (!calmMode && meshRef.current) {
      const t = clock.getElapsedTime() * floatSpeed + floatOffset;
      meshRef.current.position.y = position[1] + Math.sin(t) * 0.11;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={[0, rotationY, 0]}
      material={material}
    >
      <planeGeometry args={[scale[0], scale[1]]} />
    </mesh>
  );
}
