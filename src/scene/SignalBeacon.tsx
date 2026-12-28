import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { configurePBRSet, getTerrainHeight } from './battlefieldMath';
import { assetUrl } from '../utils/assetUrl';

interface SignalBeaconProps {
  pulseSignal: number;
  reducedMotion: boolean;
}

const BEACON_X = 0.6;
const BEACON_Z = -78.0;

/**
 * Section 5 (Contact) 3D set-piece: a brutalist concrete-and-steel signal emitter
 * anchored directly in front of the Horizon War Machine, firing a cold-green beam
 * straight upward into the torn storm vortex with rising harmonic pulse rings.
 */
export function SignalBeacon({ pulseSignal, reducedMotion }: SignalBeaconProps) {
  const [cDiff, cNor, cRough, mDiff, mNor, mRough] = useTexture([
    assetUrl('assets/textures/cracked_concrete/diff.jpg'),
    assetUrl('assets/textures/cracked_concrete/nor.jpg'),
    assetUrl('assets/textures/cracked_concrete/rough.jpg'),
    assetUrl('assets/textures/rusty_metal/diff.jpg'),
    assetUrl('assets/textures/rusty_metal/nor.jpg'),
    assetUrl('assets/textures/rusty_metal/rough.jpg'),
  ]);

  useEffect(() => {
    configurePBRSet(cDiff, cNor, cRough, 2, 2);
    configurePBRSet(mDiff, mNor, mRough, 2, 2);
  }, [cDiff, cNor, cRough, mDiff, mNor, mRough]);

  const { concreteMat, metalMat, darkMetalMat } = useMemo(() => {
    return {
      concreteMat: new THREE.MeshStandardMaterial({
        color: '#4e5258',
        map: cDiff,
        normalMap: cNor,
        roughnessMap: cRough,
        roughness: 0.92,
        metalness: 0.05,
        envMapIntensity: 0.4,
      }),
      metalMat: new THREE.MeshStandardMaterial({
        color: '#4d4a47',
        map: mDiff,
        normalMap: mNor,
        roughnessMap: mRough,
        roughness: 0.74,
        metalness: 0.62,
        envMapIntensity: 0.42,
      }),
      darkMetalMat: new THREE.MeshStandardMaterial({
        color: '#20242a',
        map: mDiff,
        roughnessMap: mRough,
        roughness: 0.82,
        metalness: 0.56,
        envMapIntensity: 0.36,
      }),
    };
  }, [cDiff, cNor, cRough, mDiff, mNor, mRough]);

  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const outerBeamMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const coreBeamMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const lightRef = useRef<THREE.PointLight | null>(null);
  const flareRef = useRef(0);
  const prevPulseRef = useRef(pulseSignal);

  useEffect(() => {
    return () => {
      concreteMat.dispose();
      metalMat.dispose();
      darkMetalMat.dispose();
    };
  }, [concreteMat, metalMat, darkMetalMat]);

  const groundY = getTerrainHeight(BEACON_X, BEACON_Z);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (pulseSignal !== prevPulseRef.current) {
      prevPulseRef.current = pulseSignal;
      flareRef.current = 1.0;
    }
    flareRef.current = Math.max(0, flareRef.current - dt * 0.9);
    const flare = flareRef.current;

    if (!reducedMotion) {
      ringRefs.current.forEach((ring, i) => {
        if (!ring) return;
        const cycle = (t * (0.38 + flare * 0.45) + i * 0.25) % 1;
        ring.position.y = 2.6 + cycle * 44;
        const scale = 1 + cycle * 0.85;
        ring.scale.set(scale, scale, 1);
      });
    }

    const breathe = 0.9 + Math.sin(t * 2.6) * 0.12 + flare * 0.65;
    if (outerBeamMatRef.current) outerBeamMatRef.current.opacity = Math.min(0.45, 0.2 * breathe);
    if (coreBeamMatRef.current) coreBeamMatRef.current.opacity = Math.min(1, 0.86 * breathe);
    if (lightRef.current) lightRef.current.intensity = 34 * breathe;
  });

  const strutAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];

  return (
    <group position={[BEACON_X, groundY - 0.15, BEACON_Z]}>
      {/* Deep sunken concrete octagonal foundation */}
      <mesh position={[0, -0.9, 0]} material={concreteMat} receiveShadow castShadow>
        <cylinderGeometry args={[4.4, 5.2, 2.2, 8]} />
      </mesh>
      <mesh position={[0, 0.28, 0]} material={darkMetalMat} receiveShadow castShadow>
        <cylinderGeometry args={[3.4, 3.8, 0.45, 8]} />
      </mesh>

      {/* Recessed dish emitter collar */}
      <mesh position={[0, 0.78, 0]} material={metalMat} castShadow>
        <cylinderGeometry args={[2.35, 1.55, 0.75, 16]} />
      </mesh>
      <mesh position={[0, 1.22, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.18, 24]} />
        <meshBasicMaterial color="#9effd6" toneMapped={false} />
      </mesh>

      {/* Four braced angled steel focusing pylons */}
      {strutAngles.map((ang, i) => (
        <group key={i} rotation={[0, ang, 0]}>
          <mesh position={[2.2, 2.5, 0]} rotation={[0, 0, 0.34]} material={metalMat} castShadow>
            <boxGeometry args={[0.48, 5.2, 0.62]} />
          </mesh>
          <mesh position={[2.95, 1.2, 0]} material={darkMetalMat} castShadow>
            <boxGeometry args={[1.1, 1.6, 1.1]} />
          </mesh>
          <mesh position={[1.38, 4.75, 0]}>
            <boxGeometry args={[0.2, 0.22, 0.28]} />
            <meshBasicMaterial color="#3be8a0" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Upper collimator ring */}
      <mesh position={[0, 4.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={darkMetalMat}>
        <torusGeometry args={[1.55, 0.18, 8, 28]} />
      </mesh>

      {/* Towering cold-green skyward signal core beam */}
      <mesh position={[0, 91, 0]}>
        <cylinderGeometry args={[0.38, 0.62, 180, 16, 1, true]} />
        <meshBasicMaterial
          ref={coreBeamMatRef}
          color="#a8ffdc"
          transparent
          opacity={0.86}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Wide atmospheric outer volumetric beam cone */}
      <mesh position={[0, 91, 0]}>
        <cylinderGeometry args={[3.8, 1.45, 180, 20, 1, true]} />
        <meshBasicMaterial
          ref={outerBeamMatRef}
          color="#3be8a0"
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Four rising harmonic energy pulse rings climbing into the storm vortex */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
          position={[0, 4 + i * 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1.85, 0.08, 8, 32]} />
          <meshBasicMaterial
            color="#3be8a0"
            transparent
            opacity={0.72}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Strong cold-green beacon ground & leg bounce illumination */}
      <pointLight
        ref={lightRef}
        position={[0, 4.2, 1.2]}
        color="#3be8a0"
        intensity={34}
        distance={42}
        decay={2}
      />
    </group>
  );
}
