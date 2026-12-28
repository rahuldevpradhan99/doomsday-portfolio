import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { PROJECT_SLOTS, ProjectSlot } from '../data/projectsPlaceholder';
import { configurePBRSet, getTerrainHeight } from './battlefieldMath';
import { assetUrl } from '../utils/assetUrl';

interface WarTableProps {
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  reducedMotion: boolean;
}

const TABLE_X = 0.4;
const TABLE_Z = -54.0;

/** Glowing topographic battle-map deck texture */
function createWarMapTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#080e0c';
  ctx.fillRect(0, 0, w, h);

  // Fine tactical grid
  ctx.strokeStyle = 'rgba(59, 232, 160, 0.18)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Concentric radar / contour rings
  ctx.strokeStyle = 'rgba(232, 100, 32, 0.55)';
  ctx.lineWidth = 2;
  [48, 92, 134].forEach((r) => {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Crosshair & target marker
  ctx.strokeStyle = 'rgba(59, 232, 160, 0.65)';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 150, h / 2);
  ctx.lineTo(w / 2 + 150, h / 2);
  ctx.moveTo(w / 2, h / 2 - 120);
  ctx.lineTo(w / 2, h / 2 + 120);
  ctx.stroke();

  ctx.fillStyle = '#3be8a0';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText('SECTOR_04 // DEPLOYMENT MATRIX', 18, 26);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generates a crisp translucent holographic project panel texture */
function createHoloPanelTexture(proj: ProjectSlot, selected: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 250;
  const ctx = c.getContext('2d')!;
  const accent = selected ? '#ff9442' : '#3be8a0';

  ctx.fillStyle = selected ? 'rgba(26, 16, 10, 0.84)' : 'rgba(9, 18, 16, 0.78)';
  ctx.fillRect(0, 0, 420, 250);

  // Subtle scanlines
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < 250; y += 5) ctx.fillRect(0, y, 420, 1);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 404, 234);

  // Corner ticks
  ctx.fillStyle = accent;
  ctx.fillRect(8, 8, 56, 6);
  ctx.fillRect(356, 236, 56, 6);

  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(`DOSSIER // ${proj.slot}`, 24, 38);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cfd6dd';
  ctx.fillText(proj.language, 396, 38);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f2f4f6';
  ctx.font = '700 28px Oswald, sans-serif';
  const displayName = proj.name.length > 22 ? `${proj.name.slice(0, 20)}…` : proj.name;
  ctx.fillText(displayName, 24, 92);

  // Word-wrap short description cleanly onto up to 2 lines
  ctx.fillStyle = '#d2d8de';
  ctx.font = '400 17px Inter, sans-serif';
  const words = proj.shortDesc.split(' ');
  let line = '';
  let lineY = 136;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 368 && line) {
      ctx.fillText(line, 24, lineY);
      line = w;
      lineY += 24;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 24, lineY);

  ctx.fillStyle = accent;
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(`→ GITHUB // ${proj.linkLabel.toUpperCase()}`, 24, 214);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Section 4 (Projects) 3D set-piece: brutalist industrial steel war-table anchored
 * between the Horizon War Machine's towering legs, projecting 4 interactive floating
 * holographic project panels using the requested placeholder fields.
 */
export function WarTable({ selectedProjectId, onSelectProject, reducedMotion }: WarTableProps) {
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

  const { concreteMat, metalMat, darkMetalMat, mapTex, panelTexIdle, panelTexActive } = useMemo(() => {
    const conc = new THREE.MeshStandardMaterial({
      color: '#4c5056',
      map: cDiff,
      normalMap: cNor,
      roughnessMap: cRough,
      roughness: 0.92,
      metalness: 0.06,
      envMapIntensity: 0.4,
    });
    const met = new THREE.MeshStandardMaterial({
      color: '#4b4846',
      map: mDiff,
      normalMap: mNor,
      roughnessMap: mRough,
      roughness: 0.7,
      metalness: 0.7,
      envMapIntensity: 0.45,
    });
    const dMet = new THREE.MeshStandardMaterial({
      color: '#1f2328',
      map: mDiff,
      roughnessMap: mRough,
      roughness: 0.78,
      metalness: 0.62,
      envMapIntensity: 0.4,
    });
    return {
      concreteMat: conc,
      metalMat: met,
      darkMetalMat: dMet,
      mapTex: createWarMapTexture(),
      panelTexIdle: PROJECT_SLOTS.map((p) => createHoloPanelTexture(p, false)),
      panelTexActive: PROJECT_SLOTS.map((p) => createHoloPanelTexture(p, true)),
    };
  }, [cDiff, cNor, cRough, mDiff, mNor, mRough]);

  const panelRefs = useRef<(THREE.Group | null)[]>([]);

  useEffect(() => {
    return () => {
      concreteMat.dispose();
      metalMat.dispose();
      darkMetalMat.dispose();
      mapTex.dispose();
      panelTexIdle.forEach((t) => t.dispose());
      panelTexActive.forEach((t) => t.dispose());
    };
  }, [concreteMat, metalMat, darkMetalMat, mapTex, panelTexIdle, panelTexActive]);

  const groundY = getTerrainHeight(TABLE_X, TABLE_Z);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    PROJECT_SLOTS.forEach((p, idx) => {
      const grp = panelRefs.current[idx];
      if (!grp) return;
      const isSelected = p.id === selectedProjectId;
      grp.position.y = p.offset[1] + (isSelected ? 0.28 : 0) + Math.sin(t * 1.9 + idx * 1.1) * 0.08;
    });
  });

  return (
    <group position={[TABLE_X, groundY - 0.1, TABLE_Z]}>
      {/* Deep sunken concrete command pad */}
      <mesh position={[0, -0.95, 0]} material={concreteMat} receiveShadow castShadow>
        <boxGeometry args={[8.4, 2.2, 5.4]} />
      </mesh>

      {/* Four heavy angled steel table legs */}
      {[
        [-2.75, -1.25],
        [2.75, -1.25],
        [-2.75, 1.25],
        [2.75, 1.25],
      ].map(([lx, lz], idx) => (
        <mesh
          key={idx}
          position={[lx, 0.72, lz]}
          rotation={[lz > 0 ? -0.14 : 0.14, 0, lx > 0 ? 0.12 : -0.12]}
          material={darkMetalMat}
          castShadow
        >
          <boxGeometry args={[0.42, 1.45, 0.42]} />
        </mesh>
      ))}

      {/* Heavy steel war-table frame deck */}
      <mesh position={[0, 1.38, 0]} material={metalMat} castShadow receiveShadow>
        <boxGeometry args={[6.9, 0.32, 3.8]} />
      </mesh>
      {/* Chamfered dark armor edge rim */}
      <mesh position={[0, 1.56, 0]} material={darkMetalMat}>
        <boxGeometry args={[6.4, 0.1, 3.3]} />
      </mesh>

      {/* Glowing topographic battle-map projection surface */}
      <mesh position={[0, 1.63, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.9, 2.85]} />
        <meshBasicMaterial map={mapTex} toneMapped={false} />
      </mesh>

      {/* Corner emitter clamp lights */}
      {[
        [-3.15, 1.58, -1.62],
        [3.15, 1.58, -1.62],
        [-3.15, 1.58, 1.62],
        [3.15, 1.58, 1.62],
      ].map(([cx, cy, cz], idx) => (
        <mesh key={idx} position={[cx, cy, cz]}>
          <boxGeometry args={[0.24, 0.1, 0.24]} />
          <meshBasicMaterial color={idx % 2 === 0 ? '#3be8a0' : '#ff8c3a'} toneMapped={false} />
        </mesh>
      ))}

      {/* Four interactive floating holographic project panels */}
      {PROJECT_SLOTS.map((proj, idx) => {
        const isSelected = proj.id === selectedProjectId;
        const accent = isSelected ? '#ff9442' : '#3be8a0';
        return (
          <group key={proj.id}>
            {/* Subtle vertical projector beam from table surface to panel */}
            <mesh position={[proj.offset[0], 2.08, proj.offset[2]]}>
              <cylinderGeometry args={[0.03, 0.18, 0.95, 8, 1, true]} />
              <meshBasicMaterial
                color={accent}
                transparent
                opacity={isSelected ? 0.36 : 0.18}
                depthWrite={false}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Holographic panel */}
            <group
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              position={[proj.offset[0], proj.offset[1], proj.offset[2]]}
              rotation={[-0.08, proj.rotY, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectProject(proj.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh>
                <planeGeometry args={[1.76, 1.05]} />
                <meshBasicMaterial
                  map={isSelected ? panelTexActive[idx] : panelTexIdle[idx]}
                  transparent
                  opacity={isSelected ? 0.96 : 0.86}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* Soft table projection bounce lighting */}
      <pointLight position={[0, 2.5, 0.4]} color="#3be8a0" intensity={18} distance={15} decay={2} />
      <pointLight position={[0, 1.9, 1.4]} color="#e86420" intensity={10} distance={11} decay={2} />
    </group>
  );
}
