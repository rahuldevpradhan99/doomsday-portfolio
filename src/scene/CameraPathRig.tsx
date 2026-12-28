import { MutableRefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CAMERA_STOPS, sampleCameraPath } from './cameraPath';

interface CameraPathRigProps {
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}

/**
 * Smoothly flies the camera along the 5-stop battlefield Catmull-Rom spline
 * driven by GSAP ScrollTrigger progress, layered with gentle mouse parallax.
 */
export function CameraPathRig({ scrollProgressRef, reducedMotion }: CameraPathRigProps) {
  const { camera, pointer } = useThree();
  const basePos = useRef(new THREE.Vector3(...CAMERA_STOPS[0].camPos));
  const baseLook = useRef(new THREE.Vector3(...CAMERA_STOPS[0].lookAt));
  const targetPos = useRef(new THREE.Vector3(...CAMERA_STOPS[0].camPos));
  const currentLook = useRef(new THREE.Vector3(...CAMERA_STOPS[0].lookAt));
  const desiredLook = useRef(new THREE.Vector3(...CAMERA_STOPS[0].lookAt));
  const rightVec = useRef(new THREE.Vector3());
  const forwardVec = useRef(new THREE.Vector3());

  useEffect(() => {
    sampleCameraPath(scrollProgressRef.current, basePos.current, baseLook.current);
    camera.position.copy(basePos.current);
    currentLook.current.copy(baseLook.current);
    camera.lookAt(currentLook.current);
  }, [camera, scrollProgressRef]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    sampleCameraPath(scrollProgressRef.current, basePos.current, baseLook.current);

    // Compute camera-local right vector so mouse parallax feels natural at every angle
    forwardVec.current.subVectors(baseLook.current, basePos.current).normalize();
    rightVec.current.crossVectors(forwardVec.current, THREE.Object3D.DEFAULT_UP).normalize();

    const px = reducedMotion ? 0 : pointer.x * 1.35;
    const py = reducedMotion ? 0 : pointer.y * 0.58;
    const breatheX = reducedMotion ? 0 : Math.sin(t * 0.34) * 0.22;
    const breatheY = reducedMotion ? 0 : Math.cos(t * 0.27) * 0.12;

    targetPos.current
      .copy(basePos.current)
      .addScaledVector(rightVec.current, px + breatheX);
    targetPos.current.y += py + breatheY;

    desiredLook.current
      .copy(baseLook.current)
      .addScaledVector(rightVec.current, px * 0.9);
    desiredLook.current.y += py * 0.65;

    const damp = 1 - Math.exp(-dt * 4.5);
    camera.position.lerp(targetPos.current, reducedMotion ? 1 : damp);
    currentLook.current.lerp(desiredLook.current, reducedMotion ? 1 : damp);
    camera.lookAt(currentLook.current);
  });

  return null;
}
