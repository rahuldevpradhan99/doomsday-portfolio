import * as THREE from 'three';

/** Deterministic PRNG (Mulberry32) for repeatable cinematic composition */
export function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 2D value noise for terrain height, craters, and fissures */
function hash2(ix: number, iz: number): number {
  const s = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function noise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise2D(x * freq, z * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

/** Distance to jagged polyline fissure paths running from foreground toward the war machine */
const FISSURE_PATHS: [number, number][][] = [
  [
    [-4.5, 16],
    [-2.4, 8],
    [-3.6, 0],
    [-1.2, -10],
    [-2.8, -22],
    [0.6, -36],
    [-1.8, -52],
    [1.2, -72],
  ],
  [
    [5.8, 18],
    [3.8, 9],
    [5.1, 1],
    [2.6, -8],
    [4.4, -20],
    [1.9, -34],
    [6.5, -48],
  ],
  [
    [-12, 4],
    [-7.5, -2],
    [-3.6, 0],
  ],
  [
    [14, -4],
    [9.2, -12],
    [4.4, -20],
  ],
  [
    [-18, -24],
    [-10.5, -28],
    [-2.8, -22],
  ],
];

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const c1 = wx * vx + wz * vz;
  if (c1 <= 0) return Math.hypot(px - ax, pz - az);
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - bx, pz - bz);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

/** Returns 0 (solid ground) to 1 (deep molten fissure center) */
export function getFissureFactor(x: number, z: number): number {
  // Subtle organic warp so cracks aren't straight segments
  const warpX = (noise2D(x * 0.25, z * 0.25) - 0.5) * 1.45;
  const warpZ = (noise2D(x * 0.25 + 17.3, z * 0.25 - 9.1) - 0.5) * 1.45;
  const px = x + warpX;
  const pz = z + warpZ;

  let minDist = 999;
  for (let p = 0; p < FISSURE_PATHS.length; p++) {
    const path = FISSURE_PATHS[p];
    for (let i = 0; i < path.length - 1; i++) {
      const d = distToSegment(px, pz, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]);
      if (d < minDist) minDist = d;
    }
  }
  const width = 0.85 + noise2D(x * 0.4 + 3.1, z * 0.4) * 0.9;
  const raw = 1 - Math.min(1, minDist / width);
  return raw * raw * (3 - 2 * raw);
}

/** Shared exact terrain elevation so all props/ruins/war machine sit flush */
export function getTerrainHeight(x: number, z: number): number {
  const macro = (fbm(x * 0.022 + 4.1, z * 0.022 - 2.3, 4) - 0.5) * 5.2;
  const meso = (fbm(x * 0.085 - 1.7, z * 0.085 + 6.4, 3) - 0.5) * 1.35;

  // Raise outer banks gently to frame the scorched avenue toward the war machine
  const corridor = Math.min(1, Math.max(0, (Math.abs(x) - 10) / 38));
  const banks = corridor * corridor * 4.6;

  // Two subtle blast craters in foreground flanks
  const c1 = Math.max(0, 1 - Math.hypot(x + 9.5, z - 1.5) / 7.5);
  const c2 = Math.max(0, 1 - Math.hypot(x - 11.5, z + 11.0) / 9.0);
  const craters = -(c1 * c1 * 1.45 + c2 * c2 * 1.7);

  // Carve sharp lava fissure trenches
  const fissure = getFissureFactor(x, z);
  const trench = -fissure * 1.15;

  return macro * 0.55 + meso + banks + craters + trench;
}

/** Configures wrapping, color space, and anisotropy for CC0 Poly Haven maps */
export function configurePBRSet(
  diff: THREE.Texture,
  nor: THREE.Texture,
  rough: THREE.Texture,
  repeatX: number,
  repeatY: number
) {
  diff.colorSpace = THREE.SRGBColorSpace;
  nor.colorSpace = THREE.NoColorSpace;
  rough.colorSpace = THREE.NoColorSpace;
  [diff, nor, rough].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
    t.needsUpdate = true;
  });
}
