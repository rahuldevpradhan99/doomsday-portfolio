import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PROJECT_SLOTS, ProjectSlot } from '../../data/projectsPlaceholder';
import { SKILL_CORES, SkillCoreSpec } from '../../data/skillsData';

interface CollectibleVaultPodsProps {
  scrollProgressRef: MutableRefObject<number>;
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  reducedMotion: boolean;
}

/** Battle-scarred round alloy shield texture (anodized satin finish, zero franchise logos) */
function createShieldRelicTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const cx = 128;
  const cy = 128;
  [
    [122, '#7f1d1d'],
    [98, '#cbd5e1'],
    [74, '#991b1b'],
    [52, '#1e3a8a'],
  ].forEach(([r, col]) => {
    ctx.fillStyle = col as string;
    ctx.beginPath();
    ctx.arc(cx, cy, r as number, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? 44 : 18;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Emerald fracture scar
  ctx.strokeStyle = '#070c0a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(46, 26);
  ctx.lineTo(116, 108);
  ctx.lineTo(98, 144);
  ctx.lineTo(164, 198);
  ctx.stroke();
  ctx.strokeStyle = '#3be8a0';
  ctx.lineWidth = 2;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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

/** Golden mystic mandala seal texture for the LangChain pod relic */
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

/** Engraved gold-and-emerald nameplate for each right-wing skill pod */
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

/**
 * Throne Hall's collectible relic galleries & scroll-revealed dais holographic projects:
 * - Left Wing (Stop 02 About): Sculpted Shield & Armored Chest-Core Bust stasis pods
 * - Right Wing (Stop 03 Skills): 5 interactive relic containment pods (synced with SkillsOverlay)
 * - Central Dais (Stop 04 Projects): 4 stained-glass holographic cards that fade in cleanly near Stop 04
 *   so the Hero establishing view stays grand and unobstructed!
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
    shieldTex,
    mandalaTex,
    skillPlaques,
    projTexIdle,
    projTexActive,
    baseMat,
    goldMat,
    glassMat,
    crimsonMat,
    darkMetalMat,
  } = useMemo(() => {
    return {
      shieldTex: createShieldRelicTexture(),
      mandalaTex: createMandalaTex(),
      skillPlaques: SKILL_CORES.map((s) => createSkillPlaque(s.shortLabel)),
      projTexIdle: PROJECT_SLOTS.map((p) => createThroneProjectTexture(p, false)),
      projTexActive: PROJECT_SLOTS.map((p) => createThroneProjectTexture(p, true)),
      baseMat: new THREE.MeshStandardMaterial({ color: '#111714', roughness: 0.48, metalness: 0.62, envMapIntensity: 0.4 }),
      goldMat: new THREE.MeshStandardMaterial({ color: '#c49635', roughness: 0.36, metalness: 0.72, envMapIntensity: 0.48 }),
      crimsonMat: new THREE.MeshStandardMaterial({ color: '#8f1d1d', roughness: 0.38, metalness: 0.64, envMapIntensity: 0.45 }),
      darkMetalMat: new THREE.MeshStandardMaterial({ color: '#1c2226', roughness: 0.45, metalness: 0.65, envMapIntensity: 0.4 }),
      glassMat: new THREE.MeshBasicMaterial({
        color: '#2be08c',
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    };
  }, []);

  const relicRefs = useRef<(THREE.Group | null)[]>([]);
  const aboutPodRefs = useRef<(THREE.Group | null)[]>([]);
  const projectRefs = useRef<(THREE.Group | null)[]>([]);
  const projectMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const projectsGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    return () => {
      shieldTex.dispose();
      mandalaTex.dispose();
      skillPlaques.forEach((t) => t.dispose());
      projTexIdle.forEach((t) => t.dispose());
      projTexActive.forEach((t) => t.dispose());
      baseMat.dispose();
      goldMat.dispose();
      crimsonMat.dispose();
      darkMetalMat.dispose();
      glassMat.dispose();
    };
  }, [shieldTex, mandalaTex, skillPlaques, projTexIdle, projTexActive, baseMat, goldMat, crimsonMat, darkMetalMat, glassMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const prog = scrollProgressRef.current;

    // Fade project cards IN strictly as the camera arrives at Stop 04 (Projects = 0.75)
    // so Hero (0.0), About (0.25), Skills (0.50), and Contact (1.0) keep the grand dais clean!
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
      g.rotation.y = Math.sin(t * 0.55 + i * 1.4) * 0.28;
      g.position.y = 2.02 + Math.sin(t * 1.3 + i) * 0.08;
    });
    relicRefs.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.y = t * 0.8 + i;
      g.position.y = 2.02 + Math.sin(t * 1.8 + i * 0.9) * 0.08;
    });
  });

  // 5 semicircle skill pods arranged on the right wing facing Stop 03 camera
  const skillArc: [number, number][] = [
    [-3.1, 1.35],
    [-1.55, 0.2],
    [0, -0.35],
    [1.55, 0.2],
    [3.1, 1.35],
  ];

  return (
    <group>
      {/* ============ STOP 02 (ABOUT): LEFT WING COLLECTIBLE STASIS GALLERY ============ */}
      <group position={[-10.4, 0, -1.6]} rotation={[0, 0.58, 0]}>
        {/* Pod A: Cracked Round Vanguard Shield with machined steel bevel rim */}
        <group position={[-1.45, 0, 0.45]}>
          <mesh position={[0, 0.3, 0]} material={baseMat} castShadow>
            <cylinderGeometry args={[1.08, 1.28, 0.6, 12]} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
            <torusGeometry args={[1.04, 0.055, 8, 28]} />
          </mesh>
          <mesh position={[0, 2.08, 0]} material={glassMat}>
            <cylinderGeometry args={[0.98, 0.98, 2.9, 20, 1, true]} />
          </mesh>
          <mesh position={[0, 3.53, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
            <torusGeometry args={[1.02, 0.06, 8, 28]} />
          </mesh>
          <group
            ref={(el) => {
              aboutPodRefs.current[0] = el;
            }}
            position={[0, 2.02, 0]}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.84, 0.84, 0.1, 32]} />
              <meshStandardMaterial map={shieldTex} metalness={0.42} roughness={0.54} envMapIntensity={0.4} />
            </mesh>
            <mesh material={darkMetalMat}>
              <torusGeometry args={[0.85, 0.035, 10, 32]} />
            </mesh>
          </group>
          <pointLight position={[0, 2.05, 0.8]} color="#3be8a0" intensity={12} distance={8} decay={2} />
        </group>

        {/* Pod B: Sculpted Crimson-Gold Armored Chest-Core & Helmet Bust */}
        <group position={[1.45, 0, -0.3]}>
          <mesh position={[0, 0.3, 0]} material={baseMat} castShadow>
            <cylinderGeometry args={[1.08, 1.28, 0.6, 12]} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
            <torusGeometry args={[1.04, 0.055, 8, 28]} />
          </mesh>
          <mesh position={[0, 2.08, 0]} material={glassMat}>
            <cylinderGeometry args={[0.98, 0.98, 2.9, 20, 1, true]} />
          </mesh>
          <mesh position={[0, 3.53, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
            <torusGeometry args={[1.02, 0.06, 8, 28]} />
          </mesh>
          <group
            ref={(el) => {
              aboutPodRefs.current[1] = el;
            }}
            position={[0, 2.02, 0]}
          >
            {/* Tapered sculpted armored torso */}
            <mesh position={[0, -0.1, 0]} material={crimsonMat}>
              <cylinderGeometry args={[0.52, 0.36, 1.05, 12]} />
            </mesh>
            {/* Angled gold pectoral collar trim */}
            <mesh position={[0, 0.38, 0]} material={goldMat}>
              <cylinderGeometry args={[0.38, 0.54, 0.14, 12]} />
            </mesh>
            {/* Layered shoulder pauldrons */}
            {[-0.56, 0.56].map((sx) => (
              <mesh key={sx} position={[sx, 0.24, 0]} rotation={[0, 0, sx > 0 ? -0.45 : 0.45]} material={crimsonMat}>
                <sphereGeometry args={[0.26, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              </mesh>
            ))}
            {/* Glowing cyan triangular-bezel chest arc core */}
            <mesh position={[0, 0.06, 0.42]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
              <cylinderGeometry args={[0.21, 0.22, 0.08, 6]} />
            </mesh>
            <mesh position={[0, 0.06, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.06, 16]} />
              <meshBasicMaterial color="#7df3ff" toneMapped={false} />
            </mesh>
            {/* Contoured rounded helmet dome + gold faceplate & eye slits */}
            <mesh position={[0, 0.78, 0]} material={crimsonMat}>
              <sphereGeometry args={[0.28, 16, 14]} />
            </mesh>
            <mesh position={[0, 0.76, 0.15]} rotation={[0, -Math.PI * 0.34, 0]} material={goldMat}>
              <cylinderGeometry args={[0.22, 0.19, 0.38, 16, 1, true, 0, Math.PI * 0.68]} />
            </mesh>
            {[-0.08, 0.08].map((ex) => (
              <mesh key={ex} position={[ex, 0.79, 0.34]}>
                <boxGeometry args={[0.09, 0.03, 0.04]} />
                <meshBasicMaterial color="#aef8ff" toneMapped={false} />
              </mesh>
            ))}
          </group>
          <pointLight position={[0, 2.15, 0.8]} color="#ff9d4a" intensity={10} distance={8} decay={2} />
        </group>
      </group>

      {/* ============ STOP 03 (SKILLS): RIGHT WING 5-POD RELIC GALLERY ============ */}
      <group position={[10.2, 0, -1.6]} rotation={[0, -0.58, 0]}>
        {SKILL_CORES.map((spec, idx) => {
          const [ox, oz] = skillArc[idx];
          const isSel = spec.id === selectedSkillId;
          const accent = isSel ? '#ffd166' : '#3be8a0';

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
                <cylinderGeometry args={[0.66, 0.8, 0.6, 8]} />
              </mesh>
              <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.64, 0.04, 8, 24]} />
                <meshBasicMaterial color={accent} toneMapped={false} />
              </mesh>
              <mesh position={[0, 1.92, 0]}>
                <cylinderGeometry args={[0.6, 0.6, 2.55, 16, 1, true]} />
                <meshBasicMaterial
                  color={accent}
                  transparent
                  opacity={isSel ? 0.14 : 0.07}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[0, 0.42, 0.76]} rotation={[-0.22, 0, 0]}>
                <planeGeometry args={[1.24, 0.27]} />
                <meshBasicMaterial map={skillPlaques[idx]} toneMapped={false} />
              </mesh>

              {/* Sculpted Relic per Skill Pod */}
              <group
                ref={(el) => {
                  relicRefs.current[idx] = el;
                }}
                position={[0, 2.02, 0]}
              >
                {spec.id === 'python-fastapi' && (
                  <group>
                    <mesh>
                      <cylinderGeometry args={[0.045, 0.055, 1.38, 8]} />
                      <meshStandardMaterial color="#593f28" roughness={0.84} />
                    </mesh>
                    <mesh position={[0, -0.68, 0]} material={goldMat}>
                      <cylinderGeometry args={[0.07, 0.05, 0.12, 8]} />
                    </mesh>
                    <mesh position={[0, 0.42, 0]}>
                      <boxGeometry args={[0.64, 0.34, 0.36]} />
                      <meshStandardMaterial
                        color="#b8c4d0"
                        emissive="#38bdf8"
                        emissiveIntensity={0.32}
                        metalness={0.44}
                        roughness={0.5}
                        envMapIntensity={0.38}
                      />
                    </mesh>
                  </group>
                )}
                {spec.id === 'langchain' && (
                  <group>
                    <mesh>
                      <planeGeometry args={[1.0, 1.0]} />
                      <meshBasicMaterial map={mandalaTex} transparent side={THREE.DoubleSide} toneMapped={false} />
                    </mesh>
                    <mesh rotation={[0, Math.PI / 2, 0]}>
                      <planeGeometry args={[0.85, 0.85]} />
                      <meshBasicMaterial map={mandalaTex} transparent opacity={0.65} side={THREE.DoubleSide} toneMapped={false} />
                    </mesh>
                  </group>
                )}
                {spec.id === 'mongodb' && (
                  <group>
                    <mesh>
                      <octahedronGeometry args={[0.42, 0]} />
                      <meshBasicMaterial color={accent} toneMapped={false} />
                    </mesh>
                    <mesh rotation={[Math.PI / 2.2, 0.3, 0]} material={goldMat}>
                      <torusGeometry args={[0.52, 0.025, 8, 24]} />
                    </mesh>
                  </group>
                )}
                {spec.id === 'react' && (
                  <group>
                    <mesh>
                      <sphereGeometry args={[0.12, 12, 12]} />
                      <meshBasicMaterial color="#b2f7ff" toneMapped={false} />
                    </mesh>
                    <mesh rotation={[0.5, 0.4, 0]}>
                      <torusGeometry args={[0.4, 0.032, 8, 24]} />
                      <meshBasicMaterial color="#7df3ff" toneMapped={false} />
                    </mesh>
                    <mesh rotation={[-0.5, -0.4, 0]}>
                      <torusGeometry args={[0.4, 0.032, 8, 24]} />
                      <meshBasicMaterial color={accent} toneMapped={false} />
                    </mesh>
                    <mesh rotation={[Math.PI / 2, 0.25, 0]}>
                      <torusGeometry args={[0.4, 0.032, 8, 24]} />
                      <meshBasicMaterial color="#7df3ff" toneMapped={false} />
                    </mesh>
                  </group>
                )}
                {spec.id === 'angular' && (
                  <group>
                    <mesh>
                      <octahedronGeometry args={[0.44, 0]} />
                      <meshStandardMaterial color="#be123c" emissive="#9f1239" emissiveIntensity={0.45} metalness={0.52} roughness={0.4} envMapIntensity={0.4} />
                    </mesh>
                    <mesh rotation={[0, 0, Math.PI / 4]} material={goldMat}>
                      <torusGeometry args={[0.42, 0.03, 6, 4]} />
                    </mesh>
                  </group>
                )}
              </group>
              {isSel && <pointLight position={[0, 2.05, 0.6]} color={accent} intensity={14} distance={8} decay={2} />}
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
