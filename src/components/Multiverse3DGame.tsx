import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Crosshair,
  ExternalLink,
  Flame,
  Globe,
  Navigation,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  AVENGER_DEFS,
  AvengerDef,
  EarthId,
  THREE_EARTHS,
  getEarthIdForRepo,
  getReposForEarth,
} from '../data/earthMapping';
import { GitHubRepo, PROFILE, REPOSITORIES } from '../data/githubData';
import { createAvengerRig, createDoomRig, animateRig, HumanoidRig, RigPose } from '../three/createCharacterRig';
import {
  createAvengerLabel,
  createBattleSkyDome,
  createEarthAssembly,
  createIncursionRift,
  createProjectBillboard,
  EarthAssembly,
} from '../three/createWorldAssets';
import { soundFx } from '../utils/soundFx';

interface Multiverse3DGameProps {
  incursionMode: boolean;
  focusRepo: { repo: GitHubRepo; nonce: number } | null;
  onSelectRepo: (repo: GitHubRepo) => void;
  onScrollToSection: (sectionId: string) => void;
  onTriggerLastStand: () => void;
}

interface AvengerEntity {
  def: AvengerDef;
  rig: HumanoidRig;
  label: ReturnType<typeof createAvengerLabel>;
  homePos: THREE.Vector3;
  pos: THREE.Vector3;
  hp: number;
  maxHp: number;
  state: 'fighting' | 'defeated' | 'rally';
  hitFlash: number;
  attackCd: number;
  poseTimer: number;
  strafeSeed: number;
}

interface Bolt {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  fromDoom: boolean;
  damage: number;
  life: number;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface ShockRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  expandRate: number;
}

interface LightningBolt {
  line: THREE.Line;
  mat: THREE.LineBasicMaterial;
  life: number;
}

export function Multiverse3DGame({
  incursionMode,
  focusRepo,
  onSelectRepo,
  onScrollToSection,
  onTriggerLastStand,
}: Multiverse3DGameProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const [introActive, setIntroActive] = useState(true);
  const [collectedEarths, setCollectedEarths] = useState<EarthId[]>([]);
  const [defeatedAvengers, setDefeatedAvengers] = useState<string[]>([]);
  const [discoveredIds, setDiscoveredIds] = useState<number[]>([]);
  const [nearbyRepo, setNearbyRepo] = useState<GitHubRepo | null>(null);
  const [readyToClaimEarth, setReadyToClaimEarth] = useState<EarthId | null>(null);
  const [activeEarth, setActiveEarth] = useState<EarthId>('earth-616');
  const [lastStandTriggered, setLastStandTriggered] = useState(false);
  const [dialogueToast, setDialogueToast] = useState<{ speaker: string; text: string; color: string } | null>({
    speaker: 'EARTH-616 // FINAL BATTLE',
    text: 'Doctor Doom breached the Multiverse. The Avengers are bruised—but nobody is backing down.',
    color: '#00ff9d',
  });
  const [showControls, setShowControls] = useState(true);

  const incursionRef = useRef(incursionMode);
  useEffect(() => {
    incursionRef.current = incursionMode;
  }, [incursionMode]);

  const onSelectRepoRef = useRef(onSelectRepo);
  const onTriggerLastStandRef = useRef(onTriggerLastStand);
  useEffect(() => {
    onSelectRepoRef.current = onSelectRepo;
  }, [onSelectRepo]);
  useEffect(() => {
    onTriggerLastStandRef.current = onTriggerLastStand;
  }, [onTriggerLastStand]);

  // Ref bridge so buttons & props can drive the live Three.js world cleanly
  const apiRef = useRef<{
    blast: () => void;
    boost: () => void;
    warpToEarth: (id: EarthId) => void;
    warpToRepo: (repo: GitHubRepo) => void;
    claimEarth: (id: EarthId) => void;
    rallyAll: () => void;
    resetBattle: () => void;
    skipIntro: () => void;
    nudge: (forward: number, turn: number) => void;
  } | null>(null);

  const showDialogue = (speaker: string, text: string, color: string) => {
    setDialogueToast({ speaker, text, color });
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 620;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#03050a');
    scene.fog = new THREE.FogExp2('#07090f', 0.0022);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.2, 900);

    // Sky Dome + Incursion Rift + Starfield
    const skyDome = createBattleSkyDome();
    scene.add(skyDome);

    const rift = createIncursionRift();
    scene.add(rift);

    const starCount = 2200;
    const starPos = new Float32Array(starCount * 3);
    const starCols = new Float32Array(starCount * 3);
    const palette = [new THREE.Color('#f8fafc'), new THREE.Color('#7dd3fc'), new THREE.Color('#fde68a'), new THREE.Color('#6ee7b7')];
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 760;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 420;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 760;
      const c = palette[i % palette.length];
      starCols[i * 3] = c.r;
      starCols[i * 3 + 1] = c.g;
      starCols[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCols, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ size: 1.05, vertexColors: true, transparent: true, opacity: 0.8 })
      )
    );

    // Cinematic Lighting Rig (Key + Cool Rim + Emerald Doom Light + Crimson Storm Light)
    const hemi = new THREE.HemisphereLight('#cbd5e1', '#1e1b24', 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff7ed', 1.85);
    keyLight.position.set(45, 95, 75);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#38bdf8', 0.9);
    rimLight.position.set(-70, 35, -90);
    scene.add(rimLight);

    const stormLight = new THREE.PointLight('#ef4444', 3.2, 220);
    stormLight.position.set(0, 42, -140);
    scene.add(stormLight);

    const doomLight = new THREE.PointLight('#00ff9d', 4.0, 48);
    scene.add(doomLight);

    // Drifting battleground ash / embers
    const emberCount = 420;
    const emberPos = new Float32Array(emberCount * 3);
    const emberCol = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 260;
      emberPos[i * 3 + 1] = -25 + Math.random() * 80;
      emberPos[i * 3 + 2] = -220 + Math.random() * 260;
      const isEmerald = i % 2 === 0;
      emberCol[i * 3] = isEmerald ? 0 : 0.95;
      emberCol[i * 3 + 1] = isEmerald ? 1 : 0.35;
      emberCol[i * 3 + 2] = isEmerald ? 0.6 : 0.15;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    emberGeo.setAttribute('color', new THREE.BufferAttribute(emberCol, 3));
    scene.add(
      new THREE.Points(
        emberGeo,
        new THREE.PointsMaterial({ size: 0.72, vertexColors: true, transparent: true, opacity: 0.85 })
      )
    );

    // Build Three Earths + Floating Battleground Arenas + Energy Bridges
    const earthMap = new Map<EarthId, EarthAssembly>();
    THREE_EARTHS.forEach((meta) => {
      const assembly = createEarthAssembly(meta);
      scene.add(assembly.group);
      scene.add(assembly.arenaGroup);
      earthMap.set(meta.id, assembly);
    });

    // Quantum Incursion Tether Lines connecting the 3 Arenas to the Rift & to each other
    const bridgeMat = new THREE.LineBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.32 });
    const riftBridgeMat = new THREE.LineBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.28 });
    for (let i = 0; i < THREE_EARTHS.length; i++) {
      const a = THREE_EARTHS[i].arenaPos;
      const b = THREE_EARTHS[(i + 1) % THREE_EARTHS.length].arenaPos;
      scene.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(a[0], a[1] + 0.5, a[2]),
            new THREE.Vector3(b[0], b[1] + 0.5, b[2]),
          ]),
          bridgeMat
        )
      );
      const ep = THREE_EARTHS[i].pos;
      scene.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...ep), rift.position.clone()]),
          riftBridgeMat
        )
      );
    }

    // Build Playable Articulated Humanoid Doctor Doom
    const doomRig = createDoomRig();
    const startArena = THREE_EARTHS[0].arenaPos;
    doomRig.root.position.set(startArena[0], startArena[1] + 0.5, startArena[2] + 10.5);
    scene.add(doomRig.root);

    // Build 6 Articulated Humanoid Avengers stationed on their respective Earth Arenas
    const avengers: AvengerEntity[] = AVENGER_DEFS.map((def, idx) => {
      const meta = THREE_EARTHS.find((e) => e.id === def.earthId)!;
      const rig = createAvengerRig(def);
      const homePos = new THREE.Vector3(
        meta.arenaPos[0] + def.offsetOnArena[0],
        meta.arenaPos[1] + 0.05,
        meta.arenaPos[2] + def.offsetOnArena[1]
      );
      rig.root.position.copy(homePos);
      scene.add(rig.root);

      const label = createAvengerLabel(def.name, def.color);
      label.update(def.hp, def.hp, def.battleLine, 'fighting');
      label.sprite.position.set(0, def.id === 'hulk' ? 7.6 : 5.9, 0);
      rig.root.add(label.sprite);

      return {
        def,
        rig,
        label,
        homePos,
        pos: homePos.clone(),
        hp: def.hp,
        maxHp: def.hp,
        state: 'fighting',
        hitFlash: 0,
        attackCd: 1.4 + idx * 0.45,
        poseTimer: 0,
        strafeSeed: idx * 1.7,
      };
    });

    // Spawn all 25 GitHub Projects around their assigned Earth Arenas with readable 3D Billboards!
    const projectPickables: THREE.Object3D[] = [];
    const projectNodes: {
      repo: GitHubRepo;
      earthId: EarthId;
      group: THREE.Group;
      crystal: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      sprite: THREE.Sprite;
      discovered: boolean;
      basePos: THREE.Vector3;
    }[] = [];

    THREE_EARTHS.forEach((meta) => {
      const repos = getReposForEarth(meta.id);
      repos.forEach((repo, i) => {
        const angle = (i / repos.length) * Math.PI * 2 + 0.35;
        const radius = 21.5 + (i % 2) * 5.2;
        const yOff = 2.6 + (i % 3) * 2.2;
        const pos = new THREE.Vector3(
          meta.arenaPos[0] + Math.cos(angle) * radius,
          meta.arenaPos[1] + yOff,
          meta.arenaPos[2] + Math.sin(angle) * radius
        );

        const group = new THREE.Group();
        group.position.copy(pos);

        const isOmega = repo.threatTier === 'OMEGA';
        const mat = new THREE.MeshStandardMaterial({
          color: isOmega ? '#00ff9d' : meta.accentHex,
          emissive: isOmega ? '#059669' : meta.accentHex,
          emissiveIntensity: 0.65,
          metalness: 0.78,
          roughness: 0.2,
        });
        const crystal = new THREE.Mesh(
          isOmega ? new THREE.OctahedronGeometry(1.5, 0) : new THREE.BoxGeometry(1.85, 1.85, 1.85),
          mat
        );
        crystal.userData.repo = repo;
        group.add(crystal);

        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(2.15, 0.08, 8, 28),
          new THREE.MeshBasicMaterial({ color: isOmega ? '#00ff9d' : meta.accentHex, transparent: true, opacity: 0.6 })
        );
        halo.rotation.x = Math.PI / 2;
        group.add(halo);

        const sprite = createProjectBillboard(repo, meta);
        sprite.position.set(0, 3.2, 0);
        sprite.userData.repo = repo;
        group.add(sprite);

        scene.add(group);
        projectPickables.push(crystal, sprite);
        projectNodes.push({ repo, earthId: meta.id, group, crystal, mat, sprite, discovered: false, basePos: pos });
      });
    });

    // Combat VFX Pools
    const bolts: Bolt[] = [];
    const particles: Particle[] = [];
    const shockRings: ShockRing[] = [];
    const lightningBolts: LightningBolt[] = [];

    const spawnBurst = (pos: THREE.Vector3, color: string, count = 14, speed = 11) => {
      const geo = new THREE.SphereGeometry(0.28, 6, 6);
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(pos);
        scene.add(mesh);
        particles.push({
          mesh,
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * speed,
            (Math.random() - 0.2) * speed,
            (Math.random() - 0.5) * speed
          ),
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
        });
      }
    };

    const spawnShockRing = (pos: THREE.Vector3, color: string, expandRate = 28) => {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.35, 32), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.copy(pos);
      mesh.position.y += 0.25;
      scene.add(mesh);
      shockRings.push({ mesh, mat, life: 0.55, maxLife: 0.55, expandRate });
    };

    const spawnLightning = (from: THREE.Vector3, to: THREE.Vector3, color: string) => {
      const pts: THREE.Vector3[] = [];
      const segments = 9;
      for (let i = 0; i <= segments; i++) {
        const f = i / segments;
        const p = new THREE.Vector3().lerpVectors(from, to, f);
        if (i > 0 && i < segments) {
          p.x += (Math.random() - 0.5) * 4.5;
          p.y += (Math.random() - 0.5) * 3.5;
          p.z += (Math.random() - 0.5) * 4.5;
        }
        pts.push(p);
      }
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 });
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
      scene.add(line);
      lightningBolts.push({ line, mat, life: 0.22 });
    };

    // Mutable Simulation State
    const claimedSet = new Set<EarthId>();
    const defeatedSet = new Set<string>();
    const discoveredSet = new Set<number>();

    const doom = {
      pos: doomRig.root.position,
      vel: new THREE.Vector3(),
      yaw: 0,
      boostCd: 0,
      attackAnim: 0,
      hitFlash: 0,
    };

    const camCtrl = {
      orbitYaw: 0,
      orbitPitch: 0.28,
      distance: 19,
      dragging: false,
      dragMoved: false,
      lastX: 0,
      lastY: 0,
      shake: 0,
      introTime: 0,
      introDone: false,
      smoothGoal: null as THREE.Vector3 | null,
      desiredLook: doom.pos.clone(),
    };

    const keys: Record<string, boolean> = {};
    let nearestRepoId: number | null = null;
    let currentClaimCandidate: EarthId | null = null;
    let currentActiveEarth: EarthId = 'earth-616';
    let ambientLightningCd = 1.6;
    let ralliedAll = false;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const finishIntro = () => {
      if (camCtrl.introDone) return;
      camCtrl.introDone = true;
      setIntroActive(false);
    };

    const updateEarthLabels = () => {
      THREE_EARTHS.forEach((meta) => {
        const ea = earthMap.get(meta.id);
        if (!ea) return;
        const alive = avengers.filter((a) => a.def.earthId === meta.id && a.state !== 'defeated').length;
        const claimed = claimedSet.has(meta.id);
        ea.updateLabel(claimed, alive);
        if (claimed) {
          ea.ringMat.color.set('#00ff9d');
          ea.atmoMat.color.set('#00ff9d');
          ea.captureCoreMat.color.set('#00ff9d');
          ea.captureCoreMat.opacity = 0.9;
        } else if (alive === 0) {
          ea.captureCoreMat.color.set('#00ff9d');
          ea.captureCoreMat.opacity = 0.85;
        } else {
          ea.ringMat.color.set(meta.accentHex);
          ea.atmoMat.color.set(meta.atmoColor);
          ea.captureCoreMat.color.set(meta.accentHex);
          ea.captureCoreMat.opacity = 0.35;
        }
      });
    };

    const claimEarthById = (id: EarthId) => {
      if (claimedSet.has(id)) return;
      claimedSet.add(id);
      const ea = earthMap.get(id)!;
      soundFx.playEarthClaimed();
      spawnShockRing(ea.arenaGroup.position.clone().add(new THREE.Vector3(0, 1, 0)), '#00ff9d', 52);
      spawnBurst(ea.group.position, '#00ff9d', 28, 30);
      camCtrl.shake = 0.95;
      updateEarthLabels();
      setCollectedEarths(Array.from(claimedSet));
      setReadyToClaimEarth(null);
      currentClaimCandidate = null;
      showDialogue(
        `${ea.meta.name} CLAIMED`,
        `Doctor Doom locked ${ea.meta.name} (${ea.meta.portfolioChapter}) — yet the fallen heroes haven't stopped breathing.`,
        '#00ff9d'
      );

      // If all 3 Earths collected, trigger the cinematic Final Stand Rally automatically after a beat!
      if (claimedSet.size === THREE_EARTHS.length && !ralliedAll) {
        window.setTimeout(() => {
          triggerRallyAll();
        }, 2200);
      }
    };

    const triggerRallyAll = () => {
      ralliedAll = true;
      setLastStandTriggered(true);
      onTriggerLastStandRef.current();
      soundFx.playThunder();
      avengers.forEach((av) => {
        av.state = 'rally';
        av.hp = av.maxHp;
        av.label.update(av.hp, av.maxHp, av.def.rallyLine, 'rally');
        spawnShockRing(av.pos, '#fbbf24', 24);
      });
      defeatedSet.clear();
      setDefeatedAvengers([]);
      updateEarthLabels();
      camCtrl.shake = 1.1;
      showDialogue(
        'FINAL STAND // AVENGERS NEVER GIVE UP',
        '"On your left..." All 6 battered Avengers rise together across the Three Earths. Explore Rahul’s full portfolio below!',
        '#fbbf24'
      );
    };

    const fireDoomBolt = (targetPoint?: THREE.Vector3) => {
      finishIntro();
      doom.attackAnim = 0.32;
      soundFx.playBlast();

      const forward = targetPoint
        ? targetPoint.clone().sub(doom.pos.clone().add(new THREE.Vector3(0, 2.2, 0))).normalize()
        : new THREE.Vector3(-Math.sin(doom.yaw), 0, -Math.cos(doom.yaw)).normalize();

      if (targetPoint) {
        doom.yaw = Math.atan2(-forward.x, -forward.z);
      }

      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 10, 10),
        new THREE.MeshBasicMaterial({ color: '#00ff9d' })
      );
      mesh.position.copy(doom.pos).add(new THREE.Vector3(0, 2.4, 0)).addScaledVector(forward, 1.9);
      scene.add(mesh);

      bolts.push({ mesh, vel: forward.multiplyScalar(58), fromDoom: true, damage: 28, life: 1.8 });
      spawnBurst(mesh.position, '#00ff9d', 6, 8);
    };

    const triggerBoost = () => {
      finishIntro();
      if (doom.boostCd > 0) return;
      doom.boostCd = 0.9;
      const fwd = new THREE.Vector3(-Math.sin(camCtrl.orbitYaw), 0, -Math.cos(camCtrl.orbitYaw)).normalize();
      doom.vel.addScaledVector(fwd, 52);
      doom.yaw = camCtrl.orbitYaw;
      soundFx.playPortalOpen();
      spawnShockRing(doom.pos, '#00ff9d', 26);
      camCtrl.shake = 0.45;
    };

    const warpToEarth = (id: EarthId) => {
      finishIntro();
      const meta = THREE_EARTHS.find((e) => e.id === id);
      if (!meta) return;
      soundFx.playPortalOpen();
      doom.pos.set(meta.arenaPos[0], meta.arenaPos[1] + 0.6, meta.arenaPos[2] + 10.5);
      doom.vel.set(0, 0, 0);
      doom.yaw = 0;
      camCtrl.orbitYaw = 0;
      currentActiveEarth = id;
      setActiveEarth(id);
      spawnShockRing(doom.pos, meta.accentHex, 30);
      showDialogue(`${meta.name} // ${meta.subtitle.toUpperCase()}`, meta.portfolioChapter, meta.accentHex);
    };

    const warpToRepo = (repo: GitHubRepo) => {
      finishIntro();
      const node = projectNodes.find((n) => n.repo.id === repo.id);
      if (!node) return;
      const earthMeta = THREE_EARTHS.find((e) => e.id === node.earthId)!;
      soundFx.playPortalOpen();
      const outDir = node.basePos
        .clone()
        .sub(new THREE.Vector3(...earthMeta.arenaPos))
        .setY(0)
        .normalize();
      doom.pos.copy(node.basePos).addScaledVector(outDir, 7.2);
      doom.pos.y = Math.max(earthMeta.arenaPos[1] + 0.8, node.basePos.y - 1.2);
      doom.vel.set(0, 0, 0);
      const lookDir = node.basePos.clone().sub(doom.pos);
      doom.yaw = Math.atan2(-lookDir.x, -lookDir.z);
      camCtrl.orbitYaw = doom.yaw;
      currentActiveEarth = node.earthId;
      setActiveEarth(node.earthId);
      if (!node.discovered) {
        node.discovered = true;
        discoveredSet.add(repo.id);
        setDiscoveredIds(Array.from(discoveredSet));
      }
      setNearbyRepo(repo);
      nearestRepoId = repo.id;
      spawnShockRing(node.basePos, '#00ff9d', 22);
      showDialogue(repo.name, `${earthMeta.name} · ${repo.language} · ${repo.threatTier}`, '#00ff9d');
    };

    const resetBattle = () => {
      claimedSet.clear();
      defeatedSet.clear();
      ralliedAll = false;
      setCollectedEarths([]);
      setDefeatedAvengers([]);
      setLastStandTriggered(false);
      setReadyToClaimEarth(null);
      avengers.forEach((av) => {
        av.hp = av.maxHp;
        av.state = 'fighting';
        av.pos.copy(av.homePos);
        av.hitFlash = 0;
        av.label.update(av.hp, av.maxHp, av.def.battleLine, 'fighting');
      });
      updateEarthLabels();
      warpToEarth('earth-616');
      showDialogue('BATTLE RESET', 'All Three Earths restored. Defeat the defenders or explore the 25 project beacons!', '#00ff9d');
    };

    apiRef.current = {
      blast: () => fireDoomBolt(),
      boost: triggerBoost,
      warpToEarth,
      warpToRepo,
      claimEarth: claimEarthById,
      rallyAll: triggerRallyAll,
      resetBattle,
      skipIntro: finishIntro,
      nudge: (fwd, turn) => {
        finishIntro();
        camCtrl.orbitYaw += turn * 0.25;
        doom.yaw = camCtrl.orbitYaw;
        const dir = new THREE.Vector3(-Math.sin(doom.yaw), 0, -Math.cos(doom.yaw));
        doom.vel.addScaledVector(dir, fwd * 22);
      },
    };

    // Input Listeners
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        finishIntro();
      }
      if (k === ' ') {
        e.preventDefault();
        fireDoomBolt();
      } else if (k === 'shift') {
        triggerBoost();
      } else if (k === 'f' && nearestRepoId !== null) {
        const pn = projectNodes.find((n) => n.repo.id === nearestRepoId);
        if (pn) {
          soundFx.playPortalOpen();
          onSelectRepoRef.current(pn.repo);
        }
      } else if (k === 'c' && currentClaimCandidate) {
        claimEarthById(currentClaimCandidate);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      camCtrl.dragging = true;
      camCtrl.dragMoved = false;
      camCtrl.lastX = e.clientX;
      camCtrl.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!camCtrl.dragging) return;
      const dx = e.clientX - camCtrl.lastX;
      const dy = e.clientY - camCtrl.lastY;
      if (Math.hypot(dx, dy) > 4) camCtrl.dragMoved = true;
      camCtrl.orbitYaw -= dx * 0.0065;
      camCtrl.orbitPitch = Math.max(-0.1, Math.min(1.05, camCtrl.orbitPitch + dy * 0.005));
      camCtrl.lastX = e.clientX;
      camCtrl.lastY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (camCtrl.dragging && !camCtrl.dragMoved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);

        // 1. Click a 3D Project Billboard / Crystal -> open Dossier!
        const hits = raycaster.intersectObjects(projectPickables, false);
        if (hits.length > 0 && hits[0].object.userData.repo) {
          const repo = hits[0].object.userData.repo as GitHubRepo;
          soundFx.playPortalOpen();
          onSelectRepoRef.current(repo);
          camCtrl.dragging = false;
          return;
        }

        // 2. Otherwise aim and fire an arcane bolt toward where user clicked!
        const aimPoint = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, 65);
        fireDoomBolt(aimPoint);
      }
      camCtrl.dragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      // Only zoom when holding pointer inside canvas
      camCtrl.distance = Math.max(10.5, Math.min(44, camCtrl.distance + e.deltaY * 0.018));
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);

    // ================= MAIN 60FPS ANIMATION LOOP =================
    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Sync atmospheric tint with navbar Incursion / Last Stand toggle
      const isLastStand = incursionRef.current || ralliedAll;
      stormLight.color.set(isLastStand ? '#f59e0b' : '#ef4444');
      stormLight.intensity = isLastStand ? 4.4 : 3.2 + Math.sin(elapsed * 3) * 0.5;
      rift.rotation.z = elapsed * 0.14;

      // Ambient sky lightning connecting Rift to Arenas
      ambientLightningCd -= dt;
      if (ambientLightningCd <= 0) {
        ambientLightningCd = 1.6 + Math.random() * 2.4;
        const pick = THREE_EARTHS[Math.floor(Math.random() * THREE_EARTHS.length)];
        const from = rift.position.clone();
        const to = new THREE.Vector3(...pick.arenaPos).add(
          new THREE.Vector3((Math.random() - 0.5) * 14, 2, (Math.random() - 0.5) * 14)
        );
        spawnLightning(from, to, isLastStand ? '#fbbf24' : '#00ff9d');
        if (soundFx.enabled && Math.random() < 0.35) soundFx.playThunder();
      }

      // Rotate the Three Earths, clouds, floating debris & capture cores
      earthMap.forEach((ea) => {
        ea.sphere.rotation.y += dt * 0.075;
        ea.clouds.rotation.y += dt * 0.11;
        ea.ring.rotation.z += dt * 0.16;
        ea.captureCore.rotation.y += dt * 1.4;
        ea.captureCore.position.y = 3.2 + Math.sin(elapsed * 2.4) * 0.55;
        ea.floatingRocks.forEach((r, i) => {
          r.rotation.x += dt * 0.3;
          r.position.y += Math.sin(elapsed * 1.5 + i) * dt * 0.35;
        });
      });

      // Doom Movement (relative to camera orbit yaw!)
      let moveF = 0;
      let moveR = 0;
      if (keys['w'] || keys['arrowup']) moveF += 1;
      if (keys['s'] || keys['arrowdown']) moveF -= 1;
      if (keys['d'] || keys['arrowright']) moveR += 1;
      if (keys['a'] || keys['arrowleft']) moveR -= 1;

      const fwdVec = new THREE.Vector3(-Math.sin(camCtrl.orbitYaw), 0, -Math.cos(camCtrl.orbitYaw));
      const rightVec = new THREE.Vector3(Math.cos(camCtrl.orbitYaw), 0, -Math.sin(camCtrl.orbitYaw));
      const moveDir = new THREE.Vector3();
      if (moveF !== 0 || moveR !== 0) {
        moveDir.addScaledVector(fwdVec, moveF).addScaledVector(rightVec, moveR).normalize();
        doom.vel.addScaledVector(moveDir, 76 * dt);
        doom.yaw = Math.atan2(-moveDir.x, -moveDir.z);
      }

      if (keys['q']) doom.vel.y += 45 * dt;
      if (keys['e']) doom.vel.y -= 45 * dt;

      const damp = Math.pow(0.06, dt);
      doom.vel.multiplyScalar(damp);
      doom.pos.addScaledVector(doom.vel, dt);
      doom.pos.y = Math.max(-12, Math.min(34, doom.pos.y));
      doom.pos.x = Math.max(-155, Math.min(155, doom.pos.x));
      doom.pos.z = Math.max(-210, Math.min(30, doom.pos.z));

      if (doom.boostCd > 0) doom.boostCd -= dt;
      if (doom.attackAnim > 0) doom.attackAnim -= dt;
      if (doom.hitFlash > 0) doom.hitFlash -= dt * 24;

      doomRig.root.rotation.y = doom.yaw;
      const horizSpeed = Math.hypot(doom.vel.x, doom.vel.z);
      const doomPose: RigPose =
        doom.attackAnim > 0 ? 'attack' : horizSpeed > 2.2 ? 'fly' : 'combat';
      animateRig(doomRig, doomPose, elapsed, horizSpeed / 22, Math.max(0, doom.hitFlash));
      doomLight.position.copy(doom.pos).add(new THREE.Vector3(0, 3.8, 1));

      // Detect nearest Earth Arena
      let nearestEarth: EarthId = activeEarth;
      let nearestEarthDist = Infinity;
      THREE_EARTHS.forEach((meta) => {
        const d = doom.pos.distanceTo(new THREE.Vector3(...meta.arenaPos));
        if (d < nearestEarthDist) {
          nearestEarthDist = d;
          nearestEarth = meta.id;
        }
      });

      // Check ready-to-claim Earth core
      let claimCandidate: EarthId | null = null;
      for (const meta of THREE_EARTHS) {
        if (claimedSet.has(meta.id)) continue;
        const alive = avengers.some((a) => a.def.earthId === meta.id && a.state !== 'defeated');
        if (!alive) {
          const corePos = earthMap.get(meta.id)!.captureCore.getWorldPosition(new THREE.Vector3());
          if (doom.pos.distanceTo(corePos) < 6.5) {
            claimEarthById(meta.id);
          } else if (doom.pos.distanceTo(new THREE.Vector3(...meta.arenaPos)) < 28) {
            claimCandidate = meta.id;
          }
        }
      }
      if (claimCandidate !== currentClaimCandidate) {
        currentClaimCandidate = claimCandidate;
        setReadyToClaimEarth(claimCandidate);
      }

      // Update Articulated Avengers AI, Fighting, Defeated Kneeling & Rally!
      for (const av of avengers) {
        if (av.hitFlash > 0) av.hitFlash -= dt * 28;
        if (av.poseTimer > 0) av.poseTimer -= dt;

        const toDoom = doom.pos.clone().sub(av.pos);
        const dist = toDoom.length();
        const faceAngle = Math.atan2(-toDoom.x, -toDoom.z);
        av.rig.root.rotation.y += Math.sin(faceAngle - av.rig.root.rotation.y) * 0.1;

        if (av.state === 'defeated') {
          animateRig(av.rig, 'defeated', elapsed + av.strafeSeed, 0, Math.max(0, av.hitFlash));
          av.rig.root.position.copy(av.pos);
          // Occasional spark flicker showing battered armor
          if (Math.random() < dt * 1.4) {
            spawnBurst(av.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), av.def.secondaryColor, 2, 4);
          }
          continue;
        }

        // Gentle tactical strafing around home platform spot
        const strafeX = Math.sin(elapsed * 0.95 + av.strafeSeed) * 2.8;
        const strafeZ = Math.cos(elapsed * 0.8 + av.strafeSeed) * 2.2;
        av.pos.lerp(new THREE.Vector3(av.homePos.x + strafeX, av.homePos.y, av.homePos.z + strafeZ), dt * 1.8);
        av.rig.root.position.copy(av.pos);

        // Pose
        let pose: RigPose = av.state === 'rally' ? 'rally' : 'combat';
        if (av.hitFlash > 1.5) pose = 'hit';
        else if (av.poseTimer > 0) pose = 'attack';
        animateRig(av.rig, pose, elapsed + av.strafeSeed, 0, Math.max(0, av.hitFlash));

        // Active battle fire when Doom is near this Earth Arena (or during intro clash!)
        const shouldFight = dist < 34 || (!camCtrl.introDone && av.def.earthId === 'earth-616');
        av.attackCd -= dt;
        if (shouldFight && av.attackCd <= 0) {
          av.attackCd = av.state === 'rally' ? 1.5 + Math.random() * 0.8 : 2.2 + Math.random() * 1.3;
          av.poseTimer = 0.45;
          const aim = toDoom.clone().normalize();
          const origin = av.pos.clone().add(new THREE.Vector3(0, 2.8, 0));

          if (av.def.id === 'thor') {
            spawnLightning(origin.clone().add(new THREE.Vector3(0, 22, 0)), origin, '#38bdf8');
            spawnLightning(origin, doom.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), '#7dd3fc');
            if (soundFx.enabled && dist < 34) soundFx.playThunder();
          } else if (av.def.id === 'hulk') {
            spawnShockRing(av.pos, '#22c55e', 24);
          } else {
            const projMesh = new THREE.Mesh(
              new THREE.SphereGeometry(av.def.id === 'cap' ? 0.65 : 0.42, 8, 8),
              new THREE.MeshBasicMaterial({ color: av.def.secondaryColor })
            );
            projMesh.position.copy(origin);
            scene.add(projMesh);
            bolts.push({ mesh: projMesh, vel: aim.multiplyScalar(28), fromDoom: false, damage: 1, life: 1.5 });
          }
        }
      }

      // Update Bolts & Hit Detection
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.mesh.position.addScaledVector(b.vel, dt);
        b.life -= dt;
        let remove = b.life <= 0;

        if (b.fromDoom && !remove) {
          for (const av of avengers) {
            if (av.state === 'defeated') continue;
            const hitCenter = av.pos.clone().add(new THREE.Vector3(0, 2.4, 0));
            if (b.mesh.position.distanceTo(hitCenter) < (av.def.id === 'hulk' ? 3.8 : 2.9)) {
              av.hp -= b.damage;
              av.hitFlash = 8;
              camCtrl.shake = 0.4;
              remove = true;
              soundFx.playHit(av.hp <= 0);
              spawnBurst(b.mesh.position, av.def.color, 14, 16);

              if (av.hp <= 0) {
                av.hp = 0;
                av.state = 'defeated';
                defeatedSet.add(av.def.id);
                setDefeatedAvengers(Array.from(defeatedSet));
                av.label.update(0, av.maxHp, av.def.defeatedLine, 'defeated');
                spawnShockRing(av.pos, av.def.color, 26);
                updateEarthLabels();
                showDialogue(`${av.def.name} — KNEELING`, `"${av.def.defeatedLine}"`, av.def.color);
              } else {
                av.label.update(av.hp, av.maxHp, av.def.battleLine, av.state);
              }
              break;
            }
          }
        } else if (!b.fromDoom && !remove) {
          const doomCenter = doom.pos.clone().add(new THREE.Vector3(0, 2.4, 0));
          if (b.mesh.position.distanceTo(doomCenter) < 2.3) {
            doom.hitFlash = 6;
            camCtrl.shake = 0.28;
            remove = true;
            spawnBurst(b.mesh.position, '#ef4444', 8, 12);
          }
        }

        if (remove) {
          scene.remove(b.mesh);
          bolts.splice(i, 1);
        }
      }

      // Update Particles, Shock Rings & Lightning
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.mesh.position.addScaledVector(p.vel, dt);
        p.life -= dt;
        const r = Math.max(0.01, p.life / p.maxLife);
        p.mesh.scale.setScalar(r);
        if (p.life <= 0) {
          scene.remove(p.mesh);
          particles.splice(i, 1);
        }
      }

      for (let i = shockRings.length - 1; i >= 0; i--) {
        const s = shockRings[i];
        s.life -= dt;
        const scale = 1 + (s.maxLife - s.life) * s.expandRate * 0.45;
        s.mesh.scale.setScalar(scale);
        s.mat.opacity = Math.max(0, (s.life / s.maxLife) * 0.9);
        if (s.life <= 0) {
          scene.remove(s.mesh);
          shockRings.splice(i, 1);
        }
      }

      for (let i = lightningBolts.length - 1; i >= 0; i--) {
        const l = lightningBolts[i];
        l.life -= dt;
        l.mat.opacity = Math.max(0, l.life / 0.22);
        if (l.life <= 0) {
          scene.remove(l.line);
          lightningBolts.splice(i, 1);
        }
      }

      // Animate 25 Orbiting Project Relics & Proximity Lock
      let closestNode: (typeof projectNodes)[number] | null = null;
      let closestDist = 11.5;
      for (let i = 0; i < projectNodes.length; i++) {
        const pn = projectNodes[i];
        pn.crystal.rotation.y += dt * 1.1;
        pn.crystal.rotation.x += dt * 0.45;
        pn.group.position.y = pn.basePos.y + Math.sin(elapsed * 2 + i) * 0.55;
        const d = doom.pos.distanceTo(pn.group.position);
        if (d < closestDist) {
          closestDist = d;
          closestNode = pn;
        }
      }

      if (closestNode) {
        if (!closestNode.discovered) {
          closestNode.discovered = true;
          discoveredSet.add(closestNode.repo.id);
          closestNode.mat.color.set('#00ff9d');
          closestNode.mat.emissive.set('#059669');
          setDiscoveredIds(Array.from(discoveredSet));
        }
        if (nearestRepoId !== closestNode.repo.id) {
          nearestRepoId = closestNode.repo.id;
          setNearbyRepo(closestNode.repo);
        }
      } else if (nearestRepoId !== null) {
        nearestRepoId = null;
        setNearbyRepo(null);
      }

      // Drift ambient embers gently upward
      const eArr = emberGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < emberCount; i++) {
        eArr[i * 3 + 1] += dt * (2.6 + (i % 4) * 0.9);
        if (eArr[i * 3 + 1] > 60) eArr[i * 3 + 1] = -25;
      }
      emberGeo.attributes.position.needsUpdate = true;

      // Camera Choreography: Opening Sweep -> Smooth Interactive Third-Person Orbit Chase
      if (!camCtrl.introDone) {
        camCtrl.introTime += dt;
        const t = Math.min(1, camCtrl.introTime / 4.2);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const startPos = new THREE.Vector3(18, 36, 48);
        const midPos = new THREE.Vector3(startArena[0] + 22, 12, startArena[2] + 18);
        const endPos = doom.pos
          .clone()
          .add(new THREE.Vector3(0, 6.8, camCtrl.distance));
        const p = new THREE.Vector3();
        if (ease < 0.5) p.lerpVectors(startPos, midPos, ease * 2);
        else p.lerpVectors(midPos, endPos, (ease - 0.5) * 2);
        camera.position.copy(p);
        camera.lookAt(startArena[0], startArena[1] + 2.8, startArena[2] - 2);
        if (t >= 1) finishIntro();
      } else {
        const horiz = Math.cos(camCtrl.orbitPitch) * camCtrl.distance;
        const vert = Math.sin(camCtrl.orbitPitch) * camCtrl.distance + 3.2;
        const targetCam = doom.pos.clone().add(
          new THREE.Vector3(
            Math.sin(camCtrl.orbitYaw) * horiz,
            vert,
            Math.cos(camCtrl.orbitYaw) * horiz
          )
        );
        camera.position.lerp(targetCam, 1 - Math.exp(-dt * 7.5));
        const lookGoal = doom.pos.clone().add(new THREE.Vector3(0, 3.0, 0));
        camCtrl.desiredLook.lerp(lookGoal, 1 - Math.exp(-dt * 10));
        camera.lookAt(camCtrl.desiredLook);
      }

      if (camCtrl.shake > 0.01) {
        camera.position.x += (Math.random() - 0.5) * camCtrl.shake * 1.6;
        camera.position.y += (Math.random() - 0.5) * camCtrl.shake * 1.2;
        camCtrl.shake = Math.max(0, camCtrl.shake - dt * 2.8);
      }

      if (nearestEarth !== currentActiveEarth && nearestEarthDist < 32) {
        currentActiveEarth = nearestEarth;
        setActiveEarth(nearestEarth);
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Handle bidirectional jump when user clicks "Locate in 3D" in the ProjectVault below!
  useEffect(() => {
    if (focusRepo) {
      apiRef.current?.warpToRepo(focusRepo.repo);
    }
  }, [focusRepo]);

  if (webglError) {
    return (
      <section
        id="arena"
        className="citadel-container"
        style={{ padding: '48px 24px', textAlign: 'center' }}
      >
        <div className="doom-panel" style={{ padding: '32px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '10px' }}>
            3D WebGL Renderer Unavailable
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Your browser does not have hardware/WebGL graphics enabled right now. Scroll below to explore Rahul&apos;s full portfolio and all 25 repositories.
          </p>
          <button onClick={() => onScrollToSection('vault')} className="doom-btn">
            Open Project Vault
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="arena"
      style={{
        position: 'relative',
        width: '100%',
        height: 'calc(100vh - 70px)',
        minHeight: '600px',
        overflow: 'hidden',
        borderBottom: '1px solid var(--border-bright)',
      }}
    >
      {/* Full-Viewport 3D WebGL Final Battle Canvas */}
      <div
        ref={mountRef}
        style={{ width: '100%', height: '100%', cursor: 'grab', touchAction: 'none' }}
      />

      {/* Top-Left: Three Earths Progress + Avengers Status */}
      <div
        className="doom-panel"
        style={{
          position: 'absolute',
          top: '14px',
          left: '14px',
          padding: '14px 16px',
          maxWidth: '310px',
          width: 'calc(100vw - 28px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              color: 'var(--accent-bright)',
              fontFamily: 'var(--font-display)',
              fontSize: '0.84rem',
              fontWeight: 700,
            }}
          >
            <Trophy size={15} /> FINAL BATTLE // 3 EARTHS
          </span>
          <button
            onClick={() => apiRef.current?.resetBattle()}
            title="Reset Battle"
            style={{
              background: 'transparent',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              padding: '4px 6px',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <RotateCcw size={12} />
          </button>
        </div>

        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.73rem',
            color: 'var(--text-secondary)',
            marginTop: '8px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '4px 10px',
          }}
        >
          <span>
            EARTHS: <strong style={{ color: 'var(--accent-bright)' }}>{collectedEarths.length}/3</strong>
          </span>
          <span>
            REPOS: <strong style={{ color: '#38bdf8' }}>{discoveredIds.length}/{REPOSITORIES.length}</strong>
          </span>
          <span style={{ gridColumn: '1 / -1' }}>
            AVENGERS:{' '}
            <strong style={{ color: lastStandTriggered ? '#fbbf24' : '#ef4444' }}>
              {lastStandTriggered
                ? 'RISEN TOGETHER!'
                : `${defeatedAvengers.length}/6 KNEELING (UNBROKEN)`}
            </strong>
          </span>
        </div>

        {/* Avenger Mini Badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
          {AVENGER_DEFS.map((a) => {
            const down = defeatedAvengers.includes(a.id);
            return (
              <span
                key={a.id}
                onClick={() => apiRef.current?.warpToEarth(a.earthId)}
                title={`Warp to ${a.name} (${a.earthId.toUpperCase()})`}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.62rem',
                  padding: '2px 6px',
                  cursor: 'pointer',
                  border: `1px solid ${
                    lastStandTriggered ? '#fbbf24' : down ? '#ef4444' : a.color
                  }`,
                  background: down ? 'rgba(239,68,68,0.18)' : `${a.color}22`,
                  color: down ? '#fca5a5' : '#f8fafc',
                }}
              >
                {a.shortName} {down ? '⚡' : ''}
              </span>
            );
          })}
        </div>

        {/* Three Earths Warp Bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '10px' }}>
          {THREE_EARTHS.map((e) => {
            const claimed = collectedEarths.includes(e.id);
            const active = activeEarth === e.id;
            return (
              <button
                key={e.id}
                onClick={() => apiRef.current?.warpToEarth(e.id)}
                className="doom-btn doom-btn-ghost"
                style={{
                  padding: '6px 9px',
                  fontSize: '0.68rem',
                  justifyContent: 'space-between',
                  borderColor: claimed ? '#00ff9d' : active ? e.accentHex : 'var(--border)',
                  color: claimed ? '#00ff9d' : 'var(--text-primary)',
                  background: active ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.28)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Navigation size={11} /> {e.name}
                </span>
                <span style={{ fontSize: '0.62rem', color: claimed ? '#00ff9d' : 'var(--text-muted)' }}>
                  {claimed ? 'CLAIMED' : `${getReposForEarth(e.id).length} repos`}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
          <button
            onClick={() => apiRef.current?.rallyAll()}
            className="doom-btn"
            style={{
              padding: '6px 8px',
              fontSize: '0.67rem',
              flex: 1,
              borderColor: '#f59e0b',
              color: '#fde68a',
              background: 'rgba(245, 158, 11, 0.16)',
            }}
          >
            <Flame size={12} /> Final Stand
          </button>
          <button
            onClick={() => onScrollToSection('hero')}
            className="doom-btn doom-btn-ghost"
            style={{ padding: '6px 8px', fontSize: '0.67rem', flex: 1 }}
          >
            Full Portfolio
          </button>
        </div>
      </div>

      {/* Top-Center: Cinematic Dialogue & Story Toast */}
      {dialogueToast && (
        <div
          className="doom-panel"
          style={{
            position: 'absolute',
            top: '14px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 18px',
            maxWidth: '520px',
            width: 'calc(100vw - 320px)',
            minWidth: '250px',
            textAlign: 'center',
            borderColor: dialogueToast.color,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.66rem',
              color: dialogueToast.color,
              letterSpacing: '0.14em',
              fontWeight: 700,
            }}
          >
            <Sparkles size={11} style={{ display: 'inline', marginRight: '6px' }} />
            {dialogueToast.speaker}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-primary)', marginTop: '3px', lineHeight: 1.35 }}>
            {dialogueToast.text}
          </div>
        </div>
      )}

      {/* Top-Right: Skip Intro or Claim Earth Prompt + Quick About Chip */}
      <div
        style={{
          position: 'absolute',
          top: '14px',
          right: '14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '8px',
        }}
      >
        {introActive && (
          <button onClick={() => apiRef.current?.skipIntro()} className="doom-btn" style={{ padding: '7px 12px', fontSize: '0.72rem' }}>
            Skip Intro &amp; Play
          </button>
        )}

        {readyToClaimEarth && (
          <button
            onClick={() => apiRef.current?.claimEarth(readyToClaimEarth)}
            className="doom-btn"
            style={{
              padding: '10px 14px',
              fontSize: '0.76rem',
              boxShadow: '0 0 30px rgba(0,255,157,0.45)',
            }}
          >
            <Globe size={14} /> Claim {readyToClaimEarth.toUpperCase()} (C)
          </button>
        )}

        <div
          className="doom-panel hide-mobile-chip"
          style={{
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            cursor: 'pointer',
          }}
          onClick={() => onScrollToSection('hero')}
          title="Jump to Rahul Dev Pradhan's bio & skills"
        >
          <img
            src={PROFILE.avatarUrl}
            alt={PROFILE.name}
            style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid var(--accent-bright)' }}
          />
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {PROFILE.name}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--accent-bright)' }}>
              Backend &amp; GenAI · 25 Repos
            </div>
          </div>
        </div>
      </div>

      {/* Nearby / Locked 3D Project Relic Card */}
      {nearbyRepo && (
        <div
          className="doom-panel"
          style={{
            position: 'absolute',
            bottom: '66px',
            left: '14px',
            maxWidth: '370px',
            padding: '15px 18px',
            borderColor: 'var(--border-bright)',
            boxShadow: '0 0 32px var(--accent-dim)',
          }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--accent-bright)' }}>
            {getEarthIdForRepo(nearbyRepo).toUpperCase()} // {nearbyRepo.code} · {nearbyRepo.language}
          </div>
          <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', marginTop: '3px' }}>
            {nearbyRepo.name}
          </h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '5px', lineHeight: 1.45 }}>
            {nearbyRepo.description || `${nearbyRepo.sector} artifact built with ${nearbyRepo.language}.`}
          </p>
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
            <button onClick={() => onSelectRepo(nearbyRepo)} className="doom-btn" style={{ padding: '6px 12px', fontSize: '0.72rem' }}>
              <Shield size={13} /> Inspect (F)
            </button>
            <a href={nearbyRepo.html_url} target="_blank" rel="noreferrer" className="doom-btn doom-btn-ghost" style={{ padding: '6px 10px', fontSize: '0.72rem' }}>
              GitHub <ExternalLink size={12} />
            </a>
            {nearbyRepo.homepage && (
              <a href={nearbyRepo.homepage} target="_blank" rel="noreferrer" className="doom-btn doom-btn-ghost" style={{ padding: '6px 10px', fontSize: '0.72rem' }}>
                Live <Globe size={12} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Bottom-Center Touch / Action Controls */}
      <div
        style={{
          position: 'absolute',
          bottom: '14px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          maxWidth: '94vw',
        }}
      >
        <button onClick={() => apiRef.current?.nudge(0, 1)} className="doom-btn doom-btn-ghost" style={{ padding: '7px 11px', fontSize: '0.72rem' }} aria-label="Turn Left">
          ◀
        </button>
        <button onClick={() => apiRef.current?.nudge(1, 0)} className="doom-btn doom-btn-ghost" style={{ padding: '7px 11px', fontSize: '0.72rem' }} aria-label="Fly Forward">
          ▲
        </button>
        <button onClick={() => apiRef.current?.nudge(-1, 0)} className="doom-btn doom-btn-ghost" style={{ padding: '7px 11px', fontSize: '0.72rem' }} aria-label="Fly Back">
          ▼
        </button>
        <button onClick={() => apiRef.current?.nudge(0, -1)} className="doom-btn doom-btn-ghost" style={{ padding: '7px 11px', fontSize: '0.72rem' }} aria-label="Turn Right">
          ▶
        </button>
        <button onClick={() => apiRef.current?.blast()} className="doom-btn" style={{ padding: '7px 13px', fontSize: '0.72rem' }}>
          <Crosshair size={14} /> Blast (Space)
        </button>
        <button onClick={() => apiRef.current?.boost()} className="doom-btn doom-btn-ghost" style={{ padding: '7px 11px', fontSize: '0.72rem' }}>
          <Zap size={14} /> Dash (Shift)
        </button>
      </div>

      {/* Bottom-Right: Compact Controls Legend */}
      <div
        className="doom-panel hide-mobile-chip"
        onClick={() => setShowControls((s) => !s)}
        style={{
          position: 'absolute',
          bottom: '14px',
          right: '14px',
          padding: '8px 12px',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.64rem',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          lineHeight: 1.5,
        }}
      >
        {showControls ? (
          <>
            <strong style={{ color: 'var(--accent-bright)' }}>CONTROLS</strong> (click to hide)
            <br />
            WASD / Arrows: Fly · Q/E: Altitude
            <br />
            Drag Mouse: Orbit · Scroll: Zoom
            <br />
            Click Repo Card: Inspect · Space: Blast
          </>
        ) : (
          <span>? Controls</span>
        )}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .hide-mobile-chip { display: none !important; }
        }
      `}</style>
    </section>
  );
}
