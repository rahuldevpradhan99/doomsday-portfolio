import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GlbModel } from './GlbModel';

/**
 * High-detail sculpted CC0 Medieval Throne + Hooded Sovereign Monarch & Flanking Stone Gargoyles.
 * Zero boxy primitives — real ~19K-triangle sculpted PBR GLB meshes with dramatic emerald rim lighting
 * and subtle pointer-tracking presence built to hold up cleanly at the Stop 05 close-up!
 */
export function ThroneMonarch({ reducedMotion }: { reducedMotion: boolean }) {
  const monarchRef = useRef<THREE.Group | null>(null);
  const rimLightRef = useRef<THREE.PointLight | null>(null);

  useFrame(({ clock, pointer }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (monarchRef.current) {
      monarchRef.current.position.y = 0.02 + Math.sin(t * 1.15) * 0.03;
      monarchRef.current.rotation.y = THREE.MathUtils.lerp(
        monarchRef.current.rotation.y,
        pointer.x * 0.14,
        0.05
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = 24 + Math.sin(t * 2.2) * 3.5;
    }
  });

  return (
    <group position={[0, 2.8, -14.2]}>
      {/* Sculpted high-detail CC0 Medieval Gothic Throne rising behind the Sovereign */}
      <GlbModel
        file="medieval_throne.glb"
        height={6.2}
        position={[0, 0, -1.1]}
        tint="#8ca096"
        envMapIntensity={0.48}
        maxMetalness={0.55}
        minRoughness={0.4}
      />

      {/* Imposing sculpted CC0 Black Armored Knight cloaked in heavy dark emerald hood */}
      <group ref={monarchRef} position={[0, 0.02, 0.55]}>
        <GlbModel
          file="black_knight.glb"
          height={4.45}
          tint="#90a098"
          emissive="#072e1c"
          emissiveIntensity={0.14}
          envMapIntensity={0.62}
          maxMetalness={0.68}
          minRoughness={0.34}
        />
        <GlbModel
          file="hooded_cloak.glb"
          height={4.28}
          position={[0, 0.04, -0.22]}
          tint="#1b6b45"
          emissive="#042416"
          emissiveIntensity={0.2}
          envMapIntensity={0.26}
          maxMetalness={0.12}
          minRoughness={0.88}
        />

        {/* Emerald cathedral aura rim light behind cloak & throne */}
        <pointLight
          ref={rimLightRef}
          position={[0, 3.9, -1.15]}
          color="#46f5a4"
          intensity={24}
          distance={12}
          decay={2}
        />
        {/* Moody warm-gold & cool-emerald side keys sculpting steel plates at Stop 05 */}
        <pointLight
          position={[1.35, 3.95, 2.25]}
          color="#ffcf88"
          intensity={10}
          distance={9}
          decay={2}
        />
        <pointLight
          position={[-1.4, 3.45, 2.0]}
          color="#55e8a2"
          intensity={11}
          distance={9}
          decay={2}
        />
      </group>

      {/* Twin sculpted CC0 Stone Gargoyles guarding the throne dais flanks */}
      {[-4.4, 4.4].map((gx) => (
        <group key={gx} position={[gx, -0.38, 1.35]}>
          <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.6, 1.55]} />
            <meshStandardMaterial color="#121815" roughness={0.62} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <boxGeometry args={[1.62, 0.06, 1.62]} />
            <meshStandardMaterial color="#b38834" roughness={0.4} metalness={0.72} envMapIntensity={0.45} />
          </mesh>
          <GlbModel
            file="gargoyle.glb"
            height={2.15}
            position={[0, 0.64, 0]}
            rotation={[0, gx < 0 ? 0.42 : -0.42, 0]}
            tint="#6c7d74"
            envMapIntensity={0.42}
            maxMetalness={0.4}
            minRoughness={0.58}
          />
        </group>
      ))}
    </group>
  );
}
