import * as THREE from 'three';

export interface JourneyDestination {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
}

export const JOURNEY_DESTINATIONS: JourneyDestination[] = [
  {
    id: 'explore',
    index: 0,
    name: 'Sanctuary Overlook',
    subtitle: 'Explore',
    cameraPos: [0, 0.35, 5.2],
    lookAt: [0, -0.15, -9],
  },
  {
    id: 'about',
    index: 1,
    name: 'Story Sanctuary',
    subtitle: 'About',
    cameraPos: [-7.2, 0.7, -17],
    lookAt: [-10.8, 0.3, -31],
  },
  {
    id: 'skills',
    index: 2,
    name: 'Colonnade Observatory',
    subtitle: 'Skills',
    cameraPos: [3.6, 1.15, -33],
    lookAt: [5.5, 0.75, -46],
  },
  {
    id: 'projects',
    index: 3,
    name: 'Creations Citadel',
    subtitle: 'Projects',
    cameraPos: [0.2, 0.85, -53],
    lookAt: [1.0, 0.25, -67],
  },
  {
    id: 'journey',
    index: 4,
    name: 'Ancient Crossing',
    subtitle: 'Journey',
    cameraPos: [-3.4, 1.05, -75],
    lookAt: [-5.2, 0.7, -89],
  },
  {
    id: 'certifications',
    index: 5,
    name: 'Constellation Temple',
    subtitle: 'Certifications',
    cameraPos: [3.0, 1.65, -95],
    lookAt: [4.2, 1.35, -109],
  },
  {
    id: 'contact',
    index: 6,
    name: 'Horizon Pavilion',
    subtitle: 'Contact',
    cameraPos: [0, 0.95, -115],
    lookAt: [0, 0.55, -129],
  },
];

export function createJourneyCurves() {
  const cameraCurve = new THREE.CatmullRomCurve3(
    JOURNEY_DESTINATIONS.map((d) => new THREE.Vector3(...d.cameraPos)),
    false,
    'catmullrom',
    0.5,
  );

  const lookAtCurve = new THREE.CatmullRomCurve3(
    JOURNEY_DESTINATIONS.map((d) => new THREE.Vector3(...d.lookAt)),
    false,
    'catmullrom',
    0.5,
  );

  return { cameraCurve, lookAtCurve };
}

/**
 * Maps real DOM section offsets onto normalized [0, 1] spline progress
 * so each portfolio section aligns cleanly with its dedicated 3D island viewpoint.
 */
export function computeSectionScrollProgress(): { progress: number; activeIndex: number } {
  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  const anchors = JOURNEY_DESTINATIONS.map((dest, idx) => {
    const el = document.getElementById(dest.id);
    if (!el) return (idx / (JOURNEY_DESTINATIONS.length - 1)) * maxScroll;
    if (idx === 0) return 0;
    if (idx === JOURNEY_DESTINATIONS.length - 1) return Math.min(maxScroll, Math.max(0, el.offsetTop - 120));
    return Math.min(maxScroll, Math.max(0, el.offsetTop - window.innerHeight * 0.25));
  });

  // Ensure monotonically increasing anchor positions
  for (let i = 1; i < anchors.length; i++) {
    if (anchors[i] <= anchors[i - 1]) {
      anchors[i] = anchors[i - 1] + 1;
    }
  }

  const totalStops = anchors.length - 1;
  if (scrollY <= anchors[0]) return { progress: 0, activeIndex: 0 };
  if (scrollY >= anchors[totalStops]) return { progress: 1, activeIndex: totalStops };

  for (let i = 0; i < totalStops; i++) {
    const start = anchors[i];
    const end = anchors[i + 1];
    if (scrollY >= start && scrollY <= end) {
      const localT = (scrollY - start) / Math.max(1, end - start);
      const progress = (i + localT) / totalStops;
      const activeIndex = localT > 0.55 ? i + 1 : i;
      return { progress: Math.min(1, Math.max(0, progress)), activeIndex };
    }
  }

  return { progress: 0, activeIndex: 0 };
}
