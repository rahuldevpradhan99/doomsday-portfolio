import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface TornSkyAndLightningProps {
  reducedMotion: boolean;
}

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uFlash;
  varying vec3 vWorldPos;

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

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);

    // Charcoal & cold steel storm sky fading into smoldering ember horizon
    vec3 zenith = vec3(0.022, 0.026, 0.034);
    vec3 mid = vec3(0.062, 0.066, 0.078);
    vec3 horizon = vec3(0.24, 0.095, 0.042);
    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.25, h));
    col = mix(col, zenith, smoothstep(0.18, 0.85, h));

    // Layered storm clouds with domain warping (real billowing supercell look)
    vec2 uv = dir.xz / (h + 0.14) * 1.15;
    vec2 warp = vec2(
      fbm(uv * 0.85 + vec2(uTime * 0.015, 0.0)),
      fbm(uv * 0.85 + vec2(4.2, -uTime * 0.012))
    );
    float c1 = fbm(uv * 1.15 + warp * 1.35 + vec2(uTime * 0.01, -uTime * 0.008));
    float c2 = fbm(uv * 2.6 - warp * 0.9 - vec2(uTime * 0.018, 0.0));
    float cloudDensity = smoothstep(0.28, 0.82, c1 * 0.72 + c2 * 0.36);

    // Lit underbellies near the burning horizon
    float rimGlow = smoothstep(0.24, 0.0, h) * smoothstep(0.25, 0.75, c2);
    vec3 cloudCol = mix(vec3(0.018, 0.021, 0.026), vec3(0.11, 0.12, 0.14), smoothstep(0.55, 0.9, c1));
    cloudCol += vec3(0.52, 0.19, 0.06) * rimGlow * 0.95;
    col = mix(col, cloudCol, cloudDensity * 0.86 * smoothstep(0.01, 0.22, h));

    // Distant city-fire horizon glow behind the war machine
    vec3 forwardDir = normalize(vec3(0.0, 0.05, -1.0));
    float align = max(0.0, dot(dir, forwardDir));
    float hazeGlow = pow(align, 3.2) * pow(1.0 - h, 2.5);
    col += vec3(0.95, 0.34, 0.08) * hazeGlow * (0.48 + 0.32 * (1.0 - cloudDensity));

    // Organic torn storm vortex (heavy turbulence — zero cartoon concentric rings!)
    vec3 vortexCenter = normalize(vec3(0.01, 0.35, -0.93));
    float angDist = acos(clamp(dot(dir, vortexCenter), -1.0, 1.0));
    if (angDist < 0.78) {
      vec3 tRight = normalize(cross(vec3(0.0, 1.0, 0.0), vortexCenter));
      vec3 tUp = cross(vortexCenter, tRight);
      vec2 vUv = vec2(dot(dir - vortexCenter, tRight), dot(dir - vortexCenter, tUp));
      float r = length(vUv);
      float a = atan(vUv.y, vUv.x);

      // Rotate coordinates slowly + heavily warp with fBm so cloud arms look real
      float spin = uTime * 0.09 + 2.4 * exp(-r * 2.2);
      vec2 sUv = vec2(cos(spin) * vUv.x - sin(spin) * vUv.y, sin(spin) * vUv.x + cos(spin) * vUv.y);
      float nArm = fbm(sUv * 4.8 + vec2(fbm(sUv * 2.6 + uTime * 0.03) * 1.6));
      float spiralArms = fbm(vec2(a * 2.0 + r * 5.2 - uTime * 0.12, r * 4.0) + nArm * 1.45);

      float mask = smoothstep(0.68, 0.12, angDist);
      float eyeVoid = smoothstep(0.03, 0.24, r + (nArm - 0.5) * 0.08);

      // Dark brooding storm wall
      vec3 vCol = mix(vec3(0.012, 0.015, 0.02), vec3(0.14, 0.145, 0.16), smoothstep(0.32, 0.85, spiralArms));
      // Ember-lit torn inner edges
      float fieryEdge = smoothstep(0.55, 0.86, spiralArms) * smoothstep(0.55, 0.14, r) * eyeVoid;
      vCol += vec3(0.95, 0.36, 0.1) * fieryEdge * 0.72;
      // Subtle atmospheric whisper of storm-charged cold green deep inside the tear
      float eyeMist = smoothstep(0.28, 0.04, r) * (0.4 + 0.6 * nArm) * smoothstep(0.0, 0.07, r);
      vCol += vec3(0.1, 0.42, 0.3) * eyeMist * 0.42;

      col = mix(col, vCol, mask * 0.88);
    }

    // Cool blue-white lightning flash illuminating storm cloud fractures
    float flashPatch = fbm(uv * 1.8 + vec2(uTime * 0.1, 0.0));
    col += vec3(0.62, 0.76, 0.96) * uFlash * (0.22 + 0.65 * smoothstep(0.35, 0.78, flashPatch)) * smoothstep(0.04, 0.6, h);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function buildLightningPoints(start: THREE.Vector3, end: THREE.Vector3, segs = 14): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    if (i > 0 && i < segs) {
      const spread = (1 - Math.abs(t - 0.5) * 1.2) * 10;
      p.x += (Math.random() - 0.5) * spread;
      p.z += (Math.random() - 0.5) * spread * 0.35;
      p.y += (Math.random() - 0.5) * 3.5;
    }
    pts.push(p);
  }
  return pts;
}

export function TornSkyAndLightning({ reducedMotion }: TornSkyAndLightningProps) {
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: {
          uTime: { value: 2.5 },
          uFlash: { value: 0.25 },
        },
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    []
  );

  const flashLightRef = useRef<THREE.DirectionalLight | null>(null);
  const boltMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const branchMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const stateRef = useRef({ nextStrike: 2.4, flash: 0.28, boltLife: 0.16 });

  const { mainGeo, branchGeo, mainLine, branchLine } = useMemo(() => {
    const pts = buildLightningPoints(new THREE.Vector3(-28, 86, -92), new THREE.Vector3(-20, 14, -88));
    const mg = new THREE.BufferGeometry().setFromPoints(pts);
    const bPts = buildLightningPoints(pts[5].clone(), pts[5].clone().add(new THREE.Vector3(14, -24, 2)), 7);
    const bg = new THREE.BufferGeometry().setFromPoints(bPts);

    const mm = new THREE.LineBasicMaterial({ color: '#e2f0ff', transparent: true, opacity: 0.5, toneMapped: false });
    const bm = new THREE.LineBasicMaterial({ color: '#a8cdfa', transparent: true, opacity: 0.35, toneMapped: false });
    boltMatRef.current = mm;
    branchMatRef.current = bm;
    return {
      mainGeo: mg,
      branchGeo: bg,
      mainLine: new THREE.Line(mg, mm),
      branchLine: new THREE.Line(bg, bm),
    };
  }, []);

  useEffect(() => {
    return () => {
      skyMat.dispose();
      mainGeo.dispose();
      branchGeo.dispose();
      boltMatRef.current?.dispose();
      branchMatRef.current?.dispose();
    };
  }, [skyMat, mainGeo, branchGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      skyMat.uniforms.uTime.value += dt;
    }

    const st = stateRef.current;
    if (!reducedMotion) {
      st.nextStrike -= dt;
      if (st.nextStrike <= 0) {
        st.nextStrike = 3.0 + Math.random() * 4.8;
        st.flash = 0.8 + Math.random() * 0.45;
        st.boltLife = 0.26;
        const sx = (Math.random() - 0.5) * 95;
        const sz = -72 - Math.random() * 45;
        const pts = buildLightningPoints(
          new THREE.Vector3(sx, 94, sz),
          new THREE.Vector3(sx + (Math.random() - 0.5) * 16, 10, sz)
        );
        mainGeo.setFromPoints(pts);
        const fork = pts[4 + Math.floor(Math.random() * 4)];
        branchGeo.setFromPoints(
          buildLightningPoints(fork.clone(), fork.clone().add(new THREE.Vector3((Math.random() > 0.5 ? 1 : -1) * 16, -26, 2)), 7)
        );
      }
    }

    st.flash = Math.max(0, st.flash - dt * 3.4);
    st.boltLife = Math.max(0, st.boltLife - dt);

    skyMat.uniforms.uFlash.value = st.flash;
    if (boltMatRef.current) boltMatRef.current.opacity = st.boltLife > 0 ? (st.boltLife / 0.26) * 0.95 : 0;
    if (branchMatRef.current) branchMatRef.current.opacity = st.boltLife > 0 ? (st.boltLife / 0.26) * 0.65 : 0;
    if (flashLightRef.current) flashLightRef.current.intensity = st.flash * 4.2;
  });

  return (
    <group>
      <mesh material={skyMat} renderOrder={-10}>
        <sphereGeometry args={[290, 48, 32]} />
      </mesh>
      <primitive object={mainLine} />
      <primitive object={branchLine} />
      <directionalLight ref={flashLightRef} position={[16, 84, -75]} color="#c4dcfa" intensity={0} />
    </group>
  );
}
