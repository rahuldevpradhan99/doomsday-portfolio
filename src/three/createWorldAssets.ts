import * as THREE from 'three';
import { EarthMeta } from '../data/earthMapping';
import { GitHubRepo } from '../data/githubData';

/** Dramatic twilight/storm gradient dome for the Final Battle sky */
export function createBattleSkyDome(): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#02040a');
  grad.addColorStop(0.32, '#061412');
  grad.addColorStop(0.55, '#131622');
  grad.addColorStop(0.75, '#2b0f16');
  grad.addColorStop(1, '#040507');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft nebula clouds (emerald & crimson clash)
  const blobs: [number, number, number, string][] = [
    [260, 220, 200, 'rgba(16, 185, 129, 0.14)'],
    [760, 200, 220, 'rgba(239, 68, 68, 0.15)'],
    [520, 170, 180, 'rgba(245, 158, 11, 0.1)'],
    [480, 310, 250, 'rgba(56, 189, 248, 0.08)'],
  ];
  blobs.forEach(([x, y, r, col]) => {
    const g = ctx.createRadialGradient(x, y, 10, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);
  });

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
  return new THREE.Mesh(new THREE.SphereGeometry(520, 32, 24), mat);
}

/** Massive Multiverse Incursion Rift tearing through the sky behind the 3 Earths */
export function createIncursionRift(): THREE.Group {
  const group = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 16, 256, 256, 250);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  grad.addColorStop(0.18, 'rgba(0, 255, 157, 0.75)');
  grad.addColorStop(0.42, 'rgba(239, 68, 68, 0.45)');
  grad.addColorStop(0.7, 'rgba(124, 58, 237, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Jagged dimensional cracks radiating out
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    let x = 256;
    let y = 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += Math.cos(a + (Math.random() - 0.5) * 0.5) * 44;
      y += Math.sin(a + (Math.random() - 0.5) * 0.5) * 44;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  const core = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide })
  );
  group.add(core);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(62, 1.3, 12, 80),
    new THREE.MeshBasicMaterial({ color: '#00ff9d', transparent: true, opacity: 0.5 })
  );
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(76, 1.1, 12, 80),
    new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.45 })
  );
  ring2.rotation.y = Math.PI / 5;
  group.add(ring1, ring2);
  group.position.set(0, 38, -280);
  return group;
}

/** High-detail procedural Earth texture + cloud layer */
function createEarthMaps(meta: EarthMeta) {
  const w = 1024;
  const h = 512;

  const col = document.createElement('canvas');
  col.width = w;
  col.height = h;
  const ctx = col.getContext('2d')!;
  ctx.fillStyle = meta.baseColor;
  ctx.fillRect(0, 0, w, h);

  const em = document.createElement('canvas');
  em.width = w;
  em.height = h;
  const eCtx = em.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Continents with rough coastlines
  ctx.fillStyle = meta.landColor;
  for (let i = 0; i < 42; i++) {
    const cx = Math.random() * w;
    const cy = 60 + Math.random() * (h - 120);
    const rx = 28 + Math.random() * 88;
    const ry = 18 + Math.random() * 54;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();

    // City lights scattered on continents
    eCtx.fillStyle = meta.cityColor;
    for (let d = 0; d < 18; d++) {
      const lx = cx + (Math.random() - 0.5) * rx * 1.4;
      const ly = cy + (Math.random() - 0.5) * ry * 1.4;
      eCtx.globalAlpha = 0.3 + Math.random() * 0.6;
      eCtx.fillRect(lx, ly, 2.5, 2.5);
    }
  }
  eCtx.globalAlpha = 1;

  // Polar ice / ash caps
  ctx.fillStyle = meta.id === 'earth-10005' ? '#3f1d1d' : 'rgba(226, 232, 240, 0.5)';
  ctx.fillRect(0, 0, w, 32);
  ctx.fillRect(0, h - 32, w, 32);

  // Incursion fracture veins glowing across planet surface
  for (let i = 0; i < 16; i++) {
    let x = Math.random() * w;
    let y = Math.random() * h;
    eCtx.strokeStyle = meta.crackColor;
    eCtx.lineWidth = 3 + Math.random() * 2;
    ctx.strokeStyle = meta.crackColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    eCtx.beginPath();
    ctx.moveTo(x, y);
    eCtx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (Math.random() - 0.5) * 80;
      y += (Math.random() - 0.5) * 55;
      ctx.lineTo(x, y);
      eCtx.lineTo(x, y);
    }
    ctx.stroke();
    eCtx.stroke();
  }

  // Cloud layer
  const cl = document.createElement('canvas');
  cl.width = 512;
  cl.height = 256;
  const cCtx = cl.getContext('2d')!;
  for (let i = 0; i < 55; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    const r = 18 + Math.random() * 44;
    const g = cCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    cCtx.fillStyle = g;
    cCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const colorTex = new THREE.CanvasTexture(col);
  const emissiveTex = new THREE.CanvasTexture(em);
  const cloudTex = new THREE.CanvasTexture(cl);
  return { colorTex, emissiveTex, cloudTex };
}

export interface EarthAssembly {
  meta: EarthMeta;
  group: THREE.Group;
  sphere: THREE.Mesh;
  clouds: THREE.Mesh;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  atmoMat: THREE.MeshBasicMaterial;
  arenaGroup: THREE.Group;
  captureCore: THREE.Mesh;
  captureCoreMat: THREE.MeshBasicMaterial;
  floatingRocks: THREE.Mesh[];
  labelSprite: THREE.Sprite;
  updateLabel: (collected: boolean, defendersAlive: number) => void;
}

/** Builds a rich 3D Earth + orbiting solid Final Battle Platform with landmarks */
export function createEarthAssembly(meta: EarthMeta): EarthAssembly {
  const group = new THREE.Group();
  group.position.set(...meta.pos);

  const { colorTex, emissiveTex, cloudTex } = createEarthMaps(meta);
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(meta.radius, 48, 36),
    new THREE.MeshStandardMaterial({
      map: colorTex,
      emissive: '#ffffff',
      emissiveMap: emissiveTex,
      emissiveIntensity: 0.72,
      roughness: 0.65,
      metalness: 0.12,
    })
  );
  group.add(sphere);

  // Swirling cloud layer
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(meta.radius + 0.55, 36, 28),
    new THREE.MeshStandardMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  group.add(clouds);

  // Atmospheric glow shell
  const atmoMat = new THREE.MeshBasicMaterial({
    color: meta.atmoColor,
    transparent: true,
    opacity: 0.16,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(meta.radius + 2.8, 32, 24), atmoMat);
  group.add(atmo);

  // Orbital Incursion Ring
  const ringMat = new THREE.MeshBasicMaterial({
    color: meta.accentHex,
    transparent: true,
    opacity: 0.72,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(meta.radius + 6.5, 0.45, 12, 80), ringMat);
  ring.rotation.x = Math.PI / 2.35;
  group.add(ring);

  // Earth Orbital Label
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 512;
  labelCanvas.height = 140;
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  const labelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthWrite: false })
  );
  labelSprite.scale.set(34, 9.4, 1);
  labelSprite.position.set(0, meta.radius + 11, 0);
  group.add(labelSprite);

  const updateLabel = (collected: boolean, defendersAlive: number) => {
    const lCtx = labelCanvas.getContext('2d')!;
    lCtx.clearRect(0, 0, 512, 140);
    const borderCol = collected ? '#00ff9d' : meta.accentHex;
    lCtx.fillStyle = 'rgba(4, 10, 8, 0.78)';
    lCtx.strokeStyle = borderCol;
    lCtx.lineWidth = 4;
    lCtx.fillRect(16, 12, 480, 114);
    lCtx.strokeRect(16, 12, 480, 114);

    lCtx.fillStyle = collected ? '#00ff9d' : '#ffffff';
    lCtx.font = '900 40px Orbitron, sans-serif';
    lCtx.textAlign = 'center';
    lCtx.fillText(meta.name, 256, 58);

    lCtx.fillStyle = borderCol;
    lCtx.font = '700 20px "JetBrains Mono", monospace';
    const status = collected
      ? 'CLAIMED BY DOOM // CONVERGENCE LOCKED'
      : defendersAlive > 0
      ? `${defendersAlive} AVENGER${defendersAlive > 1 ? 'S' : ''} HOLDING THE LINE`
      : 'CORE EXPOSED — FLY IN TO CLAIM';
    lCtx.fillText(status, 256, 92);

    lCtx.fillStyle = '#94a3b8';
    lCtx.font = '600 16px Inter, sans-serif';
    lCtx.fillText(meta.portfolioChapter, 256, 116);
    labelTex.needsUpdate = true;
  };
  updateLabel(false, meta.defenders.length);

  // ============ SOLID FLOATING BATTLEGROUND ARENA PLATFORM ============
  const arenaGroup = new THREE.Group();
  arenaGroup.position.set(...meta.arenaPos);

  const stoneTex = document.createElement('canvas');
  stoneTex.width = 512;
  stoneTex.height = 512;
  const sCtx = stoneTex.getContext('2d')!;
  sCtx.fillStyle = meta.id === 'earth-838' ? '#1e242b' : meta.id === 'earth-10005' ? '#1c1111' : '#141b24';
  sCtx.fillRect(0, 0, 512, 512);
  sCtx.strokeStyle = `${meta.accentHex}55`;
  sCtx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    sCtx.beginPath();
    const x1 = Math.random() * 512;
    const y1 = Math.random() * 512;
    sCtx.moveTo(x1, y1);
    sCtx.lineTo(x1 + (Math.random() - 0.5) * 140, y1 + (Math.random() - 0.5) * 140);
    sCtx.stroke();
  }
  const sTex = new THREE.CanvasTexture(stoneTex);

  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(17.5, 13.5, 3.2, 10),
    new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.78, metalness: 0.25 })
  );
  deck.position.y = -1.6;
  arenaGroup.add(deck);

  // Glowing tactical perimeter ring on floor
  const floorRing = new THREE.Mesh(
    new THREE.TorusGeometry(16.6, 0.2, 8, 48),
    new THREE.MeshBasicMaterial({ color: meta.accentHex, transparent: true, opacity: 0.7 })
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = 0.08;
  arenaGroup.add(floorRing);

  // Distinct Environmental Landmarks per Earth
  if (meta.id === 'earth-616') {
    // Broken Stark/Avengers Tower spire
    const towerMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.35 });
    const spire = new THREE.Mesh(new THREE.BoxGeometry(3.4, 14, 3.4), towerMat);
    spire.position.set(-10, 6.2, -10);
    spire.rotation.z = -0.18;
    const topShard = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5, 4), towerMat);
    topShard.position.set(-11.2, 14, -10);
    topShard.rotation.z = -0.4;
    const aGlow = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.16, 8, 24),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    aGlow.position.set(-9.4, 9.5, -8.2);
    arenaGroup.add(spire, topShard, aGlow);
  } else if (meta.id === 'earth-838') {
    // Shattered golden Illuminati / Sanctum columns
    const colMat = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.7, roughness: 0.35 });
    [
      [-11, -9, 9],
      [11, -9, 6.5],
      [0, -12, 11],
    ].forEach(([x, z, h]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, h, 8), colMat);
      col.position.set(x, h / 2, z);
      col.rotation.z = (Math.random() - 0.5) * 0.25;
      arenaGroup.add(col);
    });
  } else {
    // Volcanic Battleworld obsidian spires
    const rockMat = new THREE.MeshStandardMaterial({
      color: '#1f1616',
      emissive: '#991b1b',
      emissiveIntensity: 0.3,
      roughness: 0.9,
    });
    [
      [-12, -8, 12],
      [12, -7, 10],
      [-6, -13, 14],
      [6, -13, 9],
    ].forEach(([x, z, h]) => {
      const crag = new THREE.Mesh(new THREE.ConeGeometry(2.8, h, 6), rockMat);
      crag.position.set(x, h / 2 - 0.4, z);
      crag.rotation.x = (Math.random() - 0.5) * 0.2;
      arenaGroup.add(crag);
    });
  }

  // Earth Convergence Core (glows brightly once both defenders are defeated!)
  const captureCoreMat = new THREE.MeshBasicMaterial({
    color: meta.accentHex,
    transparent: true,
    opacity: 0.32,
  });
  const captureCore = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 1), captureCoreMat);
  captureCore.position.set(0, 3.2, -9);
  arenaGroup.add(captureCore);

  // Floating debris chunks around arena edge
  const floatingRocks: THREE.Mesh[] = [];
  const debrisMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 19 + Math.random() * 5;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + Math.random() * 1.1, 0), debrisMat);
    rock.position.set(Math.cos(a) * r, -1 + Math.random() * 6, Math.sin(a) * r);
    arenaGroup.add(rock);
    floatingRocks.push(rock);
  }

  return {
    meta,
    group,
    sphere,
    clouds,
    ring,
    ringMat,
    atmoMat,
    arenaGroup,
    captureCore,
    captureCoreMat,
    floatingRocks,
    labelSprite,
    updateLabel,
  };
}

/** Crisp 3D holographic nameplate floating above every GitHub project relic */
export function createProjectBillboard(repo: GitHubRepo, meta: EarthMeta): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 104;
  const ctx = c.getContext('2d')!;
  const accent = repo.threatTier === 'OMEGA' ? '#00ff9d' : meta.accentHex;

  ctx.fillStyle = 'rgba(4, 9, 12, 0.85)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.fillRect(6, 6, 372, 92);
  ctx.strokeRect(6, 6, 372, 92);

  ctx.fillStyle = accent;
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${repo.code} · ${repo.threatTier}`, 20, 32);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(repo.language, 364, 32);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px Inter, sans-serif';
  const shortName = repo.name.length > 24 ? `${repo.name.slice(0, 22)}…` : repo.name;
  ctx.fillText(shortName, 20, 68);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(repo.homepage ? '● LIVE DEMO AVAILABLE  [CLICK]' : '● INSPECT ARTIFACT  [CLICK]', 20, 88);

  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(9.2, 2.5, 1);
  return sprite;
}

/** Dynamic floating HP + Hero Name + Combat Dialogue sprite above each Avenger */
export function createAvengerLabel(name: string, color: string) {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 120;
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(8.6, 2.45, 1);

  const update = (hp: number, maxHp: number, line: string, state: 'fighting' | 'defeated' | 'rally') => {
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 420, 120);

    // Subtle dark pill behind text
    ctx.fillStyle = 'rgba(3, 6, 10, 0.78)';
    ctx.fillRect(14, 6, 392, 106);
    ctx.strokeStyle = state === 'defeated' ? '#ef4444' : state === 'rally' ? '#fbbf24' : color;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(14, 6, 392, 106);

    // Name
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name.toUpperCase(), 210, 36);

    // HP bar
    const barW = 320;
    const barX = 50;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(barX, 48, barW, 12);
    const ratio = Math.max(0, Math.min(1, hp / maxHp));
    ctx.fillStyle = state === 'defeated' ? '#991b1b' : state === 'rally' ? '#fbbf24' : color;
    ctx.fillRect(barX, 48, barW * (state === 'defeated' ? 0.14 : ratio), 12);

    // Status or gritty quote
    ctx.fillStyle = state === 'defeated' ? '#fca5a5' : state === 'rally' ? '#fde68a' : '#e2e8f0';
    ctx.font = '600 16px Inter, sans-serif';
    ctx.fillText(`"${line}"`, 210, 86);

    ctx.fillStyle = state === 'defeated' ? '#ef4444' : state === 'rally' ? '#f59e0b' : '#38bdf8';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(
      state === 'defeated'
        ? 'DEFEATED · UNBROKEN SPIRIT'
        : state === 'rally'
        ? 'LAST STAND · RISING TOGETHER'
        : 'DEFENDING EARTH',
      210,
      105
    );

    tex.needsUpdate = true;
  };

  return { sprite, update };
}
