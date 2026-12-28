import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { configurePBRSet, getFissureFactor, getTerrainHeight } from './battlefieldMath';
import { assetUrl } from '../utils/assetUrl';

interface ScorchedTerrainProps {
  mobileLite: boolean;
  reducedMotion: boolean;
}

/**
 * Uneven scorched earth terrain using CC0 Poly Haven `burned_ground_01` PBR maps,
 * carved blast craters, raised rubble banks, and animated molten lava fissures.
 */
export function ScorchedTerrain({ mobileLite, reducedMotion }: ScorchedTerrainProps) {
  const [diff, nor, rough] = useTexture([
    assetUrl('assets/textures/burned_ground/diff.jpg'),
    assetUrl('assets/textures/burned_ground/nor.jpg'),
    assetUrl('assets/textures/burned_ground/rough.jpg'),
  ]);

  const shaderRef = useRef<THREE.WebGLProgramParametersWithUniforms | null>(null);

  useEffect(() => {
    configurePBRSet(diff, nor, rough, 36, 36);
  }, [diff, nor, rough]);

  const { geometry, fissureTex } = useMemo(() => {
    const segs = mobileLite ? 72 : 128;
    const size = 260;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getTerrainHeight(x, z));
    }
    geo.computeVertexNormals();

    // Generate high-res molten fissure glow map aligned 1:1 with world XZ coordinates
    const res = mobileLite ? 256 : 512;
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(res, res);
    for (let iy = 0; iy < res; iy++) {
      // PlaneGeometry UV y=1 maps to -Z after rotateX(-PI/2)
      const z = (iy / (res - 1) - 0.5) * size;
      for (let ix = 0; ix < res; ix++) {
        const x = (ix / (res - 1) - 0.5) * size;
        const f = getFissureFactor(x, z);
        const idx = (iy * res + ix) * 4;
        if (f > 0.08) {
          const core = Math.pow(Math.min(1, (f - 0.08) / 0.92), 1.35);
          // Ember orange -> incandescent yellow-white core
          img.data[idx] = Math.min(255, Math.floor(255 * Math.pow(core, 0.55)));
          img.data[idx + 1] = Math.min(255, Math.floor(220 * Math.pow(core, 1.45)));
          img.data[idx + 2] = Math.min(255, Math.floor(70 * Math.pow(core, 2.5)));
          img.data[idx + 3] = 255;
        } else {
          img.data[idx] = 0;
          img.data[idx + 1] = 0;
          img.data[idx + 2] = 0;
          img.data[idx + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    const fTex = new THREE.CanvasTexture(canvas);
    fTex.colorSpace = THREE.SRGBColorSpace;
    fTex.needsUpdate = true;

    return { geometry: geo, fissureTex: fTex };
  }, [mobileLite]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      fissureTex.dispose();
    };
  }, [geometry, fissureTex]);

  // Subtle molten pulse shader overlay for the lava channels
  const lavaMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: '#2c2522',
      map: diff,
      normalMap: nor,
      normalScale: new THREE.Vector2(1.75, 1.75),
      roughnessMap: rough,
      roughness: 0.9,
      metalness: 0.08,
      emissive: new THREE.Color('#ff661a'),
      emissiveMap: fissureTex,
      emissiveIntensity: 3.6,
      toneMapped: false,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shaderRef.current = shader;
      shader.fragmentShader =
        `uniform float uTime;\n` +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
          #include <emissivemap_fragment>
          float pulse = 0.8 + 0.35 * sin(uTime * 1.45 + vEmissiveMapUv.x * 28.0 + vEmissiveMapUv.y * 22.0);
          float shimmer = 0.88 + 0.2 * sin(uTime * 3.1 - vEmissiveMapUv.y * 46.0);
          totalEmissiveRadiance *= pulse * shimmer;
          `
        );
    };
    return m;
  }, [diff, nor, rough, fissureTex]);

  useEffect(() => {
    return () => lavaMat.dispose();
  }, [lavaMat]);

  useFrame((_, delta) => {
    if (reducedMotion || !shaderRef.current) return;
    if (shaderRef.current.uniforms.uTime) {
      shaderRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <group>
      <mesh geometry={geometry} material={lavaMat} receiveShadow castShadow />

      {/* Ground-level lava bounce lights tucked into the main fissures */}
      <pointLight position={[-2.2, 0.8, 4]} color="#ff6a1f" intensity={18} distance={26} decay={2} />
      <pointLight position={[3.8, 0.8, -6]} color="#ff5514" intensity={16} distance={28} decay={2} />
      <pointLight position={[-1.0, 1.0, -24]} color="#e86420" intensity={24} distance={38} decay={2} />
    </group>
  );
}
