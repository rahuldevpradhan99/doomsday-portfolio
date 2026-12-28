import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { configurePBRSet, createRng, getTerrainHeight } from './battlefieldMath';
import { assetUrl } from '../utils/assetUrl';

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  tiltX: number;
  tiltZ: number;
  rotY: number;
  layer: 0 | 1 | 2;
  hasFire: boolean;
  rebarCount: number;
}

/** Realistic high-resolution shattered skyscraper facade (no solid red squares!) */
function createRuinedWindowTexture(seed: number) {
  const rng = createRng(seed);
  const w = 512;
  const h = 1024;

  // Emissive map: soft glowing interior fire gradients (no cold-green distraction here!)
  const ec = document.createElement('canvas');
  ec.width = w;
  ec.height = h;
  const eCtx = ec.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Facade albedo/window recess map
  const fc = document.createElement('canvas');
  fc.width = w;
  fc.height = h;
  const fCtx = fc.getContext('2d')!;
  fCtx.fillStyle = '#8b9096';
  fCtx.fillRect(0, 0, w, h);

  const cols = 10;
  const rows = 26;
  const cellW = w / cols;
  const cellH = h / rows;
  const padX = 7;
  const padY = 6;

  // Vertical rain & soot weathering streaks across concrete piers
  for (let i = 0; i < 42; i++) {
    const sx = rng() * w;
    const sw = 8 + rng() * 24;
    const sg = fCtx.createLinearGradient(0, rng() * 300, 0, h);
    sg.addColorStop(0, 'rgba(14, 15, 18, 0.45)');
    sg.addColorStop(1, 'rgba(14, 15, 18, 0.08)');
    fCtx.fillStyle = sg;
    fCtx.fillRect(sx, 0, sw, h);
  }

  for (let r = 0; r < rows; r++) {
    // Structural floor slab grime shadow
    fCtx.fillStyle = 'rgba(12, 13, 15, 0.42)';
    fCtx.fillRect(0, r * cellH, w, 5);

    for (let col = 0; col < cols; col++) {
      const wx = col * cellW + padX;
      const wy = r * cellH + padY;
      const ww = cellW - padX * 2;
      const wh = cellH - padY * 2;

      const roll = rng();
      if (roll > 0.08) {
        const shade = 14 + Math.floor(rng() * 22);
        fCtx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
        fCtx.fillRect(wx, wy, ww, wh);

        // Delicate shattered glass corner shards
        if (rng() > 0.65) {
          fCtx.fillStyle = 'rgba(140, 158, 178, 0.14)';
          fCtx.beginPath();
          fCtx.moveTo(wx, wy);
          fCtx.lineTo(wx + ww * 0.6, wy);
          fCtx.lineTo(wx, wy + wh * 0.7);
          fCtx.closePath();
          fCtx.fill();
        }
      }

      // Sparse organic interior fire glow (radial gradient, NOT flat painted red box)
      if (roll > 0.945 && r > 3 && r < rows - 2) {
        const g = eCtx.createRadialGradient(wx + ww * 0.5, wy + wh * 0.7, 2, wx + ww * 0.5, wy + wh * 0.65, ww * 0.85);
        g.addColorStop(0, 'rgba(255, 185, 85, 0.95)');
        g.addColorStop(0.45, 'rgba(235, 92, 22, 0.68)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        eCtx.fillStyle = g;
        eCtx.fillRect(wx, wy, ww, wh);

        // Black soot plume rising above burned window
        const soot = fCtx.createLinearGradient(0, wy, 0, Math.max(0, wy - cellH * 2.2));
        soot.addColorStop(0, 'rgba(8, 8, 9, 0.85)');
        soot.addColorStop(1, 'rgba(8, 8, 9, 0)');
        fCtx.fillStyle = soot;
        fCtx.fillRect(wx - 4, Math.max(0, wy - cellH * 2.2), ww + 8, cellH * 2.2);
      }
    }
  }

  const emTex = new THREE.CanvasTexture(ec);
  emTex.colorSpace = THREE.SRGBColorSpace;
  const facadeTex = new THREE.CanvasTexture(fc);
  facadeTex.colorSpace = THREE.SRGBColorSpace;
  return { emTex, facadeTex };
}

/** Three parallax depth layers framing the avenue toward the War Machine */
const BUILDING_SPECS: BuildingSpec[] = [
  // LAYER 0: Near-Midground Flanking Ruins — jagged tops visible inside frame!
  { x: -18.5, z: -13, w: 7.8, d: 8.2, h: 17.5, tiltX: 0.05, tiltZ: -0.1, rotY: 0.28, layer: 0, hasFire: true, rebarCount: 10 },
  { x: 19.2, z: -16, w: 8.4, d: 7.8, h: 19.5, tiltX: 0.04, tiltZ: 0.11, rotY: -0.34, layer: 0, hasFire: true, rebarCount: 9 },
  { x: -29.0, z: -26, w: 9.8, d: 9.0, h: 29, tiltX: -0.05, tiltZ: -0.07, rotY: 0.42, layer: 0, hasFire: false, rebarCount: 8 },
  { x: 28.5, z: -28, w: 9.4, d: 9.5, h: 27, tiltX: 0.06, tiltZ: 0.08, rotY: -0.22, layer: 0, hasFire: true, rebarCount: 8 },

  // LAYER 1: Midground Shattered Skyline
  { x: -38, z: -48, w: 12, d: 11, h: 42, tiltX: 0.03, tiltZ: -0.09, rotY: 0.3, layer: 1, hasFire: true, rebarCount: 6 },
  { x: -21, z: -56, w: 10, d: 9.5, h: 36, tiltX: -0.05, tiltZ: 0.08, rotY: -0.25, layer: 1, hasFire: false, rebarCount: 6 },
  { x: 21.5, z: -52, w: 10.5, d: 10, h: 40, tiltX: 0.05, tiltZ: -0.07, rotY: 0.18, layer: 1, hasFire: true, rebarCount: 6 },
  { x: 40, z: -60, w: 12.5, d: 11, h: 48, tiltX: -0.04, tiltZ: 0.1, rotY: -0.4, layer: 1, hasFire: false, rebarCount: 5 },
  { x: -50, z: -66, w: 14, d: 12, h: 52, tiltX: 0.04, tiltZ: -0.06, rotY: 0.5, layer: 1, hasFire: false, rebarCount: 4 },
  { x: 52, z: -70, w: 14, d: 12, h: 56, tiltX: 0.02, tiltZ: 0.08, rotY: -0.35, layer: 1, hasFire: false, rebarCount: 4 },

  // LAYER 2: Distant Silhouette Towers (corridor wide open for the War Machine)
  { x: -68, z: -98, w: 17, d: 14, h: 72, tiltX: 0.03, tiltZ: -0.08, rotY: 0.12, layer: 2, hasFire: false, rebarCount: 3 },
  { x: -45, z: -112, w: 15, d: 13, h: 64, tiltX: -0.04, tiltZ: 0.09, rotY: 0.4, layer: 2, hasFire: false, rebarCount: 3 },
  { x: -27, z: -126, w: 13, d: 11, h: 48, tiltX: 0.02, tiltZ: -0.1, rotY: -0.2, layer: 2, hasFire: false, rebarCount: 2 },
  { x: 28, z: -128, w: 13, d: 12, h: 52, tiltX: 0.05, tiltZ: 0.08, rotY: 0.22, layer: 2, hasFire: false, rebarCount: 2 },
  { x: 48, z: -110, w: 15, d: 14, h: 66, tiltX: -0.03, tiltZ: -0.07, rotY: -0.38, layer: 2, hasFire: false, rebarCount: 3 },
  { x: 72, z: -100, w: 17, d: 15, h: 76, tiltX: 0.04, tiltZ: 0.09, rotY: -0.14, layer: 2, hasFire: false, rebarCount: 3 },
];

export function RuinedSkyscrapers({ mobileLite }: { mobileLite: boolean }) {
  const [cDiff, cNor, cRough, mDiff, mNor, mRough] = useTexture([
    assetUrl('assets/textures/cracked_concrete/diff.jpg'),
    assetUrl('assets/textures/cracked_concrete/nor.jpg'),
    assetUrl('assets/textures/cracked_concrete/rough.jpg'),
    assetUrl('assets/textures/rusty_metal/diff.jpg'),
    assetUrl('assets/textures/rusty_metal/nor.jpg'),
    assetUrl('assets/textures/rusty_metal/rough.jpg'),
  ]);

  useEffect(() => {
    configurePBRSet(cDiff, cNor, cRough, 2, 4);
    configurePBRSet(mDiff, mNor, mRough, 2, 2);
  }, [cDiff, cNor, cRough, mDiff, mNor, mRough]);

  const { windowMatA, windowMatB, ledgeMat, steelMat } = useMemo(() => {
    const texA = createRuinedWindowTexture(42);
    const texB = createRuinedWindowTexture(1337);

    const wA = new THREE.MeshStandardMaterial({
      color: '#52565c',
      map: texA.facadeTex,
      normalMap: cNor,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: cRough,
      roughness: 0.85,
      metalness: 0.16,
      emissive: new THREE.Color('#ff8432'),
      emissiveMap: texA.emTex,
      emissiveIntensity: 1.9,
      toneMapped: false,
    });

    const wB = new THREE.MeshStandardMaterial({
      color: '#484c52',
      map: texB.facadeTex,
      normalMap: cNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: cRough,
      roughness: 0.87,
      metalness: 0.14,
      emissive: new THREE.Color('#ff7626'),
      emissiveMap: texB.emTex,
      emissiveIntensity: 1.7,
      toneMapped: false,
    });

    const lMat = new THREE.MeshStandardMaterial({
      color: '#484c52',
      map: cDiff,
      normalMap: cNor,
      roughnessMap: cRough,
      roughness: 0.92,
      metalness: 0.08,
    });

    const sMat = new THREE.MeshStandardMaterial({
      color: '#5a5049',
      map: mDiff,
      normalMap: mNor,
      roughnessMap: mRough,
      roughness: 0.58,
      metalness: 0.84,
    });

    return { windowMatA: wA, windowMatB: wB, ledgeMat: lMat, steelMat: sMat };
  }, [cDiff, cNor, cRough, mDiff, mNor, mRough]);

  useEffect(() => {
    return () => {
      windowMatA.map?.dispose();
      windowMatA.emissiveMap?.dispose();
      windowMatA.dispose();
      windowMatB.map?.dispose();
      windowMatB.emissiveMap?.dispose();
      windowMatB.dispose();
      ledgeMat.dispose();
      steelMat.dispose();
    };
  }, [windowMatA, windowMatB, ledgeMat, steelMat]);

  const specs = useMemo(
    () => (mobileLite ? BUILDING_SPECS.filter((b, i) => b.layer < 2 || i % 2 === 0) : BUILDING_SPECS),
    [mobileLite]
  );

  return (
    <group>
      {specs.map((b, idx) => {
        const groundY = getTerrainHeight(b.x, b.z) - 2.4;
        const rng = createRng(idx * 91 + 7);
        const bodyMat = idx % 2 === 0 ? windowMatA : windowMatB;
        const ledgeLevels = b.layer === 0 ? [0.22, 0.45, 0.68, 0.9] : b.layer === 1 ? [0.28, 0.56, 0.84] : [];

        return (
          <group
            key={`${b.x}-${b.z}`}
            position={[b.x, groundY, b.z]}
            rotation={[b.tiltX, b.rotY, b.tiltZ]}
          >
            {/* Primary damaged structural core */}
            <mesh position={[0, b.h / 2, 0]} material={bodyMat} castShadow={b.layer < 2} receiveShadow>
              <boxGeometry args={[b.w, b.h, b.d]} />
            </mesh>

            {/* Jagged collapsed roofline slabs */}
            <mesh
              position={[-b.w * 0.24, b.h + 1.4, -b.d * 0.14]}
              rotation={[0.08, 0.22, -0.18]}
              material={ledgeMat}
              castShadow={b.layer === 0}
            >
              <boxGeometry args={[b.w * 0.48, 3.8 + rng() * 3.4, b.d * 0.62]} />
            </mesh>
            <mesh
              position={[b.w * 0.26, b.h + 0.5, b.d * 0.18]}
              rotation={[-0.14, -0.1, 0.22]}
              material={ledgeMat}
            >
              <boxGeometry args={[b.w * 0.4, 2.2 + rng() * 2.4, b.d * 0.5]} />
            </mesh>

            {/* Heavy concrete corner piers */}
            {[
              [-b.w * 0.49, -b.d * 0.49],
              [b.w * 0.49, -b.d * 0.49],
              [-b.w * 0.49, b.d * 0.49],
              [b.w * 0.49, b.d * 0.49],
            ].map(([px, pz], pi) => (
              <mesh key={pi} position={[px, b.h * 0.5, pz]} material={ledgeMat} castShadow={b.layer === 0}>
                <boxGeometry args={[0.85, b.h * (0.94 + rng() * 0.14), 0.85]} />
              </mesh>
            ))}

            {/* Projecting floor ledges */}
            {ledgeLevels.map((lvl) => (
              <mesh key={lvl} position={[0, b.h * lvl, 0]} material={ledgeMat} castShadow receiveShadow>
                <boxGeometry args={[b.w + 0.65, 0.48, b.d + 0.65]} />
              </mesh>
            ))}

            {/* Exposed bent steel rebar & I-beams bursting from broken crown */}
            {Array.from({ length: b.rebarCount }).map((_, ri) => {
              const rx = (rng() - 0.5) * b.w * 0.72;
              const rz = (rng() - 0.5) * b.d * 0.72;
              const rh = 3.2 + rng() * 4.8;
              return (
                <mesh
                  key={ri}
                  position={[rx, b.h + rh * 0.36, rz]}
                  rotation={[(rng() - 0.5) * 0.6, rng() * Math.PI, (rng() - 0.5) * 0.7]}
                  material={steelMat}
                >
                  <boxGeometry args={[0.2, rh, 0.2]} />
                </mesh>
              );
            })}

            {b.hasFire && !mobileLite && (
              <pointLight
                position={[b.x > 0 ? -b.w * 0.72 : b.w * 0.72, b.h * 0.38, b.d * 0.65]}
                color="#ff7424"
                intensity={9}
                distance={20}
                decay={2}
              />
            )}
          </group>
        );
      })}
    </group>
  );
}
