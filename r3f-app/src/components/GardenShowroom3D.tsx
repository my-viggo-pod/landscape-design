import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls, PerformanceMonitor, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { X, Sun, Image as ImageIcon, Box } from 'lucide-react';
import type { Lang, LightingMode, ProjectCase } from '../config/site.config';

/* Error boundary so missing local .glb files gracefully fall back to procedural GLSL architecture */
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

/* Procedural Architectural + Custom GLSL Fallback Scenes (active until user drops .glb into public/models/) */
const ProceduralGarden: React.FC<{ projectId: ProjectCase['id']; warmth: number }> = ({
  projectId,
  warmth,
}) => {
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uWarmth: { value: warmth } }),
    []
  );
  useEffect(() => {
    uniforms.uWarmth.value = warmth;
  }, [warmth, uniforms]);

  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.08);
  });

  if (projectId === 'mosman') {
    return (
      <group>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.45 + i * 0.86, 2.8 - i * 1.95]} castShadow receiveShadow>
            <boxGeometry args={[11 - i * 0.6, 0.9, 2.0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#9C4E2E' : '#8B8D89'}
              roughness={i % 2 === 0 ? 0.82 : 0.72}
              metalness={i % 2 === 0 ? 0.25 : 0.05}
            />
          </mesh>
        ))}
        {Array.from({ length: 14 }).map((_, i) => {
          const row = i % 4;
          return (
            <mesh key={i} position={[-4.2 + ((i * 0.68) % 8.4), 1.15 + row * 0.86, 2.6 - row * 1.95]}>
              <coneGeometry args={[0.38, 1.3, 7]} />
              <shaderMaterial
                uniforms={uniforms}
                vertexShader={`uniform float uTime; varying vec2 vUv; void main(){ vUv=uv; vec3 p=position; p.x+=sin(uTime*1.9+p.x*1.4+p.z)*0.14*max(0.0,p.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`}
                fragmentShader={`varying vec2 vUv; void main(){ gl_FragColor=vec4(mix(vec3(0.18,0.28,0.21),vec3(0.42,0.54,0.38),vUv.y),1.0); }`}
              />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (projectId === 'bondi') {
    return (
      <group>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[11.2, 0.4, 8.6]} />
          <meshStandardMaterial color="#CAB99B" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.43, 0.85]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.2, 4.0, 28, 16]} />
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={`varying vec2 vUv; uniform float uTime; void main(){ vUv=uv; vec3 p=position; p.z+=sin(p.x*2.2+uTime*2.0)*0.05+cos(p.y*2.6+uTime*1.6)*0.04; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`}
            fragmentShader={`varying vec2 vUv; uniform float uTime; uniform float uWarmth; void main(){ float c1=sin(vUv.x*16.0+uTime*1.5)*cos(vUv.y*14.0-uTime*1.2); float ca=smoothstep(0.2,0.9,abs(c1)); vec3 deep=vec3(0.11,0.36,0.44); vec3 lit=mix(vec3(0.45,0.84,0.90),vec3(0.95,0.78,0.56),uWarmth*0.35); gl_FragColor=vec4(mix(deep,lit,ca*0.48),0.96); }`}
          />
        </mesh>
        {[-1.7, 1.7].map((x) => (
          <mesh key={x} position={[x, 0.56, -2.5]} castShadow>
            <boxGeometry args={[1.15, 0.32, 2.2]} />
            <meshStandardMaterial color="#DFD8CB" roughness={0.8} />
          </mesh>
        ))}
      </group>
    );
  }

  // Red Hill default
  return (
    <group>
      <mesh position={[0, 0.21, 0]} receiveShadow>
        <boxGeometry args={[11.4, 0.42, 8.6]} />
        <meshStandardMaterial color="#262928" roughness={0.74} />
      </mesh>
      <mesh position={[-0.8, 3.45, -1.7]} castShadow>
        <boxGeometry args={[7.2, 0.24, 4.1]} />
        <meshStandardMaterial color="#171513" roughness={0.85} />
      </mesh>
      {[
        [-4.2, -3.55],
        [2.6, -3.55],
        [-4.2, 0.15],
        [2.6, 0.15],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 1.82, z]} castShadow>
          <boxGeometry args={[0.22, 3.25, 0.22]} />
          <meshStandardMaterial color="#171513" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0.6, 0.62, 1.85]}>
        <boxGeometry args={[1.7, 0.45, 1.7]} />
        <meshStandardMaterial color="#303332" roughness={0.85} />
      </mesh>
      <mesh position={[0.6, 1.32, 1.85]}>
        <coneGeometry args={[0.48, 1.25, 12, 6, true]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={`varying vec2 vUv; uniform float uTime; void main(){ vUv=uv; vec3 p=position; p.x+=sin(uTime*6.0+p.y*5.0)*0.07*uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`}
          fragmentShader={`varying vec2 vUv; uniform float uTime; uniform float uWarmth; void main(){ float g=smoothstep(0.0,0.65,1.0-abs(vUv.x-0.5)*2.0)*smoothstep(1.0,0.08,vUv.y); float f=0.84+0.16*sin(uTime*10.0+vUv.y*12.0); vec3 c=mix(vec3(0.95,0.42,0.12),vec3(1.0,0.84,0.45),vUv.y*0.65); gl_FragColor=vec4(c*f*(0.65+0.55*uWarmth),g*0.92); }`}
        />
      </mesh>
      <mesh position={[4.1, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 7.6]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`varying vec2 vUv; uniform float uTime; uniform float uWarmth; void main(){ float r=sin(vUv.y*22.0-uTime*1.6)*0.5+0.5; vec3 b=vec3(0.05,0.08,0.09); vec3 a=vec3(0.82,0.52,0.22)*uWarmth*0.26*smoothstep(0.2,0.9,r); gl_FragColor=vec4(b+a,0.95); }`}
        />
      </mesh>
    </group>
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

/**
 * Pillar 3: Fullscreen React Three Fiber + Drei 3D Garden Showroom
 * - <Environment> HDRI lighting synced to 6-state lighting cycler
 * - <OrbitControls> with maxPolarAngle preventing underground camera clipping
 * - <Html> 3D spatial hotspot bubbles pinned directly onto pool / pavilion / firepit
 * - Automatic useGLTF .glb loader (drops into public/models/*.glb) with procedural GLSL fallback
 * - <PerformanceMonitor> automatic fallback if sustained FPS drops on low-end mobile
 */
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
  const [activePin, setActivePin] = useState<number | null>(0);
  const [glbAvailable, setGlbAvailable] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Check if user dropped a real .glb asset into public/models/
  useEffect(() => {
    if (!open) return;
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
      className="fixed inset-0 z-50 bg-[#0A0E0C] overflow-hidden"
    >
      {/* Fullscreen Viewport */}
      <div className="absolute inset-0 w-full h-full">
        {viewMode === '3d' ? (
          <Canvas shadows dpr={[1, 2]} camera={{ position: [9.5, 6.2, 10.5], fov: 42 }}>
            <color attach="background" args={[lighting.bgHex]} />
            <fog attach="fog" args={[lighting.bgHex, 16, 42]} />
            <ambientLight intensity={0.65} />
            <directionalLight
              position={[11, 15, 9]}
              intensity={lighting.keyIntensity}
              color={lighting.keyColor}
              castShadow
            />
            <pointLight position={[0.6, 1.5, 1.8]} intensity={1.2 + lighting.warmth * 2.2} color="#ff9b42" />

            <PerformanceMonitor onDecline={() => setViewMode('photo')} />

            <Suspense fallback={null}>
              <GlbErrorBoundary fallback={null}><Environment preset={lighting.envPreset} /></GlbErrorBoundary>
              {glbAvailable ? (
                <GlbErrorBoundary fallback={<ProceduralGarden projectId={project.id} warmth={lighting.warmth} />}>
                  <ExternalGlbModel url={project.glbUrl} />
                </GlbErrorBoundary>
              ) : (
                <ProceduralGarden projectId={project.id} warmth={lighting.warmth} />
              )}
              <ContactShadows position={[0, 0.02, 0]} opacity={0.45} scale={24} blur={2} />
            </Suspense>

            {/* 3D Spatial Hotspot Bubbles (<Html>) */}
            {copy.hotspots.map((spot, idx) => (
              <Html key={spot.label} position={spot.pos} center distanceFactor={14}>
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

            <OrbitControls
              enableDamping
              dampingFactor={0.07}
              minDistance={7}
              maxDistance={22}
              maxPolarAngle={Math.PI / 2 - 0.06}
            />
          </Canvas>
        ) : (
          <img
            src={project.image}
            alt={copy.title}
            className={`w-full h-full object-cover ${lighting.filterClass}`}
          />
        )}
      </div>

      {/* Top Controls */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setViewMode(viewMode === '3d' ? 'photo' : '3d')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E1310]/80 hover:bg-[#0E1310] border border-[#D49B54]/65 text-[12.5px] font-medium text-[#D49B54] transition"
        >
          {viewMode === '3d' ? <ImageIcon className="w-3.5 h-3.5" /> : <Box className="w-3.5 h-3.5" />}
          <span>
            {viewMode === '3d'
              ? lang === 'en' ? 'Photo' : '静态照片'
              : lang === 'en' ? '3D Live' : '3D 实景'}
          </span>
        </button>
      </div>

      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onCycleLighting}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0E1310]/80 hover:bg-[#0E1310] border border-[#EFECE4]/25 hover:border-[#D49B54]/70 text-[12.5px] font-medium text-[#EFECE4] transition"
        >
          <Sun className="w-3.5 h-3.5 text-[#D49B54]" />
          <span>{lighting[lang]}</span>
          <span className="font-data-au text-[11px] text-[#D49B54]">
            {lightingIndex + 1}/{lightingCount}
          </span>
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'en' ? 'Close fullscreen' : '关闭全屏'}
          className="w-10 h-10 rounded-lg border border-[#EFECE4]/25 bg-[#0E1310]/80 hover:bg-[#EFECE4] hover:text-[#0E1310] flex items-center justify-center text-[#EFECE4] transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Metadata */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 sm:p-8 bg-gradient-to-t from-black/75 to-transparent flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="font-serif-au text-[26px] sm:text-[34px] text-[#EFECE4] leading-tight">
            {copy.title}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 mt-1 text-[13px] text-[#EFECE4]/85">
            <span>{copy.location}</span>
            <span className="font-data-au text-[#D49B54]">{copy.budget}</span>
            <span className="font-data-au">{copy.duration}</span>
          </div>
        </div>
        <span className="text-[12px] text-[#EFECE4]/70 hidden sm:inline">
          {lang === 'en' ? 'Drag to orbit · Click pins · Esc to close' : '拖拽旋转 · 点击气泡查看材质 · Esc 退出'}
        </span>
      </div>
    </div>
  );
};
