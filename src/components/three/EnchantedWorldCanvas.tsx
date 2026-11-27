import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldThemeMode } from '../../context/ThemeContext';
import { CelestialOrb } from './CelestialOrb';
import { CloudLayer } from './CloudLayer';
import { FloatingIslands } from './FloatingIslands';
import { computeSectionScrollProgress, createJourneyCurves } from './journeyPath';
import { SkyAtmosphere } from './SkyAtmosphere';
import { StarlightParticles } from './StarlightParticles';

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('WebGL scene error:', error);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const NIGHT_FOG = new THREE.Color('#8e84a8');
const MORNING_FOG = new THREE.Color('#dfd3d3');
const NIGHT_KEY_COLOR = new THREE.Color('#dcd5f2');
const MORNING_KEY_COLOR = new THREE.Color('#ffebc9');
const NIGHT_HEMI_SKY = new THREE.Color('#d2cbf0');
const MORNING_HEMI_SKY = new THREE.Color('#fff4e0');
const NIGHT_HEMI_GROUND = new THREE.Color('#3a3759');
const MORNING_HEMI_GROUND = new THREE.Color('#9c92b8');

function WorldAtmosphereController({
  isMorning,
  calmMode,
  onDestinationChange,
}: {
  isMorning: boolean;
  calmMode: boolean;
  onDestinationChange?: (index: number) => void;
}) {
  const { invalidate } = useThree();
  const { cameraCurve, lookAtCurve } = useMemo(() => createJourneyCurves(), []);

  const smoothedProgressRef = useRef(0);
  const lastReportedIdxRef = useRef(0);
  const camTarget = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useMemo(() => new THREE.Vector3(0, -0.15, -9), []);

  const fogRef = useRef<THREE.Fog>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);

  useEffect(() => {
    invalidate();
  }, [isMorning, calmMode, invalidate]);

  useFrame(({ camera, pointer }, delta) => {
    const lightSpeed = calmMode ? 1 : Math.min(1, delta * 2.4);

    if (fogRef.current) {
      fogRef.current.color.lerp(isMorning ? MORNING_FOG : NIGHT_FOG, lightSpeed);
    }
    if (hemiRef.current) {
      hemiRef.current.color.lerp(isMorning ? MORNING_HEMI_SKY : NIGHT_HEMI_SKY, lightSpeed);
      hemiRef.current.groundColor.lerp(isMorning ? MORNING_HEMI_GROUND : NIGHT_HEMI_GROUND, lightSpeed);
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.lerp(isMorning ? MORNING_KEY_COLOR : NIGHT_KEY_COLOR, lightSpeed);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        isMorning ? 1.7 : 1.1,
        lightSpeed,
      );
      keyLightRef.current.position.set(
        camera.position.x + (isMorning ? 9 : -7),
        camera.position.y + 10,
        camera.position.z + 6,
      );
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        isMorning ? 1.12 : 0.78,
        lightSpeed,
      );
    }

    const { progress: scrollProgress, activeIndex } = computeSectionScrollProgress();
    if (activeIndex !== lastReportedIdxRef.current) {
      lastReportedIdxRef.current = activeIndex;
      onDestinationChange?.(activeIndex);
    }

    if (calmMode) {
      // Calm Mode / prefers-reduced-motion disables flying camera travel
      cameraCurve.getPointAt(0, camTarget);
      lookAtCurve.getPointAt(0, lookTarget);
      camera.position.copy(camTarget);
      camera.lookAt(lookTarget);
      return;
    }

    // Smooth reversible flight along the 7-island Catmull-Rom spline
    const damp = Math.min(1, delta * 4.5);
    smoothedProgressRef.current = THREE.MathUtils.lerp(
      smoothedProgressRef.current,
      scrollProgress,
      damp,
    );

    const t = Math.min(1, Math.max(0, smoothedProgressRef.current));
    cameraCurve.getPointAt(t, camTarget);
    lookAtCurve.getPointAt(t, lookTarget);

    // Subtle gentle pointer parallax without disorienting rotation
    camTarget.x += pointer.x * 0.36;
    camTarget.y += pointer.y * 0.18;

    camera.position.lerp(camTarget, Math.min(1, delta * 5.2));
    currentLook.lerp(lookTarget, Math.min(1, delta * 5.2));
    camera.lookAt(currentLook);
  });

  return (
    <>
      <fog ref={fogRef} attach="fog" args={['#8e84a8', 22, 68]} />
      <ambientLight ref={ambientRef} intensity={0.78} color="#e5def5" />
      <hemisphereLight ref={hemiRef} args={['#d2cbf0', '#3a3759', 0.65]} />
      <directionalLight ref={keyLightRef} position={[-7, 10, 6]} intensity={1.1} color="#dcd5f2" />
    </>
  );
}

function StaticAtmosphericFallback({ isMorning }: { isMorning: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 transition-colors duration-700 ${
        isMorning
          ? 'bg-[radial-gradient(ellipse_at_60%_20%,rgba(255,232,191,0.68),transparent_45%),linear-gradient(180deg,#6a82b5_0%,#aea5cf_48%,#ebd5c3_100%)]'
          : 'bg-[radial-gradient(ellipse_at_28%_22%,rgba(226,224,255,0.35),transparent_42%),linear-gradient(180deg,#272d4a_0%,#5d5882_48%,#a893a6_100%)]'
      }`}
    />
  );
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

export default function EnchantedWorldCanvas({
  calmMode,
  mode,
  onDestinationChange,
}: {
  calmMode: boolean;
  mode: WorldThemeMode;
  onDestinationChange?: (index: number) => void;
}) {
  const [webglReady, setWebglReady] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const isMorning = mode === 'morning';

  useEffect(() => {
    setWebglReady(supportsWebGL());
    const updateSize = () => setIsMobile(window.innerWidth < 768);
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  if (!webglReady) {
    return <StaticAtmosphericFallback isMorning={isMorning} />;
  }

  return (
    <WebGLErrorBoundary fallback={<StaticAtmosphericFallback isMorning={isMorning} />}>
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0, 0.35, 5.2], fov: 46, near: 0.1, far: 240 }}
          frameloop={calmMode ? 'demand' : 'always'}
          gl={{ antialias: !isMobile, alpha: false }}
        >
          <WorldAtmosphereController
            isMorning={isMorning}
            calmMode={calmMode}
            onDestinationChange={onDestinationChange}
          />
          <SkyAtmosphere isMorning={isMorning} calmMode={calmMode} />
          <CelestialOrb isMorning={isMorning} calmMode={calmMode} isMobile={isMobile} />
          <FloatingIslands calmMode={calmMode} isMobile={isMobile} isMorning={isMorning} />
          <CloudLayer calmMode={calmMode} isMobile={isMobile} isMorning={isMorning} />
          <StarlightParticles calmMode={calmMode} isMobile={isMobile} isMorning={isMorning} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
