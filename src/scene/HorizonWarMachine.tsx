import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { configurePBRSet, getTerrainHeight } from './battlefieldMath';
import { assetUrl } from '../utils/assetUrl';

/**
 * 100% ORIGINAL colossal industrial war machine silhouetted on the horizon,
 * veiled in drifting smoke and storm haze. Features heavy angular armor plates,
 * splayed articulated hydraulic legs, dorsal exhaust towers, and the scene's
 * ONE cold-green energy core accent.
 */
export function HorizonWarMachine({ reducedMotion }: { reducedMotion: boolean }) {
  const [mDiff, mNor, mRough] = useTexture([
    assetUrl('assets/textures/rusty_metal/diff.jpg'),
    assetUrl('assets/textures/rusty_metal/nor.jpg'),
    assetUrl('assets/textures/rusty_metal/rough.jpg'),
  ]);

  useEffect(() => {
    configurePBRSet(mDiff, mNor, mRough, 3, 3);
  }, [mDiff, mNor, mRough]);

  const hullGroupRef = useRef<THREE.Group | null>(null);
  const sensorRef = useRef<THREE.Mesh | null>(null);
  const eyeLightRef = useRef<THREE.PointLight | null>(null);

  const { armorMat, darkSteelMat, trimMat, flareTex } = useMemo(() => {
    const armor = new THREE.MeshStandardMaterial({
      color: '#464f59',
      map: mDiff,
      normalMap: mNor,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: mRough,
      roughness: 0.78,
      metalness: 0.58,
      envMapIntensity: 0.4,
    });
    const dark = new THREE.MeshStandardMaterial({
      color: '#1c2026',
      map: mDiff,
      roughnessMap: mRough,
      roughness: 0.96,
      metalness: 0.12,
      envMapIntensity: 0.18,
    });
    const trim = new THREE.MeshStandardMaterial({
      color: '#6b7582',
      metalness: 0.62,
      roughness: 0.72,
      envMapIntensity: 0.42,
    });

    // Soft horizontal cold-green optical flare texture (zero hard rectangle edges)
    const fc = document.createElement('canvas');
    fc.width = 256;
    fc.height = 64;
    const fCtx = fc.getContext('2d')!;
    const g = fCtx.createRadialGradient(128, 32, 2, 128, 32, 124);
    g.addColorStop(0, 'rgba(190, 255, 226, 0.92)');
    g.addColorStop(0.28, 'rgba(59, 232, 160, 0.45)');
    g.addColorStop(0.7, 'rgba(20, 140, 95, 0.12)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    fCtx.fillStyle = g;
    fCtx.fillRect(0, 0, 256, 64);
    const ft = new THREE.CanvasTexture(fc);

    return { armorMat: armor, darkSteelMat: dark, trimMat: trim, flareTex: ft };
  }, [mDiff, mNor, mRough]);

  useEffect(() => {
    return () => {
      armorMat.dispose();
      darkSteelMat.dispose();
      trimMat.dispose();
      flareTex.dispose();
    };
  }, [armorMat, darkSteelMat, trimMat, flareTex]);

  const baseX = 1.0;
  const baseZ = -102;
  const groundY = getTerrainHeight(baseX, baseZ) - 1.5;

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (hullGroupRef.current) {
      hullGroupRef.current.position.y = 30.5 + Math.sin(t * 0.42) * 0.65;
      hullGroupRef.current.rotation.z = Math.sin(t * 0.25) * 0.012;
    }
    if (sensorRef.current) {
      sensorRef.current.position.x = Math.sin(t * 0.55) * 3.0;
    }
    if (eyeLightRef.current) {
      eyeLightRef.current.intensity = 42 + Math.sin(t * 1.9) * 10;
    }
  });

  const legs: { x: number; z: number; rotZ: number; rotX: number }[] = [
    { x: -10.5, z: 7.5, rotZ: 0.22, rotX: -0.14 },
    { x: 10.5, z: 7.5, rotZ: -0.22, rotX: -0.14 },
    { x: -13.5, z: -7.5, rotZ: 0.26, rotX: 0.16 },
    { x: 13.5, z: -7.5, rotZ: -0.26, rotX: 0.16 },
  ];

  return (
    <group position={[baseX, groundY, baseZ]}>
      {/* Four articulated brutalist hydraulic siege legs */}
      {legs.map((leg, i) => (
        <group key={i} position={[leg.x, 15, leg.z]} rotation={[leg.rotX, 0, leg.rotZ]}>
          <mesh position={[0, 12.5, 0]} material={darkSteelMat} castShadow>
            <cylinderGeometry args={[3.4, 4.1, 6, 8]} />
          </mesh>
          <mesh position={[0, 3.8, 0]} material={armorMat} castShadow>
            <boxGeometry args={[4.4, 16.5, 5.0]} />
          </mesh>
          {/* Knee armor shield plate */}
          <mesh position={[0, -4.8, 2.2]} rotation={[0.25, 0, 0]} material={trimMat}>
            <boxGeometry args={[5.8, 6.2, 1.8]} />
          </mesh>
          <mesh position={[0, -5.2, 0.5]} material={darkSteelMat}>
            <boxGeometry args={[5.2, 5.2, 5.6]} />
          </mesh>
          {/* Lower pylon leg plunging into smoke */}
          <mesh position={[0, -13.5, -1.0]} rotation={[0.14, 0, 0]} material={armorMat}>
            <boxGeometry args={[3.6, 17, 4.2]} />
          </mesh>
          {/* Hydraulic chrome damper pistons */}
          <mesh position={[i % 2 === 0 ? -2.7 : 2.7, -3.5, 0]} material={trimMat}>
            <cylinderGeometry args={[0.55, 0.55, 21, 8]} />
          </mesh>
        </group>
      ))}

      {/* Main Superstructure Hull */}
      <group ref={hullGroupRef} position={[0, 30.5, 0]}>
        {/* Lower angled armored pelvis/chassis linking legs cleanly */}
        <mesh position={[0, -3.8, 0]} material={darkSteelMat} castShadow>
          <boxGeometry args={[24, 9.5, 20]} />
        </mesh>
        <mesh position={[0, -9.8, 1.2]} rotation={[0.16, 0, 0]} material={darkSteelMat}>
          <boxGeometry args={[14, 6.0, 11.8]} />
        </mesh>

        {/* Central multi-tiered sloped reactor carapace */}
        <mesh position={[0, 5.5, -0.5]} material={armorMat} castShadow>
          <boxGeometry args={[25, 13.5, 18.5]} />
        </mesh>
        <mesh position={[0, 12.2, 3.2]} rotation={[0.38, 0, 0]} material={trimMat} castShadow>
          <boxGeometry args={[18, 6.8, 12]} />
        </mesh>
        <mesh position={[0, 15.8, -1.8]} material={darkSteelMat}>
          <boxGeometry args={[12.5, 6.2, 12]} />
        </mesh>

        {/* Flanking angled shoulder bastions + tall dorsal fins */}
        {[-15.5, 15.5].map((sx) => (
          <group key={sx} position={[sx, 4.2, 1.2]} rotation={[0, 0, sx > 0 ? -0.09 : 0.09]}>
            <mesh material={armorMat} castShadow>
              <boxGeometry args={[7.8, 15.5, 17]} />
            </mesh>
            {/* Armored angled shoulder ridge */}
            <mesh position={[sx > 0 ? 1.4 : -1.4, 9.8, 0]} rotation={[0, 0, sx > 0 ? -0.35 : 0.35]} material={trimMat}>
              <boxGeometry args={[5.5, 4.2, 14]} />
            </mesh>
            {/* Tall jagged sensor/stabilizer blade */}
            <mesh position={[sx > 0 ? 1.8 : -1.8, 14.5, -3.5]} rotation={[-0.22, 0, sx > 0 ? -0.14 : 0.14]} material={darkSteelMat}>
              <boxGeometry args={[1.4, 16.5, 6.2]} />
            </mesh>
          </group>
        ))}

        {/* Dorsal exhaust stacks & jagged antenna masts */}
        {[-6.2, 6.2].map((cx) => (
          <group key={cx} position={[cx, 18.2, -5.8]} rotation={[-0.14, 0, 0]}>
            <mesh material={darkSteelMat}>
              <cylinderGeometry args={[1.8, 2.5, 11.5, 8]} />
            </mesh>
            <mesh position={[0, 6.2, 0]} material={trimMat}>
              <cylinderGeometry args={[2.1, 1.9, 1.2, 8]} />
            </mesh>
          </group>
        ))}
        <mesh position={[-3.2, 24.5, -2.2]} material={trimMat}>
          <cylinderGeometry args={[0.16, 0.28, 16, 6]} />
        </mesh>
        <mesh position={[1.4, 22.8, -3.4]} material={trimMat}>
          <cylinderGeometry args={[0.12, 0.22, 12, 6]} />
        </mesh>

        {/* Recessed Armored Brow Visor */}
        <mesh position={[0, 3.6, 8.6]} material={darkSteelMat}>
          <boxGeometry args={[16.8, 5.2, 3.2]} />
        </mesh>
        {/* Top visor bevel */}
        <mesh position={[0, 6.2, 9.6]} rotation={[0.45, 0, 0]} material={trimMat}>
          <boxGeometry args={[17.2, 1.6, 2.6]} />
        </mesh>

        {/* Cold-green energy reactor slit (the lone cold-green accent!) */}
        <mesh position={[0, 3.6, 10.3]}>
          <boxGeometry args={[12.8, 1.05, 0.28]} />
          <meshBasicMaterial color="#3be8a0" toneMapped={false} />
        </mesh>

        {/* Scanning optical lens core */}
        <mesh ref={sensorRef} position={[0, 3.6, 10.52]}>
          <boxGeometry args={[2.1, 1.45, 0.24]} />
          <meshBasicMaterial color="#c8ffe8" toneMapped={false} />
        </mesh>

        {/* Soft horizontal optical visor flare (fades smoothly to zero at edges) */}
        <mesh position={[0, 3.6, 10.7]}>
          <planeGeometry args={[28, 6.2]} />
          <meshBasicMaterial
            map={flareTex}
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        {/* Subtle downward steel-green rim light across chest & upper legs */}
        <pointLight
          ref={eyeLightRef}
          position={[0, 3.6, 15.5]}
          color="#3be8a0"
          intensity={55}
          distance={78}
          decay={2}
        />
        {/* Cool storm crown light so upper shoulder armor plates gleam */}
        <pointLight position={[0, 28, 10]} color="#9cb7d4" intensity={45} distance={65} decay={2} />
      </group>
    </group>
  );
}
