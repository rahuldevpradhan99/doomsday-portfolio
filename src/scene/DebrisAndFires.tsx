import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { configurePBRSet, createRng, getFissureFactor, getTerrainHeight } from './battlefieldMath';
import { CAMERA_STOPS } from './cameraPath';
import { assetUrl } from '../utils/assetUrl';

const FIRE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FIRE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float n = noise(vec2(uv.x * 4.5 + uSeed, uv.y * 5.0 - uTime * 3.8)) * 0.65
            + noise(vec2(uv.x * 9.0 - uSeed, uv.y * 10.0 - uTime * 6.2)) * 0.35;

    float cx = abs(uv.x - 0.5) * 2.0;
    float shape = (1.0 - smoothstep(0.05, 0.85 * (1.0 - uv.y * 0.72), cx + (n - 0.5) * 0.52));
    float fadeTop = smoothstep(1.0, 0.08, uv.y + (n - 0.5) * 0.25);
    float fadeBot = smoothstep(0.0, 0.14, uv.y);
    float alpha = shape * fadeTop * fadeBot;
    if (alpha < 0.04) discard;

    vec3 col = mix(vec3(0.85, 0.22, 0.04), vec3(1.0, 0.58, 0.14), smoothstep(0.15, 0.68, alpha));
    col = mix(col, vec3(1.0, 0.92, 0.65), smoothstep(0.75, 0.98, alpha) * (1.0 - uv.y));
    gl_FragColor = vec4(col * 1.9, alpha * 0.92);
  }
`;

const FIRE_SPOTS: [number, number, number][] = [
  [-6.8, 3.2, 1.35],
  [7.6, -2.5, 1.65],
  [-11.2, -11.5, 1.85],
  [9.8, -16.8, 1.5],
  [-2.6, -20.4, 1.25],
];

export function DebrisAndFires({ mobileLite, reducedMotion }: { mobileLite: boolean; reducedMotion: boolean }) {
  const [rDiff, rNor, rRough, cDiff, cNor, cRough, mDiff, mNor, mRough] = useTexture([
    assetUrl('assets/textures/dark_rock/diff.jpg'),
    assetUrl('assets/textures/dark_rock/nor.jpg'),
    assetUrl('assets/textures/dark_rock/rough.jpg'),
    assetUrl('assets/textures/cracked_concrete/diff.jpg'),
    assetUrl('assets/textures/cracked_concrete/nor.jpg'),
    assetUrl('assets/textures/cracked_concrete/rough.jpg'),
    assetUrl('assets/textures/rusty_metal/diff.jpg'),
    assetUrl('assets/textures/rusty_metal/nor.jpg'),
    assetUrl('assets/textures/rusty_metal/rough.jpg'),
  ]);

  useEffect(() => {
    configurePBRSet(rDiff, rNor, rRough, 1.5, 1.5);
    configurePBRSet(cDiff, cNor, cRough, 1.5, 1.5);
    configurePBRSet(mDiff, mNor, mRough, 2, 1);
  }, [rDiff, rNor, rRough, cDiff, cNor, cRough, mDiff, mNor, mRough]);

  const rockRef = useRef<THREE.InstancedMesh | null>(null);
  const slabRef = useRef<THREE.InstancedMesh | null>(null);
  const beamRef = useRef<THREE.InstancedMesh | null>(null);

  const rockCount = mobileLite ? 64 : 132;
  const slabCount = mobileLite ? 42 : 88;
  const beamCount = mobileLite ? 26 : 54;

  // Populate instanced debris flush against sculpted terrain height — clearing waypoint pads!
  useEffect(() => {
    const rng = createRng(2026);
    const dummy = new THREE.Object3D();

    const scatter = (mesh: THREE.InstancedMesh | null, count: number, kind: 'rock' | 'slab' | 'beam') => {
      if (!mesh) return;
      for (let i = 0; i < count; i++) {
        let x = 0;
        let z = 0;
        // Cover the full camera corridor (z: -84 to +13) so Projects & Contact stops feel grounded
        for (let tries = 0; tries < 12; tries++) {
          x = (rng() - 0.5) * (kind === 'beam' ? 44 : 66);
          z = -84 + rng() * 97;
          const tooCloseToCamera = z > 10.5 && Math.abs(x) < 4.5;
          const inDeepLava = getFissureFactor(x, z) > 0.65;
          const onPad = CAMERA_STOPS.slice(1).some((s) => {
            const minR = s.id === 'skills' ? 8.2 : s.id === 'projects' ? 6.4 : s.id === 'about' ? 5.6 : 4.8;
            return Math.hypot(x - s.anchorXZ[0], z - s.anchorXZ[1]) < minR;
          });
          if (!tooCloseToCamera && !inDeepLava && !onPad) break;
        }
        const y = getTerrainHeight(x, z);

        if (kind === 'rock') {
          const sx = 0.45 + rng() * 1.45;
          const sy = 0.35 + rng() * 0.95;
          const sz = 0.45 + rng() * 1.35;
          dummy.position.set(x, y + sy * 0.22, z);
          dummy.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
          dummy.scale.set(sx, sy, sz);
        } else if (kind === 'slab') {
          const sx = 1.2 + rng() * 2.8;
          const sy = 0.22 + rng() * 0.45;
          const sz = 1.0 + rng() * 2.2;
          dummy.position.set(x, y + sy * 0.4, z);
          dummy.rotation.set((rng() - 0.5) * 0.95, rng() * Math.PI, (rng() - 0.5) * 0.85);
          dummy.scale.set(sx, sy, sz);
        } else {
          const len = 2.6 + rng() * 5.2;
          dummy.position.set(x, y + 0.55 + rng() * 1.2, z);
          dummy.rotation.set(0.35 + (rng() - 0.5) * 1.6, rng() * Math.PI, (rng() - 0.5) * 1.1);
          dummy.scale.set(0.22, 0.28, len);
        }
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    scatter(rockRef.current, rockCount, 'rock');
    scatter(slabRef.current, slabCount, 'slab');
    scatter(beamRef.current, beamCount, 'beam');
  }, [rockCount, slabCount, beamCount]);

  // Custom flickering flame materials for foreground fires
  const fireMats = useMemo(
    () =>
      FIRE_SPOTS.map(
        (_, i) =>
          new THREE.ShaderMaterial({
            vertexShader: FIRE_VERT,
            fragmentShader: FIRE_FRAG,
            uniforms: {
              uTime: { value: i * 1.3 },
              uSeed: { value: i * 11.7 },
            },
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            toneMapped: false,
          })
      ),
    []
  );

  const fireLightsRef = useRef<(THREE.PointLight | null)[]>([]);

  useEffect(() => {
    return () => fireMats.forEach((m) => m.dispose());
  }, [fireMats]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    fireMats.forEach((m, i) => {
      m.uniforms.uTime.value += dt;
      const light = fireLightsRef.current[i];
      if (light) {
        light.intensity = 10 + Math.sin(t * 7.5 + i * 2.1) * 3.2 + Math.cos(t * 13 + i) * 1.6;
      }
    });
  });

  return (
    <group>
      {/* Instanced scorched boulders (Poly Haven dark_rock CC0 PBR) */}
      <instancedMesh ref={rockRef} args={[undefined, undefined, rockCount]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial
          color="#4c4a48"
          map={rDiff}
          normalMap={rNor}
          roughnessMap={rRough}
          roughness={0.94}
          metalness={0.05}
        />
      </instancedMesh>

      {/* Instanced broken concrete slabs (Poly Haven cracked_concrete CC0 PBR) */}
      <instancedMesh ref={slabRef} args={[undefined, undefined, slabCount]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#55585c"
          map={cDiff}
          normalMap={cNor}
          roughnessMap={cRough}
          roughness={0.92}
          metalness={0.06}
        />
      </instancedMesh>

      {/* Instanced twisted steel beams & exposed rebar (Poly Haven rusty_metal CC0 PBR) */}
      <instancedMesh ref={beamRef} args={[undefined, undefined, beamCount]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#5c4b42"
          map={mDiff}
          normalMap={mNor}
          roughnessMap={mRough}
          roughness={0.62}
          metalness={0.82}
        />
      </instancedMesh>

      {/* Localized flickering battlefield fires tucked behind rubble */}
      {FIRE_SPOTS.map(([fx, fz, scale], i) => {
        const fy = getTerrainHeight(fx, fz);
        return (
          <group key={i} position={[fx, fy + scale * 0.72, fz]}>
            <mesh material={fireMats[i]}>
              <planeGeometry args={[scale * 1.35, scale * 1.85]} />
            </mesh>
            <mesh material={fireMats[i]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[scale * 1.35, scale * 1.85]} />
            </mesh>
            <pointLight
              ref={(el) => {
                fireLightsRef.current[i] = el;
              }}
              color="#ff6d1f"
              intensity={10}
              distance={18}
              decay={2}
            />
          </group>
        );
      })}
    </group>
  );
}
