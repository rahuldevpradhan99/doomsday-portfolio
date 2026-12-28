import { MutableRefObject, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { SkillCoreSpec } from '../data/skillsData';
import { AtmosphereFX } from './AtmosphereFX';
import { CAMERA_STOPS } from './cameraPath';
import { CameraPathRig } from './CameraPathRig';
import { CommandPost } from './CommandPost';
import { DebrisAndFires } from './DebrisAndFires';
import { HorizonWarMachine } from './HorizonWarMachine';
import { RuinedSkyscrapers } from './RuinedSkyscrapers';
import { ScorchedTerrain } from './ScorchedTerrain';
import { SignalBeacon } from './SignalBeacon';
import { SkillsCores } from './SkillsCores';
import { TornSkyAndLightning } from './TornSkyAndLightning';
import { WarTable } from './WarTable';
import { assetUrl } from '../utils/assetUrl';

interface HeroBattlefieldSceneProps {
  scrollProgressRef: MutableRefObject<number>;
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  beaconPulse: number;
  mobileLite: boolean;
  reducedMotion: boolean;
}

const START_CAM = CAMERA_STOPS[0].camPos;

export function HeroBattlefieldScene({
  scrollProgressRef,
  selectedSkillId,
  onSelectSkill,
  selectedProjectId,
  onSelectProject,
  beaconPulse,
  mobileLite,
  reducedMotion,
}: HeroBattlefieldSceneProps) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: '#0b0c0e' }}>
      <Canvas
        shadows={mobileLite ? false : 'percentage'}
        dpr={mobileLite ? [1, 1.25] : [1, 2]}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
        camera={{ fov: 52, near: 0.3, far: 420, position: [START_CAM[0], START_CAM[1], START_CAM[2]] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <color attach="background" args={['#0d0f12']} />
        <fogExp2 attach="fog" args={['#141519', 0.0102]} />

        <Suspense fallback={null}>
          {/* Real CC0 Poly Haven Storm HDRI for steel & concrete PBR reflections */}
          <Environment files={assetUrl('assets/hdri/approaching_storm_1k.hdr')} environmentIntensity={0.72} />

          {/* Stormy cool key light casting soft shadows across foreground ruins */}
          <directionalLight
            position={[-28, 48, 30]}
            intensity={1.75}
            color="#b4cae2"
            castShadow={!mobileLite}
            shadow-mapSize={[1024, 1024]}
            shadow-camera-near={5}
            shadow-camera-far={165}
            shadow-camera-left={-44}
            shadow-camera-right={44}
            shadow-camera-top={48}
            shadow-camera-bottom={-32}
            shadow-bias={-0.0005}
            shadow-normalBias={0.05}
          />

          {/* Warm-ash vs cool-storm fill */}
          <hemisphereLight args={['#76889b', '#331a0e', 0.65]} />

          {/* Strong ember horizon rim carving the War Machine & skyscrapers */}
          <directionalLight position={[0, 18, -135]} intensity={2.05} color="#ff7326" />

          <TornSkyAndLightning reducedMotion={reducedMotion} />
          <ScorchedTerrain mobileLite={mobileLite} reducedMotion={reducedMotion} />
          <RuinedSkyscrapers mobileLite={mobileLite} />
          <HorizonWarMachine reducedMotion={reducedMotion} />
          <DebrisAndFires mobileLite={mobileLite} reducedMotion={reducedMotion} />
          <CommandPost reducedMotion={reducedMotion} />
          <SkillsCores
            selectedSkillId={selectedSkillId}
            onSelectSkill={onSelectSkill}
            reducedMotion={reducedMotion}
          />
          <WarTable
            selectedProjectId={selectedProjectId}
            onSelectProject={onSelectProject}
            reducedMotion={reducedMotion}
          />
          <SignalBeacon pulseSignal={beaconPulse} reducedMotion={reducedMotion} />
          <AtmosphereFX mobileLite={mobileLite} reducedMotion={reducedMotion} />

          <CameraPathRig scrollProgressRef={scrollProgressRef} reducedMotion={reducedMotion} />

          {!mobileLite && (
            <EffectComposer multisampling={0}>
              <Bloom mipmapBlur luminanceThreshold={1.25} intensity={0.36} radius={0.44} />
              <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.09} />
              <Vignette eskil={false} offset={0.28} darkness={0.54} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
