import * as THREE from 'three';
import { AvengerDef } from '../data/earthMapping';

export type RigPose = 'idle' | 'combat' | 'fly' | 'attack' | 'hit' | 'defeated' | 'rally';

export interface HumanoidRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  capePanels: THREE.Mesh[];
  glowMats: THREE.MeshBasicMaterial[];
  auraRing?: THREE.Mesh;
  leftHandSocket: THREE.Object3D;
  rightHandSocket: THREE.Object3D;
  extraSpinners: THREE.Object3D[];
  baseY: number;
  scale: number;
  flashMatTargets: THREE.MeshStandardMaterial[];
  originalEmissives: THREE.Color[];
  originalEmissiveIntensities: number[];
}

/** Creates a subtle brushed-metal bump/roughness texture so armor looks crafted */
function createBrushedMetalTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 320; i++) {
    const y = Math.random() * 128;
    const v = 100 + Math.floor(Math.random() * 70);
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y + (Math.random() - 0.5) * 4);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Generates a battle-scarred Captain America Vibranium shield texture with crack */
function createCrackedShieldTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const cx = 128;
  const cy = 128;

  // Concentric vibranium rings
  const rings: [number, string][] = [
    [126, '#991b1b'],
    [102, '#e2e8f0'],
    [78, '#b91c1c'],
    [54, '#1d4ed8'],
  ];
  rings.forEach(([r, color]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // White star
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? 48 : 20;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Battle scratches
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const x = 40 + Math.random() * 170;
    const y = 40 + Math.random() * 170;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 24);
    ctx.stroke();
  }

  // Deep Doom fissure crack
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(45, 22);
  ctx.lineTo(106, 98);
  ctx.lineTo(94, 134);
  ctx.lineTo(148, 178);
  ctx.lineTo(205, 232);
  ctx.stroke();

  ctx.strokeStyle = '#00ff9d';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  return new THREE.CanvasTexture(c);
}

/** Generates a sculpted Doctor Doom iron mask texture with brow, nose bridge & mouth grille */
function createDoomMaskTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#cbd5e1');
  grad.addColorStop(0.5, '#64748b');
  grad.addColorStop(1, '#334155');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Rivets & plate seams
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(35, 86);
  ctx.lineTo(128, 108);
  ctx.lineTo(221, 86);
  ctx.stroke();

  // Deep dark eye sockets
  ctx.fillStyle = '#020617';
  ctx.fillRect(58, 96, 52, 26);
  ctx.fillRect(146, 96, 52, 26);

  // Glowing emerald eye slits
  ctx.fillStyle = '#00ff9d';
  ctx.fillRect(66, 104, 36, 9);
  ctx.fillRect(154, 104, 36, 9);

  // Mouthplate grille vents
  ctx.fillStyle = '#0f172a';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(72 + i * 20, 166, 10, 44);
  }
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 160, 128, 56);

  return new THREE.CanvasTexture(c);
}

/** Generates a spinning golden Eldritch Mandala texture for Doctor Strange */
function createMandalaTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const cx = 128;
  const cy = 128;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.stroke();
  // Two rotated squares
  for (let rot = 0; rot < 2; rot++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rot * Math.PI) / 4);
    ctx.strokeRect(-62, -62, 124, 124);
    ctx.restore();
  }
  // Inner runes dots
  ctx.fillStyle = '#fde68a';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 101, cy + Math.sin(a) * 101, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

let cachedMetalTex: THREE.CanvasTexture | null = null;
function getMetalTex() {
  if (!cachedMetalTex) cachedMetalTex = createBrushedMetalTexture();
  return cachedMetalTex;
}

interface RigOptions {
  primaryColor: string;
  secondaryColor: string;
  skinColor?: string;
  accentGlow: string;
  scale?: number;
  bulk?: number;
  hasCape?: boolean;
  capeColor?: string;
  isDoom?: boolean;
  avengerId?: AvengerDef['id'];
}

function buildBaseHumanoid(opts: RigOptions): HumanoidRig {
  const metalTex = getMetalTex();
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const scale = opts.scale ?? 1;
  const bulk = opts.bulk ?? 1;
  bodyPivot.scale.setScalar(scale);

  const flashMatTargets: THREE.MeshStandardMaterial[] = [];
  const trackMat = (m: THREE.MeshStandardMaterial) => {
    flashMatTargets.push(m);
    return m;
  };

  const primaryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.primaryColor,
      metalness: opts.isDoom || opts.avengerId === 'ironman' ? 0.82 : 0.35,
      roughness: opts.isDoom || opts.avengerId === 'ironman' ? 0.28 : 0.62,
      bumpMap: metalTex,
      bumpScale: 0.04,
    })
  );

  const secondaryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.secondaryColor,
      metalness: opts.avengerId === 'ironman' || opts.isDoom ? 0.86 : 0.25,
      roughness: 0.38,
    })
  );

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.skinColor ?? '#e5b89b',
      roughness: 0.72,
      metalness: 0.05,
    })
  );

  const glowMat = new THREE.MeshBasicMaterial({ color: opts.accentGlow });
  const glowMats: THREE.MeshBasicMaterial[] = [glowMat];

  // Pelvis / Waist
  const pelvis = new THREE.Mesh(
    new THREE.BoxGeometry(0.88 * bulk, 0.42, 0.56 * bulk),
    opts.avengerId === 'hulk' ? secondaryMat : primaryMat
  );
  pelvis.position.y = 1.9;
  bodyPivot.add(pelvis);

  // Belt
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.92 * bulk, 0.14, 0.6 * bulk),
    opts.isDoom ? new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.85, roughness: 0.25 }) : secondaryMat
  );
  belt.position.y = 2.13;
  bodyPivot.add(belt);

  // Torso pivot
  const torso = new THREE.Group();
  torso.position.y = 2.18;
  bodyPivot.add(torso);

  const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.86 * bulk, 0.58, 0.54 * bulk), primaryMat);
  abdomen.position.y = 0.28;
  torso.add(abdomen);

  const chest = new THREE.Mesh(
    new THREE.BoxGeometry(1.16 * bulk, 0.78, 0.66 * bulk),
    opts.isDoom ? secondaryMat : primaryMat
  );
  chest.position.y = 0.92;
  torso.add(chest);

  // Sculpted shoulder pauldrons
  const pauldronGeo = new THREE.SphereGeometry(0.36 * bulk, 12, 10);
  const leftPauldron = new THREE.Mesh(pauldronGeo, opts.isDoom ? secondaryMat : primaryMat);
  leftPauldron.position.set(-0.72 * bulk, 1.18, 0);
  leftPauldron.scale.set(1, 0.85, 1.05);
  const rightPauldron = leftPauldron.clone();
  rightPauldron.position.x = 0.72 * bulk;
  torso.add(leftPauldron, rightPauldron);

  // Head pivot
  const head = new THREE.Group();
  head.position.set(0, 1.48, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * bulk, 0.21 * bulk, 0.24, 10), skinMat);
  neck.position.y = 0.02;
  head.add(neck);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.78 * bulk, 1.12, 0);
  torso.add(leftArm);

  const upperArmGeo = new THREE.CylinderGeometry(0.19 * bulk, 0.16 * bulk, 0.78, 10);
  const lUpper = new THREE.Mesh(upperArmGeo, primaryMat);
  lUpper.position.y = -0.36;
  leftArm.add(lUpper);

  const leftForearm = new THREE.Group();
  leftForearm.position.set(0, -0.76, 0);
  leftArm.add(leftForearm);

  const foreArmGeo = new THREE.CylinderGeometry(0.16 * bulk, 0.13 * bulk, 0.7, 10);
  const lFore = new THREE.Mesh(foreArmGeo, opts.isDoom ? secondaryMat : secondaryMat);
  lFore.position.y = -0.34;
  leftForearm.add(lFore);

  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.16 * bulk, 10, 8), opts.isDoom ? secondaryMat : primaryMat);
  lHand.position.y = -0.72;
  leftForearm.add(lHand);

  const leftHandSocket = new THREE.Object3D();
  leftHandSocket.position.set(0, -0.72, 0);
  leftForearm.add(leftHandSocket);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.78 * bulk, 1.12, 0);
  torso.add(rightArm);

  const rUpper = new THREE.Mesh(upperArmGeo, primaryMat);
  rUpper.position.y = -0.36;
  rightArm.add(rUpper);

  const rightForearm = new THREE.Group();
  rightForearm.position.set(0, -0.76, 0);
  rightArm.add(rightForearm);

  const rFore = new THREE.Mesh(foreArmGeo, secondaryMat);
  rFore.position.y = -0.34;
  rightForearm.add(rFore);

  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.16 * bulk, 10, 8), opts.isDoom ? secondaryMat : primaryMat);
  rHand.position.y = -0.72;
  rightForearm.add(rHand);

  const rightHandSocket = new THREE.Object3D();
  rightHandSocket.position.set(0, -0.72, 0);
  rightForearm.add(rightHandSocket);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.26 * bulk, 1.78, 0);
  bodyPivot.add(leftLeg);

  const thighGeo = new THREE.CylinderGeometry(0.22 * bulk, 0.18 * bulk, 0.92, 10);
  const bootGeo = new THREE.CylinderGeometry(0.18 * bulk, 0.16 * bulk, 0.88, 10);
  const footGeo = new THREE.BoxGeometry(0.28 * bulk, 0.18, 0.52);

  const lThigh = new THREE.Mesh(thighGeo, opts.avengerId === 'hulk' ? secondaryMat : primaryMat);
  lThigh.position.y = -0.45;
  const lBoot = new THREE.Mesh(bootGeo, opts.isDoom ? secondaryMat : secondaryMat);
  lBoot.position.y = -1.32;
  const lFoot = new THREE.Mesh(footGeo, secondaryMat);
  lFoot.position.set(0, -1.72, -0.1);
  leftLeg.add(lThigh, lBoot, lFoot);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.26 * bulk, 1.78, 0);
  bodyPivot.add(rightLeg);

  const rThigh = new THREE.Mesh(thighGeo, opts.avengerId === 'hulk' ? secondaryMat : primaryMat);
  rThigh.position.y = -0.45;
  const rBoot = new THREE.Mesh(bootGeo, opts.isDoom ? secondaryMat : secondaryMat);
  rBoot.position.y = -1.32;
  const rFoot = new THREE.Mesh(footGeo, secondaryMat);
  rFoot.position.set(0, -1.72, -0.1);
  rightLeg.add(rThigh, rBoot, rFoot);

  // Flowing Articulated Multi-Panel Cape
  const capePanels: THREE.Mesh[] = [];
  if (opts.hasCape) {
    const capeMat = new THREE.MeshStandardMaterial({
      color: opts.capeColor ?? '#065f46',
      emissive: opts.capeColor ?? '#065f46',
      emissiveIntensity: 0.22,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const upperCape = new THREE.Mesh(new THREE.PlaneGeometry(1.55 * bulk, 1.5, 4, 2), capeMat);
    upperCape.position.set(0, 0.55, 0.42 * bulk);
    upperCape.rotation.x = 0.14;
    torso.add(upperCape);
    capePanels.push(upperCape);

    const lowerCape = new THREE.Mesh(new THREE.PlaneGeometry(1.95 * bulk, 1.6, 4, 2), capeMat);
    lowerCape.position.set(0, -0.92, 0.08);
    lowerCape.rotation.x = 0.16;
    upperCape.add(lowerCape);
    capePanels.push(lowerCape);
  }

  const extraSpinners: THREE.Object3D[] = [];

  // ============ CUSTOM CHARACTER DETAILS ============
  if (opts.isDoom) {
    // Sculpted Iron Face Mask facing -Z (forward only, steel plates on sides/back)
    const maskTex = createDoomMaskTexture();
    const steelSideMat = new THREE.MeshStandardMaterial({
      color: '#475569',
      metalness: 0.85,
      roughness: 0.28,
    });
    const maskFrontMat = new THREE.MeshStandardMaterial({
      map: maskTex,
      metalness: 0.85,
      roughness: 0.25,
      emissive: '#00ff9d',
      emissiveIntensity: 0.14,
    });
    const maskHead = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.66), [
      steelSideMat,
      steelSideMat,
      steelSideMat,
      steelSideMat,
      steelSideMat,
      maskFrontMat,
    ]);
    maskHead.position.y = 0.44;
    head.add(maskHead);

    // Emerald Latverian Hood wrapping back (+Z) and sides, open in front (-Z) for the mask
    const hoodMat = new THREE.MeshStandardMaterial({
      color: '#065f46',
      emissive: '#047857',
      emissiveIntensity: 0.25,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 0.92, 10, 1, true, 0, Math.PI * 1.4), hoodMat);
    hood.rotation.y = -Math.PI * 0.7;
    hood.position.set(0, 0.48, 0.08);
    head.add(hood);

    const hoodTop = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.65, 8), hoodMat);
    hoodTop.position.set(0, 1.05, 0.14);
    hoodTop.rotation.x = -0.35;
    head.add(hoodTop);

    // Gold cloak clasps
    const claspMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.92, roughness: 0.2 });
    const lClasp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), claspMat);
    lClasp.rotation.x = Math.PI / 2;
    lClasp.position.set(-0.38, 1.12, -0.36);
    const rClasp = lClasp.clone();
    rClasp.position.x = 0.38;
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 20, Math.PI), claspMat);
    chain.rotation.z = Math.PI;
    chain.position.set(0, 1.1, -0.38);
    torso.add(lClasp, rClasp, chain);

    // Tunic skirt
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.68, 0.95, 8, 1, true), hoodMat);
    skirt.position.set(0, 1.62, 0);
    bodyPivot.add(skirt);

    // Glowing arcane sigil palms on both hands
    const sigilGeo = new THREE.TorusGeometry(0.32, 0.035, 8, 24);
    const lSigil = new THREE.Mesh(sigilGeo, glowMat);
    const rSigil = new THREE.Mesh(sigilGeo, glowMat);
    lSigil.rotation.x = Math.PI / 2;
    rSigil.rotation.x = Math.PI / 2;
    leftHandSocket.add(lSigil);
    rightHandSocket.add(rSigil);
    extraSpinners.push(lSigil, rSigil);

    // Subtle feet energy aura ring
    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.055, 8, 42),
      new THREE.MeshBasicMaterial({ color: '#00ff9d', transparent: true, opacity: 0.6 })
    );
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = 0.1;
    bodyPivot.add(auraRing);

    const originalEmissives = flashMatTargets.map((m) => m.emissive.clone());
    const originalEmissiveIntensities = flashMatTargets.map((m) => m.emissiveIntensity);

    return {
      root,
      bodyPivot,
      torso,
      head,
      leftArm,
      leftForearm,
      rightArm,
      rightForearm,
      leftLeg,
      rightLeg,
      capePanels,
      glowMats,
      auraRing,
      leftHandSocket,
      rightHandSocket,
      extraSpinners,
      baseY: 0,
      scale,
      flashMatTargets,
      originalEmissives,
      originalEmissiveIntensities,
    };
  }

  // Regular head base for Avengers
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.38 * (opts.avengerId === 'hulk' ? 0.92 : 1), 16, 14),
    opts.avengerId === 'ironman' ? primaryMat : skinMat
  );
  skull.position.y = 0.42;
  head.add(skull);

  if (opts.avengerId === 'cap') {
    // Helmet dome & visor
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.41, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      primaryMat
    );
    helmet.position.y = 0.44;
    head.add(helmet);

    // Cracked Vibranium Shield mounted on left forearm
    const shieldTex = createCrackedShieldTexture();
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(1.08, 1.08, 0.12, 32),
      new THREE.MeshStandardMaterial({ map: shieldTex, metalness: 0.72, roughness: 0.28 })
    );
    shield.rotation.x = Math.PI / 2;
    shield.rotation.z = Math.PI / 2;
    shield.position.set(-0.22, -0.42, -0.18);
    leftForearm.add(shield);

    // Chest star
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: '#f8fafc' }));
    star.position.set(0, 0.96, -0.35);
    star.scale.set(1, 1, 0.25);
    torso.add(star);
  } else if (opts.avengerId === 'ironman') {
    // Gold faceplate
    const faceplate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.24), secondaryMat);
    faceplate.position.set(0, 0.42, -0.28);
    head.add(faceplate);

    // Glowing cyan eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#67e8f9' });
    glowMats.push(eyeMat);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.06), eyeMat);
    lEye.position.set(-0.12, 0.47, -0.41);
    const rEye = lEye.clone();
    rEye.position.x = 0.12;
    head.add(lEye, rEye);

    // Glowing Arc Reactor in chest
    const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), eyeMat);
    reactor.rotation.x = Math.PI / 2;
    reactor.position.set(0, 0.95, -0.35);
    torso.add(reactor);

    // Repulsor palm discs
    const lRep = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), eyeMat);
    const rRep = lRep.clone();
    leftHandSocket.add(lRep);
    rightHandSocket.add(rRep);

    // Boot thrusters
    const thrustMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    glowMats.push(thrustMat);
    const lTh = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 8), thrustMat);
    lTh.rotation.x = Math.PI;
    lTh.position.set(0, -2.02, -0.06);
    const rTh = lTh.clone();
    leftLeg.add(lTh);
    rightLeg.add(rTh);
  } else if (opts.avengerId === 'thor') {
    // Flowing golden-brown hair & beard
    const hairMat = new THREE.MeshStandardMaterial({ color: '#a16207', roughness: 0.8 });
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.6), hairMat);
    hair.position.set(0, 0.34, 0.12);
    head.add(hair);

    // Metallic chest discs
    const discMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.2 });
    [-0.26, 0.26].forEach((x) => {
      [0.82, 1.12].forEach((y) => {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), discMat);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(x, y, -0.34);
        torso.add(disc);
      });
    });

    // Stormbreaker Axe in right hand!
    const axe = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 2.3, 8),
      new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.9 })
    );
    shaft.position.y = 0.6;
    const headMetal = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      emissive: '#38bdf8',
      emissiveIntensity: 0.55,
      metalness: 0.92,
      roughness: 0.2,
    });
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.68), headMetal);
    blade.position.set(0, 1.65, -0.32);
    const poll = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.38), headMetal);
    poll.position.set(0, 1.65, 0.26);
    axe.add(shaft, blade, poll);
    axe.rotation.x = -Math.PI / 2.2;
    rightHandSocket.add(axe);
  } else if (opts.avengerId === 'strange') {
    // High red collar of Cloak of Levitation wrapping back (+Z), open in front (-Z)
    const collarMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.72, side: THREE.DoubleSide });
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.44, 0.52, 12, 1, true, 0, Math.PI * 1.4), collarMat);
    collar.rotation.y = -Math.PI * 0.7;
    collar.position.set(0, 1.45, 0.1);
    torso.add(collar);

    // Dark hair with silver temples
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 })
    );
    hair.position.y = 0.45;
    head.add(hair);

    // Eye of Agamotto medallion
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#22c55e' });
    glowMats.push(eyeMat);
    const amul = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.9 }));
    amul.rotation.x = Math.PI / 2;
    amul.position.set(0, 1.05, -0.36);
    const stone = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
    stone.position.set(0, 1.05, -0.41);
    torso.add(amul, stone);

    // Twin spinning Eldritch Mandala shields!
    const mTex = createMandalaTexture();
    const mMat = new THREE.MeshBasicMaterial({ map: mTex, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const mGeo = new THREE.PlaneGeometry(1.75, 1.75);
    const lShield = new THREE.Mesh(mGeo, mMat);
    lShield.position.set(0, -0.18, -0.3);
    const rShield = lShield.clone();
    leftHandSocket.add(lShield);
    rightHandSocket.add(rShield);
    extraSpinners.push(lShield, rShield);
  } else if (opts.avengerId === 'hulk') {
    // Wild dark hair & brow
    const hair = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.34, 0.72),
      new THREE.MeshStandardMaterial({ color: '#14261a', roughness: 0.9 })
    );
    hair.position.set(0, 0.68, 0.02);
    head.add(hair);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.24), primaryMat);
    brow.position.set(0, 0.5, -0.32);
    head.add(brow);

    // Oversized fists
    const fistGeo = new THREE.BoxGeometry(0.46, 0.42, 0.46);
    const lf = new THREE.Mesh(fistGeo, primaryMat);
    const rf = lf.clone();
    leftHandSocket.add(lf);
    rightHandSocket.add(rf);
  } else if (opts.avengerId === 'widow') {
    // Copper-red hair
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.41, 14, 12),
      new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.7 })
    );
    hair.position.set(0, 0.46, 0.12);
    hair.scale.set(1.05, 1.05, 1.15);
    head.add(hair);

    // Twin glowing cyan Widow's Bite electro-batons
    const batonMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    glowMats.push(batonMat);
    const bGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.35, 8);
    const lb = new THREE.Mesh(bGeo, batonMat);
    lb.rotation.x = Math.PI / 2;
    lb.position.set(0, 0, -0.45);
    const rb = lb.clone();
    leftHandSocket.add(lb);
    rightHandSocket.add(rb);
  }

  const originalEmissives = flashMatTargets.map((m) => m.emissive.clone());
  const originalEmissiveIntensities = flashMatTargets.map((m) => m.emissiveIntensity);

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm,
    leftForearm,
    rightArm,
    rightForearm,
    leftLeg,
    rightLeg,
    capePanels,
    glowMats,
    leftHandSocket,
    rightHandSocket,
    extraSpinners,
    baseY: 0,
    scale,
    flashMatTargets,
    originalEmissives,
    originalEmissiveIntensities,
  };
}

export function createDoomRig(): HumanoidRig {
  return buildBaseHumanoid({
    primaryColor: '#064e3b',
    secondaryColor: '#94a3b8',
    accentGlow: '#00ff9d',
    scale: 1.18,
    bulk: 1.08,
    hasCape: true,
    capeColor: '#065f46',
    isDoom: true,
  });
}

export function createAvengerRig(def: AvengerDef): HumanoidRig {
  switch (def.id) {
    case 'cap':
      return buildBaseHumanoid({
        primaryColor: '#1e3a8a',
        secondaryColor: '#991b1b',
        accentGlow: '#3b82f6',
        scale: 1.04,
        bulk: 1.04,
        avengerId: 'cap',
      });
    case 'ironman':
      return buildBaseHumanoid({
        primaryColor: '#b91c1c',
        secondaryColor: '#d97706',
        accentGlow: '#38bdf8',
        scale: 1.04,
        bulk: 1.02,
        avengerId: 'ironman',
      });
    case 'thor':
      return buildBaseHumanoid({
        primaryColor: '#334155',
        secondaryColor: '#94a3b8',
        accentGlow: '#38bdf8',
        scale: 1.12,
        bulk: 1.15,
        hasCape: true,
        capeColor: '#991b1b',
        avengerId: 'thor',
      });
    case 'strange':
      return buildBaseHumanoid({
        primaryColor: '#1e3a5f',
        secondaryColor: '#92400e',
        accentGlow: '#f59e0b',
        scale: 1.02,
        bulk: 0.96,
        hasCape: true,
        capeColor: '#991b1b',
        avengerId: 'strange',
      });
    case 'hulk':
      return buildBaseHumanoid({
        primaryColor: '#166534',
        secondaryColor: '#581c87',
        skinColor: '#16a34a',
        accentGlow: '#4ade80',
        scale: 1.46,
        bulk: 1.38,
        avengerId: 'hulk',
      });
    case 'widow':
      return buildBaseHumanoid({
        primaryColor: '#18181b',
        secondaryColor: '#be123c',
        accentGlow: '#38bdf8',
        scale: 0.94,
        bulk: 0.84,
        avengerId: 'widow',
      });
  }
}

/** Human-like procedural animation driver for Doom & all 6 Avengers */
export function animateRig(
  rig: HumanoidRig,
  pose: RigPose,
  time: number,
  speed = 0,
  hitFlash = 0
) {
  const breathe = Math.sin(time * 2.4);

  // Spin mandalas / doom sigils
  rig.extraSpinners.forEach((sp, i) => {
    sp.rotation.z = time * (i % 2 === 0 ? 2.6 : -2.6);
  });

  if (rig.auraRing) {
    rig.auraRing.rotation.z = time * 1.8;
  }

  // Hit flash reaction
  rig.flashMatTargets.forEach((mat, idx) => {
    if (hitFlash > 0) {
      mat.emissive.set('#ffffff');
      mat.emissiveIntensity = 0.85 * (hitFlash / 8);
    } else {
      mat.emissive.copy(rig.originalEmissives[idx]);
      mat.emissiveIntensity = rig.originalEmissiveIntensities[idx];
    }
  });

  // Reset subtle smoothing targets
  let bodyY = 0;
  let bodyRotX = 0;
  let torsoRotX = 0;
  let headRotX = 0;
  let headRotY = 0;
  let lArmX = 0;
  let lArmZ = 0.14;
  let rArmX = 0;
  let rArmZ = -0.14;
  let lForeX = -0.3;
  let rForeX = -0.3;
  let lLegX = 0;
  let rLegX = 0;
  let capeWave = 0.16 + Math.sin(time * 3.8) * 0.08;

  if (pose === 'fly') {
    const lean = Math.min(0.45, 0.08 + speed * 0.25);
    bodyRotX = -lean;
    bodyY = Math.sin(time * 4.5) * 0.24;
    lArmX = 0.25 + Math.sin(time * 3.2) * 0.08;
    rArmX = 0.25 - Math.sin(time * 3.2) * 0.08;
    lArmZ = 0.28;
    rArmZ = -0.28;
    lLegX = 0.35 + Math.sin(time * 5) * 0.12;
    rLegX = 0.25 - Math.sin(time * 5) * 0.12;
    headRotX = lean * 0.7;
    capeWave = 0.45 + Math.min(0.65, speed * 0.5) + Math.sin(time * 9) * 0.12;
  } else if (pose === 'attack') {
    torsoRotX = -0.18;
    rArmX = -1.45;
    rForeX = -0.1;
    lArmX = -0.95;
    lForeX = -0.4;
    lLegX = -0.25;
    rLegX = 0.28;
    capeWave = 0.55 + Math.sin(time * 12) * 0.12;
  } else if (pose === 'combat') {
    bodyY = Math.sin(time * 3.5) * 0.12;
    torsoRotX = -0.12 + breathe * 0.03;
    headRotY = Math.sin(time * 1.4) * 0.12;
    lArmX = -0.85 + Math.sin(time * 3) * 0.12;
    lForeX = -0.65;
    rArmX = -1.1 + Math.cos(time * 3.4) * 0.16;
    rForeX = -0.5;
    lLegX = -0.22;
    rLegX = 0.22;
    capeWave = 0.3 + Math.sin(time * 6) * 0.12;
  } else if (pose === 'hit') {
    torsoRotX = 0.35;
    headRotX = 0.3;
    lArmX = 0.45;
    rArmX = 0.45;
    bodyY = 0.1;
    capeWave = 0.6;
  } else if (pose === 'defeated') {
    // Kneeling / battered pose — still breathing, periodically glancing up with defiance!
    bodyY = -0.95;
    torsoRotX = -0.38 + Math.sin(time * 3.8) * 0.05; // Heavy breathing
    const defianceLift = Math.max(0, Math.sin(time * 0.9)) * 0.32;
    headRotX = 0.36 - defianceLift;
    lArmX = -0.7;
    lForeX = -0.9;
    rArmX = -0.45;
    rForeX = -0.3;
    lLegX = -1.15;
    rLegX = 0.85;
    capeWave = 0.08 + Math.sin(time * 2) * 0.04;
  } else if (pose === 'rally') {
    bodyY = 0.15 + Math.abs(Math.sin(time * 3.2)) * 0.2;
    torsoRotX = -0.05;
    lArmX = -2.2 + Math.sin(time * 5) * 0.15;
    rArmX = -2.2 - Math.sin(time * 5) * 0.15;
    lArmZ = 0.55;
    rArmZ = -0.55;
    headRotX = -0.18;
    capeWave = 0.65 + Math.sin(time * 10) * 0.16;
  } else {
    // idle
    bodyY = Math.sin(time * 2.2) * 0.06;
    torsoRotX = breathe * 0.025;
    lArmX = breathe * 0.04;
    rArmX = -breathe * 0.04;
  }

  const lerp = 0.14;
  rig.bodyPivot.position.y += (bodyY - rig.bodyPivot.position.y) * lerp;
  rig.bodyPivot.rotation.x += (bodyRotX - rig.bodyPivot.rotation.x) * lerp;
  rig.torso.rotation.x += (torsoRotX - rig.torso.rotation.x) * lerp;
  rig.head.rotation.x += (headRotX - rig.head.rotation.x) * lerp;
  rig.head.rotation.y += (headRotY - rig.head.rotation.y) * lerp;
  rig.leftArm.rotation.x += (lArmX - rig.leftArm.rotation.x) * lerp;
  rig.leftArm.rotation.z += (lArmZ - rig.leftArm.rotation.z) * lerp;
  rig.leftForearm.rotation.x += (lForeX - rig.leftForearm.rotation.x) * lerp;
  rig.rightArm.rotation.x += (rArmX - rig.rightArm.rotation.x) * lerp;
  rig.rightArm.rotation.z += (rArmZ - rig.rightArm.rotation.z) * lerp;
  rig.rightForearm.rotation.x += (rForeX - rig.rightForearm.rotation.x) * lerp;
  rig.leftLeg.rotation.x += (lLegX - rig.leftLeg.rotation.x) * lerp;
  rig.rightLeg.rotation.x += (rLegX - rig.rightLeg.rotation.x) * lerp;

  rig.capePanels.forEach((panel, i) => {
    const targetRot = capeWave + (i === 1 ? Math.sin(time * 6.5) * 0.14 : 0);
    panel.rotation.x += (targetRot - panel.rotation.x) * 0.15;
  });
}
