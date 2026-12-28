import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { configurePBRSet, getTerrainHeight } from './battlefieldMath';
import { assetUrl } from '../utils/assetUrl';

/** Generates an original worn amber field-terminal screen texture (zero franchise motifs) */
function createTerminalScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0c0b09';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(255, 140, 58, 0.06)';
  for (let y = 0; y < 256; y += 4) ctx.fillRect(0, y, 512, 1);

  // Border frame
  ctx.strokeStyle = 'rgba(232, 100, 32, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = '#ff9c4d';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('CMD_POST // NODE_02 — ONLINE', 30, 48);

  ctx.fillStyle = '#3be8a0';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('● BACKEND: HEALTHY   ● AI_PIPE: READY', 30, 74);

  // Mini topology boxes & waveform bars
  ctx.strokeStyle = 'rgba(255, 156, 77, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 98, 110, 48);
  ctx.strokeRect(198, 98, 110, 48);
  ctx.strokeRect(364, 98, 110, 48);
  ctx.beginPath();
  ctx.moveTo(142, 122);
  ctx.lineTo(198, 122);
  ctx.moveTo(308, 122);
  ctx.lineTo(364, 122);
  ctx.stroke();

  ctx.fillStyle = '#d4dae0';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText('API GW', 60, 127);
  ctx.fillText('WORKERS', 224, 127);
  ctx.fillText('RAG / LLM', 382, 127);

  // Signal waveform bars
  for (let i = 0; i < 28; i++) {
    const h = 14 + Math.abs(Math.sin(i * 0.75)) * 42;
    ctx.fillStyle = i > 20 ? '#3be8a0' : '#e86420';
    ctx.fillRect(32 + i * 16, 224 - h, 9, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const POST_X = -8.2;
const POST_Z = -9.5;
// Angle bunker entrance warmly toward Stop 02 camera at [3.2, 4.5, 4.8]
const POST_ROT_Y = Math.atan2(3.2 - POST_X, 4.8 - POST_Z);

/**
 * Section 2 (About) 3D set-piece: a battered, half-collapsed reinforced concrete
 * command post bunker with sandbag barricades, tactical field console, warm work
 * lamp, generator with cold-green status LED, and a snapped rooftop antenna mast.
 */
export function CommandPost({ reducedMotion }: { reducedMotion: boolean }) {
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

  const { concreteMat, darkConcreteMat, metalMat, sandbagMat, screenTex } = useMemo(() => {
    const conc = new THREE.MeshStandardMaterial({
      color: '#5a5d62',
      map: cDiff,
      normalMap: cNor,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: cRough,
      roughness: 0.9,
      metalness: 0.06,
      envMapIntensity: 0.45,
    });
    const dConc = new THREE.MeshStandardMaterial({
      color: '#3c3f44',
      map: cDiff,
      normalMap: cNor,
      roughnessMap: cRough,
      roughness: 0.94,
      metalness: 0.05,
      envMapIntensity: 0.4,
    });
    const met = new THREE.MeshStandardMaterial({
      color: '#5a4f48',
      map: mDiff,
      normalMap: mNor,
      roughnessMap: mRough,
      roughness: 0.68,
      metalness: 0.72,
      envMapIntensity: 0.5,
    });
    const bag = new THREE.MeshStandardMaterial({
      color: '#4e483f',
      roughness: 0.96,
      metalness: 0.02,
      envMapIntensity: 0.35,
    });
    return {
      concreteMat: conc,
      darkConcreteMat: dConc,
      metalMat: met,
      sandbagMat: bag,
      screenTex: createTerminalScreenTexture(),
    };
  }, [cDiff, cNor, cRough, mDiff, mNor, mRough]);

  const lampRef = useRef<THREE.PointLight | null>(null);
  const beaconMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  useEffect(() => {
    return () => {
      concreteMat.dispose();
      darkConcreteMat.dispose();
      metalMat.dispose();
      sandbagMat.dispose();
      screenTex.dispose();
    };
  }, [concreteMat, darkConcreteMat, metalMat, sandbagMat, screenTex]);

  const groundY = getTerrainHeight(POST_X, POST_Z);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (lampRef.current) {
      lampRef.current.intensity = 22 + Math.sin(t * 8.2) * 2.2 + Math.sin(t * 17.5) * 1.1;
    }
    if (beaconMatRef.current) {
      beaconMatRef.current.opacity = Math.sin(t * 2.4) > 0.35 ? 1 : 0.18;
    }
  });

  // Sandbag rows along the bunker mouth
  const sandbags: [number, number, number, number][] = [
    [-2.4, 0.28, 2.35, 0.08],
    [-1.4, 0.28, 2.52, -0.05],
    [-1.95, 0.62, 2.42, 0.12],
    [1.3, 0.28, 2.5, 0.06],
    [2.3, 0.28, 2.32, -0.1],
    [1.82, 0.62, 2.38, -0.08],
  ];

  return (
    <group position={[POST_X, groundY - 0.15, POST_Z]} rotation={[0, POST_ROT_Y, 0]}>
      {/* Sunken reinforced concrete foundation plinth (zero floating corners!) */}
      <mesh position={[0, -0.55, 0]} material={darkConcreteMat} receiveShadow castShadow>
        <boxGeometry args={[7.4, 1.5, 5.8]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={concreteMat} receiveShadow>
        <boxGeometry args={[6.6, 0.18, 5.0]} />
      </mesh>

      {/* Thick battered rear retaining wall */}
      <mesh position={[0, 1.85, -2.05]} rotation={[0.08, 0, 0]} material={concreteMat} castShadow receiveShadow>
        <boxGeometry args={[6.4, 3.4, 0.72]} />
      </mesh>

      {/* Left & Right damaged cheek blast walls */}
      <mesh position={[-2.95, 1.65, -0.15]} rotation={[0, 0, -0.06]} material={concreteMat} castShadow receiveShadow>
        <boxGeometry args={[0.68, 3.05, 4.1]} />
      </mesh>
      <mesh position={[2.95, 1.35, -0.35]} rotation={[0, 0, 0.09]} material={darkConcreteMat} castShadow receiveShadow>
        <boxGeometry args={[0.68, 2.45, 3.7]} />
      </mesh>

      {/* Front low blast parapet left & right */}
      <mesh position={[-2.05, 0.85, 1.78]} material={darkConcreteMat} castShadow receiveShadow>
        <boxGeometry args={[2.1, 1.3, 0.56]} />
      </mesh>
      <mesh position={[2.05, 0.72, 1.78]} rotation={[0, -0.08, 0.04]} material={darkConcreteMat} castShadow receiveShadow>
        <boxGeometry args={[2.0, 1.05, 0.56]} />
      </mesh>

      {/* Partially collapsed heavy blast roof slab leaning on steel struts */}
      <mesh position={[-0.25, 3.25, -0.35]} rotation={[0.16, 0.04, -0.11]} material={darkConcreteMat} castShadow receiveShadow>
        <boxGeometry args={[6.9, 0.48, 4.8]} />
      </mesh>

      {/* Exposed support steel I-beams & broken rebar poking from roof edge */}
      {[-2.2, 2.1].map((bx, idx) => (
        <mesh key={bx} position={[bx, 2.1, 1.35]} rotation={[idx === 0 ? 0.06 : -0.1, 0, idx === 0 ? 0.04 : -0.08]} material={metalMat} castShadow>
          <boxGeometry args={[0.24, 3.6, 0.24]} />
        </mesh>
      ))}
      {[-1.5, -0.6, 1.4, 2.4].map((rx, idx) => (
        <mesh
          key={rx}
          position={[rx, 3.65, 1.65]}
          rotation={[0.45 + idx * 0.1, 0.2, (idx - 1.5) * 0.18]}
          material={metalMat}
        >
          <boxGeometry args={[0.09, 1.8 + (idx % 2) * 0.7, 0.09]} />
        </mesh>
      ))}

      {/* Stacked sandbag barricade out front */}
      {sandbags.map(([sx, sy, sz, rot], idx) => (
        <mesh key={idx} position={[sx, sy, sz]} rotation={[0, rot, 0]} material={sandbagMat} castShadow receiveShadow>
          <boxGeometry args={[0.98, 0.34, 0.52]} />
        </mesh>
      ))}

      {/* Interior steel command desk & glowing tactical monitor */}
      <group position={[-0.3, 0.28, -0.45]}>
        {/* Desk slab */}
        <mesh position={[0, 0.85, 0]} material={metalMat} castShadow receiveShadow>
          <boxGeometry args={[3.1, 0.12, 1.15]} />
        </mesh>
        {/* Desk legs */}
        {[-1.35, 1.35].map((lx) => (
          <mesh key={lx} position={[lx, 0.42, 0]} material={metalMat} castShadow>
            <boxGeometry args={[0.14, 0.84, 0.95]} />
          </mesh>
        ))}

        {/* Rugged tactical CRT/display housing angled slightly toward camera */}
        <group position={[-0.25, 1.42, -0.18]} rotation={[-0.08, 0.18, 0]}>
          <mesh material={metalMat} castShadow>
            <boxGeometry args={[1.95, 1.05, 0.34]} />
          </mesh>
          <mesh position={[0, 0, 0.18]}>
            <planeGeometry args={[1.76, 0.88]} />
            <meshBasicMaterial map={screenTex} toneMapped={false} />
          </mesh>
        </group>

        {/* Secondary tilted diagnostic tablet */}
        <group position={[1.05, 1.15, 0.1]} rotation={[-0.45, -0.28, 0]}>
          <mesh material={metalMat}>
            <boxGeometry args={[0.68, 0.45, 0.08]} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[0.58, 0.36]} />
            <meshBasicMaterial color="#e86420" transparent opacity={0.8} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Field battery/generator crate with ONE cold-green status LED */}
      <group position={[1.75, 0.28, -0.95]} rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.48, 0]} material={metalMat} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.96, 0.72]} />
        </mesh>
        <mesh position={[-0.26, 0.74, 0.37]}>
          <boxGeometry args={[0.16, 0.08, 0.04]} />
          <meshBasicMaterial color="#3be8a0" toneMapped={false} />
        </mesh>
      </group>

      {/* Cracked supply crate on left side */}
      <mesh position={[-2.05, 0.65, -1.05]} rotation={[0, 0.28, 0]} material={metalMat} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.74, 0.88]} />
      </mesh>

      {/* Hanging warm tactical work lamp inside shelter roof */}
      <mesh position={[0, 2.75, 0.2]} material={metalMat}>
        <cylinderGeometry args={[0.04, 0.04, 0.55, 6]} />
      </mesh>
      <mesh position={[0, 2.46, 0.2]}>
        <sphereGeometry args={[0.14, 12, 10]} />
        <meshBasicMaterial color="#ffbc75" toneMapped={false} />
      </mesh>
      <pointLight
        ref={lampRef}
        position={[0, 2.35, 0.35]}
        color="#ff9a42"
        intensity={22}
        distance={16}
        decay={2}
      />

      {/* Bent rooftop field comms antenna mast with blinking amber warning tip */}
      <group position={[2.25, 3.35, -1.3]} rotation={[0.08, 0, -0.18]}>
        <mesh position={[0, 2.2, 0]} material={metalMat} castShadow>
          <cylinderGeometry args={[0.05, 0.11, 4.4, 8]} />
        </mesh>
        <mesh position={[0, 3.8, 0]} rotation={[0, 0, Math.PI / 2]} material={metalMat}>
          <cylinderGeometry args={[0.03, 0.03, 1.3, 6]} />
        </mesh>
        <mesh position={[0, 4.48, 0]}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshBasicMaterial ref={beaconMatRef} color="#ff8c3a" transparent opacity={0.9} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
