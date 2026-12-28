import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { SKILL_CORES, SkillCoreSpec } from '../data/skillsData';
import { configurePBRSet, getTerrainHeight } from './battlefieldMath';
import { assetUrl } from '../utils/assetUrl';

interface SkillsCoresProps {
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  reducedMotion: boolean;
}

const ARRAY_X = 7.6;
const ARRAY_Z = -31.0;
// Face the semicircular reactor cleanly toward Stop 03 camera at [-4.2, 5.8, -15.5]
const ARRAY_ROT_Y = Math.atan2(-4.2 - ARRAY_X, -15.5 - ARRAY_Z);

/** Generates a crisp worn steel plaque nameplate for each reactor pedestal */
function createPlaqueTexture(label: string, index: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 112;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#121519';
  ctx.fillRect(0, 0, 512, 112);

  ctx.strokeStyle = 'rgba(59, 232, 160, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 96);

  ctx.fillStyle = '#3be8a0';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`CORE_0${index + 1}`, 256, 40);

  ctx.fillStyle = '#f2f4f6';
  ctx.font = '700 34px Oswald, sans-serif';
  ctx.fillText(label, 256, 84);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Section 3 (Skills) 3D set-piece: 5 brutalist containment pedestals holding
 * pulsing cold-green energy cores for Python/FastAPI, LangChain, MongoDB, React, and Angular.
 */
export function SkillsCores({ selectedSkillId, onSelectSkill, reducedMotion }: SkillsCoresProps) {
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

  const { concreteMat, metalMat, darkMetalMat, plaques } = useMemo(() => {
    const conc = new THREE.MeshStandardMaterial({
      color: '#4e5258',
      map: cDiff,
      normalMap: cNor,
      roughnessMap: cRough,
      roughness: 0.92,
      metalness: 0.06,
      envMapIntensity: 0.42,
    });
    const met = new THREE.MeshStandardMaterial({
      color: '#4f4b48',
      map: mDiff,
      normalMap: mNor,
      roughnessMap: mRough,
      roughness: 0.68,
      metalness: 0.72,
      envMapIntensity: 0.48,
    });
    const dMet = new THREE.MeshStandardMaterial({
      color: '#20242a',
      map: mDiff,
      roughnessMap: mRough,
      roughness: 0.76,
      metalness: 0.64,
      envMapIntensity: 0.42,
    });
    const pTex = SKILL_CORES.map((s, idx) => createPlaqueTexture(s.shortLabel, idx));
    return { concreteMat: conc, metalMat: met, darkMetalMat: dMet, plaques: pTex };
  }, [cDiff, cNor, cRough, mDiff, mNor, mRough]);

  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const innerRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const coreRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lightRefs = useRef<(THREE.PointLight | null)[]>([]);

  useEffect(() => {
    return () => {
      concreteMat.dispose();
      metalMat.dispose();
      darkMetalMat.dispose();
      plaques.forEach((p) => p.dispose());
    };
  }, [concreteMat, metalMat, darkMetalMat, plaques]);

  const groundY = getTerrainHeight(ARRAY_X, ARRAY_Z);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    SKILL_CORES.forEach((spec, idx) => {
      const isSelected = spec.id === selectedSkillId;
      const speedMult = isSelected ? 2.1 : 0.75;
      const outer = ringRefs.current[idx];
      const inner = innerRingRefs.current[idx];
      const core = coreRefs.current[idx];
      const light = lightRefs.current[idx];

      if (!reducedMotion) {
        if (outer) {
          outer.rotation.y = t * 0.9 * speedMult + idx;
          outer.rotation.x = Math.sin(t * 0.8 + idx) * 0.25;
        }
        if (inner) {
          inner.rotation.z = -t * 1.3 * speedMult + idx * 0.8;
        }
        if (core) {
          const baseY = 1.15 + spec.height * 0.44;
          core.position.y = baseY + Math.sin(t * 2.2 + idx * 1.3) * 0.08;
        }
      }
      if (light) {
        light.intensity = isSelected
          ? 28 + Math.sin(t * 4.5) * 4
          : 12 + Math.sin(t * 1.8 + idx) * 2;
      }
    });
  });

  return (
    <group position={[ARRAY_X, groundY - 0.12, ARRAY_Z]} rotation={[0, ARRAY_ROT_Y, 0]}>
      {/* Sunken heavy concrete semicircular reactor foundation — plunges deeply into uneven terrain & fissure edge */}
      <mesh position={[0, -1.28, 0.25]} material={concreteMat} receiveShadow castShadow>
        <cylinderGeometry args={[6.7, 7.2, 2.8, 12]} />
      </mesh>
      <mesh position={[0, 0.14, 0.25]} material={darkMetalMat} receiveShadow>
        <cylinderGeometry args={[6.05, 6.3, 0.18, 12]} />
      </mesh>

      {/* Subtle central junction relay ring connecting all 5 power conduits */}
      <mesh position={[0, 0.23, 1.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.92, 32]} />
        <meshBasicMaterial color="#3be8a0" transparent opacity={0.75} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>

      {SKILL_CORES.map((spec, idx) => {
        const [ox, oz] = spec.arcOffset;
        const isSelected = spec.id === selectedSkillId;
        const coreColor = isSelected ? '#ff9442' : '#3be8a0';
        const innerColor = isSelected ? '#ffe0b5' : '#b2ffe0';
        const plasmaH = spec.height * 0.62;

        // Ground conduit line from pedestal toward central junction
        const dx = 0 - ox;
        const dz = 1.65 - oz;
        const len = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);

        return (
          <group key={spec.id}>
            {/* Recessed glowing floor conduit */}
            <mesh position={[ox + dx * 0.5, 0.22, oz + dz * 0.5]} rotation={[0, angle, 0]}>
              <boxGeometry args={[0.12, 0.05, len]} />
              <meshBasicMaterial color={coreColor} transparent opacity={isSelected ? 0.95 : 0.48} toneMapped={false} />
            </mesh>

            {/* Interactive Pedestal Assembly */}
            <group
              position={[ox, 0.18, oz]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectSkill(spec.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              {/* Armored concrete footing */}
              <mesh position={[0, 0.42, 0]} material={concreteMat} castShadow receiveShadow>
                <cylinderGeometry args={[0.92, 1.15, 0.84, 8]} />
              </mesh>
              {/* Steel lower collar */}
              <mesh position={[0, 0.9, 0]} material={darkMetalMat} castShadow>
                <cylinderGeometry args={[0.78, 0.88, 0.22, 8]} />
              </mesh>

              {/* Engraved steel plaque facing forward toward Stop 03 camera (self-lit for readability) */}
              <mesh position={[0, 0.6, 1.05]} rotation={[-0.28, 0, 0]}>
                <planeGeometry args={[1.72, 0.38]} />
                <meshBasicMaterial map={plaques[idx]} toneMapped={false} />
              </mesh>

              {/* Three heavy vertical steel containment ribs */}
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, ri) => (
                <mesh
                  key={ri}
                  position={[Math.sin(ang) * 0.68, 1.0 + plasmaH * 0.55, Math.cos(ang) * 0.68]}
                  rotation={[0, ang, 0]}
                  material={metalMat}
                  castShadow
                >
                  <boxGeometry args={[0.14, plasmaH + 0.45, 0.22]} />
                </mesh>
              ))}

              {/* Upper heavy reactor cap housing */}
              <mesh position={[0, 1.2 + plasmaH, 0]} material={darkMetalMat} castShadow>
                <cylinderGeometry args={[0.84, 0.72, 0.36, 8]} />
              </mesh>

              {/* Glowing translucent containment plasma core */}
              <mesh
                ref={(el) => {
                  coreRefs.current[idx] = el;
                }}
                position={[0, 1.15 + spec.height * 0.44, 0]}
              >
                <cylinderGeometry args={[0.38, 0.38, plasmaH * 0.82, 18]} />
                <meshBasicMaterial
                  color={coreColor}
                  transparent
                  opacity={isSelected ? 0.95 : 0.76}
                  toneMapped={false}
                />
              </mesh>

              {/* Inner incandescent filament */}
              <mesh position={[0, 1.1 + plasmaH * 0.5, 0]}>
                <cylinderGeometry args={[0.14, 0.14, plasmaH * 0.88, 12]} />
                <meshBasicMaterial color={innerColor} toneMapped={false} />
              </mesh>

              {/* Rotating outer containment ring */}
              <mesh
                ref={(el) => {
                  ringRefs.current[idx] = el;
                }}
                position={[0, 1.1 + plasmaH * 0.5, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={metalMat}
              >
                <torusGeometry args={[0.92, 0.045, 8, 28]} />
              </mesh>

              {/* Counter-rotating glowing energy gyro ring */}
              <mesh
                ref={(el) => {
                  innerRingRefs.current[idx] = el;
                }}
                position={[0, 1.1 + plasmaH * 0.5, 0]}
                rotation={[Math.PI / 2.2, 0.4, 0]}
              >
                <torusGeometry args={[0.64, 0.03, 8, 28]} />
                <meshBasicMaterial color={coreColor} toneMapped={false} />
              </mesh>

              {/* Core illumination light */}
              <pointLight
                ref={(el) => {
                  lightRefs.current[idx] = el;
                }}
                position={[0, 1.3 + plasmaH * 0.55, 0.4]}
                color={coreColor}
                intensity={isSelected ? 28 : 12}
                distance={14}
                decay={2}
              />
            </group>
          </group>
        );
      })}
    </group>
  );
}
