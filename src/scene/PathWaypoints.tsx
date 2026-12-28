import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getTerrainHeight } from './battlefieldMath';
import { CAMERA_STOPS } from './cameraPath';

/**
 * Lightweight Phase 2 ground markers showing where the upcoming 3D sections
 * (About Command Post, Skills Cores, Projects War-Table, Contact Beacon)
 * will be built along the flight path. Replaced section-by-section in Phases 3-6.
 */
export function PathWaypoints({ reducedMotion }: { reducedMotion: boolean }) {
  const markers = useMemo(
    () =>
      CAMERA_STOPS.filter((s) => s.id === 'contact').map((stop) => {
        const [x, z] = stop.anchorXZ;
        const y = getTerrainHeight(x, z) + 0.18;
        return { ...stop, x, y, z };
      }),
    []
  );

  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    ringRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.rotation.z = t * (i % 2 === 0 ? 0.4 : -0.4);
      const s = 1 + Math.sin(t * 1.6 + i) * 0.06;
      mesh.scale.set(s, s, 1);
    });
  });

  return (
    <group>
      {markers.map((m, i) => (
        <group key={m.id} position={[m.x, m.y, m.z]}>
          {/* Outer ground ring anchor */}
          <mesh
            ref={(el) => {
              ringRefs.current[i] = el;
            }}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[2.1, 2.38, 40]} />
            <meshBasicMaterial
              color={m.accent}
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>

          {/* Inner subtle pad glow */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
            <circleGeometry args={[1.9, 32]} />
            <meshBasicMaterial
              color={m.accent}
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Thin vertical sightline pylon */}
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 6.4, 8]} />
            <meshBasicMaterial
              color={m.accent}
              transparent
              opacity={0.55}
              toneMapped={false}
            />
          </mesh>

          {/* Ground bounce light */}
          <pointLight color={m.accent} intensity={14} distance={16} decay={2} position={[0, 1.5, 0]} />
        </group>
      ))}
    </group>
  );
}
