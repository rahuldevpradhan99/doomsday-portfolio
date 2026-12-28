import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PROJECT_SLOTS, ProjectSlot } from '../../data/projectsPlaceholder';
import { SKILL_CORES, SkillCoreSpec } from '../../data/skillsData';
import { GlbModel } from './GlbModel';

interface CollectibleVaultPodsProps {
  scrollProgressRef: MutableRefObject<number>;
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  reducedMotion: boolean;
}

/** Stained-glass-inspired holographic card for the 4 real GitHub projects */
function createThroneProjectTexture(proj: ProjectSlot, selected: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 240;
  const ctx = c.getContext('2d')!;
  const accent = selected ? '#ffd166' : '#3be8a0';

  ctx.fillStyle = selected ? 'rgba(20, 22, 8, 0.9)' : 'rgba(5, 16, 11, 0.84)';
  ctx.fillRect(0, 0, 420, 240);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 404, 224);

  ctx.fillStyle = accent;
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(`ARCHIVE // ${proj.slot}`, 24, 38);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#dce2e8';
  ctx.fillText(proj.language, 396, 38);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px Oswald, sans-serif';
  const title = proj.name.length > 22 ? `${proj.name.slice(0, 20)}…` : proj.name;
  ctx.fillText(title, 24, 92);

  ctx.fillStyle = '#d4e2da';
  ctx.font = '400 17px Inter, sans-serif';
  const words = proj.shortDesc.split(' ');
  let line = '';
  let y = 136;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 368 && line) {
      ctx.fillText(line, 24, y);
      line = w;
      y += 24;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 24, y);

  ctx.fillStyle = accent;
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('→ OPEN REPOSITORY', 24, 206);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Golden mystic mandala seal framing the LangChain Sorcerer chamber */
function createMandalaTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#ffcb52';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 82, 0, Math.PI * 2);
  ctx.stroke();
  for (let r = 0; r < 2; r++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((r * Math.PI) / 4);
    ctx.strokeRect(-58, -58, 116, 116);
    ctx.restore();
  }
  return new THREE.CanvasTexture(c);
}

/** Engraved gold-and-emerald nameplate for each right-wing stasis chamber */
function createSkillPlaque(label: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 84;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#06110c';
  ctx.fillRect(0, 0, 384, 84);
  ctx.strokeStyle = '#d4a33a';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 372, 72);
  ctx.fillStyle = '#f2f4f6';
  ctx.font = '700 28px Oswald, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 192, 52);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SKILL_TROPHY_MAP: Record<SkillCoreSpec['id'], { file: string; height: number; tint?: string; accent: string }> = {
  react: { file: 'cyber_ninja.glb', height: 2.32, tint: '#b6efff', accent: '#62f0ff' },
  'python-fastapi': { file: 'fantasy_warrior.glb', height: 2.38, tint: '#d4e2f5', accent: '#75b8ff' },
  langchain: { file: 'old_wizard.glb', height: 2.35, tint: '#ffe3ad', accent: '#ffcb52' },
  mongodb: { file: 'fantasy_giant.glb', height: 2.48, tint: '#7de39c', accent: '#3be8a0' },
  angular: { file: 'cyber_samurai.glb', height: 2.35, tint: '#ffc0cb', accent: '#ff5d78' },
};

/**
 * Collectible Hero Trophy Vaults powered by real sculpted CC0 GLB humanoid figures (~19K tris each!)
 * housed inside illuminated glass stasis chambers — zero blocky/Minecraft shapes!
 * - Left Wing (Stop 02 About): Caped Hero + Knight Shield & Crimson Sentinel Robot stasis pods
 * - Right Wing (Stop 03 Skills): 5 interactive full-body warrior trophy pods synced with SkillsOverlay
 * - Central Dais (Stop 04 Projects): 4 scroll-revealed stained-glass holographic GitHub project cards
 */
export function CollectibleVaultPods({
  scrollProgressRef,
  selectedSkillId,
  onSelectSkill,
  selectedProjectId,
  onSelectProject,
  reducedMotion,
}: CollectibleVaultPodsProps) {
  const {
    mandalaTex,
    skillPlaques,
    projTexIdle,
    projTexActive,
    baseMat,
    goldMat,
    glassMat,
  } = useMemo(() => {
    return {
      mandalaTex: createMandalaTex(),
      skillPlaques: SKILL_CORES.map((s) => createSkillPlaque(s.shortLabel)),
      projTexIdle: PROJECT_SLOTS.map((p) => createThroneProjectTexture(p, false)),
      projTexActive: PROJECT_SLOTS.map((p) => createThroneProjectTexture(p, true)),
      baseMat: new THREE.MeshStandardMaterial({ color: '#111714', roughness: 0.48, metalness: 0.62, envMapIntensity: 0.4 }),
      goldMat: new THREE.MeshStandardMaterial({ color: '#c49635', roughness: 0.36, metalness: 0.72, envMapIntensity: 0.48 }),
      glassMat: new THREE.MeshBasicMaterial({
        color: '#2be08c',
        transparent: true,
        opacity: 0.08,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    };
  }, []);

  const relicRefs = useRef<(THREE.Group | null)[]>([]);
  const aboutPodRefs = useRef<(THREE.Group | null)[]>([]);
  const mandalaRef = useRef<THREE.Mesh | null>(null);
  const projectRefs = useRef<(THREE.Group | null)[]>([]);
  const projectMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const projectsGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    return () => {
      mandalaTex.dispose();
      skillPlaques.forEach((t) => t.dispose());
      projTexIdle.forEach((t) => t.dispose());
      projTexActive.forEach((t) => t.dispose());
      baseMat.dispose();
      goldMat.dispose();
      glassMat.dispose();
    };
  }, [mandalaTex, skillPlaques, projTexIdle, projTexActive, baseMat, goldMat, glassMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const prog = scrollProgressRef.current;

    // Reveal holographic project cards strictly near Stop 04 (0.75) so Hero stays grand & unobstructed
    const distProj = Math.abs(prog - 0.75);
    const projVis = Math.max(0, Math.min(1, 1 - (distProj - 0.08) / 0.1));
    if (projectsGroupRef.current) {
      projectsGroupRef.current.visible = projVis > 0.02;
    }

    projectRefs.current.forEach((g, i) => {
      if (!g) return;
      const isSel = PROJECT_SLOTS[i].id === selectedProjectId;
      const floatY = reducedMotion ? 0 : Math.sin(t * 1.6 + i) * 0.07;
      g.position.y = (i === 1 || i === 2 ? 2.25 : 1.85) + (isSel ? 0.22 : 0) + (1 - projVis) * -0.45 + floatY;
      const mat = projectMatRefs.current[i];
      if (mat) mat.opacity = (isSel ? 0.96 : 0.85) * projVis;
    });

    if (reducedMotion) return;

    aboutPodRefs.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.y = Math.sin(t * 0.45 + i * 1.6) * 0.25;
      g.position.y = 0.78 + Math.sin(t * 1.2 + i) * 0.05;
    });
    relicRefs.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.y = Math.sin(t * 0.55 + i * 1.1) * 0.28;
      g.position.y = 0.74 + Math.sin(t * 1.35 + i * 0.8) * 0.04;
    });
    if (mandalaRef.current) {
      mandalaRef.current.rotation.z = t * 0.4;
    }
  });

  // 5 semicircle skill pods arranged on the right wing facing Stop 03 camera
  const skillArc: [number, number][] = [
    [-3.35, 1.35],
    [-1.68, 0.2],
    [0, -0.35],
    [1.68, 0.2],
    [3.35, 1.35],
  ];

  return (
    <group>
      {/* ============ STOP 02 (ABOUT): LEFT WING FULL-BODY STASIS PODS ============ */}
      <group position={[-10.4, 0, -1.6]} rotation={[0, 0.58, 0]}>
        {/* Pod A: Sculpted Caped Vanguard Hero + Knight Heater Shield */}
        <group position={[-1.48, 0, 0.45]}>
          <mesh position={[0, 0.3, 0]} material={baseMat} castShadow>
            <cylinderGeometry args={[1.14, 1.34, 0.6, 16]} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
            <torusGeometry args={[1.08, 0.055, 8, 32]} />
          </mesh>
          <mesh position={[0, 2.18, 0]} material={glassMat}>
            <cylinderGeometry args={[1.02, 1.02, 3.1, 24, 1, true]} />
          </mesh>
          <mesh position={[0, 3.74, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
            <torusGeometry args={[1.06, 0.06, 8, 32]} />
          </mesh>
          <group
            ref={(el) => {
              aboutPodRefs.current[0] = el;
            }}
            position={[0, 0.78, 0]}
          >
            <GlbModel
              file="caped_hero.glb"
              height={2.62}
              tint="#8ba6c4"
              envMapIntensity={0.42}
            />
            <GlbModel
              file="knight_shield.glb"
              height={1.1}
              position={[-0.44, 0.9, 0.28]}
              rotation={[0.08, 0.42, -0.06]}
              tint="#9fb0c4"
              envMapIntensity={0.45}
            />
          </group>
          <pointLight position={[0, 2.9, 1.1]} color="#72d6ff" intensity={6.5} distance={8} decay={2} />
          <pointLight position={[0, 1.8, -0.85]} color="#3be8a0" intensity={7} distance={8} decay={2} />
        </group>

        {/* Pod B: Sculpted Crimson Armored Sentinel Robot */}
        <group position={[1.48, 0, -0.3]}>
          <mesh position={[0, 0.3, 0]} material={baseMat} castShadow>
            <cylinderGeometry args={[1.14, 1.34, 0.6, 16]} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
            <torusGeometry args={[1.08, 0.055, 8, 32]} />
          </mesh>
          <mesh position={[0, 2.18, 0]} material={glassMat}>
            <cylinderGeometry args={[1.02, 1.02, 3.1, 24, 1, true]} />
          </mesh>
          <mesh position={[0, 3.74, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
            <torusGeometry args={[1.06, 0.06, 8, 32]} />
          </mesh>
          <group
            ref={(el) => {
              aboutPodRefs.current[1] = el;
            }}
            position={[0, 0.78, 0]}
          >
            <GlbModel
              file="red_robot.glb"
              height={2.62}
              tint="#cc8f88"
              envMapIntensity={0.45}
            />
          </group>
          <pointLight position={[0, 2.9, 1.1]} color="#ff9d5c" intensity={6.8} distance={8} decay={2} />
          <pointLight position={[0, 1.8, -0.85]} color="#ff5e3d" intensity={6.5} distance={8} decay={2} />
        </group>
      </group>

      {/* ============ STOP 03 (SKILLS): RIGHT WING 5 FULL-BODY HERO TROPHY PODS ============ */}
      <group position={[10.2, 0, -1.6]} rotation={[0, -0.58, 0]}>
        {SKILL_CORES.map((spec, idx) => {
          const [ox, oz] = skillArc[idx];
          const isSel = spec.id === selectedSkillId;
          const trophy = SKILL_TROPHY_MAP[spec.id];
          const accent = isSel ? '#ffd166' : trophy.accent;

          return (
            <group
              key={spec.id}
              position={[ox, 0, oz]}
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
              <mesh position={[0, 0.3, 0]} material={baseMat} castShadow>
                <cylinderGeometry args={[0.78, 0.94, 0.6, 12]} />
              </mesh>
              <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.75, 0.04, 8, 28]} />
                <meshBasicMaterial color={accent} toneMapped={false} />
              </mesh>
              <mesh position={[0, 2.02, 0]}>
                <cylinderGeometry args={[0.72, 0.72, 2.8, 20, 1, true]} />
                <meshBasicMaterial
                  color={accent}
                  transparent
                  opacity={isSel ? 0.13 : 0.055}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[0, 3.44, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
                <torusGeometry args={[0.75, 0.04, 8, 28]} />
              </mesh>
              <mesh position={[0, 0.42, 0.9]} rotation={[-0.22, 0, 0]}>
                <planeGeometry args={[1.3, 0.28]} />
                <meshBasicMaterial map={skillPlaques[idx]} toneMapped={false} />
              </mesh>

              {/* Real sculpted CC0 full-body warrior trophy inside each stasis chamber */}
              <group
                ref={(el) => {
                  relicRefs.current[idx] = el;
                }}
                position={[0, 0.74, 0]}
              >
                <GlbModel
                  file={trophy.file}
                  height={trophy.height}
                  tint={trophy.tint}
                  emissive={isSel ? accent : undefined}
                  emissiveIntensity={isSel ? 0.1 : 0}
                  envMapIntensity={0.62}
                />
                {spec.id === 'python-fastapi' && (
                  <GlbModel
                    file="dwarven_hammer.glb"
                    height={1.15}
                    position={[0.42, 0.95, 0.22]}
                    rotation={[0.2, 0, -0.35]}
                    tint="#d8ebff"
                    envMapIntensity={0.55}
                  />
                )}
                {spec.id === 'langchain' && (
                  <mesh ref={mandalaRef} position={[0, 1.35, -0.38]}>
                    <planeGeometry args={[1.15, 1.15]} />
                    <meshBasicMaterial
                      map={mandalaTex}
                      transparent
                      opacity={0.75}
                      depthWrite={false}
                      side={THREE.DoubleSide}
                      toneMapped={false}
                    />
                  </mesh>
                )}
              </group>

              <pointLight
                position={[0, 2.75, 0.9]}
                color={accent}
                intensity={isSel ? 18 : 8}
                distance={7}
                decay={2}
              />
            </group>
          );
        })}
      </group>

      {/* ============ STOP 04 (PROJECTS): SCROLL-REVEALED DAIS HOLOGRAPHIC CARDS ============ */}
      <group ref={projectsGroupRef} position={[0, 0, -5.6]}>
        {PROJECT_SLOTS.map((proj, idx) => {
          const xOffsets = [-2.95, -0.98, 0.98, 2.95];
          const zOffsets = [0.65, -0.55, -0.55, 0.65];
          const rotYs = [0.28, 0.09, -0.09, -0.28];
          const isSel = proj.id === selectedProjectId;
          return (
            <group
              key={proj.id}
              ref={(el) => {
                projectRefs.current[idx] = el;
              }}
              position={[xOffsets[idx], idx === 1 || idx === 2 ? 2.25 : 1.85, zOffsets[idx]]}
              rotation={[-0.06, rotYs[idx], 0]}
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
                <planeGeometry args={[1.72, 0.98]} />
                <meshBasicMaterial
                  ref={(el) => {
                    projectMatRefs.current[idx] = el;
                  }}
                  map={isSel ? projTexActive[idx] : projTexIdle[idx]}
                  transparent
                  opacity={isSel ? 0.96 : 0.85}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
