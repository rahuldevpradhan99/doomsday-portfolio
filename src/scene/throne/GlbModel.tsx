import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { assetUrl } from '../../utils/assetUrl';

interface GlbModelProps {
  /** Filename inside public/assets/models/ (e.g. 'black_knight.glb') */
  file: string;
  /** Target world height in scene units (uniformly scaled & bottom-grounded at y=0) */
  height?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Optional subtle color tint multiplied over original base map */
  tint?: string;
  /** Optional emissive glow tint (e.g. selected pod or eye bounce) */
  emissive?: string;
  emissiveIntensity?: number;
  /** Keep envMapIntensity tame so Bloom never blows out grazing highlights */
  envMapIntensity?: number;
  /** Force lower metalness / higher roughness floor for clean cinematic shading */
  maxMetalness?: number;
  minRoughness?: number;
  /** Center X/Z and place min.y strictly at 0 (set false to float at exact center) */
  ground?: boolean;
}

/**
 * Reusable loader for CC0 GLB sculptures with automatic unit-height normalization,
 * shadow flags, safe material cloning, and HDR Bloom sparkle protection.
 */
export function GlbModel({
  file,
  height = 2.0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  tint,
  emissive,
  emissiveIntensity = 0,
  envMapIntensity = 0.5,
  maxMetalness = 0.65,
  minRoughness = 0.34,
  ground = true,
}: GlbModelProps) {
  const url = assetUrl(`assets/models/${file}`);
  const { scene } = useGLTF(url);

  const { cloned, scale, offset } = useMemo(() => {
    const copy = scene.clone(true);
    const box = new THREE.Box3().setFromObject(copy);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const s = size.y > 0.0001 ? height / size.y : 1;
    const off: [number, number, number] = [
      -center.x * s,
      ground ? -box.min.y * s : -center.y * s,
      -center.z * s,
    ];

    const tintCol = tint ? new THREE.Color(tint) : null;
    const emCol = emissive ? new THREE.Color(emissive) : null;

    copy.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;

      const patchMat = (m: THREE.Material) => {
        const clonedMat = m.clone();
        if (clonedMat instanceof THREE.MeshStandardMaterial) {
          if (tintCol) clonedMat.color.multiply(tintCol);
          if (emCol && emissiveIntensity > 0) {
            clonedMat.emissive.copy(emCol);
            clonedMat.emissiveIntensity = emissiveIntensity;
          }
          clonedMat.envMapIntensity = envMapIntensity;
          clonedMat.metalness = Math.min(clonedMat.metalness, maxMetalness);
          clonedMat.roughness = Math.max(clonedMat.roughness, minRoughness);
        }
        return clonedMat;
      };

      if (Array.isArray(child.material)) {
        child.material = child.material.map(patchMat);
      } else if (child.material) {
        child.material = patchMat(child.material);
      }
    });

    return { cloned: copy, scale: s, offset: off };
  }, [scene, height, tint, emissive, emissiveIntensity, envMapIntensity, maxMetalness, minRoughness, ground]);

  useEffect(() => {
    return () => {
      cloned.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => m?.dispose());
      });
    };
  }, [cloned]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={cloned} scale={scale} position={offset} />
    </group>
  );
}
