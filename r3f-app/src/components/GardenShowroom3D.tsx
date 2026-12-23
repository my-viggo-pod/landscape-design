import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  PerformanceMonitor,
  RoundedBox,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import { X, Sun, Moon, Image as ImageIcon, Box, RotateCw, Camera } from 'lucide-react';
import type { Lang, LightingMode, ProjectCase } from '../config/site.config';
import { createProceduralPBRMaps, type ProceduralPBRMaps } from '../utils/proceduralTextures';

/* Deterministic PRNG for reproducible trees, rocks, sparks & foliage */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Error boundary so missing local .glb files gracefully fall back */
class GlbErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const ExternalGlbModel: React.FC<{ url: string }> = ({ url }) => {
  const { scene } = useGLTF(url);
  return <primitive object={scene} dispose={null} />;
};

interface DayNightState {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  groundTint: string;
  fogHex: string;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  sunPos: [number, number, number];
  fixturesOn: boolean;
  warmth: number;
  envIntensity: number;
}

function computeDayNight(hour: number): DayNightState {
  const h = Math.max(6, Math.min(22, hour));
  const fixturesOn = h >= 17.5;
  const dayT = Math.max(0, Math.min(1, (h - 6) / 12.5));
  const angle = dayT * Math.PI;
  const sunX = Math.cos(angle) * -18;
  const sunY = Math.max(3.6, Math.sin(angle) * 19);
  const sunZ = 10;

  const lerpHex = (a: string, b: string, t: number) =>
    '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

  if (h < 8.5) {
    const t = (h - 6) / 2.5;
    return {
      skyTop: lerpHex('#243952', '#3f6f99', t),
      skyMid: lerpHex('#6b7b92', '#82aec9', t),
      skyHorizon: lerpHex('#e8b282', '#d7e3e8', t),
      groundTint: lerpHex('#2a3630', '#384b3e', t),
      fogHex: lerpHex('#b89b84', '#b4cad4', t),
      sunColor: lerpHex('#ffc182', '#fff6e5', t),
      sunIntensity: 1.7 + t * 0.9,
      hemiSky: lerpHex('#9db4c7', '#cfe6f2', t),
      hemiGround: '#4a4337',
      hemiIntensity: 0.72 + t * 0.35,
      ambientIntensity: 0.4 + t * 0.14,
      sunPos: [sunX, sunY, sunZ],
      fixturesOn,
      warmth: 0.55 - t * 0.4,
      envIntensity: 0.9 + t * 0.25,
    };
  }
  if (h < 15.8) {
    return {
      skyTop: '#3a6f9c',
      skyMid: '#7fb0cf',
      skyHorizon: '#dce6e8',
      groundTint: '#3a4d3f',
      fogHex: '#b9ced6',
      sunColor: '#fff9ec',
      sunIntensity: 2.75,
      hemiSky: '#d9edf7',
      hemiGround: '#595042',
      hemiIntensity: 1.05,
      ambientIntensity: 0.52,
      sunPos: [sunX, sunY, sunZ],
      fixturesOn,
      warmth: 0.08,
      envIntensity: 1.15,
    };
  }
  if (h < 17.5) {
    const t = (h - 15.8) / 1.7;
    return {
      skyTop: lerpHex('#3a6f9c', '#2c3d59', t),
      skyMid: lerpHex('#7fb0cf', '#9c7d78', t),
      skyHorizon: lerpHex('#dce6e8', '#f0b273', t),
      groundTint: lerpHex('#3a4d3f', '#2f3830', t),
      fogHex: lerpHex('#b9ced6', '#bd9673', t),
      sunColor: lerpHex('#fff6e5', '#ffa959', t),
      sunIntensity: 2.65 - t * 0.55,
      hemiSky: lerpHex('#d9edf7', '#b59c9c', t),
      hemiGround: '#4a3d31',
      hemiIntensity: 1.0 - t * 0.24,
      ambientIntensity: 0.5 - t * 0.1,
      sunPos: [sunX, sunY, sunZ],
      fixturesOn,
      warmth: 0.15 + t * 0.65,
      envIntensity: 1.1 - t * 0.25,
    };
  }
  const t = Math.min(1, (h - 17.5) / 4.5);
  return {
    skyTop: lerpHex('#1e2f47', '#111d2e', t),
    skyMid: lerpHex('#465169', '#23354d', t),
    skyHorizon: lerpHex('#b47b57', '#3f5369', t),
    groundTint: lerpHex('#1f2a24', '#18211e', t),
    fogHex: lerpHex('#564f51', '#253445', t),
    sunColor: lerpHex('#ffab63', '#8fb4e0', t),
    sunIntensity: 1.48 - t * 0.42,
    hemiSky: lerpHex('#6c82a3', '#466185', t),
    hemiGround: '#2d251e',
    hemiIntensity: 0.68 - t * 0.14,
    ambientIntensity: 0.38 - t * 0.08,
    sunPos: [sunX, Math.max(5.5, sunY), sunZ],
    fixturesOn: true,
    warmth: 1.0,
    envIntensity: 0.85 - t * 0.16,
  };
}

function formatHour(hour: number): string {
  const hh = Math.floor(hour);
  const mm = Math.round((hour - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm === 60 ? 0 : mm).padStart(2, '0')}`;
}

/* Smooth GLSL Gradient Sky Dome + Sun/Moon Glow Disc */
const SkyDome: React.FC<{ state: DayNightState }> = ({ state }) => {
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(state.skyTop) },
      uMid: { value: new THREE.Color(state.skyMid) },
      uHorizon: { value: new THREE.Color(state.skyHorizon) },
      uGround: { value: new THREE.Color(state.groundTint) },
      uSunDir: { value: new THREE.Vector3(...state.sunPos).normalize() },
      uSunCol: { value: new THREE.Color(state.sunColor) },
    }),
    []
  );

  useEffect(() => {
    uniforms.uTop.value.set(state.skyTop);
    uniforms.uMid.value.set(state.skyMid);
    uniforms.uHorizon.value.set(state.skyHorizon);
    uniforms.uGround.value.set(state.groundTint);
    uniforms.uSunDir.value.set(...state.sunPos).normalize();
    uniforms.uSunCol.value.set(state.sunColor);
  }, [state, uniforms]);

  return (
    <mesh scale={[82, 82, 82]}>
      <sphereGeometry args={[1, 32, 24]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 uTop;
          uniform vec3 uMid;
          uniform vec3 uHorizon;
          uniform vec3 uGround;
          uniform vec3 uSunDir;
          uniform vec3 uSunCol;
          varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.25, max(0.0, h)));
            sky = mix(sky, uTop, smoothstep(0.24, 0.85, max(0.0, h)));
            float sunDot = max(0.0, dot(normalize(vDir), uSunDir));
            float halo = pow(sunDot, 12.0) * 0.26 + pow(sunDot, 180.0) * 0.85;
            sky += uSunCol * halo * smoothstep(-0.08, 0.12, h);
            vec3 col = mix(uGround, sky, smoothstep(-0.14, 0.04, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
};

/* =====================================================================
 * COMPREHENSIVE BAKED LIGHTING & AO HELPERS
 * Multi-source vertex-color AO + warm 2700K bounce light baking + light pool decals
 * ===================================================================== */
interface BakedWarmSource {
  x: number;
  z: number;
  radius: number;
  strength: number;
  color?: string;
}

const VertexAOBakePad: React.FC<{
  size: [number, number];
  position: [number, number, number];
  baseColor: string;
  aoEdgeStrength?: number;
  warmSources?: BakedWarmSource[];
  fixturesOn?: boolean;
  map?: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
  roughness?: number;
}> = ({
  size,
  position,
  baseColor,
  aoEdgeStrength = 0.44,
  warmSources = [],
  fixturesOn = true,
  map,
  normalMap,
  roughnessMap,
  roughness = 0.88,
}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(size[0], size[1], 32, 32);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const base = new THREE.Color(baseColor);
    const aoShadow = new THREE.Color('#141310');
    const tmpTint = new THREE.Color();
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const nx = Math.abs(vx) / (size[0] * 0.5);
      const nz = Math.abs(vz) / (size[1] * 0.5);
      // Crevice & perimeter ambient occlusion
      const edgeAO = Math.max(0, Math.min(1, 1 - Math.pow(Math.max(nx, nz), 2.8) * aoEdgeStrength));
      c.copy(base).lerp(aoShadow, 1 - edgeAO);

      // Multi-source baked warm 2700K bounce pools
      if (fixturesOn) {
        for (const src of warmSources) {
          const dx = (vx - src.x) / src.radius;
          const dz = (vz - src.z) / src.radius;
          const d2 = dx * dx + dz * dz;
          const falloff = Math.exp(-d2 * 1.65) * src.strength;
          tmpTint.set(src.color ?? '#ebb168');
          c.lerp(tmpTint, Math.min(0.65, falloff));
        }
      }

      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, [size[0], size[1], baseColor, aoEdgeStrength, fixturesOn, warmSources.length]);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} position={position} receiveShadow>
      <meshStandardMaterial
        vertexColors
        map={map}
        normalMap={normalMap}
        roughnessMap={roughnessMap}
        roughness={roughness}
      />
    </mesh>
  );
};

/* Baked additive warm 2700K light pool decal (under bollards, step lights, downlights, hearth) */
const BakedLightPool: React.FC<{
  position: [number, number, number];
  radius: number;
  opacity?: number;
  color?: string;
  tex: THREE.Texture;
  visible: boolean;
}> = ({ position, radius, opacity = 0.52, color = '#ffc278', tex, visible }) => {
  if (!visible) return null;
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <meshBasicMaterial
        map={tex}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

/* Soft dark baked contact shadow oval under furniture & planters */
const BakedContactPad: React.FC<{
  position: [number, number, number];
  size: [number, number];
  opacity?: number;
}> = ({ position, size, opacity = 0.42 }) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={size} />
    <meshBasicMaterial color="#090a08" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

/* =====================================================================
 * BLACK-GOLD STRUCTURAL COLUMN (柱子：黑金色)
 * Matte obsidian shaft + brushed champagne-gold vertical inlay strips + gold capital & base shoe
 * ===================================================================== */
const BlackGoldColumn: React.FC<{
  position: [number, number, number];
  height?: number;
  maps: ProceduralPBRMaps;
}> = ({ position, height = 3.12, maps }) => (
  <group position={position}>
    {/* Honed granite anchor plinth */}
    <RoundedBox args={[0.28, 0.08, 0.28]} radius={0.01} position={[0, 0.04, 0]} castShadow receiveShadow>
      <meshStandardMaterial map={maps.graniteColor} normalMap={maps.graniteNormal} roughness={0.62} />
    </RoundedBox>
    {/* Brushed black-gold metallic base collar */}
    <mesh position={[0, 0.13, 0]} castShadow>
      <boxGeometry args={[0.21, 0.1, 0.21]} />
      <meshStandardMaterial color="#c99e52" metalness={0.88} roughness={0.26} envMapIntensity={1.5} />
    </mesh>
    {/* Matte obsidian black structural core */}
    <RoundedBox args={[0.175, height - 0.22, 0.175]} radius={0.014} position={[0, height / 2 + 0.04, 0]} castShadow receiveShadow>
      <meshStandardMaterial color="#141312" metalness={0.55} roughness={0.38} envMapIntensity={1.2} />
    </RoundedBox>
    {/* 4 Brushed Champagne-Gold vertical reveal strips along the faces */}
    {[
      [0, 0.089, 0.022, 0.01],
      [0, -0.089, 0.022, 0.01],
      [0.089, 0, 0.01, 0.022],
      [-0.089, 0, 0.01, 0.022],
    ].map(([dx, dz, bw, bd], i) => (
      <mesh key={i} position={[dx, height / 2 + 0.04, dz]}>
        <boxGeometry args={[bw, height - 0.36, bd]} />
        <meshStandardMaterial color="#deb464" metalness={0.92} roughness={0.22} envMapIntensity={1.65} />
      </mesh>
    ))}
    {/* Brushed gold top capital collar */}
    <mesh position={[0, height - 0.08, 0]} castShadow>
      <boxGeometry args={[0.22, 0.09, 0.22]} />
      <meshStandardMaterial color="#c99e52" metalness={0.88} roughness={0.24} envMapIntensity={1.55} />
    </mesh>
  </group>
);

/* =====================================================================
 * ARCHITECTURAL PATHWAY BOLLARD LIGHT (路灯：黑金格栅庭院柱灯)
 * ===================================================================== */
const PathwayBollardLight: React.FC<{
  position: [number, number, number];
  fixturesOn: boolean;
  maps: ProceduralPBRMaps;
}> = ({ position, fixturesOn, maps }) => (
  <group position={position}>
    {/* Granite anchor pad */}
    <mesh position={[0, 0.02, 0]} receiveShadow>
      <cylinderGeometry args={[0.13, 0.14, 0.04, 16]} />
      <meshStandardMaterial map={maps.graniteColor} roughness={0.65} />
    </mesh>
    {/* Matte black architectural shaft */}
    <mesh position={[0, 0.34, 0]} castShadow>
      <cylinderGeometry args={[0.068, 0.078, 0.62, 16]} />
      <meshStandardMaterial color="#181716" metalness={0.62} roughness={0.36} />
    </mesh>
    {/* Brushed gold mid collar */}
    <mesh position={[0, 0.56, 0]}>
      <cylinderGeometry args={[0.074, 0.074, 0.032, 16]} />
      <meshStandardMaterial color="#d4a756" metalness={0.9} roughness={0.24} />
    </mesh>
    {/* Warm 2700K glass diffuser core */}
    <mesh position={[0, 0.64, 0]}>
      <cylinderGeometry args={[0.056, 0.056, 0.13, 14]} />
      <meshStandardMaterial
        color={fixturesOn ? '#ffe1a6' : '#6c6860'}
        emissive={fixturesOn ? '#ff9f3f' : '#000000'}
        emissiveIntensity={fixturesOn ? 3.2 : 0}
        roughness={0.25}
      />
    </mesh>
    {/* Louvered gold-accent top cap */}
    <mesh position={[0, 0.725, 0]} castShadow>
      <cylinderGeometry args={[0.088, 0.088, 0.045, 16]} />
      <meshStandardMaterial color="#181716" metalness={0.68} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.70, 0]}>
      <cylinderGeometry args={[0.082, 0.082, 0.012, 16]} />
      <meshStandardMaterial color="#deb464" metalness={0.9} roughness={0.24} />
    </mesh>
    {/* Baked warm 2700K light pool on walkway */}
    <BakedLightPool
      position={[0, 0.045, 0]}
      radius={1.15}
      opacity={0.48}
      tex={maps.lightPoolTex}
      visible={fixturesOn}
    />
  </group>
);

/* =====================================================================
 * RECESSED THRESHOLD / STAIR STEP LIGHT (门槛灯：黑金框嵌入式暖光灯)
 * ===================================================================== */
const ThresholdStepLight: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  fixturesOn: boolean;
  maps: ProceduralPBRMaps;
  poolOffset?: [number, number, number];
}> = ({ position, rotationY = 0, fixturesOn, maps, poolOffset }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Brushed black-gold bezel */}
    <mesh>
      <boxGeometry args={[0.24, 0.068, 0.025]} />
      <meshStandardMaterial color="#231f1b" metalness={0.75} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0, 0.008]}>
      <boxGeometry args={[0.21, 0.048, 0.015]} />
      <meshStandardMaterial color="#c99c4e" metalness={0.9} roughness={0.25} />
    </mesh>
    {/* Glowing warm 2700K slot */}
    <mesh position={[0, -0.006, 0.016]}>
      <boxGeometry args={[0.175, 0.024, 0.008]} />
      <meshStandardMaterial
        color={fixturesOn ? '#ffe4b0' : '#4a453e'}
        emissive={fixturesOn ? '#ff9e3b' : '#000000'}
        emissiveIntensity={fixturesOn ? 3.0 : 0}
      />
    </mesh>
    {poolOffset && (
      <BakedLightPool
        position={poolOffset}
        radius={0.68}
        opacity={0.42}
        tex={maps.lightPoolTex}
        visible={fixturesOn}
      />
    )}
  </group>
);

/* =====================================================================
 * HIGH-CRAFT ARCHITECTURAL FIREPIT (篝火：火山岩炭床 + 多层火焰 + 上升火星 + 动态火光)
 * ===================================================================== */
const ArchitecturalFirepit: React.FC<{
  position: [number, number, number];
  fixturesOn: boolean;
  maps: ProceduralPBRMaps;
}> = ({ position, fixturesOn, maps }) => {
  const flameUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const sparksRef = useRef<THREE.InstancedMesh>(null);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  /* 32 volcanic lava rocks & glowing charcoal chunks around the burner */
  const rocks = useMemo(() => {
    const rand = mulberry32(909);
    return Array.from({ length: 32 }).map(() => ({
      x: (rand() - 0.5) * 0.96,
      y: 0.345 + rand() * 0.04,
      z: (rand() - 0.5) * 0.32,
      s: 0.042 + rand() * 0.045,
      rx: rand() * Math.PI,
      ry: rand() * Math.PI,
      glowing: rand() > 0.42,
    }));
  }, []);

  /* 20 rising animated ember sparks */
  const sparks = useMemo(() => {
    const rand = mulberry32(777);
    return Array.from({ length: 20 }).map(() => ({
      bx: (rand() - 0.5) * 0.84,
      bz: (rand() - 0.5) * 0.22,
      speed: 0.35 + rand() * 0.55,
      phase: rand() * 10,
      amp: 0.04 + rand() * 0.06,
      scale: 0.012 + rand() * 0.014,
    }));
  }, []);

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.06);
    flameUniforms.uTime.value += step;
    const t = flameUniforms.uTime.value;

    if (fireLightRef.current) {
      const flicker = 1 + Math.sin(t * 11.3) * 0.09 + Math.cos(t * 17.7) * 0.06;
      fireLightRef.current.intensity = fixturesOn ? 5.8 * flicker : 0;
    }

    if (sparksRef.current && fixturesOn) {
      sparks.forEach((sp, i) => {
        const life = (t * sp.speed + sp.phase) % 1;
        const y = 0.42 + life * 1.05;
        const x = sp.bx + Math.sin(t * 3.5 + sp.phase) * sp.amp;
        const z = sp.bz + Math.cos(t * 2.8 + sp.phase) * sp.amp;
        const sc = sp.scale * (1 - life * 0.85);
        dummy.position.set(x, y, z);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        sparksRef.current!.setMatrixAt(i, dummy.matrix);
      });
      sparksRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={position}>
      {/* Contact shadow pad under hearth */}
      <BakedContactPad position={[0, 0.005, 0]} size={[1.82, 1.18]} opacity={0.5} />

      {/* Honed speckled granite / basalt plinth base */}
      <RoundedBox args={[1.64, 0.34, 1.0]} radius={0.025} position={[0, 0.17, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={maps.graniteColor}
          normalMap={maps.graniteNormal}
          roughnessMap={maps.graniteRoughness}
          color="#464746"
          roughness={0.68}
        />
      </RoundedBox>

      {/* Beveled black-gold stainless firepan surround lip */}
      <RoundedBox args={[1.18, 0.045, 0.48]} radius={0.01} position={[0, 0.35, 0]} castShadow>
        <meshStandardMaterial color="#1c1a18" metalness={0.72} roughness={0.34} />
      </RoundedBox>

      {/* Glowing charcoal ember bed */}
      <mesh position={[0, 0.365, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.04, 0.36]} />
        <meshStandardMaterial
          color={fixturesOn ? '#4f1b08' : '#181614'}
          emissive={fixturesOn ? '#ff5108' : '#000000'}
          emissiveIntensity={fixturesOn ? 2.4 : 0}
          roughness={0.92}
        />
      </mesh>

      {/* 32 Volcanic lava rocks & glowing charcoal chunks */}
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.x, r.y, r.z]} rotation={[r.rx, r.ry, 0]} scale={[1.2, 0.72, 1]} castShadow>
          <dodecahedronGeometry args={[r.s, 0]} />
          <meshStandardMaterial
            color={r.glowing && fixturesOn ? '#5c2612' : '#252321'}
            emissive={r.glowing && fixturesOn ? '#ff4d08' : '#000000'}
            emissiveIntensity={r.glowing && fixturesOn ? 1.5 : 0}
            roughness={0.95}
          />
        </mesh>
      ))}

      {/* Multi-layered volumetric dancing flames + sparks */}
      {fixturesOn && (
        <>
          {[-0.36, -0.22, -0.08, 0.07, 0.21, 0.35].map((fx, i) => (
            <group key={i} position={[fx, 0.38, ((i % 2) - 0.5) * 0.05]}>
              {/* Outer amber flame envelope */}
              <mesh position={[0, 0.19, 0]}>
                <coneGeometry args={[0.095, 0.4 + (i % 3) * 0.07, 10, 4, true]} />
                <shaderMaterial
                  transparent
                  depthWrite={false}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                  uniforms={flameUniforms}
                  vertexShader={`
                    varying vec2 vUv;
                    uniform float uTime;
                    void main() {
                      vUv = uv;
                      vec3 p = position;
                      float sway = sin(uTime * 8.4 + p.y * 9.0 + ${i.toFixed(1)}) * 0.045 * vUv.y;
                      float twist = cos(uTime * 6.8 + p.y * 7.5 + ${(i * 1.7).toFixed(1)}) * 0.03 * vUv.y;
                      p.x += sway;
                      p.z += twist;
                      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
                    }
                  `}
                  fragmentShader={`
                    varying vec2 vUv;
                    uniform float uTime;
                    void main() {
                      float flicker = 0.84 + 0.16 * sin(uTime * 15.0 + vUv.y * 7.0 + ${i.toFixed(1)});
                      vec3 base = vec3(1.0, 0.94, 0.64);
                      vec3 mid = vec3(1.0, 0.46, 0.08);
                      vec3 tip = vec3(0.75, 0.12, 0.02);
                      vec3 col = mix(base, mid, smoothstep(0.05, 0.55, vUv.y));
                      col = mix(col, tip, smoothstep(0.55, 0.98, vUv.y));
                      float alpha = (1.0 - smoothstep(0.52, 1.0, vUv.y)) * smoothstep(0.0, 0.12, vUv.y) * flicker * 0.88;
                      gl_FragColor = vec4(col * 1.35, alpha);
                    }
                  `}
                />
              </mesh>
              {/* Hot white-gold inner flame core */}
              <mesh position={[0, 0.11, 0]}>
                <coneGeometry args={[0.048, 0.22, 8, 2, true]} />
                <meshBasicMaterial color="#fff3b8" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
              </mesh>
            </group>
          ))}

          {/* Rising glowing ember sparks */}
          <instancedMesh ref={sparksRef} args={[undefined, undefined, sparks.length]}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#ffcf6e" transparent opacity={0.92} blending={THREE.AdditiveBlending} depthWrite={false} />
          </instancedMesh>
        </>
      )}

      {/* Dynamic flickering warm firelight */}
      <pointLight ref={fireLightRef} position={[0, 0.88, 0]} color="#ff9234" distance={13} decay={2} />

      {/* Baked warm fireglow pool onto surrounding basalt lounge */}
      <BakedLightPool position={[0, 0.015, 0]} radius={2.6} opacity={0.5} color="#ff9f45" tex={maps.lightPoolTex} visible={fixturesOn} />
    </group>
  );
};

/* =====================================================================
 * SCULPTED ARCHITECTURAL FURNITURE (沙发、扶手椅、餐椅、茶几摆件)
 * ===================================================================== */
const SculptedArmchair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  maps: ProceduralPBRMaps;
}> = ({ position, rotationY = 0, maps }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <BakedContactPad position={[0, 0.01, 0]} size={[0.96, 0.92]} opacity={0.38} />
    {/* 4 Tapered Black-Gold legs */}
    {[[-0.34, -0.3], [0.34, -0.3], [-0.34, 0.3], [0.34, 0.3]].map(([lx, lz], i) => (
      <group key={i} position={[lx, 0.11, lz]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.018, 0.013, 0.22, 8]} />
          <meshStandardMaterial color="#181614" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.085, 0]}>
          <cylinderGeometry args={[0.015, 0.013, 0.045, 8]} />
          <meshStandardMaterial color="#d4a756" metalness={0.9} roughness={0.24} />
        </mesh>
      </group>
    ))}
    {/* Timber plinth frame */}
    <RoundedBox args={[0.78, 0.06, 0.72]} radius={0.015} position={[0, 0.23, 0]} castShadow>
      <meshStandardMaterial color="#4e3d2e" roughness={0.72} />
    </RoundedBox>
    {/* Deep woven boucle seat cushion */}
    <RoundedBox args={[0.72, 0.16, 0.66]} radius={0.05} position={[0, 0.34, 0.02]} castShadow receiveShadow>
      <meshStandardMaterial map={maps.fabricColor} color="#8a7f74" roughness={0.92} />
    </RoundedBox>
    {/* Angled plush backrest */}
    <RoundedBox args={[0.72, 0.36, 0.15]} radius={0.05} position={[0, 0.56, -0.26]} rotation={[-0.14, 0, 0]} castShadow>
      <meshStandardMaterial map={maps.fabricColor} color="#7d7268" roughness={0.92} />
    </RoundedBox>
    {/* Sculpted wooden + upholstered armrests */}
    {[-0.36, 0.36].map((ax, i) => (
      <RoundedBox key={i} args={[0.09, 0.22, 0.68]} radius={0.025} position={[ax, 0.44, 0]} castShadow>
        <meshStandardMaterial color="#46372a" roughness={0.72} />
      </RoundedBox>
    ))}
  </group>
);

const SculptedDiningChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  maps: ProceduralPBRMaps;
}> = ({ position, rotationY = 0, maps }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([lx, lz], i) => (
      <mesh key={i} position={[lx, 0.22, lz]} castShadow>
        <cylinderGeometry args={[0.016, 0.012, 0.44, 8]} />
        <meshStandardMaterial color="#231e19" roughness={0.65} />
      </mesh>
    ))}
    <RoundedBox args={[0.44, 0.055, 0.44]} radius={0.02} position={[0, 0.45, 0]} castShadow>
      <meshStandardMaterial map={maps.fabricColor} color="#a09485" roughness={0.9} />
    </RoundedBox>
    {/* Curved timber backrest posts + arched top rail */}
    {[-0.18, 0.18].map((rx, i) => (
      <mesh key={i} position={[rx, 0.64, -0.19]} rotation={[-0.1, 0, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.016, 0.38, 8]} />
        <meshStandardMaterial color="#3b2f24" roughness={0.68} />
      </mesh>
    ))}
    <RoundedBox args={[0.44, 0.15, 0.045]} radius={0.02} position={[0, 0.77, -0.21]} rotation={[-0.1, 0, 0]} castShadow>
      <meshStandardMaterial color="#4a3a2c" roughness={0.68} />
    </RoundedBox>
  </group>
);

/* =====================================================================
 * LUSH VEGETATION: GHOST GUM TREES, ARCHED TREE FERNS, GRASS TREES & EXTERIOR FOREST
 * ===================================================================== */
const GhostGumTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed?: number;
  fixturesOn: boolean;
  maps: ProceduralPBRMaps;
}> = ({ position, scale = 1, seed = 1, fixturesOn, maps }) => {
  const leafRef = useRef<THREE.InstancedMesh>(null);
  const { trunkGeo, branches, leafClusters } = useMemo(() => {
    const rand = mulberry32(Math.floor(seed * 1000) + 17);
    const s = seed * 1.37;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.sin(s) * 0.18, 1.85, Math.cos(s) * 0.12),
      new THREE.Vector3(Math.sin(s + 1.1) * 0.34, 3.9, Math.cos(s + 0.8) * 0.22),
      new THREE.Vector3(Math.sin(s + 2.0) * 0.2, 6.1, Math.cos(s + 1.7) * 0.16),
    ]);
    const tGeo = new THREE.TubeGeometry(curve, 16, 0.24, 12, false);

    const bDefs = [
      [0.44, -1.85, 2.55, 0.65, 0.13],
      [0.52, 1.65, 2.35, -0.75, 0.12],
      [0.64, -1.15, 2.45, -1.35, 0.11],
      [0.72, 1.3, 2.5, 1.15, 0.1],
      [0.82, -0.45, 2.25, 1.25, 0.09],
      [0.9, 0.65, 2.1, -0.55, 0.09],
      [0.96, 0.05, 1.75, 0.15, 0.08],
    ];
    const bList = bDefs.map(([t, dx, dy, dz, rad], idx) => {
      const p0 = curve.getPoint(t);
      const p1 = new THREE.Vector3(p0.x + dx * 0.52, p0.y + dy * 0.62, p0.z + dz * 0.52);
      const p2 = new THREE.Vector3(p0.x + dx, p0.y + dy, p0.z + dz);
      const bc = new THREE.CatmullRomCurve3([p0, p1, p2]);
      return { geo: new THREE.TubeGeometry(bc, 10, rad, 8, false), tip: p2, key: idx };
    });

    /* Generate 70 organic multi-scale eucalyptus foliage sub-clusters around branch tips */
    const palette = ['#485e4b', '#566e58', '#3c5140', '#637a65', '#4f6552'];
    const clusters: Array<{ pos: [number, number, number]; scale: [number, number, number]; rot: [number, number, number]; color: string }> = [];
    bList.forEach((b) => {
      for (let k = 0; k < 10; k++) {
        const ang = rand() * Math.PI * 2;
        const dist = 0.25 + rand() * 1.15;
        const rBase = 0.36 + rand() * 0.42;
        clusters.push({
          pos: [
            b.tip.x + Math.cos(ang) * dist,
            b.tip.y + (rand() - 0.35) * 0.85,
            b.tip.z + Math.sin(ang) * dist,
          ],
          scale: [rBase * 1.35, rBase * 0.62, rBase * 1.15],
          rot: [rand() * 0.5, rand() * Math.PI * 2, rand() * 0.5],
          color: palette[Math.floor(rand() * palette.length)],
        });
      }
    });

    return { trunkGeo: tGeo, branches: bList, leafClusters: clusters };
  }, [seed]);

  useEffect(() => {
    if (!leafRef.current) return;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    leafClusters.forEach((c, i) => {
      dummy.position.set(...c.pos);
      dummy.rotation.set(...c.rot);
      dummy.scale.set(...c.scale);
      dummy.updateMatrix();
      leafRef.current!.setMatrixAt(i, dummy.matrix);
      col.set(c.color);
      leafRef.current!.setColorAt(i, col);
    });
    leafRef.current.instanceMatrix.needsUpdate = true;
    if (leafRef.current.instanceColor) leafRef.current.instanceColor.needsUpdate = true;
  }, [leafClusters]);

  useEffect(() => {
    return () => {
      trunkGeo.dispose();
      branches.forEach((b) => b.geo.dispose());
    };
  }, [trunkGeo, branches]);

  return (
    <group position={position} scale={scale}>
      <mesh geometry={trunkGeo} castShadow receiveShadow>
        <meshStandardMaterial map={maps.barkColor} normalMap={maps.barkNormal} color="#c5bab0" roughness={0.86} />
      </mesh>
      {branches.map((b) => (
        <mesh key={b.key} geometry={b.geo} castShadow receiveShadow>
          <meshStandardMaterial map={maps.barkColor} normalMap={maps.barkNormal} color="#b8ada2" roughness={0.88} />
        </mesh>
      ))}
      <instancedMesh ref={leafRef} args={[undefined, undefined, leafClusters.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.88} metalness={0.02} />
      </instancedMesh>
      {/* Brass-rimmed 2700K ground uplight at tree base */}
      <group position={[-0.42, 0.12, 0.45]} rotation={[0.3, 0.42, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.075, 0.088, 0.22, 12]} />
          <meshStandardMaterial color="#1a1816" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.112, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.015, 12]} />
          <meshStandardMaterial
            color={fixturesOn ? '#ffe0a3' : '#4a453e'}
            emissive={fixturesOn ? '#ff9e3b' : '#000000'}
            emissiveIntensity={fixturesOn ? 3.2 : 0}
          />
        </mesh>
      </group>
      <BakedLightPool position={[-0.25, 0.05, 0.3]} radius={1.25} opacity={0.38} tex={maps.lightPoolTex} visible={fixturesOn} />
    </group>
  );
};

/* Multi-Segment Arched Australian Tree Fern (Dicksonia antarctica) */
const TreeFern: React.FC<{
  position: [number, number, number];
  scale?: number;
  trunkHeight?: number;
  maps: ProceduralPBRMaps;
}> = ({ position, scale = 1, trunkHeight = 1.25, maps }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, trunkHeight / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.14, 0.22, trunkHeight, 10]} />
      <meshStandardMaterial map={maps.barkColor} normalMap={maps.barkNormal} color="#4d3d30" roughness={0.96} />
    </mesh>
    {Array.from({ length: 12 }).map((_, i) => {
      const ang = (i / 12) * Math.PI * 2 + (i % 2) * 0.14;
      const tierLift = i % 2 === 0 ? 0.08 : -0.02;
      const droop = i % 2 === 0 ? 0.46 : 0.72;
      return (
        <group key={i} position={[0, trunkHeight + tierLift, 0]} rotation={[0, ang, 0]}>
          {/* Inner frond stem + wide serrated blade segment */}
          <mesh position={[0.45, 0.26, 0]} rotation={[0, 0, 0.42 - droop * 0.4]} castShadow>
            <boxGeometry args={[0.92, 0.032, 0.34]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#4d7042' : '#3e5c35'} roughness={0.82} />
          </mesh>
          {/* Mid arching blade segment */}
          <mesh position={[1.08, 0.16, 0]} rotation={[0, 0, -droop * 0.65]} castShadow>
            <boxGeometry args={[0.72, 0.028, 0.28]} />
            <meshStandardMaterial color="#587d49" roughness={0.84} />
          </mesh>
          {/* Tapered drooping tip */}
          <mesh position={[1.56, -0.14, 0]} rotation={[0, 0, -droop - 0.32]} castShadow>
            <coneGeometry args={[0.12, 0.56, 4]} />
            <meshStandardMaterial color="#648a52" roughness={0.85} />
          </mesh>
        </group>
      );
    })}
  </group>
);

/* Australian Sculptural Grass Tree (Xanthorrhoea) */
const GrassTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => {
  const blades = useMemo(() => {
    const rand = mulberry32(314);
    return Array.from({ length: 34 }).map((_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 34);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        rotX: Math.sin(theta) * (0.3 + phi * 0.45),
        rotY: theta,
        rotZ: Math.cos(theta) * (0.3 + phi * 0.45),
        len: 0.75 + rand() * 0.35,
      };
    });
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.21, 0.76, 10]} />
        <meshStandardMaterial color="#1f1c18" roughness={0.96} />
      </mesh>
      <group position={[0, 0.76, 0]}>
        {blades.map((b, i) => (
          <mesh key={i} rotation={[b.rotX, b.rotY, b.rotZ]} position={[0, 0.12, 0]}>
            <coneGeometry args={[0.022, b.len, 4]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#5b7847' : '#4a6639'} roughness={0.86} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* Ornamental Native Grass / Lomandra Clump */
const NativeGrassClump: React.FC<{
  position: [number, number, number];
  scale?: number;
  color?: string;
}> = ({ position, scale = 1, color = '#5e6f48' }) => (
  <group position={position} scale={scale}>
    {Array.from({ length: 14 }).map((_, i) => {
      const ang = (i / 14) * Math.PI * 2;
      const tilt = 0.38 + (i % 3) * 0.16;
      return (
        <mesh key={i} position={[Math.cos(ang) * 0.14, 0.26, Math.sin(ang) * 0.14]} rotation={[Math.sin(ang) * tilt, ang, Math.cos(ang) * tilt]}>
          <coneGeometry args={[0.048, 0.62, 5]} />
          <meshStandardMaterial color={color} roughness={0.88} />
        </mesh>
      );
    })}
  </group>
);

/* Dense Multi-Ring Australian Exterior Bushland Forest (外景树林) */
const ExteriorForestPerimeter: React.FC = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownLowRef = useRef<THREE.InstancedMesh>(null);
  const crownHighRef = useRef<THREE.InstancedMesh>(null);

  const trees = useMemo(() => {
    const rand = mulberry32(2026);
    const list: Array<{ x: number; z: number; h: number; r: number; shade: string }> = [];
    const shades = ['#2a3c2f', '#324737', '#24352a', '#3a4e3d', '#2d4133'];
    // Ring 1: Mid-estate woodland (radius 13.5..19.5), leaving a clear camera viewing corridor in front-right
    for (let i = 0; i < 48; i++) {
      const ang = (i / 48) * Math.PI * 2 + (rand() - 0.5) * 0.12;
      // Keep front-right camera corridor open
      if (ang > 0.35 && ang < 1.38) continue;
      const dist = 13.8 + rand() * 6.2;
      list.push({
        x: Math.cos(ang) * dist,
        z: Math.sin(ang) * dist,
        h: 5.2 + rand() * 4.4,
        r: 1.55 + rand() * 1.15,
        shade: shades[Math.floor(rand() * shades.length)],
      });
    }
    // Ring 2: Outer deep Red Hill forest ridge (radius 22..32)
    for (let i = 0; i < 68; i++) {
      const ang = (i / 68) * Math.PI * 2 + (rand() - 0.5) * 0.08;
      const dist = 22.5 + rand() * 10.5;
      list.push({
        x: Math.cos(ang) * dist,
        z: Math.sin(ang) * dist,
        h: 7.4 + rand() * 5.6,
        r: 2.3 + rand() * 1.5,
        shade: shades[Math.floor(rand() * shades.length)],
      });
    }
    return list;
  }, []);

  useEffect(() => {
    if (!trunkRef.current || !crownLowRef.current || !crownHighRef.current) return;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    trees.forEach((tr, i) => {
      // Trunk
      dummy.position.set(tr.x, tr.h * 0.42, tr.z);
      dummy.scale.set(0.22, tr.h * 0.84, 0.22);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.updateMatrix();
      trunkRef.current!.setMatrixAt(i, dummy.matrix);

      // Lower foliage tier
      dummy.position.set(tr.x, tr.h * 0.78, tr.z);
      dummy.scale.set(tr.r * 1.15, tr.r * 0.78, tr.r * 1.05);
      dummy.updateMatrix();
      crownLowRef.current!.setMatrixAt(i, dummy.matrix);
      col.set(tr.shade);
      crownLowRef.current!.setColorAt(i, col);

      // Upper foliage tier
      dummy.position.set(tr.x + 0.25, tr.h * 1.02, tr.z - 0.2);
      dummy.scale.set(tr.r * 0.85, tr.r * 0.66, tr.r * 0.85);
      dummy.updateMatrix();
      crownHighRef.current!.setMatrixAt(i, dummy.matrix);
      col.set(tr.shade).offsetHSL(0, 0, 0.04);
      crownHighRef.current!.setColorAt(i, col);
    });
    trunkRef.current.instanceMatrix.needsUpdate = true;
    crownLowRef.current.instanceMatrix.needsUpdate = true;
    crownHighRef.current.instanceMatrix.needsUpdate = true;
    if (crownLowRef.current.instanceColor) crownLowRef.current.instanceColor.needsUpdate = true;
    if (crownHighRef.current.instanceColor) crownHighRef.current.instanceColor.needsUpdate = true;
  }, [trees]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]} receiveShadow>
        <cylinderGeometry args={[0.7, 1.1, 1, 7]} />
        <meshStandardMaterial color="#6e655b" roughness={0.94} />
      </instancedMesh>
      <instancedMesh ref={crownLowRef} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.93} />
      </instancedMesh>
      <instancedMesh ref={crownHighRef} args={[undefined, undefined, trees.length]} castShadow>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.91} />
      </instancedMesh>
    </group>
  );
};

/* =====================================================================
 * 4 SMOOTH CAMERA ROAMING PRESETS
 * ===================================================================== */
export interface CameraPreset {
  id: 'overview' | 'pavilion' | 'hearth' | 'canopy';
  pos: [number, number, number];
  target: [number, number, number];
  en: string;
  zh: string;
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', pos: [7.8, 3.8, 11.4], target: [0.0, 0.8, 0.0], en: 'Overview', zh: '全景总览' },
  { id: 'pavilion', pos: [-4.4, 2.1, 3.2], target: [-2.1, 1.5, -2.2], en: 'Pavilion', zh: '凉亭内景' },
  { id: 'hearth', pos: [1.8, 2.0, 6.0], target: [-0.9, 0.55, 2.0], en: 'Hearth & Pool', zh: '篝火与池塘' },
  { id: 'canopy', pos: [10.4, 5.2, -5.8], target: [2.2, 2.6, -2.2], en: 'Canopy', zh: '树林外景' },
];

const ShowroomCameraRig: React.FC<{
  preset: CameraPreset | null;
  onArrived: () => void;
  controlsRef: React.RefObject<any>;
}> = ({ preset, onArrived, controlsRef }) => {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!preset) return;
    const dt = Math.min(delta, 0.08);
    targetPos.set(...preset.pos);
    targetLook.set(...preset.target);
    camera.position.lerp(targetPos, Math.min(1, dt * 3.8));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLook, Math.min(1, dt * 4.2));
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPos) < 0.06) {
      onArrived();
    }
  });

  return null;
};

/* Surrounding Australian estate lawn, exterior woodland perimeter & rolling hills */
const ExteriorSurroundings: React.FC<{
  maps: ProceduralPBRMaps;
  fixturesOn: boolean;
}> = ({ maps, fixturesOn }) => {
  const apronWarmSources = useMemo<BakedWarmSource[]>(
    () => [
      { x: -1.4, z: 2.2, radius: 5.5, strength: 0.34, color: '#e8a85e' },
      { x: -2.2, z: -1.8, radius: 6.2, strength: 0.3, color: '#f0be7a' },
      { x: 5.4, z: -2.0, radius: 3.5, strength: 0.24, color: '#e8aa60' },
    ],
    []
  );

  return (
    <group>
      {/* Expansive bushland ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[62, 64]} />
        <meshStandardMaterial color="#2c3c2e" roughness={0.96} metalness={0.0} />
      </mesh>

      {/* Baked vertex-color AO + warm 2700K bounce basalt gravel apron beneath courtyard */}
      <VertexAOBakePad
        size={[19.2, 17.2]}
        position={[0, 0.02, 0]}
        baseColor="#51534f"
        aoEdgeStrength={0.48}
        warmSources={apronWarmSources}
        fixturesOn={fixturesOn}
        map={maps.gravelColor}
        normalMap={maps.gravelNormal}
        roughness={0.94}
      />

      {/* Hero Specimen Ghost Gums framing pavilion & pool */}
      <GhostGumTree position={[5.6, 0, -4.6]} scale={1.15} seed={1.2} fixturesOn={fixturesOn} maps={maps} />
      <GhostGumTree position={[7.4, 0, -0.6]} scale={1.28} seed={2.5} fixturesOn={fixturesOn} maps={maps} />
      <GhostGumTree position={[-4.6, 0, -7.8]} scale={1.22} seed={3.1} fixturesOn={fixturesOn} maps={maps} />
      <GhostGumTree position={[1.4, 0, -8.8]} scale={1.14} seed={4.4} fixturesOn={fixturesOn} maps={maps} />
      <GhostGumTree position={[-8.6, 0, -3.2]} scale={1.1} seed={5.2} fixturesOn={fixturesOn} maps={maps} />

      {/* Dense Multi-Ring Exterior Bushland Forest */}
      <ExteriorForestPerimeter />

      {/* Distant Rolling Australian Bushland Hills */}
      {Array.from({ length: 18 }).map((_, i) => {
        const ang = (i / 18) * Math.PI * 2;
        const dist = 36 + (i % 3) * 5;
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * dist, 2.2 + (i % 3) * 1.0, Math.sin(ang) * dist]}
            scale={[9.5, 3.6 + (i % 2) * 1.3, 6.4]}
          >
            <dodecahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#27362d' : '#2f4136'} roughness={0.98} />
          </mesh>
        );
      })}
    </group>
  );
};

/* =====================================================================
 * PROCEDURAL ARCHITECTURAL GARDEN (RED HILL MASTERPIECE + MOSMAN + BONDI)
 * ===================================================================== */
const ProceduralGarden: React.FC<{
  projectId: ProjectCase['id'];
  fixturesOn: boolean;
  maps: ProceduralPBRMaps;
}> = ({ projectId, fixturesOn, maps }) => {
  const verandaWarmSources = useMemo<BakedWarmSource[]>(
    () => [
      { x: -2.2, z: -1.4, radius: 2.8, strength: 0.45, color: '#ffcb86' },
      { x: -0.2, z: 0.2, radius: 3.0, strength: 0.48, color: '#ffcf8e' },
      { x: 2.8, z: -0.2, radius: 2.6, strength: 0.46, color: '#ffc980' },
    ],
    []
  );

  const loungeWarmSources = useMemo<BakedWarmSource[]>(
    () => [
      { x: 0.18, z: 0.18, radius: 2.7, strength: 0.55, color: '#ffa54c' },
      { x: 0.15, z: -0.8, radius: 2.1, strength: 0.36, color: '#ffc97d' },
      { x: -1.5, z: 0.4, radius: 1.8, strength: 0.34, color: '#ffc97d' },
    ],
    []
  );

  if (projectId === 'mosman') {
    return (
      <group>
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <RoundedBox
              args={[11.2 - i * 0.6, 0.9, 2.05]}
              radius={0.04}
              position={[0, 0.45 + i * 0.86, 2.8 - i * 1.95]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                map={i % 2 === 0 ? undefined : maps.graniteColor}
                normalMap={i % 2 === 0 ? undefined : maps.graniteNormal}
                color={i % 2 === 0 ? '#A65432' : '#8d8f8b'}
                roughness={i % 2 === 0 ? 0.78 : 0.68}
                metalness={i % 2 === 0 ? 0.28 : 0.08}
              />
            </RoundedBox>
            <mesh position={[0, 0.91 + i * 0.86, 3.74 - i * 1.95]} castShadow>
              <boxGeometry args={[11.2 - i * 0.6, 0.06, 0.22]} />
              <meshStandardMaterial map={maps.graniteColor} normalMap={maps.graniteNormal} color="#b8b5ae" roughness={0.62} />
            </mesh>
          </group>
        ))}
        {[0, 1, 2].map((i) => (
          <ThresholdStepLight
            key={`lamp-${i}`}
            position={[-3.2 + i * 3.2, 0.92 + i * 0.86, 3.86 - i * 1.95]}
            fixturesOn={fixturesOn}
            maps={maps}
          />
        ))}
        <GrassTree position={[-4.1, 0.92, 2.8]} scale={0.95} />
        <GrassTree position={[4.2, 1.78, 0.85]} scale={1.05} />
      </group>
    );
  }

  if (projectId === 'bondi') {
    return (
      <group>
        <RoundedBox args={[11.4, 0.42, 8.8]} radius={0.04} position={[0, 0.21, 0]} receiveShadow castShadow>
          <meshStandardMaterial map={maps.sandstoneColor} normalMap={maps.sandstoneNormal} color="#D8C8AC" roughness={0.72} />
        </RoundedBox>
        <mesh position={[0, 0.425, 0.85]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.6, 4.4]} />
          <meshStandardMaterial map={maps.graniteColor} normalMap={maps.graniteNormal} color="#a8a59e" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.435, 0.85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[7.2, 4.0]} />
          <meshStandardMaterial color="#278094" roughness={0.2} metalness={0.1} transparent opacity={0.94} />
        </mesh>
        {[-1.7, 1.7].map((x) => (
          <SculptedArmchair key={x} position={[x, 0.42, -2.55]} maps={maps} />
        ))}
        <PathwayBollardLight position={[-4.6, 0.42, 2.4]} fixturesOn={fixturesOn} maps={maps} />
        <PathwayBollardLight position={[4.6, 0.42, 2.4]} fixturesOn={fixturesOn} maps={maps} />
      </group>
    );
  }

  const ledColor = fixturesOn ? '#ffe1a8' : '#3a3530';
  const ledEmissive = fixturesOn ? '#ff9d3b' : '#000000';
  const ledIntensity = fixturesOn ? 2.7 : 0;

  return (
    <group>
      {/* =================================================================
       * 1. ELEVATED CHARRED TIMBER PAVILION (木板外沿 + 黑金柱 + 花岗岩门沿门槛 + 精修家居壁画灯光)
       * ================================================================= */}
      <group position={[-2.2, 0.56, -2.25]}>
        {/* Main Structural Timber Veranda Base */}
        <RoundedBox args={[8.8, 0.56, 5.0]} radius={0.025} position={[0, -0.28, 0]} receiveShadow castShadow>
          <meshStandardMaterial map={maps.timberColor} normalMap={maps.timberNormal} color="#4e3d2e" roughness={0.78} />
        </RoundedBox>

        {/* Baked Vertex-Color AO + Warm Interior Bounce Veranda Floor */}
        <VertexAOBakePad
          size={[8.65, 4.75]}
          position={[0, 0.008, -0.05]}
          baseColor="#594635"
          aoEdgeStrength={0.42}
          warmSources={verandaWarmSources}
          fixturesOn={fixturesOn}
          map={maps.timberColor}
          normalMap={maps.timberNormal}
          roughnessMap={maps.timberRoughness}
          roughness={0.72}
        />

        {/* GRANITE DOOR THRESHOLD & ARCHITECTURAL STONE STEPPING LANDING (门槛门沿：花岗岩石类) */}
        <group position={[0, 0, 2.42]}>
          {/* Full-width honed speckled granite threshold sill */}
          <RoundedBox args={[9.0, 0.14, 0.54]} radius={0.015} position={[0, -0.02, 0.06]} castShadow receiveShadow>
            <meshStandardMaterial
              map={maps.graniteColor}
              normalMap={maps.graniteNormal}
              roughnessMap={maps.graniteRoughness}
              color="#7a7b79"
              roughness={0.58}
            />
          </RoundedBox>
          {/* Lower wide granite step */}
          <RoundedBox args={[9.18, 0.16, 0.58]} radius={0.015} position={[0, -0.26, 0.34]} castShadow receiveShadow>
            <meshStandardMaterial
              map={maps.graniteColor}
              normalMap={maps.graniteNormal}
              roughnessMap={maps.graniteRoughness}
              color="#686a68"
              roughness={0.62}
            />
          </RoundedBox>
          {/* Granite vertical door jamb piers flanking main opening */}
          {[-4.38, 4.38].map((jx) => (
            <RoundedBox key={`jamb-${jx}`} args={[0.26, 3.12, 0.34]} radius={0.015} position={[jx, 1.56, -0.06]} castShadow receiveShadow>
              <meshStandardMaterial
                map={maps.graniteColor}
                normalMap={maps.graniteNormal}
                roughnessMap={maps.graniteRoughness}
                color="#707270"
                roughness={0.6}
              />
            </RoundedBox>
          ))}
          {/* Granite architectural top lintel trim */}
          <RoundedBox args={[9.02, 0.16, 0.32]} radius={0.012} position={[0, 3.04, -0.04]} castShadow>
            <meshStandardMaterial
              map={maps.graniteColor}
              normalMap={maps.graniteNormal}
              roughnessMap={maps.graniteRoughness}
              color="#747674"
              roughness={0.58}
            />
          </RoundedBox>
          {/* 4 Recessed Black-Gold Threshold Lights along the granite step riser (门槛灯) */}
          {[-3.1, -1.05, 1.05, 3.1].map((lx) => (
            <ThresholdStepLight
              key={`th-${lx}`}
              position={[lx, -0.18, 0.64]}
              fixturesOn={fixturesOn}
              maps={maps}
              poolOffset={[0, -0.35, 0.35]}
            />
          ))}
        </group>

        {/* Interior Back Wall (Warm Dark Timber Left + Creamy Gallery Wall Right) */}
        <mesh position={[-1.4, 1.55, -2.25]} receiveShadow castShadow>
          <boxGeometry args={[5.8, 3.1, 0.2]} />
          <meshStandardMaterial map={maps.timberColor} normalMap={maps.timberNormal} color="#26211d" roughness={0.86} />
        </mesh>
        <mesh position={[2.85, 1.55, -2.25]} receiveShadow castShadow>
          <boxGeometry args={[2.7, 3.1, 0.2]} />
          <meshStandardMaterial color="#ece2ce" roughness={0.9} />
        </mesh>

        {/* HIGH-CRAFT FRAMED GALLERY MURAL / ARTWORK + BRASS PICTURE LIGHT (壁画) */}
        <group position={[2.8, 1.72, -2.13]}>
          {/* Outer matte black gallery frame */}
          <RoundedBox args={[1.18, 1.46, 0.06]} radius={0.01} castShadow>
            <meshStandardMaterial color="#181614" metalness={0.5} roughness={0.4} />
          </RoundedBox>
          {/* Inner brushed champagne-gold fillet trim */}
          <mesh position={[0, 0, 0.025]}>
            <boxGeometry args={[1.08, 1.36, 0.02]} />
            <meshStandardMaterial color="#d4a756" metalness={0.88} roughness={0.26} />
          </mesh>
          {/* Recessed warm ivory mat board */}
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[1.02, 1.3]} />
            <meshStandardMaterial color="#f5eedf" roughness={0.92} />
          </mesh>
          {/* Procedural Australian Abstract Ochre/Eucalyptus Mural */}
          <mesh position={[0, 0, 0.037]}>
            <planeGeometry args={[0.88, 1.14]} />
            <meshStandardMaterial map={maps.artworkColor} roughness={0.82} />
          </mesh>
          {/* Dedicated Brushed Gold Gallery Picture Light above mural */}
          <mesh position={[0, 0.84, 0.14]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.56, 10]} />
            <meshStandardMaterial color="#d8ae5e" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.82, 0.14]}>
            <boxGeometry args={[0.48, 0.014, 0.022]} />
            <meshStandardMaterial color={ledColor} emissive={ledEmissive} emissiveIntensity={ledIntensity} />
          </mesh>
        </group>

        {/* INDIVIDUAL VERTICAL TIMBER PLANK EXTERIOR SIDE CLADDING (房子外沿：独立木板组成) */}
        {Array.from({ length: 24 }).map((_, i) => (
          <mesh key={`lw-${i}`} position={[-4.34, 1.55, -2.28 + i * 0.198]} castShadow receiveShadow>
            <boxGeometry args={[0.09, 3.12, 0.172]} />
            <meshStandardMaterial
              map={maps.timberColor}
              normalMap={maps.timberNormal}
              roughnessMap={maps.timberRoughness}
              color={i % 3 === 0 ? '#24201c' : '#1b1815'}
              roughness={0.82}
            />
          </mesh>
        ))}
        {Array.from({ length: 17 }).map((_, i) => (
          <mesh key={`rw-${i}`} position={[4.34, 1.55, -2.28 + i * 0.198]} castShadow receiveShadow>
            <boxGeometry args={[0.09, 3.12, 0.172]} />
            <meshStandardMaterial
              map={maps.timberColor}
              normalMap={maps.timberNormal}
              roughnessMap={maps.timberRoughness}
              color={i % 3 === 0 ? '#24201c' : '#1b1815'}
              roughness={0.82}
            />
          </mesh>
        ))}

        {/* --- INTERIOR BAY 1: Outdoor Kitchen & Stainless BBQ --- */}
        <group position={[-2.1, 0, -1.55]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 0.9, 0.72]} />
            <meshStandardMaterial color="#252423" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.92, 0]} receiveShadow>
            <boxGeometry args={[3.18, 0.06, 0.78]} />
            <meshStandardMaterial map={maps.graniteColor} normalMap={maps.graniteNormal} color="#4c4d4c" roughness={0.48} />
          </mesh>
          <mesh position={[-0.45, 1.04, 0.02]} castShadow>
            <boxGeometry args={[0.92, 0.24, 0.56]} />
            <meshStandardMaterial color="#b9bec2" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[-0.45, 2.28, -0.05]}>
            <boxGeometry args={[0.98, 0.55, 0.6]} />
            <meshStandardMaterial color="#1d1c1b" roughness={0.6} metalness={0.3} />
          </mesh>
          <mesh position={[0, 1.48, -0.32]}>
            <boxGeometry args={[2.95, 0.045, 0.05]} />
            <meshStandardMaterial color={ledColor} emissive={ledEmissive} emissiveIntensity={ledIntensity} />
          </mesh>
          <mesh position={[0.95, 1.56, -0.18]}>
            <boxGeometry args={[1.15, 0.05, 0.24]} />
            <meshStandardMaterial color="#6e533c" roughness={0.75} />
          </mesh>
        </group>

        {/* --- INTERIOR BAY 2: Sculpted Lounge Sofa, Armchairs, Woven Rug & Styled Coffee Table --- */}
        <group position={[-0.25, 0, 0.35]}>
          {/* Woven warm linen area rug */}
          <mesh position={[0, 0.015, 0.05]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[3.8, 2.45]} />
            <meshStandardMaterial map={maps.fabricColor} color="#c5b8a4" roughness={0.96} />
          </mesh>
          <BakedContactPad position={[0, 0.022, -0.58]} size={[2.35, 1.0]} opacity={0.42} />

          {/* Sculpted 3-Seater Lounge Sofa (black-gold legs + walnut plinth + 3 individual cushions) */}
          {[[-0.98, -0.88], [0.98, -0.88], [-0.98, -0.22], [0.98, -0.22]].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.1, lz]} castShadow>
              <cylinderGeometry args={[0.02, 0.015, 0.2, 8]} />
              <meshStandardMaterial color="#c99e52" metalness={0.86} roughness={0.28} />
            </mesh>
          ))}
          <RoundedBox args={[2.22, 0.08, 0.9]} radius={0.02} position={[0, 0.22, -0.55]} castShadow>
            <meshStandardMaterial color="#463628" roughness={0.72} />
          </RoundedBox>
          {[-0.68, 0, 0.68].map((cx, i) => (
            <group key={i}>
              <RoundedBox args={[0.66, 0.18, 0.78]} radius={0.05} position={[cx, 0.35, -0.52]} castShadow receiveShadow>
                <meshStandardMaterial map={maps.fabricColor} color="#82786d" roughness={0.92} />
              </RoundedBox>
              <RoundedBox args={[0.66, 0.36, 0.16]} radius={0.05} position={[cx, 0.6, -0.86]} rotation={[-0.12, 0, 0]} castShadow>
                <meshStandardMaterial map={maps.fabricColor} color="#746a60" roughness={0.92} />
              </RoundedBox>
            </group>
          ))}
          {/* Sofa timber armrests */}
          {[-1.08, 1.08].map((ax, i) => (
            <RoundedBox key={i} args={[0.1, 0.32, 0.86]} radius={0.025} position={[ax, 0.42, -0.55]} castShadow>
              <meshStandardMaterial color="#3c2f23" roughness={0.74} />
            </RoundedBox>
          ))}
          {/* Textured Throw Pillows */}
          <RoundedBox args={[0.38, 0.3, 0.12]} radius={0.04} position={[-0.74, 0.56, -0.72]} rotation={[0.18, 0.18, 0.08]}>
            <meshStandardMaterial map={maps.fabricColor} color="#d6c8b2" roughness={0.92} />
          </RoundedBox>
          <RoundedBox args={[0.36, 0.28, 0.12]} radius={0.04} position={[0.74, 0.55, -0.72]} rotation={[0.18, -0.2, -0.06]}>
            <meshStandardMaterial map={maps.fabricColor} color="#a45c3b" roughness={0.92} />
          </RoundedBox>

          {/* Styled Low Architectural Coffee Table + Art Books + Ceramic Vase */}
          <BakedContactPad position={[0, 0.022, 0.38]} size={[1.38, 0.82]} opacity={0.38} />
          <RoundedBox args={[1.24, 0.06, 0.68]} radius={0.02} position={[0, 0.32, 0.38]} castShadow receiveShadow>
            <meshStandardMaterial map={maps.graniteColor} normalMap={maps.graniteNormal} color="#4d4b48" roughness={0.56} />
          </RoundedBox>
          {[[-0.48, 0.14], [0.48, 0.14], [-0.48, 0.62], [0.48, 0.62]].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.15, lz]}>
              <cylinderGeometry args={[0.022, 0.018, 0.3, 8]} />
              <meshStandardMaterial color="#c99e52" metalness={0.88} roughness={0.26} />
            </mesh>
          ))}
          {/* Stacked design books & ceramic vessel */}
          <mesh position={[-0.26, 0.365, 0.36]} rotation={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[0.32, 0.035, 0.24]} />
            <meshStandardMaterial color="#e8decb" roughness={0.85} />
          </mesh>
          <mesh position={[-0.25, 0.398, 0.36]} rotation={[0, -0.08, 0]} castShadow>
            <boxGeometry args={[0.26, 0.03, 0.2]} />
            <meshStandardMaterial color="#2a362e" roughness={0.8} />
          </mesh>
          <mesh position={[0.26, 0.44, 0.38]} castShadow>
            <cylinderGeometry args={[0.055, 0.085, 0.18, 14]} />
            <meshStandardMaterial color="#dfd4c2" roughness={0.62} />
          </mesh>

          {/* Pair of Sculpted Lounge Armchairs */}
          <SculptedArmchair position={[-1.58, 0, 0.12]} rotationY={0.48} maps={maps} />
          <SculptedArmchair position={[1.58, 0, 0.12]} rotationY={-0.48} maps={maps} />
        </group>

        {/* --- INTERIOR BAY 3: Sculpted Dining Table, 4 Chairs & Brass Linear Pendant --- */}
        <group position={[2.82, 0, -0.22]}>
          <BakedContactPad position={[0, 0.015, 0]} size={[1.75, 1.2]} opacity={0.4} />
          <RoundedBox args={[1.56, 0.065, 0.96]} radius={0.02} position={[0, 0.74, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={maps.timberColor} normalMap={maps.timberNormal} color="#584333" roughness={0.64} />
          </RoundedBox>
          {[-0.56, 0.56].map((lx, idx) => (
            <mesh key={idx} position={[lx, 0.36, 0]} castShadow>
              <boxGeometry args={[0.08, 0.72, 0.62]} />
              <meshStandardMaterial color="#1a1816" metalness={0.55} roughness={0.38} />
            </mesh>
          ))}
          {/* Centerpiece brass bowl */}
          <mesh position={[0, 0.81, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.09, 0.08, 16]} />
            <meshStandardMaterial color="#d4a756" metalness={0.86} roughness={0.28} />
          </mesh>
          {/* 4 Sculpted Dining Chairs */}
          <SculptedDiningChair position={[-0.38, 0, -0.58]} rotationY={0} maps={maps} />
          <SculptedDiningChair position={[0.38, 0, -0.58]} rotationY={0} maps={maps} />
          <SculptedDiningChair position={[-0.38, 0, 0.58]} rotationY={Math.PI} maps={maps} />
          <SculptedDiningChair position={[0.38, 0, 0.58]} rotationY={Math.PI} maps={maps} />
          {/* Suspended Brushed Gold Linear Dining Pendant Light */}
          {[-0.42, 0.42].map((px, i) => (
            <mesh key={i} position={[px, 2.52, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 1.12, 6]} />
              <meshStandardMaterial color="#231f1b" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 1.96, 0]} castShadow>
            <boxGeometry args={[1.08, 0.045, 0.06]} />
            <meshStandardMaterial color="#d4a756" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.932, 0]}>
            <boxGeometry args={[1.0, 0.015, 0.04]} />
            <meshStandardMaterial color={ledColor} emissive={ledEmissive} emissiveIntensity={ledIntensity} />
          </mesh>
        </group>

        {/* 4 BLACK-GOLD STRUCTURAL COLUMNS ACROSS PAVILION FRONT (柱子：黑金色) */}
        {[-4.18, -1.62, 1.24, 4.18].map((x) => (
          <BlackGoldColumn key={`bg-col-${x}`} position={[x, 0, 2.24]} height={3.1} maps={maps} />
        ))}

        {/* INDIVIDUAL HORIZONTAL & VERTICAL CHARRED TIMBER ROOF FASCIA PLANKS (房子外沿木板) */}
        {Array.from({ length: 44 }).map((_, i) => (
          <mesh key={`fr-${i}`} position={[-4.3 + i * 0.2, 2.86, 2.3]} castShadow>
            <boxGeometry args={[0.065, 0.52, 0.085]} />
            <meshStandardMaterial map={maps.timberColor} color="#1a1715" roughness={0.84} />
          </mesh>
        ))}

        {/* Individual Warm Cedar Timber Soffit Planks under Eave */}
        {Array.from({ length: 18 }).map((_, i) => (
          <mesh key={`sof-${i}`} position={[0, 3.095, -2.3 + i * 0.285]}>
            <boxGeometry args={[9.05, 0.03, 0.255]} />
            <meshStandardMaterial
              map={maps.timberColor}
              normalMap={maps.timberNormal}
              color={i % 2 === 0 ? '#c4a882' : '#b89b76'}
              roughness={0.78}
            />
          </mesh>
        ))}

        {/* 8 Recessed Brass-Trimmed 2700K Ceiling Downlights (房间顶部嵌入式筒灯) */}
        {[
          [-3.1, -0.9], [-1.1, -0.9], [0.9, -0.9], [2.9, -0.9],
          [-3.1, 1.15], [-1.1, 1.15], [0.9, 1.15], [2.9, 1.15],
        ].map(([dx, dz], i) => (
          <group key={`dl-${i}`} position={[dx, 3.075, dz]}>
            <mesh>
              <cylinderGeometry args={[0.075, 0.075, 0.02, 12]} />
              <meshStandardMaterial color="#d4a756" metalness={0.88} roughness={0.26} />
            </mesh>
            <mesh position={[0, -0.012, 0]}>
              <cylinderGeometry args={[0.052, 0.052, 0.01, 12]} />
              <meshStandardMaterial color={ledColor} emissive={ledEmissive} emissiveIntensity={ledIntensity} />
            </mesh>
          </group>
        ))}

        {/* Multi-Plank Charred Timber Roof Fascia Overhang (4 stacked horizontal fascia boards) */}
        {[0, 1, 2, 3].map((row) => (
          <RoundedBox
            key={`fascia-${row}`}
            args={[9.52, 0.095, 5.62]}
            radius={0.012}
            position={[0, 3.16 + row * 0.106, 0.12]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={maps.timberColor}
              normalMap={maps.timberNormal}
              roughnessMap={maps.timberRoughness}
              color={row % 2 === 0 ? '#211d1a' : '#1a1714'}
              roughness={0.82}
            />
          </RoundedBox>
        ))}

        {/* Warm recessed exterior eave linear cove strip */}
        <mesh position={[0, 3.09, 2.18]}>
          <boxGeometry args={[8.4, 0.036, 0.06]} />
          <meshStandardMaterial color={ledColor} emissive={ledEmissive} emissiveIntensity={fixturesOn ? 2.1 : 0} />
        </mesh>
      </group>

      {/* =================================================================
       * 2. RECESSED L-SHAPED SUNKEN BASALT LOUNGE & HIGH-CRAFT FIREPIT
       * ================================================================= */}
      <group position={[-1.4, 0, 2.15]}>
        {/* Structural basalt floor + Comprehensive Baked AO & Fireglow Floor */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[5.44, 0.16, 4.14]} />
          <meshStandardMaterial map={maps.graniteColor} normalMap={maps.graniteNormal} color="#474947" roughness={0.74} />
        </mesh>
        <VertexAOBakePad
          size={[5.35, 4.05]}
          position={[0, 0.165, 0]}
          baseColor="#525450"
          aoEdgeStrength={0.46}
          warmSources={loungeWarmSources}
          fixturesOn={fixturesOn}
          map={maps.graniteColor}
          normalMap={maps.graniteNormal}
          roughnessMap={maps.graniteRoughness}
          roughness={0.7}
        />

        {/* Dark Stacked Basalt Retaining Wall + Honed Granite Coping Cap */}
        <mesh position={[-0.3, 0.56, -1.95]} castShadow receiveShadow>
          <boxGeometry args={[5.8, 0.96, 0.48]} />
          <meshStandardMaterial map={maps.soilColor} normalMap={maps.soilNormal} color="#262829" roughness={0.9} />
        </mesh>
        <RoundedBox args={[5.9, 0.07, 0.56]} radius={0.012} position={[-0.3, 1.07, -1.95]} castShadow receiveShadow>
          <meshStandardMaterial map={maps.graniteColor} normalMap={maps.graniteNormal} color="#686a68" roughness={0.58} />
        </RoundedBox>
        <mesh position={[-2.92, 0.56, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.96, 4.5]} />
          <meshStandardMaterial map={maps.soilColor} normalMap={maps.soilNormal} color="#262829" roughness={0.9} />
        </mesh>
        <RoundedBox args={[0.56, 0.07, 4.6]} radius={0.012} position={[-2.92, 1.07, 0.1]} castShadow receiveShadow>
          <meshStandardMaterial map={maps.graniteColor} normalMap={maps.graniteNormal} color="#686a68" roughness={0.58} />
        </RoundedBox>

        {/* Recessed Wall Step Light */}
        <ThresholdStepLight
          position={[-2.66, 0.38, 1.82]}
          rotationY={Math.PI / 2}
          fixturesOn={fixturesOn}
          maps={maps}
          poolOffset={[0, -0.2, 0.35]}
        />

        {/* L-Shaped Built-In Bench Sofa with Segmented Woven Cushions */}
        <RoundedBox args={[4.42, 0.28, 0.92]} radius={0.04} position={[0.15, 0.48, -1.18]} castShadow receiveShadow>
          <meshStandardMaterial map={maps.fabricColor} color="#47423e" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.92, 0.28, 2.55]} radius={0.04} position={[-1.95, 0.48, 0.38]} castShadow receiveShadow>
          <meshStandardMaterial map={maps.fabricColor} color="#47423e" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[4.3, 0.34, 0.18]} radius={0.04} position={[0.15, 0.78, -1.58]} castShadow>
          <meshStandardMaterial map={maps.fabricColor} color="#3b3633" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.18, 0.34, 2.45]} radius={0.04} position={[-2.35, 0.78, 0.38]} castShadow>
          <meshStandardMaterial map={maps.fabricColor} color="#3b3633" roughness={0.92} />
        </RoundedBox>
        {/* Accent outdoor throw pillows */}
        <RoundedBox args={[0.38, 0.29, 0.12]} radius={0.04} position={[-1.2, 0.72, -1.35]} rotation={[0.15, 0.2, 0]}>
          <meshStandardMaterial map={maps.fabricColor} color="#c2b098" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.38, 0.29, 0.12]} radius={0.04} position={[1.35, 0.72, -1.35]} rotation={[0.15, -0.25, 0]}>
          <meshStandardMaterial map={maps.fabricColor} color="#9e5e3e" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.36, 0.28, 0.12]} radius={0.04} position={[-2.14, 0.72, 0.95]} rotation={[0.12, 1.45, 0]}>
          <meshStandardMaterial map={maps.fabricColor} color="#b4a38d" roughness={0.92} />
        </RoundedBox>

        {/* Under-Bench 2700K LED Wash Strips */}
        <mesh position={[0.15, 0.29, -0.78]}>
          <boxGeometry args={[4.25, 0.04, 0.05]} />
          <meshStandardMaterial color={ledColor} emissive={ledEmissive} emissiveIntensity={ledIntensity} />
        </mesh>
        <mesh position={[-1.52, 0.29, 0.38]}>
          <boxGeometry args={[0.05, 0.04, 2.4]} />
          <meshStandardMaterial color={ledColor} emissive={ledEmissive} emissiveIntensity={ledIntensity} />
        </mesh>

        {/* HIGH-CRAFT ARCHITECTURAL FIREPIT (篝火) */}
        <ArchitecturalFirepit position={[0.18, 0.16, 0.18]} fixturesOn={fixturesOn} maps={maps} />

        {/* Granite Stepping Stairs linking Pool Edge & Pavilion with Recessed Threshold Lights (门槛灯) */}
        {[0, 1, 2, 3].map((s) => (
          <group key={s} position={[2.35, 0.14 + s * 0.14, -1.65 - s * 0.42]}>
            <RoundedBox args={[1.38, 0.14, 0.44]} radius={0.012} castShadow receiveShadow>
              <meshStandardMaterial
                map={maps.graniteColor}
                normalMap={maps.graniteNormal}
                roughnessMap={maps.graniteRoughness}
                color="#6a6c6a"
                roughness={0.62}
              />
            </RoundedBox>
            <ThresholdStepLight
              position={[-0.42, -0.01, 0.22]}
              fixturesOn={fixturesOn}
              maps={maps}
              poolOffset={[0, -0.06, 0.2]}
            />
          </group>
        ))}

        {/* Raised Left Planter Bed with Grass Trees & Native Ornamental Grasses */}
        <GrassTree position={[-3.45, 0.35, -0.95]} scale={0.92} />
        <NativeGrassClump position={[-3.3, 0.45, -1.75]} scale={1.15} color="#6b7556" />
        <NativeGrassClump position={[-3.5, 0.45, 0.65]} scale={1.25} color="#586a46" />
        <NativeGrassClump position={[-2.9, 0.45, -2.55]} scale={1.0} color="#78805c" />
      </group>

      {/* =================================================================
       * 3. REFINED DARK BASALT ARCHITECTURAL POND / LAP POOL (池塘池水：深邃双层池体 + 水下台阶 + 花岗岩压顶)
       * ================================================================= */}
      <group position={[3.35, 0, 1.35]}>
        {/* Outer Honed Speckled Granite Coping Frame (4 mitered coping borders) */}
        {[
          [0, 0.14, -4.32, 3.68, 0.28, 0.34],
          [0, 0.14, 4.32, 3.68, 0.28, 0.34],
          [-1.67, 0.14, 0, 0.34, 0.28, 8.3],
          [1.67, 0.14, 0, 0.34, 0.28, 8.3],
        ].map(([cx, cy, cz, cw, ch, cd], i) => (
          <RoundedBox key={`cop-${i}`} args={[cw, ch, cd]} radius={0.015} position={[cx, cy, cz]} castShadow receiveShadow>
            <meshStandardMaterial
              map={maps.graniteColor}
              normalMap={maps.graniteNormal}
              roughnessMap={maps.graniteRoughness}
              color="#585b5b"
              roughness={0.54}
            />
          </RoundedBox>
        ))}

        {/* Recessed Deep Dark Basalt Tiled Pool Floor & Walls (visible beneath translucent water) */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[3.04, 0.06, 8.32]} />
          <meshStandardMaterial color="#0e1f24" roughness={0.65} />
        </mesh>
        {/* Submerged Entry Steps at North End of Pool */}
        {[0, 1, 2].map((st) => (
          <mesh key={`pst-${st}`} position={[0, 0.17 - st * 0.045, -3.72 + st * 0.36]} receiveShadow>
            <boxGeometry args={[2.92, 0.045, 0.34]} />
            <meshStandardMaterial color="#18323a" roughness={0.55} />
          </mesh>
        ))}
        {/* Recessed Underwater Warm-Teal Niche LEDs (subtle architectural pool glow) */}
        {[-2.2, 0.4, 2.6].map((lz) => (
          <mesh key={`uled-${lz}`} position={[-1.48, 0.15, lz]}>
            <boxGeometry args={[0.03, 0.045, 0.42]} />
            <meshStandardMaterial
              color={fixturesOn ? '#8fe6ec' : '#2a4146'}
              emissive={fixturesOn ? '#38b5c2' : '#000000'}
              emissiveIntensity={fixturesOn ? 2.0 : 0}
            />
          </mesh>
        ))}

        {/* Lightweight Semi-Translucent Water Surface (no reflection or caustics shader per ADR-0003) */}
        <mesh position={[0, 0.235, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.02, 8.32]} />
          <meshPhysicalMaterial
            color="#15353d"
            roughness={0.14}
            metalness={0.08}
            clearcoat={0.65}
            clearcoatRoughness={0.12}
            transparent
            opacity={0.78}
          />
        </mesh>
      </group>

      {/* =================================================================
       * 4. ARCHITECTURAL PATHWAY BOLLARD LIGHTS (路灯)
       * ================================================================= */}
      <PathwayBollardLight position={[1.22, 0.04, 5.2]} fixturesOn={fixturesOn} maps={maps} />
      <PathwayBollardLight position={[1.22, 0.04, 1.4]} fixturesOn={fixturesOn} maps={maps} />
      <PathwayBollardLight position={[5.42, 0.04, 4.9]} fixturesOn={fixturesOn} maps={maps} />
      <PathwayBollardLight position={[5.42, 0.04, 0.2]} fixturesOn={fixturesOn} maps={maps} />
      <PathwayBollardLight position={[-4.9, 0.04, 4.5]} fixturesOn={fixturesOn} maps={maps} />
      <PathwayBollardLight position={[-6.8, 0.04, 1.2]} fixturesOn={fixturesOn} maps={maps} />

      {/* =================================================================
       * 5. LUSH TREE FERNS, GRASS TREES & NATIVE PLANTING FRAMING POOL
       * ================================================================= */}
      <TreeFern position={[1.95, 0.2, -1.6]} scale={0.95} trunkHeight={1.25} maps={maps} />
      <TreeFern position={[4.2, 0.08, -3.5]} scale={1.08} trunkHeight={1.45} maps={maps} />
      <TreeFern position={[6.15, 0.05, 2.8]} scale={1.18} trunkHeight={1.65} maps={maps} />
      <TreeFern position={[6.0, 0.05, -1.2]} scale={0.92} trunkHeight={1.12} maps={maps} />
      <GrassTree position={[5.75, 0.05, 5.5]} scale={1.05} />
      <GrassTree position={[5.6, 0.05, -2.5]} scale={0.9} />
      <NativeGrassClump position={[5.65, 0.05, 1.1]} scale={1.15} color="#4d6840" />
      <NativeGrassClump position={[5.8, 0.05, 4.2]} scale={1.28} color="#5e7248" />
    </group>
  );
};

/* Inner R3F scene so procedural PBR maps are created & disposed cleanly inside Canvas */
const ShowroomSceneContent: React.FC<{
  project: ProjectCase;
  dayNight: DayNightState;
  glbAvailable: boolean;
  activePin: number | null;
  setActivePin: (idx: number | null) => void;
  lang: Lang;
  autoRotate: boolean;
  activePreset: CameraPreset | null;
  onPresetArrived: () => void;
  onUserDrag: () => void;
}> = ({
  project,
  dayNight,
  glbAvailable,
  activePin,
  setActivePin,
  lang,
  autoRotate,
  activePreset,
  onPresetArrived,
  onUserDrag,
}) => {
  const controlsRef = useRef<any>(null);
  const maps = useMemo(() => createProceduralPBRMaps(), []);
  useEffect(() => () => maps.dispose(), [maps]);
  const copy = project[lang];

  return (
    <>
      <color attach="background" args={[dayNight.fogHex]} />
      <fog attach="fog" args={[dayNight.fogHex, 22, 62]} />

      <SkyDome state={dayNight} />

      {/* 100% Pure-Code Offline IBL Environment */}
      <Environment resolution={256} frames={1} environmentIntensity={dayNight.envIntensity}>
        <Lightformer
          form="rect"
          intensity={dayNight.fixturesOn ? 1.85 : 3.2}
          color={dayNight.hemiSky}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
        <Lightformer
          form="rect"
          intensity={dayNight.fixturesOn ? 2.2 : 3.8}
          color={dayNight.sunColor}
          position={dayNight.sunPos}
          target={[0, 0, 0]}
          scale={[8, 8, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.7}
          color={dayNight.skyHorizon}
          position={[-14, 5, -10]}
          target={[0, 0, 0]}
          scale={12}
        />
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#6b5c49"
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
      </Environment>

      <ambientLight intensity={dayNight.ambientIntensity} color={dayNight.hemiSky} />
      <hemisphereLight args={[dayNight.hemiSky, dayNight.hemiGround, dayNight.hemiIntensity]} />
      <directionalLight
        position={dayNight.sunPos}
        intensity={dayNight.sunIntensity}
        color={dayNight.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-bias={-0.00025}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-11, 8, -9]} intensity={0.78} color="#9bc4e0" />

      {dayNight.fixturesOn && (
        <>
          {/* Interior pavilion warm kitchen, living, dining & artwork gallery wash */}
          <pointLight position={[-4.2, 2.75, -3.1]} intensity={5.2} color="#ffc67d" distance={11} decay={2} />
          <pointLight position={[-2.1, 2.8, -1.6]} intensity={4.8} color="#ffca84" distance={11} decay={2} />
          <pointLight position={[0.6, 2.65, -2.4]} intensity={4.6} color="#ffbe73" distance={10} decay={2} />
          {/* Exterior Ghost Gum uplights & pool walkway glow */}
          <pointLight position={[5.4, 1.2, -4.1]} intensity={3.5} color="#ffba68" distance={12} decay={2} />
          <pointLight position={[7.0, 1.3, -0.3]} intensity={3.5} color="#ffba68" distance={12} decay={2} />
          <pointLight position={[3.3, 0.85, 2.2]} intensity={2.2} color="#68d6e0" distance={9} decay={2} />
        </>
      )}

      <ExteriorSurroundings maps={maps} fixturesOn={dayNight.fixturesOn} />

      {glbAvailable ? (
        <GlbErrorBoundary
          fallback={<ProceduralGarden projectId={project.id} fixturesOn={dayNight.fixturesOn} maps={maps} />}
        >
          <ExternalGlbModel url={project.glbUrl} />
        </GlbErrorBoundary>
      ) : (
        <ProceduralGarden projectId={project.id} fixturesOn={dayNight.fixturesOn} maps={maps} />
      )}

      <ContactShadows position={[0, 0.03, 0]} opacity={0.44} scale={28} blur={2.1} />

      {copy.hotspots.map((spot, idx) => (
        <Html key={spot.label} position={spot.pos} center distanceFactor={15}>
          <div className="relative">
            <button
              type="button"
              onClick={() => setActivePin(activePin === idx ? null : idx)}
              className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border whitespace-nowrap shadow-xl transition ${
                activePin === idx
                  ? 'bg-[#D49B54] text-[#0E1310] border-[#D49B54]'
                  : 'bg-[#0E1310]/85 text-[#EFECE4] border-[#EFECE4]/25 hover:border-[#D49B54]'
              }`}
            >
              {spot.label}
            </button>
            {activePin === idx && (
              <div className="mt-1.5 w-52 px-3 py-2 rounded-lg bg-[#0E1310]/92 border border-[#D49B54]/45 text-[11.5px] text-[#EFECE4]/90 shadow-2xl">
                {spot.detail}
              </div>
            )}
          </div>
        </Html>
      ))}

      <ShowroomCameraRig preset={activePreset} onArrived={onPresetArrived} controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        autoRotate={autoRotate && !activePreset}
        autoRotateSpeed={0.5}
        minDistance={5.0}
        maxDistance={28}
        maxPolarAngle={Math.PI / 2 - 0.06}
        onStart={onUserDrag}
      />
    </>
  );
};

interface ShowroomProps {
  open: boolean;
  project: ProjectCase;
  lang: Lang;
  lighting: LightingMode;
  lightingIndex: number;
  lightingCount: number;
  onCycleLighting: () => void;
  onClose: () => void;
}

export const GardenShowroom3D: React.FC<ShowroomProps> = ({
  open,
  project,
  lang,
  lighting,
  lightingIndex,
  lightingCount,
  onCycleLighting,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [dpr, setDpr] = useState(1.5);
  const [activePin, setActivePin] = useState<number | null>(0);
  const [glbAvailable, setGlbAvailable] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState(18.25);
  const [autoRotate, setAutoRotate] = useState(true);
  const [presetTarget, setPresetTarget] = useState<CameraPreset | null>(null);
  const [activePresetId, setActivePresetId] = useState<CameraPreset['id']>('overview');
  const containerRef = useRef<HTMLDivElement>(null);

  const dayNight = useMemo(() => computeDayNight(timeOfDay), [timeOfDay]);

  useEffect(() => {
    if (!open) return;
    const isHttpOrigin =
      typeof window !== 'undefined' &&
      (window.location.protocol === 'http:' || window.location.protocol === 'https:');
    const isRelativeUrl = project.glbUrl.startsWith('/');
    if (isRelativeUrl && !isHttpOrigin) {
      setGlbAvailable(false);
      return;
    }
    let alive = true;
    fetch(project.glbUrl, { method: 'HEAD' })
      .then((res) => {
        if (alive) setGlbAvailable(res.ok && (res.headers.get('content-type') || '').includes('gltf'));
      })
      .catch(() => {
        if (alive) setGlbAvailable(false);
      });
    return () => {
      alive = false;
    };
  }, [open, project.glbUrl]);

  useEffect(() => {
    if (open) setViewMode('3d');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const copy = project[lang];

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 bg-[#1a262c] overflow-hidden overscroll-contain"
    >
      <div className="absolute inset-0 w-full h-full">
        {viewMode === '3d' ? (
          <Canvas
            shadows="percentage"
            dpr={dpr}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15,
            }}
            camera={{ position: [7.8, 3.8, 11.4], fov: 42 }}
          >
            <PerformanceMonitor
              onIncline={() => setDpr(1.5)}
              onDecline={() => setDpr(1)}
              onFallback={() => setDpr(0.85)}
            />
            <Suspense fallback={null}>
              <ShowroomSceneContent
                project={project}
                dayNight={dayNight}
                glbAvailable={glbAvailable}
                activePin={activePin}
                setActivePin={setActivePin}
                lang={lang}
                autoRotate={autoRotate}
                activePreset={presetTarget}
                onPresetArrived={() => setPresetTarget(null)}
                onUserDrag={() => setPresetTarget(null)}
              />
            </Suspense>
          </Canvas>
        ) : (
          <img
            src={project.image}
            alt={copy.title}
            className={`w-full h-full object-cover ${lighting.filterClass}`}
          />
        )}
      </div>

      {/* Top Left Controls */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setViewMode(viewMode === '3d' ? 'photo' : '3d')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E1310]/80 hover:bg-[#0E1310] border border-[#D49B54]/65 text-[12.5px] font-medium text-[#D49B54] transition backdrop-blur-md"
        >
          {viewMode === '3d' ? <ImageIcon className="w-3.5 h-3.5" /> : <Box className="w-3.5 h-3.5" />}
          <span>
            {viewMode === '3d'
              ? lang === 'en' ? 'Photo' : '静态照片'
              : lang === 'en' ? '3D Live' : '3D 实景'}
          </span>
        </button>
        {viewMode === '3d' && (
          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[12px] backdrop-blur-md transition ${
              autoRotate
                ? 'bg-[#D49B54]/20 border-[#D49B54]/70 text-[#D49B54]'
                : 'bg-[#0E1310]/80 border-[#EFECE4]/25 text-[#EFECE4]'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Orbit' : '自转'}</span>
          </button>
        )}
      </div>

      {/* 4 Smooth Camera Roaming Presets */}
      {viewMode === '3d' && (
        <div className="absolute top-16 sm:top-6 left-4 sm:left-1/2 sm:-translate-x-1/2 z-20 flex flex-wrap items-center gap-1.5 px-2 py-1.5 rounded-xl bg-[#0E1310]/80 backdrop-blur-md border border-[#EFECE4]/15">
          <Camera className="w-3.5 h-3.5 text-[#D49B54] ml-1 mr-0.5 hidden sm:block" />
          {CAMERA_PRESETS.map((cp) => (
            <button
              key={cp.id}
              type="button"
              onClick={() => {
                setActivePresetId(cp.id);
                setAutoRotate(false);
                setPresetTarget(cp);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition ${
                activePresetId === cp.id
                  ? 'bg-[#D49B54] text-[#0E1310]'
                  : 'text-[#EFECE4]/85 hover:text-[#EFECE4] hover:bg-[#EFECE4]/10'
              }`}
            >
              {cp[lang]}
            </button>
          ))}
        </div>
      )}

      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex items-center gap-2.5">
        {viewMode === 'photo' && (
          <button
            type="button"
            onClick={onCycleLighting}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0E1310]/80 hover:bg-[#0E1310] border border-[#EFECE4]/25 text-[12.5px] font-medium text-[#EFECE4] transition"
          >
            <Sun className="w-3.5 h-3.5 text-[#D49B54]" />
            <span>{lighting[lang]}</span>
            <span className="font-data-au text-[11px] text-[#D49B54]">
              {lightingIndex + 1}/{lightingCount}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'en' ? 'Close fullscreen' : '关闭全屏'}
          className="w-10 h-10 rounded-lg border border-[#EFECE4]/25 bg-[#0E1310]/80 hover:bg-[#EFECE4] hover:text-[#0E1310] flex items-center justify-center text-[#EFECE4] transition backdrop-blur-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Metadata + 06:00–22:00 Day/Night Timeline */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-8 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="pointer-events-none">
          <div className="font-serif-au text-[26px] sm:text-[34px] text-[#EFECE4] leading-tight">
            {copy.title}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 mt-1 text-[13px] text-[#EFECE4]/90">
            <span>{copy.location}</span>
            <span className="font-data-au text-[#D49B54]">{copy.budget}</span>
            <span className="font-data-au">{copy.duration}</span>
          </div>
        </div>

        {viewMode === '3d' && (
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#0E1310]/82 border border-[#EFECE4]/20 backdrop-blur-md">
            {dayNight.fixturesOn ? (
              <Moon className="w-4 h-4 text-[#D49B54] shrink-0" />
            ) : (
              <Sun className="w-4 h-4 text-[#D49B54] shrink-0" />
            )}
            <span className="font-data-au text-[13px] text-[#EFECE4] w-12">
              {formatHour(timeOfDay)}
            </span>
            <input
              type="range"
              min={6}
              max={22}
              step={0.25}
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(Number(e.target.value))}
              aria-label={lang === 'en' ? 'Day and night lighting timeline' : '06:00至22:00昼夜时间轴'}
              className="w-36 sm:w-48 accent-[#D49B54] cursor-pointer"
            />
            <span
              className={`font-data-au text-[11px] px-2 py-0.5 rounded border whitespace-nowrap ${
                dayNight.fixturesOn
                  ? 'border-[#D49B54]/70 bg-[#D49B54]/15 text-[#D49B54]'
                  : 'border-[#EFECE4]/15 text-[#EFECE4]/85'
              }`}
            >
              {dayNight.fixturesOn
                ? lang === 'en' ? '2700K ON' : '2700K 已亮'
                : lang === 'en' ? 'Golden Hour' : '午后日光'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
