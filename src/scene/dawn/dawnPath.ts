import * as THREE from 'three';
import { CAMERA_STOPS } from '../cameraPath';

/**
 * Silky 5-stop spline flight across the sunlit "Brand New Day" NYC rooftop skyline:
 * 01 Hero     -> Wide golden-hour skyline vista framing suspension bridge, glass towers & silk arcs
 * 02 About    -> Glides along the rooftop water tower & tensioned crimson/cobalt cables
 * 03 Skills   -> Curves gracefully in front of 5 smooth glass-and-titanium architecture spheres
 * 04 Work     -> Elevated horizon framing 4 crisp floating editorial project panels
 * 05 Contact  -> Serene sunlit dawn horizon finale ("Pull up a chair.")
 */
export const DAWN_CAM_POINTS: THREE.Vector3[] = [
  new THREE.Vector3(0, 4.8, 22.0),       // 01 Hero: Wide sunlit skyline + spires + bridge + water tower
  new THREE.Vector3(-4.8, 4.2, 10.2),    // 02 About: Past rooftop water tower & silk cables
  new THREE.Vector3(2.8, 3.8, 3.6),      // 03 Skills: Facing 5 smooth floating core orbs
  new THREE.Vector3(-0.2, 5.1, -0.4),    // 04 Work: All 4 editorial slabs fit cleanly inside frame!
  new THREE.Vector3(0.0, 6.0, -15.5),    // 05 Contact: Bridge & Art Deco spires framing "Pull up a chair."
];

export const DAWN_LOOK_POINTS: THREE.Vector3[] = [
  new THREE.Vector3(0.5, 4.4, -26.0),    // 01 Hero
  new THREE.Vector3(-8.2, 3.8, -12.0),   // 02 About
  new THREE.Vector3(4.8, 3.2, -5.8),     // 03 Skills
  new THREE.Vector3(0.2, 3.9, -15.0),    // 04 Work
  new THREE.Vector3(0.0, 5.8, -46.0),    // 05 Contact
];

export const DAWN_CAM_CURVE = new THREE.CatmullRomCurve3(DAWN_CAM_POINTS, false, 'catmullrom', 0.48);
export const DAWN_LOOK_CURVE = new THREE.CatmullRomCurve3(DAWN_LOOK_POINTS, false, 'catmullrom', 0.48);

export function sampleDawnCamera(progress: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  DAWN_CAM_CURVE.getPoint(t, outPos);
  DAWN_LOOK_CURVE.getPoint(t, outLook);
}

export { CAMERA_STOPS };
