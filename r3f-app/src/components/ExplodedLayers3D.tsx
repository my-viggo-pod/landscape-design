import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { SITE_CONFIG, type Lang } from '../config/site.config';

interface LayerMeshProps {
  index: number;
  active: boolean;
  explodeFactor: number;
  label: string;
  onSelect: () => void;
}

const ExplodedLayerMesh: React.FC<LayerMeshProps> = ({
  index,
  active,
  explodeFactor,
  label,
  onSelect,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const spec = SITE_CONFIG.explodedLayers[index];

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const baseY = (index - 2) * (0.48 + explodeFactor * 0.92);
    const liftY = active ? baseY + 0.16 : baseY;
    groupRef.current.position.y += (liftY - groupRef.current.position.y) * Math.min(1, delta * 8);
  });

  const emissive = active ? '#D49B54' : '#000000';
  const emissiveIntensity = active ? 0.35 : 0;

  return (
    <group
      ref={groupRef}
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
      {/* Layer 0: Earthworks Sub-base */}
      {index === 0 && (
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5.4, 0.42, 4.2]} />
          <meshStandardMaterial color={spec.color} roughness={0.92} emissive={emissive} emissiveIntensity={emissiveIntensity} />
        </mesh>
      )}

      {/* Layer 1: NSW 100mm Ag-Pipe + 20mm Blue Metal Drainage */}
      {index === 1 && (
        <group>
          <mesh receiveShadow>
            <boxGeometry args={[5.2, 0.24, 4.0]} />
            <meshStandardMaterial color="#343d42" roughness={0.95} transparent opacity={0.85} emissive={emissive} emissiveIntensity={emissiveIntensity} />
          </mesh>
          {[-1.3, 0, 1.3].map((z) => (
            <mesh key={z} position={[0, 0.06, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.11, 0.11, 4.9, 14]} />
              <meshStandardMaterial color="#5DA0D6" roughness={0.45} metalness={0.2} emissive={emissive} emissiveIntensity={emissiveIntensity} />
            </mesh>
          ))}
        </group>
      )}

      {/* Layer 2: 40mm Honed Sydney Sandstone + Plunge Pool Cutout */}
      {index === 2 && (
        <group>
          <mesh receiveShadow>
            <boxGeometry args={[5.2, 0.18, 4.0]} />
            <meshStandardMaterial color="#CAB898" roughness={0.7} emissive={emissive} emissiveIntensity={emissiveIntensity} />
          </mesh>
          <mesh position={[1.1, 0.1, 0.2]}>
            <boxGeometry args={[2.1, 0.06, 2.6]} />
            <meshStandardMaterial color="#1f6375" roughness={0.2} metalness={0.15} />
          </mesh>
        </group>
      )}

      {/* Layer 3: Charred Timber Pavilion & 2700K Lighting */}
      {index === 3 && (
        <group>
          <mesh position={[-1.0, 0.95, -0.5]}>
            <boxGeometry args={[2.8, 0.14, 2.2]} />
            <meshStandardMaterial color="#1B1917" roughness={0.82} emissive={emissive} emissiveIntensity={emissiveIntensity} />
          </mesh>
          {[
            [-2.25, -1.45],
            [0.25, -1.45],
            [-2.25, 0.45],
            [0.25, 0.45],
          ].map(([x, z]) => (
            <mesh key={`${x}-${z}`} position={[x, 0.46, z]}>
              <boxGeometry args={[0.12, 0.95, 0.12]} />
              <meshStandardMaterial color="#1F1D1B" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0.4, 0.14, 1.1]}>
            <boxGeometry args={[0.75, 0.24, 0.75]} />
            <meshStandardMaterial color="#D49B54" emissive="#D49B54" emissiveIntensity={0.75} />
          </mesh>
        </group>
      )}

      {/* Layer 4: Australian Native Eucalyptus Canopy & Grass Trees */}
      {index === 4 && (
        <group>
          {[
            [-2.0, 0.55, 1.2, 0.55],
            [2.1, 0.75, -1.3, 0.7],
            [-1.9, 0.85, -1.4, 0.65],
            [1.9, 0.45, 1.4, 0.42],
          ].map(([x, y, z, r]) => (
            <group key={`${x}-${z}`} position={[x, 0, z]}>
              <mesh position={[0, y * 0.45, 0]}>
                <cylinderGeometry args={[0.06, 0.09, y, 8]} />
                <meshStandardMaterial color="#4f463e" />
              </mesh>
              <mesh position={[0, y, 0]}>
                <dodecahedronGeometry args={[r, 1]} />
                <meshStandardMaterial color="#3c5a46" roughness={0.85} emissive={emissive} emissiveIntensity={emissiveIntensity} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Leader Pin Callout */}
      <Html position={[3.05, 0.1, 0]} center distanceFactor={11}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className={`whitespace-nowrap px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${
            active
              ? 'bg-[#D49B54] text-[#0E1310] border-[#D49B54]'
              : 'bg-[#0E1310]/85 text-[#EFECE4]/85 border-[#EFECE4]/20 hover:border-[#D49B54]'
          }`}
        >
          0{index + 1} · {label}
        </button>
      </Html>
    </group>
  );
};

interface Props {
  lang: Lang;
}

/**
 * Pillar 2: Scroll-Driven 3D Isometric Exploded Engineering View
 * (inspired by cnyaos/switch-exploded-threejs)
 */
export const ExplodedLayers3D: React.FC<Props> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeLayer, setActiveLayer] = useState(1);
  const [explode, setExplode] = useState(0.65);
  const [manualOverride, setManualOverride] = useState(false);

  useEffect(() => {
    if (manualOverride) return;
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh - rect.top) / (vh + rect.height * 0.55);
      setExplode(Math.max(0.08, Math.min(1, raw)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [manualOverride]);

  const activeSpec = SITE_CONFIG.explodedLayers[activeLayer][lang];

  return (
    <section ref={sectionRef} id="engineering-layers" className="py-16 sm:py-24 border-b border-[#EFECE4]/10 bg-[#101613]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-serif-au text-[36px] sm:text-[50px] leading-[1.06] text-[#EFECE4]">
              {lang === 'en' ? '3D Exploded NSW Construction' : '三维立体五层 NSW 施工拆解'}
            </h2>
            <p className="text-[15px] text-[#A9B2AA] leading-relaxed">
              {lang === 'en'
                ? 'Scroll or drag the explode control to separate all five structural layers. Click any 3D tier to inspect its NSW engineering specification.'
                : '上下滚动页面或拖动展开条，实时拆解地下五层结构；点击任意三维结构层查看 NSW 工程规范。'}
            </p>
          </div>

          {/* Explode Scrubber */}
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#141B17] border border-[#EFECE4]/15 shrink-0">
            <span className="text-[12.5px] text-[#A9B2AA]">
              {lang === 'en' ? 'Explode' : '拆解间距'}
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(explode * 100)}
              onChange={(e) => {
                setManualOverride(true);
                setExplode(Number(e.target.value) / 100);
              }}
              aria-label={lang === 'en' ? 'Explode separation distance' : '三维拆解间距'}
              className="w-28 accent-[#D49B54] cursor-pointer"
            />
            <span className="font-data-au text-[12px] text-[#D49B54] w-9 text-right">
              {Math.round(explode * 100)}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive 3D Isometric Exploded Canvas */}
          <div className="lg:col-span-7 h-[380px] sm:h-[460px] rounded-2xl overflow-hidden border border-[#EFECE4]/12 bg-[#0B100D] relative">
            <Canvas shadows camera={{ position: [7.5, 6.2, 7.5], fov: 36 }}>
              <color attach="background" args={['#0B100D']} />
              <ambientLight intensity={0.65} />
              <directionalLight position={[8, 12, 6]} intensity={1.45} castShadow />
              <pointLight position={[-6, 4, -4]} intensity={0.7} color="#D49B54" />
              <group position={[-0.6, 0, 0]}>
                {SITE_CONFIG.explodedLayers.map((layer) => (
                  <ExplodedLayerMesh
                    key={layer.id}
                    index={layer.id}
                    active={activeLayer === layer.id}
                    explodeFactor={explode}
                    label={layer[lang].short}
                    onSelect={() => setActiveLayer(layer.id)}
                  />
                ))}
              </group>
              <OrbitControls enableZoom={false} minPolarAngle={0.45} maxPolarAngle={1.35} />
            </Canvas>
          </div>

          {/* Right: NSW Engineering Spec Panel + Quick Pills */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#EFECE4]/12 bg-[#141B17] p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {SITE_CONFIG.explodedLayers.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setActiveLayer(l.id)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition ${
                      activeLayer === l.id
                        ? 'border-[#D49B54] bg-[#D49B54]/15 text-[#D49B54]'
                        : 'border-[#EFECE4]/15 bg-[#0E1310] text-[#A9B2AA] hover:text-[#EFECE4]'
                    }`}
                  >
                    0{l.id + 1} · {l[lang].short}
                  </button>
                ))}
              </div>

              <div className="flex items-start justify-between gap-3 pt-2">
                <div>
                  <h3 className="font-serif-au text-[28px] leading-tight text-[#EFECE4]">
                    {activeSpec.title}
                  </h3>
                  <div className="font-data-au text-[12.5px] text-[#D49B54] mt-1">
                    {activeSpec.standard}
                  </div>
                </div>
                <span className="font-data-au text-[12px] px-2.5 py-1 rounded bg-[#0E1310] border border-[#EFECE4]/10 text-[#A9B2AA] shrink-0">
                  {activeSpec.depth}
                </span>
              </div>

              <p className="text-[14.5px] text-[#A9B2AA] leading-relaxed">{activeSpec.desc}</p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EFECE4]/10 text-[13.5px]">
              <div>
                <dt className="text-[12px] text-[#A9B2AA]">
                  {lang === 'en' ? 'Primary Specification' : '核心施工标准'}
                </dt>
                <dd className="text-[#EFECE4] font-medium mt-1">{activeSpec.material}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#A9B2AA]">
                  {lang === 'en' ? 'Inspection & Coverage' : '验收与质保范围'}
                </dt>
                <dd className="text-[#EFECE4] font-medium mt-1">{activeSpec.warranty}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};
