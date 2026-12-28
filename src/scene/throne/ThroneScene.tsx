import { MutableRefObject, Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { SkillCoreSpec } from '../../data/skillsData';
import { assetUrl } from '../../utils/assetUrl';
import { CathedralHall } from './CathedralHall';
import { CollectibleVaultPods } from './CollectibleVaultPods';
import { ThroneMonarch } from './ThroneMonarch';
import { sampleThroneCamera, THRONE_CAM_POINTS } from './thronePath';

interface ThroneSceneProps {
  scrollProgressRef: MutableRefObject<number>;
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  mobileLite: boolean;
  reducedMotion: boolean;
}

function ThroneCameraRig({
  scrollProgressRef,
  reducedMotion,
}: {
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const { camera, pointer } = useThree();
  const basePos = useRef(new THREE.Vector3());
  const baseLook = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const currentLook = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const fwd = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());

  useEffect(() => {
    sampleThroneCamera(scrollProgressRef.current, basePos.current, baseLook.current);
    camera.position.copy(basePos.current);
    currentLook.current.copy(baseLook.current);
    camera.lookAt(currentLook.current);
  }, [camera, scrollProgressRef]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    sampleThroneCamera(scrollProgressRef.current, basePos.current, baseLook.current);
    fwd.current.subVectors(baseLook.current, basePos.current).normalize();
    right.current.crossVectors(fwd.current, THREE.Object3D.DEFAULT_UP).normalize();

    // Slightly tighter parallax during the dramatic Stop 05 mask close-up
    const closeFactor = scrollProgressRef.current > 0.8 ? 0.35 : 1.0;
    const px = reducedMotion ? 0 : pointer.x * 0.9 * closeFactor;
    const py = reducedMotion ? 0 : pointer.y * 0.42 * closeFactor;
    const breatheY = reducedMotion ? 0 : Math.sin(t * 0.5) * 0.08 * closeFactor;

    targetPos.current.copy(basePos.current).addScaledVector(right.current, px);
    targetPos.current.y += py + breatheY;

    desiredLook.current.copy(baseLook.current).addScaledVector(right.current, px * 0.55);
    desiredLook.current.y += py * 0.45;

    const damp = 1 - Math.exp(-dt * 4.5);
    camera.position.lerp(targetPos.current, reducedMotion ? 1 : damp);
    currentLook.current.lerp(desiredLook.current, reducedMotion ? 1 : damp);
    camera.lookAt(currentLook.current);
  });

  return null;
}

export function ThroneScene({
  scrollProgressRef,
  selectedSkillId,
  onSelectSkill,
  selectedProjectId,
  onSelectProject,
  mobileLite,
  reducedMotion,
}: ThroneSceneProps) {
  const start = THRONE_CAM_POINTS[0];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: '#050a08' }}>
      <Canvas
        shadows={mobileLite ? false : 'percentage'}
        dpr={mobileLite ? [1, 1.25] : [1, 2]}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
        camera={{ fov: 48, near: 0.25, far: 160, position: [start.x, start.y, start.z] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <color attach="background" args={['#040907']} />
        <fogExp2 attach="fog" args={['#050e0a', 0.023]} />

        <Suspense fallback={null}>
          <Environment files={assetUrl('assets/hdri/approaching_storm_1k.hdr')} environmentIntensity={0.48} />

          {/* Ambient cathedral fill (rich emerald bounce + warm bronze torch tones) */}
          <hemisphereLight args={['#4cd48c', '#26180a', 0.62]} />
          <directionalLight position={[0, 14, 16]} intensity={0.85} color="#cbd8d2" />
          {/* Gentle moody front rim sculpting the hooded mask cleanly without washing it out */}
          <pointLight position={[0.45, 5.95, -11.35]} color="#cbe8d8" intensity={3.8} distance={9} decay={2} />

          <CathedralHall reducedMotion={reducedMotion} mobileLite={mobileLite} />
          <ThroneMonarch reducedMotion={reducedMotion} />
          <CollectibleVaultPods
            scrollProgressRef={scrollProgressRef}
            selectedSkillId={selectedSkillId}
            onSelectSkill={onSelectSkill}
            selectedProjectId={selectedProjectId}
            onSelectProject={onSelectProject}
            reducedMotion={reducedMotion}
          />
          <ThroneCameraRig scrollProgressRef={scrollProgressRef} reducedMotion={reducedMotion} />

          {!mobileLite && (
            <EffectComposer multisampling={0}>
              <Bloom mipmapBlur luminanceThreshold={1.22} intensity={0.42} radius={0.5} />
              <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.06} />
              <Vignette eskil={false} offset={0.26} darkness={0.56} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
