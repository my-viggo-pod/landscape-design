import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Layers, RotateCw, Maximize, Minimize, Focus, Play, Square } from 'lucide-react';
import { SITE_CONFIG, type Lang } from '../config/site.config';
import { createProceduralPBRMaps, type ProceduralPBRMaps } from '../utils/proceduralTextures';

/* Deterministic PRNG so every stone, leaf & blade is 100% reproducible */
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

/* Noise-displaced weathered boulder geometry */
function createWeatheredBoulderGeo(radius: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 3);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n1 = Math.sin(v.x * 4.2 + seed) * Math.cos(v.y * 3.8 - seed) * Math.sin(v.z * 4.6 + seed * 0.5);
    const n2 = Math.sin(v.x * 9.5 - seed * 1.3) * Math.cos(v.z * 8.7 + seed);
    const flatten = v.y < 0 ? 0.62 : 0.85;
    const disp = 1 + n1 * 0.22 + n2 * 0.08;
    pos.setXYZ(i, v.x * disp * 1.15, v.y * disp * flatten, v.z * disp * 0.95);
  }
  geo.computeVertexNormals();
  return geo;
}

/* Instanced crushed gravel / roadbase stones */
const InstancedStones: React.FC<{
  count: number;
  width: number;
  depth: number;
  baseY: number;
  minScale: number;
  maxScale: number;
  colors: string[];
  seed: number;
  excludeRect?: { minX: number; maxX: number; minZ: number; maxZ: number };
}> = ({ count, width, depth, baseY, minScale, maxScale, colors, seed, excludeRect }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const geo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  useEffect(() => () => geo.dispose(), [geo]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const rand = mulberry32(seed);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let placed = 0;
    let guard = 0;
    while (placed < count && guard < count * 4) {
      guard++;
      const x = (rand() - 0.5) * width;
      const z = (rand() - 0.5) * depth;
      if (
        excludeRect &&
        x > excludeRect.minX &&
        x < excludeRect.maxX &&
        z > excludeRect.minZ &&
        z < excludeRect.maxZ
      ) {
        continue;
      }
      const sx = minScale + rand() * (maxScale - minScale);
      const sy = sx * (0.45 + rand() * 0.4);
      const sz = sx * (0.75 + rand() * 0.45);
      dummy.position.set(x, baseY + sy * 0.35, z);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      color.set(colors[Math.floor(rand() * colors.length)]);
      mesh.setColorAt(placed, color);
      placed++;
    }
    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, width, depth, baseY, minScale, maxScale, colors, seed, excludeRect]);

  return (
    <instancedMesh ref={meshRef} args={[geo, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.92} metalness={0.05} />
    </instancedMesh>
  );
};

/* Procedural Multi-Branch Australian Eucalyptus Tree (TubeGeometry trunks + InstancedMesh wind-swaying foliage) */
const ProceduralEucalyptus: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed: number;
  barkMap: THREE.Texture;
  barkNormal: THREE.Texture;
  active: boolean;
}> = ({ position, scale = 1, seed, barkMap, barkNormal, active }) => {
  const foliageRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const { branchGeos, leaves } = useMemo(() => {
    const rand = mulberry32(seed);
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3((rand() - 0.5) * 0.14, 0.38, (rand() - 0.5) * 0.14),
      new THREE.Vector3((rand() - 0.5) * 0.18, 0.78, (rand() - 0.5) * 0.18),
      new THREE.Vector3((rand() - 0.5) * 0.12, 1.15, (rand() - 0.5) * 0.12),
    ]);
    const geos: THREE.BufferGeometry[] = [new THREE.TubeGeometry(trunkCurve, 12, 0.068, 8, false)];
    const crownTips: THREE.Vector3[] = [trunkCurve.getPoint(1)];

    // 5 forked branches reaching outward
    for (let b = 0; b < 5; b++) {
      const angle = (b / 5) * Math.PI * 2 + rand() * 0.55;
      const startT = 0.52 + rand() * 0.36;
      const startPt = trunkCurve.getPoint(startT);
      const len = 0.42 + rand() * 0.34;
      const midPt = new THREE.Vector3(
        startPt.x + Math.cos(angle) * len * 0.55,
        startPt.y + 0.22 + rand() * 0.12,
        startPt.z + Math.sin(angle) * len * 0.55
      );
      const endPt = new THREE.Vector3(
        startPt.x + Math.cos(angle) * len,
        startPt.y + 0.36 + rand() * 0.26,
        startPt.z + Math.sin(angle) * len
      );
      const bCurve = new THREE.CatmullRomCurve3([startPt, midPt, endPt]);
      geos.push(new THREE.TubeGeometry(bCurve, 8, 0.032, 6, false));
      crownTips.push(endPt);
    }

    // Generate 150 layered silver-eucalyptus leaf clusters around branch tips
    const leafList: Array<{ pos: THREE.Vector3; rot: THREE.Euler; s: THREE.Vector3; col: string }> = [];
    const palette = ['#446958', '#527866', '#648a78', '#3c5d4d', '#739785', '#4b705e'];
    crownTips.forEach((tip, ti) => {
      const perTip = ti === 0 ? 40 : 24;
      for (let i = 0; i < perTip; i++) {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const r = 0.12 + rand() * (ti === 0 ? 0.38 : 0.3);
        const lp = new THREE.Vector3(
          tip.x + r * Math.sin(phi) * Math.cos(theta) * 1.25,
          tip.y + r * Math.cos(phi) * 0.72 + 0.08,
          tip.z + r * Math.sin(phi) * Math.sin(theta) * 1.25
        );
        const sz = 0.065 + rand() * 0.07;
        leafList.push({
          pos: lp,
          rot: new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI),
          s: new THREE.Vector3(sz * 1.5, sz * 0.65, sz),
          col: palette[Math.floor(rand() * palette.length)],
        });
      }
    });

    return { branchGeos: geos, leaves: leafList };
  }, [seed]);

  const leafGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.42, 0.35, 0.18, 0.95);
    shape.quadraticCurveTo(0, 1.32, -0.18, 0.95);
    shape.quadraticCurveTo(-0.42, 0.35, 0, 0);
    const geo = new THREE.ShapeGeometry(shape, 5);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      pos.setZ(i, Math.sin(y * 2.1) * 0.22 - Math.abs(x) * 0.16);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  useEffect(() => {
    return () => {
      branchGeos.forEach((g) => g.dispose());
      leafGeo.dispose();
    };
  }, [branchGeos, leafGeo]);

  useEffect(() => {
    const mesh = foliageRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();
    leaves.forEach((lf, i) => {
      dummy.position.copy(lf.pos);
      dummy.rotation.copy(lf.rot);
      dummy.scale.copy(lf.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      c.set(lf.col);
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [leaves]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.elapsedTime;
    groupRef.current.rotation.z = Math.sin(t * 1.15 + seed) * 0.018;
    groupRef.current.rotation.x = Math.cos(t * 0.85 + seed) * 0.012;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {branchGeos.map((g, idx) => (
        <mesh key={idx} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial map={barkMap} normalMap={barkNormal} normalScale={new THREE.Vector2(0.85, 0.85)} roughness={0.9} color="#c0b3a1" />
        </mesh>
      ))}
      <instancedMesh ref={foliageRef} args={[leafGeo, undefined, leaves.length]} castShadow receiveShadow>
        <meshStandardMaterial
          roughness={0.68}
          metalness={0.04}
          side={THREE.DoubleSide}
          envMapIntensity={0.85}
          emissive={active ? '#D49B54' : '#000000'}
          emissiveIntensity={active ? 0.14 : 0}
        />
      </instancedMesh>
    </group>
  );
};

/* Procedural Australian Grass Tree (Xanthorrhoea): charred trunk + 56 arching needle blades + spear */
const ProceduralGrassTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed: number;
}> = ({ position, scale = 1, seed }) => {
  const bladesRef = useRef<THREE.InstancedMesh>(null);
  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.014, 0);
    shape.quadraticCurveTo(-0.01, 0.25, 0, 0.56);
    shape.quadraticCurveTo(0.01, 0.25, 0.014, 0);
    const geo = new THREE.ShapeGeometry(shape, 6);
    // Curve blade outward like a fountain
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const bend = y * y * 0.82;
      pos.setZ(i, bend);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => () => bladeGeo.dispose(), [bladeGeo]);

  useEffect(() => {
    const mesh = bladesRef.current;
    if (!mesh) return;
    const rand = mulberry32(seed);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const cols = ['#4d6e44', '#5b7f4f', '#3d5a36', '#6b8c58'];
    for (let i = 0; i < 56; i++) {
      const ring = i < 16 ? 0 : i < 38 ? 1 : 2;
      const angle = (i / (ring === 0 ? 16 : ring === 1 ? 22 : 18)) * Math.PI * 2 + rand() * 0.3;
      const pitch = ring === 0 ? 0.22 : ring === 1 ? 0.58 : 0.98;
      dummy.position.set(0, 0.36, 0);
      dummy.rotation.set(pitch + (rand() - 0.5) * 0.16, angle, 0, 'YXZ');
      const len = 0.72 + rand() * 0.42;
      dummy.scale.set(1, len, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(cols[Math.floor(rand() * cols.length)]);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [seed]);

  return (
    <group position={position} scale={scale}>
      {/* Charred fibrous trunk */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.085, 0.11, 0.4, 10]} />
        <meshStandardMaterial color="#25211d" roughness={0.96} />
      </mesh>
      {/* Arching fountain blades */}
      <instancedMesh ref={bladesRef} args={[bladeGeo, undefined, 56]} castShadow>
        <meshStandardMaterial side={THREE.DoubleSide} roughness={0.78} />
      </instancedMesh>
      {/* Signature flowering spear */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.011, 0.016, 0.92, 6]} />
        <meshStandardMaterial color="#8f7854" roughness={0.85} />
      </mesh>
    </group>
  );
};

/* Procedural Australian Tree Fern Rosette (14 curving arched fronds) */
const ProceduralFern: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed: number;
}> = ({ position, scale = 1, seed }) => {
  const fronds = useMemo(() => {
    const rand = mulberry32(seed);
    return Array.from({ length: 12 }).map((_, i) => {
      const inner = i < 5;
      const angle = (i / (inner ? 5 : 7)) * Math.PI * 2 + rand() * 0.35;
      const len = inner ? 0.32 + rand() * 0.1 : 0.46 + rand() * 0.14;
      const pitch = inner ? 0.48 : 0.92;
      return { angle, len, pitch, col: inner ? '#4f7d53' : '#385e3f' };
    });
  }, [seed]);

  const frondGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(-0.08, 0.18, -0.07, 0.42, 0, 0.62);
    shape.bezierCurveTo(0.07, 0.42, 0.08, 0.18, 0, 0);
    const geo = new THREE.ShapeGeometry(shape, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      pos.setZ(i, y * y * 0.65);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => () => frondGeo.dispose(), [frondGeo]);

  return (
    <group position={position} scale={scale}>
      {fronds.map((f, i) => (
        <mesh
          key={i}
          geometry={frondGeo}
          position={[0, 0.03, 0]}
          rotation={[f.pitch, f.angle, 0]}
          scale={[1, f.len / 0.55, 1]}
          castShadow
        >
          <meshStandardMaterial color={f.col} side={THREE.DoubleSide} roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
};

/* Animated GLSL Plunge Pool Water Surface (gentle ripples & depth tint) */
const ProceduralPoolWater: React.FC = () => {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.05);
  });

  return (
    <mesh position={[1.18, 0.145, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.16, 2.66, 28, 32]} />
      <shaderMaterial
        transparent
        uniforms={uniforms}
        vertexShader={`
          uniform float uTime;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            vUv = uv;
            vec3 p = position;
            float w = sin(p.x * 5.2 + uTime * 2.1) * 0.012 + cos(p.y * 4.8 - uTime * 1.7) * 0.011;
            p.z += w;
            vWave = w;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
            vec3 deep = vec3(0.08, 0.34, 0.42);
            vec3 shallow = vec3(0.22, 0.58, 0.64);
            vec3 col = mix(shallow, deep, smoothstep(0.0, 0.28, edge));
            float shimmer = smoothstep(0.012, 0.022, vWave + 0.008);
            col += vec3(0.22, 0.32, 0.34) * shimmer;
            gl_FragColor = vec4(col, 0.9);
          }
        `}
      />
    </mesh>
  );
};

/* Animated GLSL Firepit Flame */
const ProceduralFireFlame: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.05);
  });

  return (
    <mesh position={position}>
      <coneGeometry args={[0.17, 0.34, 14, 10, true]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={`
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            float sway = sin(uTime * 7.5 + p.y * 12.0) * 0.045 * vUv.y;
            p.x += sway;
            p.z += cos(uTime * 6.2 + p.y * 10.0) * 0.035 * vUv.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            float flicker = 0.85 + 0.15 * sin(uTime * 14.0 + vUv.y * 8.0);
            vec3 core = vec3(1.0, 0.92, 0.58);
            vec3 mid = vec3(0.98, 0.52, 0.14);
            vec3 tip = vec3(0.75, 0.16, 0.04);
            vec3 col = mix(core, mid, smoothstep(0.0, 0.55, vUv.y));
            col = mix(col, tip, smoothstep(0.55, 1.0, vUv.y));
            float alpha = (1.0 - smoothstep(0.55, 1.0, vUv.y)) * flicker * 0.92;
            gl_FragColor = vec4(col * 1.45, alpha);
          }
        `}
      />
    </mesh>
  );
};

/* Vertical Architectural Datum Guide Rods connecting exploded layers */
const DatumGuideRods: React.FC<{ explodeFactor: number }> = ({ explodeFactor }) => {
  const height = 2.0 + explodeFactor * 4.4;
  return (
    <group>
      {[
        [-2.86, -2.16],
        [2.86, -2.16],
        [-2.86, 2.16],
        [2.86, 2.16],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0, z]}>
          <cylinderGeometry args={[0.008, 0.008, height, 6]} />
          <meshBasicMaterial color="#D49B54" transparent opacity={0.14 + explodeFactor * 0.24} />
        </mesh>
      ))}
    </group>
  );
};

/* Bespoke hero camera viewpoints for Guided Tour 1->5 (TBM Teardown / Francis Turbine style) */
const LAYER_TOUR_VIEWS: Array<{ pos: [number, number, number]; targetOffsetY: number }> = [
  { pos: [6.8, 3.2, 7.2], targetOffsetY: -2.0 },  // L1 Earthworks & survey pegs
  { pos: [5.8, 2.5, 6.2], targetOffsetY: -1.0 },  // L2 NSW 100mm Ag-Pipe & Blue Metal
  { pos: [6.4, 4.4, 6.4], targetOffsetY: 0.0 },   // L3 Honed Sandstone & Plunge Pool
  { pos: [-5.8, 3.4, 6.8], targetOffsetY: 1.0 },  // L4 Charred Timber Pavilion & Firepit
  { pos: [7.6, 5.8, 7.6], targetOffsetY: 1.8 },   // L5 Native Flora Canopy
];

const TourCameraRig: React.FC<{
  activeLayer: number;
  explode: number;
  isolated: boolean;
  touring: boolean;
  controlsRef: React.RefObject<any>;
}> = ({ activeLayer, explode, isolated, touring, controlsRef }) => {
  const { camera } = useThree();
  const desiredPos = useMemo(() => new THREE.Vector3(8.3, 6.1, 8.5), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const isReturning = useRef(false);
  const prevTouring = useRef(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08);
    if (touring) {
      prevTouring.current = true;
      isReturning.current = false;
      const view = LAYER_TOUR_VIEWS[activeLayer] ?? LAYER_TOUR_VIEWS[0];
      const layerY = isolated ? 0 : (activeLayer - 2) * (0.44 + explode * 1.08) - 0.15;
      desiredPos.set(view.pos[0], view.pos[1] + (isolated ? 0 : layerY * 0.4), view.pos[2]);
      desiredTarget.set(0, isolated ? 0.15 : layerY, 0);
      camera.position.lerp(desiredPos, Math.min(1, dt * 3.4));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, Math.min(1, dt * 4.2));
        controlsRef.current.update();
      }
    } else if (prevTouring.current) {
      prevTouring.current = false;
      isReturning.current = true;
      desiredPos.set(8.3, 6.1, 8.5);
      desiredTarget.set(0, 0, 0);
    } else if (isReturning.current) {
      camera.position.lerp(desiredPos, Math.min(1, dt * 3.2));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, Math.min(1, dt * 3.8));
        controlsRef.current.update();
      }
      if (camera.position.distanceTo(desiredPos) < 0.08) {
        isReturning.current = false;
      }
    }
  });

  return null;
};

interface LayerMeshProps {
  index: number;
  active: boolean;
  isolated: boolean;
  explodeFactor: number;
  label: string;
  maps: ProceduralPBRMaps;
  onSelect: () => void;
}

const ExplodedLayerMesh: React.FC<LayerMeshProps> = ({
  index,
  active,
  isolated,
  explodeFactor,
  label,
  maps,
  onSelect,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  const boulderGeoA = useMemo(() => createWeatheredBoulderGeo(0.36, 11), []);
  const boulderGeoB = useMemo(() => createWeatheredBoulderGeo(0.28, 29), []);
  useEffect(() => {
    return () => {
      boulderGeoA.dispose();
      boulderGeoB.dispose();
    };
  }, [boulderGeoA, boulderGeoB]);

  /* Precomputed Ashlar Sandstone Paver Grid (Layer 2) */
  const pavers = useMemo(() => {
    const items: Array<{ x: number; z: number; w: number; d: number; tone: string }> = [];
    const tones = ['#d7c6a7', '#cdb996', '#dfd0b5', '#c8b28e', '#d3c1a0'];
    const rand = mulberry32(404);
    const cols = 6;
    const rows = 5;
    const cellW = 5.4 / cols;
    const cellD = 4.0 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = -2.7 + (c + 0.5) * cellW;
        const z = -2.0 + (r + 0.5) * cellD;
        // Cut out recessed plunge pool opening on the right half
        if (x > 0.02 && x < 2.34 && z > -1.25 && z < 1.52) continue;
        items.push({
          x,
          z,
          w: cellW - 0.035,
          d: cellD - 0.035,
          tone: tones[Math.floor(rand() * tones.length)],
        });
      }
    }
    return items;
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const baseY = isolated && active ? 0 : (index - 2) * (0.44 + explodeFactor * 1.08);
    const liftY = isolated ? 0 : active ? baseY + 0.16 : baseY;
    groupRef.current.position.y += (liftY - groupRef.current.position.y) * Math.min(1, delta * 8);
  });

  const emissive = active ? '#D49B54' : '#000000';
  const emissiveIntensity = active ? 0.18 : 0;

  return (
    <group
      ref={groupRef}
      visible={!isolated || active}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* LAYER 0: Stratified Sub-Base Earthworks (AS 3798) */}
      {index === 0 && (
        <group>
          {/* Deep compacted clay & sandstone subsoil block (beveled maquette edge) */}
          <RoundedBox args={[5.76, 0.34, 4.36]} radius={0.035} smoothness={3} position={[0, -0.08, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={maps.soilColor}
              normalMap={maps.soilNormal}
              normalScale={new THREE.Vector2(1.1, 1.1)}
              roughness={0.92}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
            />
          </RoundedBox>
          {/* Upper DGB20 compacted crushed roadbase cap */}
          <RoundedBox args={[5.68, 0.1, 4.28]} radius={0.025} smoothness={3} position={[0, 0.13, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={maps.soilColor}
              normalMap={maps.soilNormal}
              normalScale={new THREE.Vector2(0.85, 0.85)}
              color="#a09282"
              roughness={0.9}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
            />
          </RoundedBox>
          {/* 180 Instanced DGB20 crushed aggregate stones */}
          <InstancedStones
            count={180}
            width={5.35}
            depth={3.95}
            baseY={0.18}
            minScale={0.032}
            maxScale={0.068}
            colors={['#7c756b', '#8d8578', '#686259', '#9d9384']}
            seed={101}
          />
          {/* Non-woven geotextile separator lip + corner laser survey pegs */}
          <mesh position={[0, 0.2, 0]} receiveShadow>
            <boxGeometry args={[5.52, 0.018, 4.12]} />
            <meshStandardMaterial color="#343b39" roughness={0.96} transparent opacity={0.78} />
          </mesh>
          {[
            [-2.74, -2.04],
            [2.74, -2.04],
            [-2.74, 2.04],
            [2.74, 2.04],
          ].map(([x, z]) => (
            <group key={`${x}-${z}`} position={[x, 0.24, z]}>
              <mesh castShadow>
                <boxGeometry args={[0.05, 0.26, 0.05]} />
                <meshStandardMaterial color="#b38859" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <boxGeometry args={[0.056, 0.05, 0.056]} />
                <meshStandardMaterial color="#D49B54" emissive="#D49B54" emissiveIntensity={0.45} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* LAYER 1: Concealed NSW Drainage Matrix (100mm Slotted Ag-Pipe + 20mm Blue Metal) */}
      {index === 1 && (
        <group>
          {/* Corten/Steel-edged gravel retention tray */}
          <RoundedBox args={[5.56, 0.16, 4.16]} radius={0.028} smoothness={3} position={[0, -0.04, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={maps.gravelColor} normalMap={maps.gravelNormal} normalScale={new THREE.Vector2(1.1, 1.1)} color="#5d6973" roughness={0.78} metalness={0.18} envMapIntensity={1.1} emissive={emissive} emissiveIntensity={emissiveIntensity} />
          </RoundedBox>
          {/* 360 Instanced 20mm Blue Metal angular crushed basalt stones */}
          <InstancedStones
            count={360}
            width={5.32}
            depth={3.92}
            baseY={0.04}
            minScale={0.042}
            maxScale={0.088}
            colors={['#4d5963', '#5c6a75', '#3e4850', '#697782', '#444f58']}
            seed={202}
          />
          {/* 3 x 100mm Corrugated Slotted Ag-Pipes with coupler collars & geofabric sock */}
          {[-1.32, 0, 1.32].map((z) => (
            <group key={z} position={[0, 0.11, z]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.105, 0.105, 5.15, 22]} />
                <meshStandardMaterial
                  color="#4a94cc"
                  normalMap={maps.pipeNormal}
                  normalScale={new THREE.Vector2(1.4, 1.4)}
                  roughness={0.34}
                  metalness={0.22}
                  envMapIntensity={1.25}
                  emissive={emissive}
                  emissiveIntensity={emissiveIntensity}
                />
              </mesh>
              {/* Translucent geofabric filter sock wrapping the left half */}
              <mesh position={[-1.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.122, 0.122, 2.35, 18]} />
                <meshStandardMaterial color="#c9d4da" roughness={0.95} transparent opacity={0.42} />
              </mesh>
              {/* T-junction compression collar */}
              <mesh position={[2.35, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.135, 0.135, 0.24, 16]} />
                <meshStandardMaterial color="#253642" roughness={0.5} metalness={0.3} />
              </mesh>
            </group>
          ))}
          {/* Cross collector manifold pipe */}
          <mesh position={[2.38, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.125, 0.125, 2.95, 20]} />
            <meshStandardMaterial
              color="#3777a8"
              normalMap={maps.pipeNormal}
              normalScale={new THREE.Vector2(1.2, 1.2)}
              roughness={0.34}
              metalness={0.24}
              envMapIntensity={1.25}
            />
          </mesh>
          {/* Stainless-grated Council Stormwater Pit */}
          <group position={[2.38, 0.12, 1.56]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.52, 0.34, 0.52]} />
              <meshStandardMaterial color="#2a3136" roughness={0.75} metalness={0.25} />
            </mesh>
            {[-0.18, -0.09, 0, 0.09, 0.18].map((gz) => (
              <mesh key={gz} position={[0, 0.18, gz]}>
                <boxGeometry args={[0.42, 0.02, 0.04]} />
                <meshStandardMaterial color="#9aa4ab" roughness={0.32} metalness={0.78} />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {/* LAYER 2: 40mm Honed Sydney Sandstone Ashlar Paving & Recessed Plunge Pool */}
      {index === 2 && (
        <group>
          {/* Wet mortar concrete bedding slab */}
          <mesh position={[0, -0.01, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.54, 0.12, 4.14]} />
            <meshStandardMaterial color="#49453e" roughness={0.92} />
          </mesh>
          {/* Individual Beveled Ashlar Sandstone Pavers (Physical PBR sealed sandstone) */}
          {pavers.map((p, idx) => (
            <RoundedBox key={idx} args={[p.w, 0.072, p.d]} radius={0.014} smoothness={2} position={[p.x, 0.08, p.z]} castShadow receiveShadow>
              <meshPhysicalMaterial
                map={maps.sandstoneColor}
                normalMap={maps.sandstoneNormal}
                normalScale={new THREE.Vector2(0.7, 0.7)}
                roughnessMap={maps.sandstoneRoughness}
                roughness={0.78}
                clearcoat={0.16}
                clearcoatRoughness={0.52}
                color={p.tone}
                envMapIntensity={1.05}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </RoundedBox>
          ))}
          {/* Recessed Architectural Plunge Pool Shell + Basalt Coping */}
          <group position={[1.18, 0.04, 0.12]}>
            <mesh receiveShadow>
              <boxGeometry args={[2.36, 0.15, 2.86]} />
              <meshStandardMaterial color="#232c2e" roughness={0.7} />
            </mesh>
            {/* Underwater tiled pool steps */}
            <mesh position={[-0.78, 0.05, -0.92]}>
              <boxGeometry args={[0.56, 0.06, 0.72]} />
              <meshStandardMaterial color="#1d4d58" roughness={0.5} />
            </mesh>
            <mesh position={[-0.78, 0.01, -0.58]}>
              <boxGeometry args={[0.56, 0.04, 0.42]} />
              <meshStandardMaterial color="#173e47" roughness={0.5} />
            </mesh>
            {/* Basalt coping borders */}
            {[
              [0, 0.095, -1.38, 2.38, 0.045, 0.14],
              [0, 0.095, 1.38, 2.38, 0.045, 0.14],
              [-1.12, 0.095, 0, 0.14, 0.045, 2.64],
              [1.12, 0.095, 0, 0.14, 0.045, 2.64],
            ].map(([cx, cy, cz, cw, ch, cd], bi) => (
              <RoundedBox key={bi} args={[cw, ch, cd]} radius={0.012} smoothness={2} position={[cx, cy, cz]} castShadow receiveShadow>
                <meshPhysicalMaterial color="#2d3335" roughness={0.55} clearcoat={0.42} clearcoatRoughness={0.28} envMapIntensity={1.3} />
              </RoundedBox>
            ))}
          </group>
          {/* Animated GLSL Water Surface */}
          <ProceduralPoolWater />
          {/* Cantilevered Sandstone Stepping Stones */}
          {[-2.15, -1.42, -0.69].map((x) => (
            <mesh key={x} position={[x, 0.13, 1.44]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 0.045, 0.88]} />
              <meshStandardMaterial
                map={maps.sandstoneColor}
                bumpMap={maps.sandstoneBump}
                bumpScale={0.015}
                color="#e3d5bc"
                roughness={0.68}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* LAYER 3: Charred Shou Sugi Ban Pavilion, Lounge & Animated Basalt Firepit */}
      {index === 3 && (
        <group>
          {/* Timber deck substructure joists */}
          {[-2.35, -1.48, -0.62, 0.25].map((x) => (
            <mesh key={x} position={[x, 0.01, -0.35]} castShadow>
              <boxGeometry args={[0.08, 0.07, 2.48]} />
              <meshStandardMaterial color="#241e1a" roughness={0.88} />
            </mesh>
          ))}
          {/* 14 Individual Slatted Timber Decking Planks */}
          {Array.from({ length: 14 }).map((_, i) => (
            <mesh key={i} position={[-1.05, 0.068, -1.5 + i * 0.178]} castShadow receiveShadow>
              <boxGeometry args={[3.08, 0.036, 0.148]} />
              <meshStandardMaterial
                map={maps.timberColor}
                normalMap={maps.timberNormal}
                normalScale={new THREE.Vector2(0.9, 0.9)}
                roughnessMap={maps.timberRoughness}
                color={i % 2 === 0 ? '#695748' : '#5b4a3d'}
                roughness={0.76}
                envMapIntensity={1.1}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
          ))}

          {/* 4 Structural Charred Blackbutt Columns + Steel Footings */}
          {[
            [-2.48, -1.52],
            [0.38, -1.52],
            [-2.48, 0.68],
            [0.38, 0.68],
          ].map(([x, z]) => (
            <group key={`${x}-${z}`} position={[x, 0, z]}>
              <mesh position={[0, 0.66, 0]} castShadow>
                <boxGeometry args={[0.13, 1.18, 0.13]} />
                <meshStandardMaterial
                  map={maps.timberColor}
                  bumpMap={maps.timberBump}
                  bumpScale={0.025}
                  color="#26211d"
                  roughness={0.84}
                />
              </mesh>
              <mesh position={[0, 0.11, 0]}>
                <boxGeometry args={[0.17, 0.07, 0.17]} />
                <meshStandardMaterial color="#1a1c1d" metalness={0.65} roughness={0.35} />
              </mesh>
            </group>
          ))}

          {/* 20 Angled Shou Sugi Ban Privacy Louver Slats along back wall */}
          {Array.from({ length: 20 }).map((_, i) => (
            <mesh
              key={i}
              position={[-2.32 + i * 0.135, 0.66, -1.52]}
              rotation={[0, 0.42, 0]}
              castShadow
            >
              <boxGeometry args={[0.055, 1.12, 0.025]} />
              <meshStandardMaterial
                map={maps.timberColor}
                color="#332b25"
                roughness={0.84}
              />
            </mesh>
          ))}

          {/* Cantilevered Pavilion Roof Fascia + Exposed Ceiling Rafters */}
          <group position={[-1.05, 1.26, -0.42]}>
            <RoundedBox args={[3.34, 0.13, 2.58]} radius={0.022} smoothness={3} castShadow receiveShadow>
              <meshPhysicalMaterial
                map={maps.timberColor}
                normalMap={maps.timberNormal}
                normalScale={new THREE.Vector2(1.0, 1.0)}
                roughnessMap={maps.timberRoughness}
                color="#25201c"
                roughness={0.74}
                clearcoat={0.18}
                clearcoatRoughness={0.48}
                envMapIntensity={1.2}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            </RoundedBox>
            {/* Exposed warm timber soffit rafters */}
            {Array.from({ length: 9 }).map((_, i) => (
              <mesh key={i} position={[-1.4 + i * 0.35, -0.075, 0]}>
                <boxGeometry args={[0.055, 0.04, 2.36]} />
                <meshStandardMaterial color="#4e3d2f" roughness={0.78} />
              </mesh>
            ))}
            {/* Concealed 2700K Linear Brass LED Strip */}
            <mesh position={[0, -0.082, 1.12]}>
              <boxGeometry args={[3.04, 0.028, 0.036]} />
              <meshStandardMaterial color="#FFD799" emissive="#E89D42" emissiveIntensity={2.1} />
            </mesh>
          </group>

          {/* Warm 2700K Local Bounce Light under Pavilion */}
          <pointLight position={[-1.05, 1.05, -0.25]} intensity={1.35} distance={4.5} color="#ffb963" />

          {/* Architectural Outdoor Lounge Sofa + Travertine Coffee Table */}
          <group position={[-1.05, 0.09, -0.78]}>
            {/* Slatted base */}
            <mesh position={[0, 0.08, 0]} castShadow>
              <boxGeometry args={[1.65, 0.1, 0.72]} />
              <meshStandardMaterial color="#3c3026" roughness={0.82} />
            </mesh>
            {/* Bouclé linen seat cushions with textile sheen */}
            {[-0.4, 0.4].map((cx) => (
              <RoundedBox key={cx} args={[0.76, 0.13, 0.64]} radius={0.038} smoothness={3} position={[cx, 0.19, 0.03]} castShadow receiveShadow>
                <meshPhysicalMaterial color="#e4dbcb" roughness={0.92} sheen={0.75} sheenRoughness={0.72} sheenColor="#fff7eb" />
              </RoundedBox>
            ))}
            {/* Backrest cushions */}
            {[-0.4, 0.4].map((cx) => (
              <RoundedBox key={cx} args={[0.74, 0.28, 0.14]} radius={0.04} smoothness={3} position={[cx, 0.36, -0.24]} rotation={[-0.14, 0, 0]} castShadow receiveShadow>
                <meshPhysicalMaterial color="#d8cebc" roughness={0.92} sheen={0.7} sheenRoughness={0.75} sheenColor="#fff7eb" />
              </RoundedBox>
            ))}
            {/* Low Travertine Coffee Table */}
            <mesh position={[0, 0.11, 0.78]} castShadow receiveShadow>
              <cylinderGeometry args={[0.34, 0.3, 0.22, 20]} />
              <meshStandardMaterial map={maps.sandstoneColor} color="#dfd5c3" roughness={0.62} />
            </mesh>
          </group>

          {/* Sunken Circular Basalt Firepit with Stepped Ring & Animated GLSL Flame */}
          <group position={[1.05, 0.04, 1.24]}>
            <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.5, 0.56, 0.24, 28]} />
              <meshStandardMaterial color="#2b2e2e" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.245, 0]}>
              <torusGeometry args={[0.41, 0.065, 10, 28]} />
              <meshStandardMaterial color="#3a3e3f" roughness={0.78} />
            </mesh>
            {/* Glowing charcoal ember bed */}
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.32, 0.3, 0.05, 20]} />
              <meshStandardMaterial color="#3c1b0c" emissive="#e05a14" emissiveIntensity={1.5} roughness={0.9} />
            </mesh>
            <ProceduralFireFlame position={[0, 0.38, 0]} />
            <pointLight position={[0, 0.48, 0]} intensity={1.15} distance={3.2} color="#ff8e38" />
          </group>
        </group>
      )}

      {/* LAYER 4: Australian Native Flora & Smart Subsurface Drip */}
      {index === 4 && (
        <group>
          {/* Copper-brown Subsurface Drip Grid with Brass Emitters */}
          {[-1.58, 1.58].map((z) => (
            <group key={z} position={[0, 0.04, z]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.024, 0.024, 4.95, 10]} />
                <meshStandardMaterial color="#9E6A42" roughness={0.62} />
              </mesh>
              {[-2.0, -1.0, 0, 1.0, 2.0].map((ex) => (
                <mesh key={ex} position={[ex, 0.025, 0]}>
                  <cylinderGeometry args={[0.036, 0.036, 0.03, 8]} />
                  <meshStandardMaterial color="#D49B54" metalness={0.5} roughness={0.35} />
                </mesh>
              ))}
            </group>
          ))}

          {/* 2 Procedural Multi-Branch Australian Eucalyptus Trees */}
          <ProceduralEucalyptus position={[-2.18, 0.02, -0.58]} scale={1.08} seed={301} barkMap={maps.barkColor} barkNormal={maps.barkNormal} active={active} />
          <ProceduralEucalyptus position={[2.12, 0.02, -1.32]} scale={0.92} seed={307} barkMap={maps.barkColor} barkNormal={maps.barkNormal} active={active} />

          {/* 2 Sculpted Australian Grass Trees (Xanthorrhoea) */}
          <ProceduralGrassTree position={[-1.92, 0.02, 1.24]} scale={1.05} seed={401} />
          <ProceduralGrassTree position={[1.82, 0.02, 1.32]} scale={0.86} seed={409} />

          {/* 3 Layered Australian Tree Ferns */}
          <ProceduralFern position={[-1.35, 0.02, 1.48]} scale={0.95} seed={501} />
          <ProceduralFern position={[1.76, 0.02, -0.82]} scale={1.05} seed={507} />
          <ProceduralFern position={[2.22, 0.02, 0.65]} scale={0.85} seed={513} />

          {/* Noise-Displaced Weathered Sydney Sandstone Boulders */}
          <mesh geometry={boulderGeoA} position={[-1.82, 0.16, -1.35]} castShadow receiveShadow>
            <meshStandardMaterial
              map={maps.sandstoneColor}
              bumpMap={maps.sandstoneBump}
              bumpScale={0.04}
              color="#9a8d7a"
              roughness={0.94}
            />
          </mesh>
          <mesh geometry={boulderGeoB} position={[2.02, 0.13, 0.42]} rotation={[0.2, 1.4, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={maps.sandstoneColor}
              bumpMap={maps.sandstoneBump}
              bumpScale={0.04}
              color="#867b6d"
              roughness={0.94}
            />
          </mesh>
        </group>
      )}

      {/* 3D Floating Callout Pin */}
      <Html position={[3.38, 0.16, 0]} center distanceFactor={13}>
        <button
          type="button"
          onClick={onSelect}
          className={`px-2.5 py-1 rounded-full text-[11px] font-medium border whitespace-nowrap transition shadow-lg ${
            active
              ? 'bg-[#D49B54] text-[#0E1310] border-[#D49B54] scale-105'
              : 'bg-[#0E1310]/85 text-[#EFECE4] border-[#EFECE4]/25 hover:border-[#D49B54]'
          }`}
        >
          0{index + 1} · {label}
        </button>
      </Html>
    </group>
  );
};

const PureCodeExplodedScene: React.FC<{
  lang: Lang;
  activeLayer: number;
  isolated: boolean;
  touring: boolean;
  explode: number;
  autoRotate: boolean;
  onSelectLayer: (id: number) => void;
  onStopTour: () => void;
}> = ({ lang, activeLayer, isolated, touring, explode, autoRotate, onSelectLayer, onStopTour }) => {
  const controlsRef = useRef<any>(null);
  const maps = useMemo(() => createProceduralPBRMaps(), []);
  useEffect(() => () => maps.dispose(), [maps]);

  const skyUniforms = useMemo(() => ({
    uTop: { value: new THREE.Color('#2c4452') },
    uMid: { value: new THREE.Color('#5f787d') },
    uHorizon: { value: new THREE.Color('#b9a78c') },
    uGround: { value: new THREE.Color('#1f2924') },
  }), []);

  return (
    <>
      <color attach="background" args={['#3b4f56']} />
      <fog attach="fog" args={['#7c8a86', 20, 52]} />

      {/* Luminous Architectural Cyclorama Sky Dome (zero black void, works 100% offline) */}
      <mesh scale={[60, 60, 60]}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `}
          fragmentShader={`
            uniform vec3 uTop;
            uniform vec3 uMid;
            uniform vec3 uHorizon;
            uniform vec3 uGround;
            varying vec3 vWorldPos;
            void main() {
              float h = normalize(vWorldPos).y;
              vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.3, max(0.0, h)));
              sky = mix(sky, uTop, smoothstep(0.28, 0.85, max(0.0, h)));
              vec3 col = mix(uGround, sky, smoothstep(-0.18, 0.04, h));
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>

      {/* Calibrated Studio IBL Fill Only (no competing second-sun per threejs-lighting-and-gi) */}
      <Environment resolution={256} frames={1} environmentIntensity={0.78}>
        <Lightformer form="rect" intensity={1.85} color="#eef4f7" position={[0, 11, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[18, 12, 1]} />
        <Lightformer form="ring" intensity={1.45} color="#9ad0f5" position={[-11, 5, -8]} target={[0, 0, 0]} scale={10} />
        <Lightformer form="rect" intensity={0.75} color="#7c6c56" position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[18, 18, 1]} />
      </Environment>

      <ambientLight intensity={0.34} color="#e7efe9" />
      <hemisphereLight args={['#e2eef5', '#4a3f32', 0.72]} />
      <directionalLight
        position={[9.5, 14.5, 8.5]}
        intensity={2.75}
        color="#fff1da"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={2}
        shadow-camera-far={26}
        shadow-camera-left={-5.8}
        shadow-camera-right={5.8}
        shadow-camera-top={5.8}
        shadow-camera-bottom={-5.8}
        shadow-bias={0}
        shadow-normalBias={0.018}
      />
      <directionalLight position={[-9, 7, -8]} intensity={0.42} color="#a6d0ec" />
      <pointLight position={[-5.5, 2.8, -4.8]} intensity={1.35} color="#e0aa62" distance={18} />

      {/* Architectural Exterior Ground Apron + Maquette Plinth + Distant Australian Ridge */}
      <group position={[0, -3.72, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
          <circleGeometry args={[36, 64]} />
          <meshStandardMaterial color="#2c3a32" roughness={0.94} metalness={0.02} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[5.55, 64]} />
          <meshStandardMaterial color="#222a25" roughness={0.78} metalness={0.14} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <ringGeometry args={[5.42, 5.5, 64]} />
          <meshBasicMaterial color="#D49B54" transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[8.8, 8.85, 64]} />
          <meshBasicMaterial color="#efece4" transparent opacity={0.18} />
        </mesh>
        {/* Distant low bushland hill silhouettes */}
        {Array.from({ length: 14 }).map((_, i) => {
          const ang = (i / 14) * Math.PI * 2;
          const dist = 21 + (i % 3) * 3.5;
          return (
            <mesh
              key={i}
              position={[Math.cos(ang) * dist, 1.3 + (i % 2) * 0.6, Math.sin(ang) * dist]}
              scale={[5.2, 2.2 + (i % 3) * 0.65, 3.8]}
            >
              <dodecahedronGeometry args={[1, 1]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#314239' : '#3a4c42'} roughness={0.98} />
            </mesh>
          );
        })}
      </group>

      <group position={[0, -0.15, 0]}>
        {!isolated && <DatumGuideRods explodeFactor={explode} />}
        {SITE_CONFIG.explodedLayers.map((layer) => (
          <ExplodedLayerMesh
            key={layer.id}
            index={layer.id}
            active={activeLayer === layer.id}
            isolated={isolated}
            explodeFactor={explode}
            label={layer[lang].short}
            maps={maps}
            onSelect={() => onSelectLayer(layer.id)}
          />
        ))}
      </group>

      <ContactShadows position={[0, -3.7, 0]} opacity={0.44} scale={18} blur={2.4} />
      <TourCameraRig activeLayer={activeLayer} explode={explode} isolated={isolated} touring={touring} controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enableDamping
        dampingFactor={0.07}
        autoRotate={autoRotate && !touring}
        autoRotateSpeed={0.62}
        minPolarAngle={0.42}
        maxPolarAngle={1.32}
        onStart={onStopTour}
      />
    </>
  );
};

interface Props {
  lang: Lang;
  standalone?: boolean;
}

/**
 * Pillar 2 (Style 2): Full-Viewport (100vh) Pure-Code Procedural 3D Exploded Engineering Showcase
 * - Zero .glb files, zero external texture fetches (Fable 5.2 pure-code procedural philosophy)
 * - In-memory Canvas PBR maps + InstancedMesh (540+ stones, 300+ eucalyptus leaves, 112+ grass blades) + GLSL water & fire
 * - Native passive scroll-driven explode inside a sticky 210svh track
 */
export const ExplodedLayers3D: React.FC<Props> = ({ lang, standalone = false }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeLayer, setActiveLayer] = useState(1);
  const [explode, setExplode] = useState(0.32);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isolated, setIsolated] = useState(false);
  const [touring, setTouring] = useState(false);

  const explodeRef = useRef(0.32);
  const manualOverrideRef = useRef(false);
  const lastScrollYRef = useRef(0);

  const updateExplode = (nextVal: number, syncLayer = true) => {
    const clamped = Math.max(0, Math.min(1, nextVal));
    explodeRef.current = clamped;
    setExplode(clamped);
    if (syncLayer) {
      setActiveLayer(Math.min(4, Math.floor(clamped * 4.999)));
    }
  };

  useEffect(() => {
    if (standalone) {
      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        manualOverrideRef.current = true;
        updateExplode(explodeRef.current + e.deltaY * 0.0008, true);
      };
      window.addEventListener('wheel', onWheel, { passive: false });
      return () => window.removeEventListener('wheel', onWheel);
    }

    const HEADER_H = 64;
    let rafId = 0;

    const syncFromScroll = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const currentY = window.scrollY;
      if (Math.abs(currentY - lastScrollYRef.current) > 12) {
        manualOverrideRef.current = false;
      }
      lastScrollYRef.current = currentY;
      if (manualOverrideRef.current) return;

      const rect = el.getBoundingClientRect();
      const viewportH = Math.max(1, (window.innerHeight || 800) - HEADER_H);
      const scrollableDistance = Math.max(1, el.offsetHeight - viewportH);
      const traveled = HEADER_H - rect.top;
      const progress = Math.max(0, Math.min(1, traveled / scrollableDistance));
      updateExplode(progress, true);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncFromScroll);
      }
    };

    lastScrollYRef.current = window.scrollY;
    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [standalone]);

  useEffect(() => {
    if (!touring) return;
    manualOverrideRef.current = true;
    updateExplode(0.88, false);
    const id = window.setInterval(() => {
      setActiveLayer((prev) => (prev + 1) % SITE_CONFIG.explodedLayers.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [touring]);

  const activeSpec = SITE_CONFIG.explodedLayers[activeLayer][lang];

  return (
    <section
      ref={sectionRef}
      id="engineering-layers"
      className={
        standalone
          ? 'relative w-full h-[100svh] overflow-hidden bg-[#090E0B]'
          : 'relative w-full h-[210svh] scroll-mt-16 border-b border-[#EFECE4]/12 bg-[#090E0B]'
      }
    >
      <div
        className={
          standalone
            ? 'relative w-full h-full overflow-hidden'
            : 'sticky top-16 w-full h-[calc(100svh-64px)] min-h-[600px] max-h-[1020px] overflow-hidden'
        }
      >
        {/* Full-Viewport Edge-to-Edge 3D Canvas */}
        <div className="absolute inset-0 w-full h-full">
          <Canvas
            shadows="percentage"
            dpr={[1, 2]}
            gl={{
              antialias: true,
              toneMapping: THREE.AgXToneMapping,
              toneMappingExposure: 1.1,
            }}
            camera={{ position: [8.3, 6.1, 8.5], fov: 35 }}
            style={{ touchAction: 'pan-y' }}
          >
            <PureCodeExplodedScene
              lang={lang}
              activeLayer={activeLayer}
              isolated={isolated}
              touring={touring}
              explode={explode}
              autoRotate={autoRotate}
              onSelectLayer={(idx) => { setTouring(false); setActiveLayer(idx); }}
              onStopTour={() => setTouring(false)}
            />
          </Canvas>
        </div>

        {/* Subtle Vignette Gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#162226]/72 via-[#162226]/28 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#162226]/72 via-[#162226]/24 to-transparent" />

        {/* Top Overlay */}
        <div className={`pointer-events-none absolute inset-x-0 top-0 z-20 px-5 sm:px-8 pb-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 ${standalone ? "pt-16 sm:pt-20" : "pt-5 sm:pt-8"}`}>
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-2 text-[11.5px] font-data-au text-[#D49B54]">
              <Layers className="w-3.5 h-3.5" />
              <span>
                {lang === 'en'
                  ? 'NSW 5-Tier Cutaway · Pure-Code Procedural PBR & GLSL'
                  : 'NSW 五层立体剖面 · 纯代码程序化 PBR 与 GLSL 渲染'}
              </span>
            </div>
            <h2 className="font-serif-au text-[32px] sm:text-[46px] leading-[1.05] text-[#EFECE4]">
              {lang === 'en' ? '3D Exploded Engineering' : '三维立体五层施工拆解'}
            </h2>
            <p className="text-[13.5px] sm:text-[14.5px] text-[#A9B2AA] leading-relaxed hidden sm:block">
              {lang === 'en'
                ? 'Zero external .glb assets: every sandstone paver, Blue Metal stone, corrugated Ag-pipe, louvered pavilion, and swaying eucalyptus canopy is synthesized in code.'
                : '零外部 .glb 模型依赖：每块砂岩铺装、蓝岩碎石、波纹盲管、炭烧木格栅凉亭与摇曳桉树均由纯代码程序化实时渲染。'}
            </p>
          </div>

          {/* Interactive Explode Controls */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 self-start">
            <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[#0E1310]/85 backdrop-blur-md border border-[#EFECE4]/15">
              <span className="text-[12px] text-[#A9B2AA]">
                {lang === 'en' ? 'Explode' : '拆解间距'}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(explode * 100)}
                onChange={(e) => {
                  manualOverrideRef.current = true;
                  updateExplode(Number(e.target.value) / 100, true);
                }}
                aria-label={lang === 'en' ? 'Explode separation distance' : '三维拆解间距'}
                className="w-24 sm:w-28 accent-[#D49B54] cursor-pointer"
              />
              <span className="font-data-au text-[12px] text-[#D49B54] w-9 text-right">
                {Math.round(explode * 100)}%
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                manualOverrideRef.current = true;
                updateExplode(explodeRef.current > 0.5 ? 0.0 : 1.0, true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0E1310]/85 backdrop-blur-md border border-[#EFECE4]/15 hover:border-[#D49B54] text-[12px] text-[#EFECE4] transition"
            >
              {explode > 0.5 ? <Minimize className="w-3.5 h-3.5 text-[#D49B54]" /> : <Maximize className="w-3.5 h-3.5 text-[#D49B54]" />}
              <span>
                {explode > 0.5
                  ? lang === 'en' ? 'Assemble' : '合拢'
                  : lang === 'en' ? 'Explode' : '展开'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsolated((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl backdrop-blur-md border text-[12px] transition ${
                isolated
                  ? 'bg-[#D49B54]/20 border-[#D49B54]/75 text-[#D49B54]'
                  : 'bg-[#0E1310]/85 border-[#EFECE4]/15 text-[#EFECE4] hover:border-[#D49B54]'
              }`}
            >
              <Focus className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Isolate' : '孤立单层'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!touring) {
                  setActiveLayer(0);
                  setIsolated(false);
                  setTouring(true);
                } else {
                  setTouring(false);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl backdrop-blur-md border text-[12px] transition ${
                touring
                  ? 'bg-[#D49B54] border-[#D49B54] text-[#0E1310] font-semibold'
                  : 'bg-[#0E1310]/85 border-[#EFECE4]/15 text-[#EFECE4] hover:border-[#D49B54]'
              }`}
            >
              {touring ? <Square className="w-3 h-3" /> : <Play className="w-3.5 h-3.5 text-[#D49B54]" />}
              <span>
                {touring
                  ? lang === 'en' ? 'Stop Tour' : '停止导览'
                  : lang === 'en' ? 'Guided Tour' : '自动导览'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl backdrop-blur-md border text-[12px] transition ${
                autoRotate
                  ? 'bg-[#D49B54]/15 border-[#D49B54]/60 text-[#D49B54]'
                  : 'bg-[#0E1310]/85 border-[#EFECE4]/15 text-[#A9B2AA]'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'en' ? 'Orbit' : '自转'}</span>
            </button>
          </div>
        </div>

        {/* Left Vertical Layer Selector Rail */}
        <div className="pointer-events-auto absolute left-5 sm:left-8 top-1/2 -translate-y-1/2 z-20 hidden md:flex flex-col gap-2">
          {[...SITE_CONFIG.explodedLayers].reverse().map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveLayer(l.id)}
              className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl text-left border backdrop-blur-md transition ${
                activeLayer === l.id
                  ? 'border-[#D49B54] bg-[#D49B54]/18 text-[#EFECE4]'
                  : 'border-[#EFECE4]/12 bg-[#0E1310]/75 text-[#A9B2AA] hover:border-[#EFECE4]/35 hover:text-[#EFECE4]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: l.color }}
              />
              <span className="font-data-au text-[11px] text-[#D49B54]">0{l.id + 1}</span>
              <span className="text-[12.5px] font-medium whitespace-nowrap">{l[lang].short}</span>
            </button>
          ))}
        </div>

        {/* Bottom Floating NSW Engineering Spec Card */}
        <div className="pointer-events-auto absolute inset-x-4 sm:inset-x-auto sm:right-8 bottom-5 sm:bottom-8 z-20 sm:w-[410px] rounded-2xl border border-[#EFECE4]/15 bg-[#0E1310]/88 backdrop-blur-xl p-5 sm:p-6 shadow-2xl space-y-4">
          <div className="flex md:hidden flex-wrap gap-1.5">
            {SITE_CONFIG.explodedLayers.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setActiveLayer(l.id)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium border transition ${
                  activeLayer === l.id
                    ? 'border-[#D49B54] bg-[#D49B54]/20 text-[#D49B54]'
                    : 'border-[#EFECE4]/15 bg-[#141B17] text-[#A9B2AA]'
                }`}
              >
                0{l.id + 1}
              </button>
            ))}
          </div>

          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-serif-au text-[24px] sm:text-[27px] leading-tight text-[#EFECE4]">
                {activeSpec.title}
              </h3>
              <div className="font-data-au text-[12px] text-[#D49B54] mt-1">{activeSpec.standard}</div>
            </div>
            <span className="font-data-au text-[11.5px] px-2.5 py-1 rounded-md bg-[#141B17] border border-[#EFECE4]/12 text-[#A9B2AA] shrink-0">
              {activeSpec.depth}
            </span>
          </div>

          <p className="text-[13.5px] text-[#B8C0B9] leading-relaxed">{activeSpec.desc}</p>

          <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-[#EFECE4]/10 text-[12.5px]">
            <div>
              <dt className="text-[11px] text-[#8E9890]">
                {lang === 'en' ? 'Primary Spec' : '核心施工标准'}
              </dt>
              <dd className="text-[#EFECE4] font-medium mt-0.5">{activeSpec.material}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#8E9890]">
                {lang === 'en' ? 'Inspection' : '验收与质保'}
              </dt>
              <dd className="text-[#EFECE4] font-medium mt-0.5">{activeSpec.warranty}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};
