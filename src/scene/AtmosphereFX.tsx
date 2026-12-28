import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createRng, getTerrainHeight } from './battlefieldMath';

/** Procedural soft radial cloud/smoke puff texture */
function createSmokeTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(180, 178, 175, 0.36)');
  grad.addColorStop(0.35, 'rgba(120, 118, 118, 0.22)');
  grad.addColorStop(0.7, 'rgba(65, 65, 68, 0.08)');
  grad.addColorStop(1, 'rgba(20, 20, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/** Soft glowing circular spark texture (NO square pixel embers!) */
function createEmberTexture(): THREE.CanvasTexture {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  grad.addColorStop(0, 'rgba(255, 245, 200, 1)');
  grad.addColorStop(0.28, 'rgba(255, 132, 42, 0.92)');
  grad.addColorStop(0.65, 'rgba(220, 68, 16, 0.32)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/** Soft irregular ash flake texture */
function createAshTexture(): THREE.CanvasTexture {
  const size = 32;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
  grad.addColorStop(0, 'rgba(195, 200, 206, 0.72)');
  grad.addColorStop(0.6, 'rgba(130, 136, 144, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

interface SmokePuff {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  opacity: number;
  tint: string;
}

export function AtmosphereFX({ mobileLite, reducedMotion }: { mobileLite: boolean; reducedMotion: boolean }) {
  const smokeTex = useMemo(() => createSmokeTexture(), []);
  const emberTex = useMemo(() => createEmberTexture(), []);
  const ashTex = useMemo(() => createAshTexture(), []);

  // Layered drifting smoke veiling the war machine legs and curling behind the hero name
  const smokePuffs = useMemo<SmokePuff[]>(() => {
    const rng = createRng(9001);
    const list: SmokePuff[] = [];
    const count = mobileLite ? 18 : 34;
    for (let i = 0; i < count; i++) {
      const isHorizonVeil = i >= Math.floor(count * 0.45);
      const x = isHorizonVeil ? (rng() - 0.5) * 96 : (rng() - 0.5) * 38;
      const z = isHorizonVeil ? -78 - rng() * 34 : -34 + rng() * 44;
      const y = isHorizonVeil ? 6 + rng() * 19 : getTerrainHeight(x, z) + 1.6 + rng() * 4.5;
      list.push({
        x,
        y,
        z,
        scale: isHorizonVeil ? 42 + rng() * 34 : 14 + rng() * 15,
        speed: (0.4 + rng() * 0.85) * (rng() > 0.5 ? 1 : -1),
        opacity: isHorizonVeil ? 0.52 : 0.28,
        tint: isHorizonVeil ? (i % 3 === 0 ? '#745646' : '#53545a') : '#464240',
      });
    }
    return list;
  }, [mobileLite]);

  const smokeRefs = useRef<(THREE.Sprite | null)[]>([]);

  const emberCount = mobileLite ? 140 : 320;
  const ashCount = mobileLite ? 120 : 280;

  const { emberGeo, ashGeo } = useMemo(() => {
    const rng = createRng(404);
    const ePos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      ePos[i * 3] = (rng() - 0.5) * 58;
      ePos[i * 3 + 1] = rng() * 26;
      ePos[i * 3 + 2] = -58 + rng() * 78;
    }
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));

    const aPos = new Float32Array(ashCount * 3);
    for (let i = 0; i < ashCount; i++) {
      aPos[i * 3] = (rng() - 0.5) * 62;
      aPos[i * 3 + 1] = rng() * 30;
      aPos[i * 3 + 2] = -52 + rng() * 74;
    }
    const aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));

    return { emberGeo: eGeo, ashGeo: aGeo };
  }, [emberCount, ashCount]);

  useEffect(() => {
    return () => {
      smokeTex.dispose();
      emberTex.dispose();
      ashTex.dispose();
      emberGeo.dispose();
      ashGeo.dispose();
    };
  }, [smokeTex, emberTex, ashTex, emberGeo, ashGeo]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    smokePuffs.forEach((p, i) => {
      const sp = smokeRefs.current[i];
      if (!sp) return;
      sp.position.x = p.x + Math.sin(t * 0.14 + i) * 6.0 + (p.speed > 0 ? 1 : -1) * ((t * 0.55 + i * 3) % 14 - 7) * 0.35;
    });

    const eArr = emberGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < emberCount; i++) {
      eArr[i * 3] += Math.sin(t * 0.9 + i * 0.7) * dt * 0.6 + dt * 0.3;
      eArr[i * 3 + 1] += dt * (1.2 + (i % 5) * 0.42);
      if (eArr[i * 3 + 1] > 28) {
        eArr[i * 3 + 1] = -0.5;
        eArr[i * 3] = ((i * 37.3) % 58) - 29;
      }
    }
    emberGeo.attributes.position.needsUpdate = true;

    const aArr = ashGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < ashCount; i++) {
      aArr[i * 3] += Math.cos(t * 0.6 + i) * dt * 0.45 + dt * 0.22;
      aArr[i * 3 + 1] -= dt * (0.42 + (i % 4) * 0.14);
      if (aArr[i * 3 + 1] < -1) aArr[i * 3 + 1] = 28;
    }
    ashGeo.attributes.position.needsUpdate = true;
  });

  return (
    <group>
      {smokePuffs.map((p, i) => (
        <sprite
          key={i}
          ref={(el) => {
            smokeRefs.current[i] = el;
          }}
          position={[p.x, p.y, p.z]}
          scale={[p.scale, p.scale * 0.62, 1]}
        >
          <spriteMaterial
            map={smokeTex}
            color={p.tint}
            transparent
            opacity={p.opacity}
            depthWrite={false}
          />
        </sprite>
      ))}

      {/* Soft round glowing floating embers */}
      <points geometry={emberGeo}>
        <pointsMaterial
          map={emberTex}
          color="#ff8c3a"
          size={0.55}
          sizeAttenuation
          transparent
          opacity={0.92}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>

      {/* Soft falling ash flakes */}
      <points geometry={ashGeo}>
        <pointsMaterial
          map={ashTex}
          color="#9ba1a8"
          size={0.28}
          sizeAttenuation
          transparent
          opacity={0.52}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
