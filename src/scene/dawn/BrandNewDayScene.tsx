import { MutableRefObject, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import { PROJECT_SLOTS, ProjectSlot } from '../../data/projectsPlaceholder';
import { SKILL_CORES, SkillCoreSpec } from '../../data/skillsData';
import { assetUrl } from '../../utils/assetUrl';
import { GlbModel } from '../throne/GlbModel';
import { sampleDawnCamera, DAWN_CAM_POINTS } from './dawnPath';

// Preload CC0 skyline GLBs immediately so Hero renders the full cityscape fast
useGLTF.preload(assetUrl('assets/models/dawn/art_deco_skyscraper.glb'));
useGLTF.preload(assetUrl('assets/models/dawn/glass_skyscraper.glb'));
useGLTF.preload(assetUrl('assets/models/dawn/water_tower.glb'));

interface BrandNewDaySceneProps {
  scrollProgressRef: MutableRefObject<number>;
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  mobileLite: boolean;
  reducedMotion: boolean;
}

/** Smooth silky dawn sky dome shader (warm sunlit cream horizon -> crisp morning sky -> cobalt zenith) */
function DawnSkyDome() {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(0.28, 0.24, -0.92).normalize() },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir;
        varying vec3 vWorldDir;
        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
          float skyH = clamp(dir.y, 0.0, 1.0);

          vec3 horizon = vec3(0.96, 0.87, 0.78);   // sunlit warm dawn cream
          vec3 midSky  = vec3(0.70, 0.80, 0.92);   // crisp morning air
          vec3 zenith  = vec3(0.14, 0.29, 0.56);   // Brand New Day cobalt blue

          vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.28, skyH));
          col = mix(col, zenith, smoothstep(0.22, 0.85, skyH));

          // Soft blush crimson atmospheric warmth near horizon
          float band = exp(-abs(dir.y - 0.03) * 14.0);
          col = mix(col, vec3(0.95, 0.72, 0.68), band * 0.26);

          // Glowing golden morning sun halo (zero harsh banding)
          float sunDot = max(dot(dir, uSunDir), 0.0);
          col += vec3(1.0, 0.92, 0.74) * pow(sunDot, 12.0) * 0.34;
          col += vec3(1.0, 0.97, 0.90) * pow(sunDot, 180.0) * 0.85;

          // Seamless misty horizon blend (no sharp ruler line behind spheres/cards)
          float below = smoothstep(0.03, -0.22, dir.y);
          col = mix(col, vec3(0.92, 0.86, 0.80), below);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => () => mat.dispose(), [mat]);

  return (
    <mesh material={mat} scale={[160, 160, 160]}>
      <sphereGeometry args={[1, 48, 32]} />
    </mesh>
  );
}

/** Graceful high-segment sweeping silk-tension filaments arcing across the sunlit skyline */
function SilkTensionArcs({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group | null>(null);

  const strands = useMemo(() => {
    const specs: { pts: [number, number, number][]; r: number; col: string; op: number }[] = [
      // Graceful upper sweeping arcs framing skyline cleanly above orbs & project slabs
      {
        pts: [[-24, 13.5, 14], [-8, 8.6, 4], [5, 7.8, -8], [24, 13.0, -24]],
        r: 0.042,
        col: '#ffffff',
        op: 0.82,
      },
      {
        pts: [[-26, 11.4, 8], [-9, 7.2, 0], [3, 6.8, -14], [26, 15.2, -28]],
        r: 0.03,
        col: '#c92434',
        op: 0.76,
      },
      {
        pts: [[22, 14.2, 12], [7, 9.2, 2], [-7, 8.0, -10], [-24, 13.4, -24]],
        r: 0.038,
        col: '#ffffff',
        op: 0.74,
      },
      {
        pts: [[24, 10.6, 5], [8, 6.8, -2], [-6, 6.6, -16], [-26, 14.0, -28]],
        r: 0.028,
        col: '#1b4587',
        op: 0.7,
      },
      // Delicate lower framing arcs safely BELOW orbs/slabs
      {
        pts: [[-18, 2.2, 12], [-5, 0.8, 2], [7, 1.0, -8], [20, 2.6, -20]],
        r: 0.022,
        col: '#c92434',
        op: 0.42,
      },
      {
        pts: [[18, 1.8, 10], [4, 0.6, 0], [-8, 0.9, -12], [-20, 2.2, -22]],
        r: 0.022,
        col: '#1b4587',
        op: 0.38,
      },
    ];
    return specs.map((s) => {
      const curve = new THREE.CatmullRomCurve3(s.pts.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(curve, 96, s.r, 12, false);
      return { geo, col: s.col, op: s.op };
    });
  }, []);

  useEffect(() => {
    return () => strands.forEach((s) => s.geo.dispose());
  }, [strands]);

  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = Math.sin(t * 0.55) * 0.14;
    groupRef.current.rotation.z = Math.sin(t * 0.3) * 0.008;
  });

  return (
    <group ref={groupRef}>
      {strands.map((s, i) => (
        <mesh key={i} geometry={s.geo}>
          <meshStandardMaterial
            color={s.col}
            roughness={0.28}
            metalness={0.2}
            transparent
            opacity={s.op}
            envMapIntensity={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Smooth floating golden morning dust motes (high-res soft circle sprite) */
function SunlitMotes({ reducedMotion, mobileLite }: { reducedMotion: boolean; mobileLite: boolean }) {
  const { geo, tex } = useMemo(() => {
    const count = mobileLite ? 70 : 140;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 44;
      pos[i * 3 + 1] = 1.0 + Math.random() * 14;
      pos[i * 3 + 2] = -24 + Math.random() * 44;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const rg = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    rg.addColorStop(0, 'rgba(255, 250, 236, 0.95)');
    rg.addColorStop(0.45, 'rgba(255, 224, 178, 0.4)');
    rg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 64, 64);

    return { geo: g, tex: new THREE.CanvasTexture(c) };
  }, [mobileLite]);

  useEffect(() => {
    return () => {
      geo.dispose();
      tex.dispose();
    };
  }, [geo, tex]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const arr = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < arr.length / 3; i++) {
      arr[i * 3 + 1] += dt * (0.14 + (i % 3) * 0.06);
      arr[i * 3] += Math.sin(t * 0.35 + i) * dt * 0.05;
      if (arr[i * 3 + 1] > 16) arr[i * 3 + 1] = 1.0;
    }
    geo.attributes.position.needsUpdate = true;
  });

  return (
    <points geometry={geo}>
      <pointsMaterial
        map={tex}
        size={0.34}
        sizeAttenuation
        transparent
        opacity={0.72}
        depthWrite={false}
      />
    </points>
  );
}

/** Crisp high-resolution editorial canvas texture for Stop 04 floating project glass slabs */
function createEditorialProjectTex(proj: ProjectSlot, selected: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 460;
  const ctx = c.getContext('2d')!;
  const accent = selected ? '#c92434' : '#1b4587';

  // Soft warm porcelain card background
  ctx.fillStyle = selected ? '#fffaf4' : '#f4eee7';
  ctx.fillRect(0, 0, 768, 460);

  // Subtle top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 768, 12);

  // Crisp hairline border
  ctx.strokeStyle = 'rgba(22, 26, 34, 0.14)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 764, 456);

  ctx.fillStyle = accent;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(`PROJECT // ${proj.slot}`, 48, 72);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#525967';
  ctx.fillText(proj.language.toUpperCase(), 720, 72);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#161a22';
  ctx.font = '400 58px "Instrument Serif", Georgia, serif';
  const title = proj.name.length > 22 ? `${proj.name.slice(0, 20)}…` : proj.name;
  ctx.fillText(title, 48, 174);

  ctx.fillStyle = '#474f5e';
  ctx.font = '400 28px Inter, sans-serif';
  const words = proj.shortDesc.split(' ');
  let line = '';
  let y = 248;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 668 && line) {
      ctx.fillText(line, 48, y);
      line = w;
      y += 40;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 48, y);

  ctx.fillStyle = accent;
  ctx.font = '500 24px Inter, sans-serif';
  ctx.fillText('Explore Project →', 48, 396);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const ORB_PALETTES: Record<SkillCoreSpec['id'], { shell: string; ring: string }> = {
  react: { shell: '#2563a8', ring: '#5aa7f5' },
  'python-fastapi': { shell: '#1b4587', ring: '#c92434' },
  langchain: { shell: '#c92434', ring: '#f0945d' },
  mongodb: { shell: '#1e6b52', ring: '#42b88f' },
  angular: { shell: '#a61c2c', ring: '#e85d6c' },
};

/** 5 ultra-smooth architectural glass/titanium Skill Orbs + 4 crisp Work Slabs */
function InteractiveSkylineShowcase({
  scrollProgressRef,
  selectedSkillId,
  onSelectSkill,
  selectedProjectId,
  onSelectProject,
  reducedMotion,
}: {
  scrollProgressRef: MutableRefObject<number>;
  selectedSkillId: SkillCoreSpec['id'];
  onSelectSkill: (id: SkillCoreSpec['id']) => void;
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  reducedMotion: boolean;
}) {
  const { projIdle, projActive } = useMemo(() => {
    return {
      projIdle: PROJECT_SLOTS.map((p) => createEditorialProjectTex(p, false)),
      projActive: PROJECT_SLOTS.map((p) => createEditorialProjectTex(p, true)),
    };
  }, []);

  const orbRefs = useRef<(THREE.Group | null)[]>([]);
  const orbsGroupRef = useRef<THREE.Group | null>(null);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const slabRefs = useRef<(THREE.Group | null)[]>([]);
  const slabsGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    return () => {
      projIdle.forEach((t) => t.dispose());
      projActive.forEach((t) => t.dispose());
    };
  }, [projIdle, projActive]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const prog = scrollProgressRef.current;

    // Fade work slabs in gracefully only around Stop 04 (0.75)
    const distWork = Math.abs(prog - 0.75);
    const vis = Math.max(0, Math.min(1, 1 - (distWork - 0.1) / 0.12));
    if (slabsGroupRef.current) slabsGroupRef.current.visible = vis > 0.02;

    // Hide orbs after Stop 03 so Stop 04 Work stays completely uncluttered
    if (orbsGroupRef.current) orbsGroupRef.current.visible = prog < 0.64;

    slabRefs.current.forEach((g, i) => {
      if (!g) return;
      const isSel = PROJECT_SLOTS[i].id === selectedProjectId;
      const sway = reducedMotion ? 0 : Math.sin(t * 1.15 + i * 0.9) * 0.08;
      g.position.y = (i === 1 || i === 2 ? 4.6 : 3.95) + (isSel ? 0.35 : 0) + (1 - vis) * -0.9 + sway;
    });

    if (reducedMotion) return;

    orbRefs.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = 3.2 + Math.sin(t * 1.4 + i * 0.85) * 0.16;
    });
    ringRefs.current.forEach((r, i) => {
      if (!r) return;
      r.rotation.y = t * (0.55 + (i % 2) * 0.25);
      r.rotation.x = 0.5 + Math.sin(t * 0.6 + i) * 0.25;
    });
  });

  // Graceful arc for Stop 03 Skills orbs
  const orbPositions: [number, number][] = [
    [1.4, -3.5],
    [3.2, -5.0],
    [5.0, -5.8],
    [6.8, -5.0],
    [8.6, -3.5],
  ];

  return (
    <group>
      {/* 5 smooth high-segment architectural glass & brushed-metal Skill Orbs */}
      <group ref={orbsGroupRef}>
      {SKILL_CORES.map((spec, idx) => {
        const [ox, oz] = orbPositions[idx];
        const isSel = spec.id === selectedSkillId;
        const pal = ORB_PALETTES[spec.id];

        return (
          <group
            key={spec.id}
            ref={(el) => {
              orbRefs.current[idx] = el;
            }}
            position={[ox, 3.2, oz]}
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
            {/* Sculpted smooth inner sphere */}
            <mesh castShadow>
              <sphereGeometry args={[isSel ? 0.64 : 0.52, 48, 48]} />
              <meshStandardMaterial
                color={isSel ? pal.ring : pal.shell}
                metalness={0.35}
                roughness={0.18}
                envMapIntensity={1.1}
              />
            </mesh>
            {/* Sleek precision satin-titanium orbital torus */}
            <mesh
              ref={(el) => {
                ringRefs.current[idx] = el;
              }}
            >
              <torusGeometry args={[isSel ? 0.96 : 0.8, 0.032, 24, 96]} />
              <meshStandardMaterial
                color={isSel ? '#c92434' : '#ffffff'}
                metalness={0.75}
                roughness={0.22}
                envMapIntensity={1.0}
              />
            </mesh>
          </group>
        );
      })}
      </group>

      {/* 4 Crisp High-DPI Editorial Glass Project Slabs revealed near Stop 04 */}
      <group ref={slabsGroupRef} position={[-0.5, 0, -14.8]}>
        {PROJECT_SLOTS.map((proj, idx) => {
          const xOff = [-4.15, -1.38, 1.38, 4.15];
          const zOff = [0.9, -0.3, -0.3, 0.9];
          const rotY = [0.18, 0.05, -0.05, -0.18];
          const isSel = proj.id === selectedProjectId;

          return (
            <group
              key={proj.id}
              ref={(el) => {
                slabRefs.current[idx] = el;
              }}
              position={[xOff[idx], idx === 1 || idx === 2 ? 4.9 : 4.3, zOff[idx]]}
              rotation={[-0.03, rotY[idx], 0]}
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
              {/* Thin brushed-metal slab backing for crisp 3D depth */}
              <mesh position={[0, 0, -0.045]}>
                <boxGeometry args={[2.5, 1.52, 0.06]} />
                <meshStandardMaterial color="#d8d1c9" metalness={0.45} roughness={0.35} />
              </mesh>
              <mesh>
                <planeGeometry args={[2.46, 1.48]} />
                <meshBasicMaterial map={isSel ? projActive[idx] : projIdle[idx]} toneMapped={false} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/** Sunlit Manhattan-inspired rooftop terrace & real sculpted CC0 NYC skyline */
function MorningSkylineWorld({ reducedMotion, mobileLite }: { reducedMotion: boolean; mobileLite: boolean }) {
  return (
    <group>
      {/* Clean warm architectural rooftop ledge tucked LOW so Hero headline floats freely against sky */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.5, 16]} receiveShadow>
        <planeGeometry args={[86, 48]} />
        <meshStandardMaterial color="#ddd3c8" roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Classic NYC rooftop wooden water tower tucked cleanly onto left rule-of-thirds */}
      <Suspense fallback={null}>
        <GlbModel
          file="dawn/water_tower.glb"
          height={10.8}
          position={[-16.8, -1.2, -10.5]}
          rotation={[0, 0.42, 0]}
          tint="#f0dfd0"
          envMapIntensity={0.62}
          maxMetalness={0.25}
          minRoughness={0.62}
        />
      </Suspense>

      {/* Gleaming sculpted cobalt Glass Skyscrapers rising seamlessly out of morning mist */}
      <Suspense fallback={null}>
        <GlbModel
          file="dawn/glass_skyscraper.glb"
          height={48}
          position={[20.5, -24, -26]}
          rotation={[0, -0.35, 0]}
          tint="#a9c5f0"
          envMapIntensity={0.88}
          maxMetalness={0.65}
          minRoughness={0.18}
        />
        <GlbModel
          file="dawn/glass_skyscraper.glb"
          height={38}
          position={[-24.5, -20, -34]}
          rotation={[0, 0.5, 0]}
          tint="#bdd4f2"
          envMapIntensity={0.82}
          maxMetalness={0.65}
          minRoughness={0.22}
        />
        <GlbModel
          file="dawn/glass_skyscraper.glb"
          height={34}
          position={[3.2, -22, -52]}
          rotation={[0, 0.12, 0]}
          tint="#c4d6ef"
          envMapIntensity={0.76}
          maxMetalness={0.6}
          minRoughness={0.26}
        />
      </Suspense>

      {/* Iconic Art Deco Spires soaring symmetrically behind Hero, Work & Contact */}
      <Suspense fallback={null}>
        <GlbModel
          file="dawn/art_deco_skyscraper.glb"
          height={54}
          position={[-8.2, -24, -40]}
          rotation={[0, 0.25, 0]}
          tint="#f7ead8"
          envMapIntensity={0.82}
          maxMetalness={0.55}
          minRoughness={0.28}
        />
        <GlbModel
          file="dawn/art_deco_skyscraper.glb"
          height={48}
          position={[12.8, -24, -44]}
          rotation={[0, -0.6, 0]}
          tint="#ebe4dc"
          envMapIntensity={0.78}
          maxMetalness={0.45}
          minRoughness={0.32}
        />
        <GlbModel
          file="dawn/art_deco_skyscraper.glb"
          height={44}
          position={[-18.5, -22, -54]}
          rotation={[0, 0.15, 0]}
          tint="#e4ebf4"
          envMapIntensity={0.75}
          maxMetalness={0.45}
          minRoughness={0.35}
        />
      </Suspense>

      {/* Smooth crimson & cobalt sweeping silk-tension arcs */}
      <SilkTensionArcs reducedMotion={reducedMotion} />
      <SunlitMotes reducedMotion={reducedMotion} mobileLite={mobileLite} />
    </group>
  );
}

/** Silky damped 60 FPS spline camera rig with subtle cursor parallax */
function DawnCameraRig({
  scrollProgressRef,
  reducedMotion,
}: {
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const { camera, pointer } = useThree();
  const basePos = useRef(new THREE.Vector3());
  const baseLook = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const currentLook = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const fwd = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());

  useEffect(() => {
    sampleDawnCamera(scrollProgressRef.current, basePos.current, baseLook.current);
    camera.position.copy(basePos.current);
    currentLook.current.copy(baseLook.current);
    camera.lookAt(currentLook.current);
  }, [camera, scrollProgressRef]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    sampleDawnCamera(scrollProgressRef.current, basePos.current, baseLook.current);
    fwd.current.subVectors(baseLook.current, basePos.current).normalize();
    right.current.crossVectors(fwd.current, THREE.Object3D.DEFAULT_UP).normalize();

    const px = reducedMotion ? 0 : pointer.x * 1.15;
    const py = reducedMotion ? 0 : pointer.y * 0.48;
    const breatheY = reducedMotion ? 0 : Math.sin(t * 0.45) * 0.09;

    targetPos.current.copy(basePos.current).addScaledVector(right.current, px);
    targetPos.current.y += py + breatheY;

    desiredLook.current.copy(baseLook.current).addScaledVector(right.current, px * 0.42);
    desiredLook.current.y += py * 0.35;

    const damp = 1 - Math.exp(-dt * 4.8);
    camera.position.lerp(targetPos.current, reducedMotion ? 1 : damp);
    currentLook.current.lerp(desiredLook.current, reducedMotion ? 1 : damp);
    camera.lookAt(currentLook.current);
  });

  return null;
}

/**
 * High-clarity 60 FPS "Brand New Day" sunlit 3D WebGL scene:
 * Hardware MSAA, zero blurry multi-pass postprocessing, real Poly Haven golden-hour HDRI,
 * real CC0 NYC skyline GLBs, and smooth silk-tension arcs.
 */
export function BrandNewDayScene({
  scrollProgressRef,
  selectedSkillId,
  onSelectSkill,
  selectedProjectId,
  onSelectProject,
  mobileLite,
  reducedMotion,
}: BrandNewDaySceneProps) {
  const start = DAWN_CAM_POINTS[0];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: '#efe7df' }}>
      <Canvas
        shadows={mobileLite ? false : 'percentage'}
        dpr={mobileLite ? [1, 1.5] : [1, 2]}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
        camera={{ fov: 46, near: 0.25, far: 220, position: [start.x, start.y, start.z] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
      >
        <color attach="background" args={['#efe6dc']} />
        <fog attach="fog" args={['#efe5da', 34, 130]} />

        <DawnSkyDome />
        <Suspense fallback={null}>
          <Environment files={assetUrl('assets/hdri/morning_dawn_1k.hdr')} environmentIntensity={0.78} />
        </Suspense>

        {/* Warm golden morning sunlight + crisp cobalt sky bounce */}
        <hemisphereLight args={['#a9c8f2', '#e8cbb4', 0.92]} />
        <directionalLight
          position={[18, 22, 16]}
          intensity={2.2}
          color="#fff0d8"
          castShadow={!mobileLite}
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-16, 12, -20]} intensity={0.9} color="#9bc1f5" />

        <MorningSkylineWorld reducedMotion={reducedMotion} mobileLite={mobileLite} />
        <InteractiveSkylineShowcase
          scrollProgressRef={scrollProgressRef}
          selectedSkillId={selectedSkillId}
          onSelectSkill={onSelectSkill}
          selectedProjectId={selectedProjectId}
          onSelectProject={onSelectProject}
          reducedMotion={reducedMotion}
        />
        <DawnCameraRig scrollProgressRef={scrollProgressRef} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
