import * as THREE from 'three';
import { CAMERA_STOPS } from '../cameraPath';

/**
 * 5-stop spline camera choreography inside the Cathedral Throne Hall:
 * 01 Hero     -> Grand unobstructed cathedral establishing shot matching the reference image
 * 02 About    -> Left Wing Stasis Pods framed cleanly on the LEFT half, clear of AboutOverlay
 * 03 Skills   -> Right Wing 5-Pod Relic Gallery framed cleanly clear of SkillsOverlay & ScrollHUD
 * 04 Projects -> Central Dais floating 4 stained-glass holographic project cards
 * 05 Contact  -> Eye-level close-up on the sculpted Sovereign's iron mask & glowing eyes
 */
export const THRONE_CAM_POINTS: THREE.Vector3[] = [
  new THREE.Vector3(0, 3.45, 16.0),      // 01 Hero: Grand wide Cathedral + Throne + Gargoyles
  new THREE.Vector3(-4.2, 2.75, 6.4),    // 02 About: Both full-body left-wing hero pods cleanly left!
  new THREE.Vector3(2.9, 2.85, 6.8),     // 03 Skills: Right 5-Pod full-body trophy gallery
  new THREE.Vector3(0.0, 2.65, 1.8),     // 04 Projects: Central Dais Holograms
  new THREE.Vector3(0.55, 6.45, -10.1),  // 05 Contact: Sovereign close-up (visor/mask eye level)
];

export const THRONE_LOOK_POINTS: THREE.Vector3[] = [
  new THREE.Vector3(0, 4.45, -14.2),     // 01 Hero
  new THREE.Vector3(-7.6, 2.05, -2.0),   // 02 About (pods cleanly left of AboutOverlay)
  new THREE.Vector3(7.9, 2.0, -2.0),     // 03 Skills (5 full-body pods between overlays)
  new THREE.Vector3(0.0, 2.25, -7.8),    // 04 Projects (4 cards + Monarch looming behind)
  new THREE.Vector3(-0.72, 6.18, -13.55), // 05 Contact (face framed cleanly beside Contact card)
];

export const THRONE_CAM_CURVE = new THREE.CatmullRomCurve3(THRONE_CAM_POINTS, false, 'catmullrom', 0.45);
export const THRONE_LOOK_CURVE = new THREE.CatmullRomCurve3(THRONE_LOOK_POINTS, false, 'catmullrom', 0.45);

export function sampleThroneCamera(progress: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  THRONE_CAM_CURVE.getPoint(t, outPos);
  THRONE_LOOK_CURVE.getPoint(t, outLook);
  if (outPos.y < 1.2) outPos.y = 1.2;
}

export { CAMERA_STOPS };
