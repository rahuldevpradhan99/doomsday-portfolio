import * as THREE from 'three';
import { getTerrainHeight } from './battlefieldMath';

export type StopId = 'hero' | 'about' | 'skills' | 'projects' | 'contact';

export interface CameraStop {
  id: StopId;
  index: string;
  label: string;
  caption: string;
  progress: number;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  anchorXZ: [number, number];
  accent: string;
}

/**
 * Single source of truth for the 5-stop battlefield camera flight path.
 * Every camera keyframe stays inside the clear scorched corridor (x in [-10, 10])
 * and well above the displaced terrain height.
 */
export const CAMERA_STOPS: CameraStop[] = [
  {
    id: 'hero',
    index: '01',
    label: 'Hero',
    caption: 'Battlefield Horizon',
    progress: 0.0,
    camPos: [0, 3.8, 22.0],
    lookAt: [0.4, 13.0, -64.0],
    anchorXZ: [0, 10],
    accent: '#e86420',
  },
  {
    id: 'about',
    index: '02',
    label: 'About',
    caption: 'Ruined Command Post',
    progress: 0.25,
    camPos: [2.2, 3.6, 1.4],
    lookAt: [-4.0, 2.0, -9.8],
    anchorXZ: [-8.2, -9.5],
    accent: '#ff8c3a',
  },
  {
    id: 'skills',
    index: '03',
    label: 'Skills',
    caption: 'Energy Core Array',
    progress: 0.5,
    camPos: [-4.6, 5.1, -16.8],
    lookAt: [4.2, 2.7, -31.2],
    anchorXZ: [7.6, -31.0],
    accent: '#3be8a0',
  },
  {
    id: 'projects',
    index: '04',
    label: 'Projects',
    caption: 'Holographic War-Table',
    progress: 0.75,
    camPos: [-0.8, 5.2, -43.5],
    lookAt: [0.4, 2.3, -55.0],
    anchorXZ: [0.4, -54.0],
    accent: '#e86420',
  },
  {
    id: 'contact',
    index: '05',
    label: 'Contact',
    caption: 'Skyward Signal Beacon',
    progress: 1.0,
    camPos: [3.2, 4.4, -59.5],
    lookAt: [-0.8, 13.5, -86.0],
    anchorXZ: [0.6, -78.0],
    accent: '#3be8a0',
  },
];

export const CAM_CURVE = new THREE.CatmullRomCurve3(
  CAMERA_STOPS.map((s) => new THREE.Vector3(...s.camPos)),
  false,
  'catmullrom',
  0.42
);

export const LOOK_CURVE = new THREE.CatmullRomCurve3(
  CAMERA_STOPS.map((s) => new THREE.Vector3(...s.lookAt)),
  false,
  'catmullrom',
  0.42
);

/** Samples the spline path while enforcing minimum clearance above sculpted terrain */
export function sampleCameraPath(
  progress: number,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3
) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  CAM_CURVE.getPoint(t, outPos);
  LOOK_CURVE.getPoint(t, outLook);

  const minGround = getTerrainHeight(outPos.x, outPos.z) + 2.35;
  if (outPos.y < minGround) {
    outPos.y = minGround;
  }
}

export function getActiveStop(progress: number): CameraStop {
  let closest = CAMERA_STOPS[0];
  let best = Infinity;
  for (const stop of CAMERA_STOPS) {
    const d = Math.abs(stop.progress - progress);
    if (d < best) {
      best = d;
      closest = stop;
    }
  }
  return closest;
}
