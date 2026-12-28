import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  createFlamePlumeTexture,
  createFloorReflectionTexture,
  createGodRayTexture,
  createGoldFiligreeTexture,
  createMarbleFloorTexture,
  createRitualRingTexture,
  createStainedGlassTexture,
} from './throneTextures';

/** Soft round glowing dust mote texture */
function createDustTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0, 'rgba(235, 255, 195, 1)');
  g.addColorStop(0.32, 'rgba(85, 232, 145, 0.5)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/**
 * Grand emerald-and-gold gothic Cathedral Throne Hall:
 * - Mirror-glossy dark veined marble floor with window/brazier reflection pools
 * - Crisp crackling concentric emerald energy floor rings
 * - Towering sunlit emerald-and-gold gothic lancets framed by diagonal dark stone ribs
 * - Feathered diagonal volumetric god-rays slicing toward the throne dais
 * - Multi-layered swaying bronze brazier flames & soft floating dust motes
 */
export function CathedralHall({ reducedMotion, mobileLite }: { reducedMotion: boolean; mobileLite: boolean }) {
  const {
    marbleTex,
    ritualTex,
    glassCenter,
    glassSide,
    glassSlit,
    filigreeTex,
    godRayTex,
    dustTex,
    flameTex,
    reflEmerald,
    reflGold,
    dustGeo,
  } = useMemo(() => {
    const dCount = mobileLite ? 110 : 240;
    const dPos = new Float32Array(dCount * 3);
    for (let i = 0; i < dCount; i++) {
      dPos[i * 3] = (Math.random() - 0.5) * 30;
      dPos[i * 3 + 1] = 0.6 + Math.random() * 14;
      dPos[i * 3 + 2] = -16 + Math.random() * 30;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dPos, 3));

    return {
      marbleTex: createMarbleFloorTexture(),
      ritualTex: createRitualRingTexture(),
      glassCenter: createStainedGlassTexture('center'),
      glassSide: createStainedGlassTexture('side'),
      glassSlit: createStainedGlassTexture('slit'),
      filigreeTex: createGoldFiligreeTexture(),
      godRayTex: createGodRayTexture(),
      dustTex: createDustTexture(),
      flameTex: createFlamePlumeTexture(),
      reflEmerald: createFloorReflectionTexture('emerald'),
      reflGold: createFloorReflectionTexture('gold'),
      dustGeo: dg,
    };
  }, [mobileLite]);

  const ritualRingRef = useRef<THREE.Mesh | null>(null);
  const ritualInnerRef = useRef<THREE.Mesh | null>(null);
  const flameRefs = useRef<(THREE.Sprite | null)[]>([]);
  const torchLightsRef = useRef<(THREE.PointLight | null)[]>([]);

  useEffect(() => {
    return () => {
      marbleTex.dispose();
      ritualTex.dispose();
      glassCenter.dispose();
      glassSide.dispose();
      glassSlit.dispose();
      filigreeTex.dispose();
      godRayTex.dispose();
      dustTex.dispose();
      flameTex.dispose();
      reflEmerald.dispose();
      reflGold.dispose();
      dustGeo.dispose();
    };
  }, [
    marbleTex,
    ritualTex,
    glassCenter,
    glassSide,
    glassSlit,
    filigreeTex,
    godRayTex,
    dustTex,
    flameTex,
    reflEmerald,
    reflGold,
    dustGeo,
  ]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (ritualRingRef.current) ritualRingRef.current.rotation.z = t * 0.035;
    if (ritualInnerRef.current) ritualInnerRef.current.rotation.z = -t * 0.07;

    flameRefs.current.forEach((f, i) => {
      if (!f) return;
      const layer = i % 3;
      const baseW = layer === 0 ? 1.55 : layer === 1 ? 1.0 : 0.72;
      const baseH = layer === 0 ? 2.55 : layer === 1 ? 1.85 : 1.35;
      const sway = 0.88 + Math.sin(t * (7.5 + layer * 2.1) + i * 1.9) * 0.14;
      f.scale.set(baseW * (0.94 + Math.cos(t * 9 + i) * 0.06), baseH * sway, 1);
      f.position.x = (layer === 0 ? 0 : layer === 1 ? -0.16 : 0.16) + Math.sin(t * 5.2 + i) * 0.06;
    });
    torchLightsRef.current.forEach((l, i) => {
      if (!l) return;
      l.intensity = 28 + Math.sin(t * 7.2 + i * 2.8) * 5;
    });

    const arr = dustGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < arr.length / 3; i++) {
      arr[i * 3 + 1] += dt * (0.14 + (i % 3) * 0.06);
      if (arr[i * 3 + 1] > 15) arr[i * 3 + 1] = 0.5;
    }
    dustGeo.attributes.position.needsUpdate = true;
  });

  const steps = Array.from({ length: 7 }, (_, i) => i);

  return (
    <group>
      {/* Glossy dark obsidian-emerald veined marble floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[56, 52]} />
        <meshStandardMaterial
          map={marbleTex}
          color="#1d2420"
          roughness={0.18}
          metalness={0.48}
          envMapIntensity={0.45}
        />
      </mesh>

      {/* Painted wet-marble light reflection streaks mirroring the stained glass & braziers */}
      {[
        { x: -3.2, z: -2.0, w: 6.2, l: 15.0, tex: reflEmerald, op: 0.65 },
        { x: 3.2, z: -2.0, w: 6.2, l: 15.0, tex: reflEmerald, op: 0.65 },
        { x: 0.0, z: -3.2, w: 4.5, l: 12.0, tex: reflGold, op: 0.72 },
        { x: -11.8, z: -3.8, w: 4.8, l: 11.0, tex: reflGold, op: 0.52 },
        { x: 11.8, z: -3.8, w: 4.8, l: 11.0, tex: reflGold, op: 0.52 },
      ].map((p, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[p.x, 0.015, p.z]}>
          <planeGeometry args={[p.w, p.l]} />
          <meshBasicMaterial
            map={p.tex}
            transparent
            opacity={p.op}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Razor-sharp crackling concentric emerald energy floor rings */}
      <mesh ref={ritualRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, -1.2]}>
        <planeGeometry args={[18.8, 18.8]} />
        <meshBasicMaterial
          map={ritualTex}
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ritualInnerRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, -1.2]}>
        <planeGeometry args={[11.6, 11.6]} />
        <meshBasicMaterial
          map={ritualTex}
          transparent
          opacity={0.68}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Emerald floor bounce lighting */}
      <pointLight position={[0, 1.1, -1.2]} color="#2ee88a" intensity={22} distance={24} decay={2} />

      {/* Grand stepped golden/obsidian throne dais (7 broad ascending stairs) */}
      {steps.map((i) => {
        const w = 13.6 - i * 0.62;
        const d = 10.6 - i * 0.85;
        const y = i * 0.4 + 0.2;
        return (
          <group key={i}>
            <mesh position={[0, y, -12.6 + (10.6 - d) * -0.15]} receiveShadow castShadow>
              <boxGeometry args={[w, 0.4, d]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#161a17' : '#1f201b'} roughness={0.5} metalness={0.35} />
            </mesh>
            {/* Gilded antique brass step nosing */}
            <mesh position={[0, y + 0.19, -12.6 + d * 0.5 + (10.6 - d) * -0.15]}>
              <boxGeometry args={[w, 0.04, 0.09]} />
              <meshStandardMaterial color="#b88c34" roughness={0.4} metalness={0.72} envMapIntensity={0.5} />
            </mesh>
          </group>
        );
      })}

      {/* Deep shadowed obsidian rear gothic wall framing the stained-glass windows */}
      <mesh position={[0, 11.0, -18.5]} receiveShadow>
        <boxGeometry args={[48, 24, 1.6]} />
        <meshStandardMaterial color="#050807" roughness={0.92} metalness={0.14} />
      </mesh>

      {/* Towering central sunlit emerald/gold stained-glass lancet windows behind the throne */}
      <mesh position={[0, 10.6, -17.6]}>
        <planeGeometry args={[10.8, 18.2]} />
        <meshBasicMaterial map={glassCenter} toneMapped={false} />
      </mesh>

      {/* Thin blazing gold vertical slit framing the throne axis */}
      <mesh position={[0, 11.0, -17.48]}>
        <planeGeometry args={[0.56, 18.8]} />
        <meshBasicMaterial color="#fff0a0" toneMapped={false} />
      </mesh>

      {/* Flanking twin ornate golden filigree buttress pillars & dramatic angled gothic ribs */}
      {[-5.6, 5.6].map((px) => (
        <group key={px} position={[px, 10.2, -16.2]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.0, 21.0, 2.5]} />
            <meshStandardMaterial color="#070c0a" roughness={0.82} metalness={0.22} />
          </mesh>
          {/* Glowing gold baroque filigree inlay strip */}
          <mesh position={[0, 0.2, 1.28]}>
            <planeGeometry args={[0.98, 16.8]} />
            <meshBasicMaterial map={filigreeTex} toneMapped={false} />
          </mesh>
          {/* Dramatic sweeping diagonal stone ribs forming the iconic V-arch framing the throne */}
          <mesh
            position={[px < 0 ? -3.8 : 3.8, 4.4, 1.5]}
            rotation={[0, 0, px < 0 ? 0.38 : -0.38]}
          >
            <boxGeometry args={[2.1, 17.5, 2.4]} />
            <meshStandardMaterial color="#060a08" roughness={0.86} metalness={0.18} />
          </mesh>
        </group>
      ))}

      {/* Secondary side stained-glass windows */}
      {[-11.8, 11.8].map((wx) => (
        <mesh key={wx} position={[wx, 7.6, -17.55]}>
          <planeGeometry args={[4.4, 14.4]} />
          <meshBasicMaterial map={glassSide} toneMapped={false} />
        </mesh>
      ))}

      {/* Outer cathedral side walls + narrow glowing lancet slits */}
      {[-19.2, 19.2].map((sx) => (
        <group key={sx} position={[sx, 10, -2]} rotation={[0, sx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[44, 22, 1.4]} />
            <meshStandardMaterial color="#050807" roughness={0.9} metalness={0.15} />
          </mesh>
          {[-9, -1, 7].map((wz) => (
            <mesh key={wz} position={[wz, 0.4, 0.78]}>
              <planeGeometry args={[1.3, 12.6]} />
              <meshBasicMaterial map={glassSlit} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Dramatic diagonal golden-emerald volumetric god-rays pouring across the hall */}
      {[
        [-3.4, 7.4, -13.2, -0.34, 5.4, 0.48],
        [3.4, 7.4, -13.2, 0.34, 5.4, 0.48],
        [-7.6, 6.4, -9.8, -0.46, 4.6, 0.38],
        [7.6, 6.4, -9.8, 0.46, 4.6, 0.38],
        [0, 7.0, -11.6, 0, 5.6, 0.34],
      ].map(([rx, ry, rz, rotZ, rw, op], idx) => (
        <mesh key={idx} position={[rx, ry, rz]} rotation={[0.18, 0, rotZ]}>
          <planeGeometry args={[rw, 17.5]} />
          <meshBasicMaterial
            map={godRayTex}
            transparent
            opacity={op}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Twin flanking bronze brazier torch pillars with layered flickering flame plumes */}
      {[-12.8, 12.8].map((tx, idx) => (
        <group key={tx} position={[tx, 0, -4.6]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.55, 0.7, 1.55]} />
            <meshStandardMaterial color="#181410" roughness={0.62} metalness={0.5} />
          </mesh>
          <mesh position={[0, 2.35, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.56, 3.6, 10]} />
            <meshStandardMaterial color="#241c13" roughness={0.52} metalness={0.66} />
          </mesh>
          <mesh position={[0, 4.35, 0]} castShadow>
            <cylinderGeometry args={[1.08, 0.45, 0.72, 12]} />
            <meshStandardMaterial color="#573a17" roughness={0.44} metalness={0.72} envMapIntensity={0.45} />
          </mesh>
          <mesh position={[0, 4.72, 0]}>
            <cylinderGeometry args={[0.88, 0.76, 0.14, 12]} />
            <meshBasicMaterial color="#ff9d3b" toneMapped={false} />
          </mesh>

          {/* 3-layer animated teardrop flame plumes */}
          {[0, 1, 2].map((layer) => (
            <sprite
              key={layer}
              ref={(el) => {
                flameRefs.current[idx * 3 + layer] = el;
              }}
              position={[layer === 0 ? 0 : layer === 1 ? -0.16 : 0.16, 5.45 + layer * 0.08, layer * 0.08]}
              scale={[layer === 0 ? 1.55 : layer === 1 ? 1.0 : 0.72, layer === 0 ? 2.55 : layer === 1 ? 1.85 : 1.35, 1]}
            >
              <spriteMaterial
                map={flameTex}
                transparent
                opacity={layer === 0 ? 0.92 : 0.78}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </sprite>
          ))}

          <pointLight
            ref={(el) => {
              torchLightsRef.current[idx] = el;
            }}
            position={[0, 5.5, 0.7]}
            color="#ff9938"
            intensity={28}
            distance={20}
            decay={2}
          />
        </group>
      ))}

      {/* Backlit golden-emerald cathedral light spilling forward across floor & throne */}
      <directionalLight position={[0, 15, -14]} intensity={2.2} color="#a4ffaa" />

      {/* Fine rising glowing cathedral dust motes */}
      <points geometry={dustGeo}>
        <pointsMaterial
          map={dustTex}
          color="#d2ffad"
          size={0.28}
          sizeAttenuation
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
