import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls, PerformanceMonitor, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { X, Sun, Moon, Image as ImageIcon, Box } from 'lucide-react';
import type { Lang, LightingMode, ProjectCase } from '../config/site.config';

/* Error boundary so missing local .glb files or offline HDRIs gracefully fall back */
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
  bgHex: string;
  keyColor: string;
  keyIntensity: number;
  ambientIntensity: number;
  sunPos: [number, number, number];
  fixturesOn: boolean;
  warmth: number;
}

/**
 * Computes continuous lighting & sun arc for 06:00–22:00.
 * Automatically activates 2700K garden fixtures & firepit at 17:30 (17.5).
 */
function computeDayNight(hour: number): DayNightState {
  const h = Math.max(6, Math.min(22, hour));
  const fixturesOn = h >= 17.5;
  // Normalize daylight arc from 06:00 (0) to 18:30 (1)
  const dayT = Math.max(0, Math.min(1, (h - 6) / 12.5));
  const angle = dayT * Math.PI;
  const sunX = Math.cos(angle) * -14;
  const sunY = Math.max(2.2, Math.sin(angle) * 16);
  const sunZ = 8;

  const bg = new THREE.Color();
  const key = new THREE.Color();

  if (h < 8) {
    const t = (h - 6) / 2;
    bg.lerpColors(new THREE.Color('#273242'), new THREE.Color('#6f8fa8'), t);
    key.lerpColors(new THREE.Color('#ffb570'), new THREE.Color('#fff5e0'), t);
    return { bgHex: '#' + bg.getHexString(), keyColor: '#' + key.getHexString(), keyIntensity: 0.9 + t * 1.1, ambientIntensity: 0.45 + t * 0.25, sunPos: [sunX, sunY, sunZ], fixturesOn, warmth: 0.65 - t * 0.4 };
  }
  if (h < 16) {
    return { bgHex: '#6f8fa8', keyColor: '#fff8ec', keyIntensity: 2.15, ambientIntensity: 0.72, sunPos: [sunX, sunY, sunZ], fixturesOn, warmth: 0.1 };
  }
  if (h < 17.5) {
    const t = (h - 16) / 1.5;
    bg.lerpColors(new THREE.Color('#6f8fa8'), new THREE.Color('#5a3928'), t);
    key.lerpColors(new THREE.Color('#fff8ec'), new THREE.Color('#ff9d47'), t);
    return { bgHex: '#' + bg.getHexString(), keyColor: '#' + key.getHexString(), keyIntensity: 2.15 - t * 0.6, ambientIntensity: 0.7 - t * 0.25, sunPos: [sunX, sunY, sunZ], fixturesOn, warmth: 0.1 + t * 0.65 };
  }
  // 17:30–22:00 Twilight into Night (2700K fixtures ON)
  const t = Math.min(1, (h - 17.5) / 3.0);
  bg.lerpColors(new THREE.Color('#3b2b28'), new THREE.Color('#0a1012'), t);
  key.lerpColors(new THREE.Color('#ffa858'), new THREE.Color('#4a668a'), t);
  return { bgHex: '#' + bg.getHexString(), keyColor: '#' + key.getHexString(), keyIntensity: 1.35 - t * 0.75, ambientIntensity: 0.42 - t * 0.14, sunPos: [sunX, Math.max(3.5, sunY), sunZ], fixturesOn: true, warmth: 1.0 };
}

function formatHour(hour: number): string {
  const hh = Math.floor(hour);
  const mm = Math.round((hour - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm === 60 ? 0 : mm).padStart(2, '0')}`;
}

/* Pure-code procedural architectural fallback (lightweight base water material — no reflection/caustics shaders) */
const ProceduralGarden: React.FC<{
  projectId: ProjectCase['id'];
  warmth: number;
  fixturesOn: boolean;
}> = ({ projectId, warmth, fixturesOn }) => {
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
        {/* Step lights auto-activate at 17:30 */}
        {[0, 1, 2].map((i) => (
          <mesh key={`lamp-${i}`} position={[-3.2 + i * 3.2, 0.92 + i * 0.86, 2.0 - i * 1.95]}>
            <boxGeometry args={[0.35, 0.06, 0.08]} />
            <meshStandardMaterial
              color={fixturesOn ? '#ffca7a' : '#4a4640'}
              emissive={fixturesOn ? '#ff9f43' : '#000000'}
              emissiveIntensity={fixturesOn ? 2.2 : 0}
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
        {/* Lightweight base water material (no reflection/caustics shader) */}
        <mesh position={[0, 0.43, 0.85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[7.2, 4.0]} />
          <meshStandardMaterial color="#246e7e" roughness={0.22} metalness={0.08} transparent opacity={0.94} />
        </mesh>
        {[-1.7, 1.7].map((x) => (
          <mesh key={x} position={[x, 0.56, -2.5]} castShadow>
            <boxGeometry args={[1.15, 0.32, 2.2]} />
            <meshStandardMaterial color="#DFD8CB" roughness={0.8} />
          </mesh>
        ))}
        {/* Poolside 2700K bollard lights */}
        {[-3.9, 3.9].map((x) => (
          <mesh key={`bollard-${x}`} position={[x, 0.65, 2.4]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 0.55, 10]} />
            <meshStandardMaterial
              color={fixturesOn ? '#ffd08a' : '#3d3c3a'}
              emissive={fixturesOn ? '#ff9f43' : '#000000'}
              emissiveIntensity={fixturesOn ? 1.8 : 0}
            />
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
      {/* Concealed 2700K pavilion strip light (auto-on at 17:30) */}
      <mesh position={[-0.8, 3.31, 0.25]}>
        <boxGeometry args={[6.6, 0.05, 0.08]} />
        <meshStandardMaterial
          color={fixturesOn ? '#ffd592' : '#2e2b27'}
          emissive={fixturesOn ? '#ffa242' : '#000000'}
          emissiveIntensity={fixturesOn ? 2.4 : 0}
        />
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
      <mesh position={[0.6, 0.62, 1.85]} castShadow>
        <boxGeometry args={[1.7, 0.45, 1.7]} />
        <meshStandardMaterial color="#303332" roughness={0.85} />
      </mesh>
      {/* Firepit flame auto-activates at 17:30 */}
      {fixturesOn && (
        <mesh position={[0.6, 1.32, 1.85]}>
          <coneGeometry args={[0.48, 1.25, 12, 6, true]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            uniforms={uniforms}
            vertexShader={`varying vec2 vUv; uniform float uTime; void main(){ vUv=uv; vec3 p=position; p.x+=sin(uTime*6.0+p.y*5.0)*0.07*uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`}
            fragmentShader={`varying vec2 vUv; uniform float uTime; uniform float uWarmth; void main(){ float g=smoothstep(0.0,0.65,1.0-abs(vUv.x-0.5)*2.0)*smoothstep(1.0,0.08,vUv.y); float f=0.84+0.16*sin(uTime*10.0+vUv.y*12.0); vec3 c=mix(vec3(0.95,0.42,0.12),vec3(1.0,0.84,0.45),vUv.y*0.65); gl_FragColor=vec4(c*f*(0.75+0.45*uWarmth),g*0.92); }`}
          />
        </mesh>
      )}
      {/* Lightweight base dark reflection pool (no reflection/caustics shader) */}
      <mesh position={[4.1, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.2, 7.6]} />
        <meshStandardMaterial color="#162326" roughness={0.18} metalness={0.12} transparent opacity={0.95} />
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
 * Pillar 3 (ADR-0003 Accepted): Fullscreen React Three Fiber + Drei 3D Showroom
 * - Continuous 06:00–22:00 day/night timeline (auto-enables 2700K fixtures at 17:30)
 * - Lightweight base water materials (no water reflection or caustics shaders)
 * - Optional useGLTF .glb hot-swap with pure-code procedural fallback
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
  const [timeOfDay, setTimeOfDay] = useState(18.5); // Default 18:30 twilight (2700K ON)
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
      onWheel={(e) => e.stopPropagation()} className="fixed inset-0 z-50 bg-[#0A0E0C] overflow-hidden overscroll-contain"
    >
      {/* Fullscreen Viewport */}
      <div className="absolute inset-0 w-full h-full">
        {viewMode === '3d' ? (
          <Canvas shadows dpr={[1, 2]} camera={{ position: [9.5, 6.2, 10.5], fov: 42 }}>
            <color attach="background" args={[dayNight.bgHex]} />
            <fog attach="fog" args={[dayNight.bgHex, 16, 44]} />
            <ambientLight intensity={dayNight.ambientIntensity} />
            <directionalLight
              position={dayNight.sunPos}
              intensity={dayNight.keyIntensity}
              color={dayNight.keyColor}
              castShadow
            />
            {dayNight.fixturesOn && (
              <>
                <pointLight position={[0.6, 1.5, 1.85]} intensity={3.2} color="#ff9b42" distance={14} />
                <pointLight position={[-0.8, 3.1, 0.0]} intensity={2.1} color="#ffc27a" distance={12} />
              </>
            )}

            <PerformanceMonitor onDecline={() => setViewMode('photo')} />

            <Suspense fallback={null}>
              <GlbErrorBoundary fallback={null}>
                <Environment preset={dayNight.fixturesOn ? 'night' : 'sunset'} />
              </GlbErrorBoundary>
              {glbAvailable ? (
                <GlbErrorBoundary
                  fallback={
                    <ProceduralGarden
                      projectId={project.id}
                      warmth={dayNight.warmth}
                      fixturesOn={dayNight.fixturesOn}
                    />
                  }
                >
                  <ExternalGlbModel url={project.glbUrl} />
                </GlbErrorBoundary>
              ) : (
                <ProceduralGarden
                  projectId={project.id}
                  warmth={dayNight.warmth}
                  fixturesOn={dayNight.fixturesOn}
                />
              )}
              <ContactShadows position={[0, 0.02, 0]} opacity={0.45} scale={24} blur={2} />
            </Suspense>

            {/* 3D Spatial Hotspot Bubbles */}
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

      {/* Top Left Controls */}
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
          className="w-10 h-10 rounded-lg border border-[#EFECE4]/25 bg-[#0E1310]/80 hover:bg-[#EFECE4] hover:text-[#0E1310] flex items-center justify-center text-[#EFECE4] transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Metadata + 06:00–22:00 Day/Night Timeline */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-8 bg-gradient-to-t from-black/80 via-black/45 to-transparent flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="pointer-events-none">
          <div className="font-serif-au text-[26px] sm:text-[34px] text-[#EFECE4] leading-tight">
            {copy.title}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 mt-1 text-[13px] text-[#EFECE4]/85">
            <span>{copy.location}</span>
            <span className="font-data-au text-[#D49B54]">{copy.budget}</span>
            <span className="font-data-au">{copy.duration}</span>
          </div>
        </div>

        {/* Continuous 06:00–22:00 Timeline Slider (auto-on 2700K at 17:30) */}
        {viewMode === '3d' && (
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#0E1310]/85 border border-[#EFECE4]/20 backdrop-blur-md">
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
                  : 'border-[#EFECE4]/15 text-[#A9B2AA]'
              }`}
            >
              {dayNight.fixturesOn
                ? lang === 'en' ? '2700K ON' : '2700K 已亮'
                : lang === 'en' ? 'Daylight' : '自然日光'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
