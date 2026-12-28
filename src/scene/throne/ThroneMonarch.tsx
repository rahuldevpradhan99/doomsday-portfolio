import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createMonarchMaskTexture, createVelvetTexture } from './throneTextures';

/**
 * Sculpted gothic cathedral throne and hooded iron-masked Sovereign Monarch.
 * Refined silhouette with tapered velvet cowl, flowing draped cloak over the dais steps,
 * octagonal antique-gold clasps, zero boxy cheek bricks, and crisp forged faceplate
 * framed cleanly for the dramatic Stop 05 close-up!
 */
export function ThroneMonarch({ reducedMotion }: { reducedMotion: boolean }) {
  const maskTex = useMemo(() => createMonarchMaskTexture(), []);
  const velvetTex = useMemo(() => createVelvetTexture(), []);
  const headRef = useRef<THREE.Group | null>(null);
  const chestRef = useRef<THREE.Group | null>(null);
  const eyeLightRef = useRef<THREE.PointLight | null>(null);

  useEffect(() => {
    return () => {
      maskTex.dispose();
      velvetTex.dispose();
    };
  }, [maskTex, velvetTex]);

  const { armorMat, darkSteelMat, cloakMat, cowlInnerMat, goldMat, faceplateMat } = useMemo(() => {
    return {
      armorMat: new THREE.MeshStandardMaterial({
        color: '#46505a',
        metalness: 0.56,
        roughness: 0.46,
        envMapIntensity: 0.42,
      }),
      darkSteelMat: new THREE.MeshStandardMaterial({
        color: '#111518',
        metalness: 0.48,
        roughness: 0.62,
        envMapIntensity: 0.3,
      }),
      cloakMat: new THREE.MeshStandardMaterial({
        map: velvetTex,
        color: '#1d4d35',
        emissive: '#02100a',
        emissiveIntensity: 0.25,
        roughness: 0.94,
        metalness: 0.03,
        side: THREE.DoubleSide,
      }),
      cowlInnerMat: new THREE.MeshStandardMaterial({
        color: '#020604',
        roughness: 0.99,
        metalness: 0,
        side: THREE.DoubleSide,
      }),
      goldMat: new THREE.MeshStandardMaterial({
        color: '#c99832',
        metalness: 0.68,
        roughness: 0.36,
        envMapIntensity: 0.48,
      }),
      faceplateMat: new THREE.MeshStandardMaterial({
        map: maskTex,
        color: '#7c858f',
        metalness: 0.42,
        roughness: 0.56,
        emissive: '#36f5a4',
        emissiveMap: maskTex,
        emissiveIntensity: 0.16,
        envMapIntensity: 0.32,
      }),
    };
  }, [maskTex, velvetTex]);

  useEffect(() => {
    return () => {
      armorMat.dispose();
      darkSteelMat.dispose();
      cloakMat.dispose();
      cowlInnerMat.dispose();
      goldMat.dispose();
      faceplateMat.dispose();
    };
  }, [armorMat, darkSteelMat, cloakMat, cowlInnerMat, goldMat, faceplateMat]);

  useFrame(({ clock, pointer }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (chestRef.current) {
      chestRef.current.position.y = 2.02 + Math.sin(t * 1.1) * 0.03;
    }
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, pointer.x * 0.14, 0.06);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0.08 - pointer.y * 0.06, 0.06);
    }
    if (eyeLightRef.current) {
      eyeLightRef.current.intensity = 1.35 + Math.sin(t * 2.1) * 0.25;
    }
  });

  return (
    <group position={[0, 2.8, -14.2]}>
      {/* ============ ORNATE GOTHIC CATHEDRAL THRONE ============ */}
      <group>
        {/* Solid carved obsidian seat plinth */}
        <mesh position={[0, 0.72, 0]} material={darkSteelMat} castShadow receiveShadow>
          <boxGeometry args={[2.6, 1.44, 2.15]} />
        </mesh>
        {/* High arched gothic throne backrest */}
        <mesh position={[0, 3.15, -0.98]} material={darkSteelMat} castShadow>
          <boxGeometry args={[2.9, 5.2, 0.56]} />
        </mesh>
        {/* Center gothic lancet spire finial */}
        <mesh position={[0, 6.25, -0.92]} material={darkSteelMat}>
          <coneGeometry args={[0.92, 1.75, 4]} />
        </mesh>
        {/* Twin side gilded spire columns + pointed finials */}
        {[-1.42, 1.42].map((px) => (
          <group key={px} position={[px, 3.15, -0.66]}>
            <mesh material={goldMat}>
              <cylinderGeometry args={[0.1, 0.13, 5.8, 8]} />
            </mesh>
            <mesh position={[0, 3.25, 0]} material={goldMat}>
              <coneGeometry args={[0.19, 0.9, 8]} />
            </mesh>
          </group>
        ))}
        {/* Carved armrest scrolls with gold cap rails */}
        {[-1.58, 1.58].map((ax) => (
          <group key={ax} position={[ax, 1.5, 0.2]}>
            <mesh material={darkSteelMat} castShadow>
              <boxGeometry args={[0.5, 0.44, 2.38]} />
            </mesh>
            <mesh position={[0, 0.24, 0.04]} material={goldMat}>
              <boxGeometry args={[0.56, 0.09, 2.46]} />
            </mesh>
            <mesh position={[0, 0.12, 1.24]} rotation={[0, 0, Math.PI / 2]} material={goldMat}>
              <cylinderGeometry args={[0.24, 0.24, 0.56, 14]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ============ SEATED HOODED ARMORED MONARCH ============ */}
      <group position={[0, 0.05, 0.18]}>
        {/* Heavy armored legs & greaves */}
        {[-0.48, 0.48].map((lx) => (
          <group key={lx} position={[lx, 1.38, 0.48]}>
            <mesh rotation={[Math.PI / 2.22, 0, 0]} material={armorMat} castShadow>
              <cylinderGeometry args={[0.25, 0.21, 1.28, 12]} />
            </mesh>
            {/* Knee poleyn guard */}
            <mesh position={[0, -0.1, 0.62]} material={armorMat}>
              <sphereGeometry args={[0.23, 12, 10]} />
            </mesh>
            <mesh position={[0, -0.68, 0.6]} material={armorMat} castShadow>
              <cylinderGeometry args={[0.21, 0.18, 1.3, 12]} />
            </mesh>
            <mesh position={[0, -1.28, 0.8]} material={darkSteelMat} castShadow>
              <boxGeometry args={[0.42, 0.24, 0.72]} />
            </mesh>
          </group>
        ))}

        {/* Sweeping emerald velvet robe pooling down across knees onto throne base */}
        <mesh position={[0, 0.96, 0.84]} rotation={[-0.28, 0, 0]} material={cloakMat}>
          <cylinderGeometry args={[0.68, 1.18, 1.92, 18, 1, true, -Math.PI * 0.45, Math.PI * 0.9]} />
        </mesh>

        {/* Breathing Upper Torso */}
        <group ref={chestRef} position={[0, 2.02, -0.05]}>
          {/* Tapered forged breastplate */}
          <mesh material={armorMat} castShadow>
            <cylinderGeometry args={[0.78, 0.56, 1.5, 14]} />
          </mesh>
          {/* Armored center chest keel ridge */}
          <mesh position={[0, 0.05, 0.54]} rotation={[0.1, 0, 0]} material={armorMat}>
            <boxGeometry args={[0.22, 1.2, 0.34]} />
          </mesh>
          {/* Dark neck gorget cleanly framing beneath chin */}
          <mesh position={[0, 0.76, 0.04]} material={darkSteelMat}>
            <cylinderGeometry args={[0.4, 0.58, 0.28, 14]} />
          </mesh>

          {/* Rounded draped emerald velvet shoulder mantle curving smoothly beneath neck gorget */}
          <mesh position={[0, 0.44, -0.06]} rotation={[0.06, 0, 0]} material={cloakMat}>
            <cylinderGeometry args={[0.56, 1.04, 0.56, 24, 1, true]} />
          </mesh>
          {/* Wide flowing back cape sweeping down behind throne arms */}
          <mesh position={[0, -0.22, -0.52]} rotation={[0.08, 0, 0]} material={cloakMat}>
            <cylinderGeometry args={[1.18, 1.65, 2.95, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9]} />
          </mesh>

          {/* Ornate octagonal antique-gold cloak clasps & draped chain hugging the sloped mantle */}
          {[-0.48, 0.48].map((cx) => (
            <group
              key={cx}
              position={[cx, 0.42, 0.65]}
              rotation={[Math.PI / 2 - 0.68, 0, cx > 0 ? -0.45 : 0.45]}
            >
              <mesh material={goldMat}>
                <cylinderGeometry args={[0.16, 0.18, 0.08, 8]} />
              </mesh>
              <mesh position={[0, 0.045, 0]} material={darkSteelMat}>
                <cylinderGeometry args={[0.075, 0.075, 0.04, 8]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.42, 0.68]} rotation={[-0.7, 0, Math.PI]} material={goldMat}>
            <torusGeometry args={[0.48, 0.04, 10, 28, Math.PI]} />
          </mesh>

          {/* Layered rounded steel pauldrons with subtle gold rim trim & forearms on throne arms */}
          {[-1.08, 1.08].map((sx) => (
            <group key={sx} position={[sx, 0.36, 0.06]}>
              <mesh material={armorMat} castShadow>
                <sphereGeometry args={[0.47, 18, 14]} />
              </mesh>
              <mesh rotation={[0, 0, sx > 0 ? -0.4 : 0.4]} material={goldMat}>
                <torusGeometry args={[0.45, 0.025, 8, 24, Math.PI]} />
              </mesh>
              <mesh
                position={[sx > 0 ? 0.24 : -0.24, -0.45, 0.28]}
                rotation={[-0.55, 0, 0]}
                material={armorMat}
                castShadow
              >
                <cylinderGeometry args={[0.23, 0.19, 1.05, 12]} />
              </mesh>
              {/* Sculpted armored gauntlet resting over armrest scroll */}
              <mesh position={[sx > 0 ? 0.38 : -0.38, -0.68, 0.94]} rotation={[Math.PI / 2, 0, 0]} material={darkSteelMat}>
                <boxGeometry args={[0.34, 0.86, 0.3]} />
              </mesh>
            </group>
          ))}

          {/* ============ SCULPTED IRON MASK & TAPERED GOTHIC EMERALD COWL ============ */}
          <group ref={headRef} position={[0, 1.18, 0.09]}>
            {/* Dark inner skull base */}
            <mesh material={darkSteelMat}>
              <sphereGeometry args={[0.47, 22, 18]} />
            </mesh>

            {/* Contoured curved forged iron faceplate facing +Z */}
            <mesh position={[0, -0.02, 0.04]} rotation={[0, -Math.PI * 0.42, 0]} material={faceplateMat}>
              <cylinderGeometry args={[0.45, 0.4, 0.84, 24, 1, true, 0, Math.PI * 0.84]} />
            </mesh>

            {/* Deep pitch-dark inner hood recess hiding forehead/cheek edges */}
            <mesh position={[0, 0.06, -0.06]} rotation={[0.08, Math.PI * 0.32, 0]} material={cowlInnerMat}>
              <cylinderGeometry args={[0.53, 0.64, 1.14, 22, 1, true, 0, Math.PI * 1.36]} />
            </mesh>

            {/* Outer sculpted flaring velvet hood (NO boxy cheek bricks!) */}
            <mesh position={[0, 0.08, -0.1]} rotation={[0.1, Math.PI * 0.32, 0]} material={cloakMat}>
              <cylinderGeometry args={[0.58, 0.76, 1.24, 24, 1, true, 0, Math.PI * 1.36]} />
            </mesh>

            {/* Rounded overhanging gothic brow dome & subtle peaked visor brim */}
            <mesh position={[0, 0.54, -0.07]} rotation={[0.34, 0, 0]} material={cloakMat}>
              <sphereGeometry args={[0.62, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            </mesh>
            <mesh position={[0, 0.42, 0.34]} rotation={[0.24, 0, 0]} material={cloakMat}>
              <coneGeometry args={[0.45, 0.3, 4]} />
            </mesh>

            {/* Soft low-intensity emerald graze positioned below brow (NO bright forehead dot!) */}
            <pointLight
              ref={eyeLightRef}
              position={[0, -0.04, 0.74]}
              color="#36f5a4"
              intensity={1.35}
              distance={2.8}
              decay={2}
            />
          </group>
        </group>
      </group>
    </group>
  );
}
