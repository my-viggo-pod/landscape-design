import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Sun, Box } from 'lucide-react';
import type { Lang, LightingMode, ProjectCase } from '../config/site.config';

interface Props {
  project: ProjectCase;
  lang: Lang;
  lighting: LightingMode;
  lightingIndex: number;
  lightingCount: number;
  onCycleLighting: () => void;
  onEnter3D: () => void;
}

/**
 * Pillar 1: 2.5D Multi-Plane Depth Parallax Stage (inspired by threejs-parallax-skill)
 * - Renders 5 depth-separated planes (backdrop, far canopy, architecture, water/hearth, foreground atmosphere)
 * - Driven by smooth pointer parallax on desktop and device orientation on mobile
 * - Automatically uses project.parallaxLayers[] transparent PNGs when provided (from ZoeDepth/SAM)
 * - Clicking the stage or "3D Live" launches the full-screen R3F 3D Showroom
 */
export const ParallaxHeroStage: React.FC<Props> = ({
  project,
  lang,
  lighting,
  lightingIndex,
  lightingCount,
  onCycleLighting,
  onEnter3D,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const targetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setOffset((prev) => ({
        x: prev.x + (targetRef.current.x - prev.x) * 0.08,
        y: prev.y + (targetRef.current.y - prev.y) * 0.08,
      }));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onGyro = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      targetRef.current = {
        x: Math.max(-1, Math.min(1, e.gamma / 28)),
        y: Math.max(-1, Math.min(1, (e.beta - 45) / 28)),
      };
    };
    window.addEventListener('deviceorientation', onGyro);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('deviceorientation', onGyro);
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current = { x: nx, y: ny };
  };

  const handleLeave = () => {
    targetRef.current = { x: 0, y: 0 };
  };

  const copy = project[lang];
  const hasCustomSlices = Array.isArray(project.parallaxLayers) && project.parallaxLayers.length >= 3;

  return (
    <div className="rounded-2xl overflow-hidden border border-[#EFECE4]/12 bg-[#141B17]">
      <div
        ref={containerRef}
        role="button"
        tabIndex={0}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={onEnter3D}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEnter3D();
          }
        }}
        aria-label={lang === 'en' ? 'Open interactive 3D walkthrough' : '进入全屏 3D 实景漫游'}
        className="group relative h-[280px] sm:h-[400px] lg:h-[480px] overflow-hidden cursor-zoom-in select-none"
        style={{ perspective: '1000px' }}
      >
        {/* Multi-plane 2.5D Parallax Stack */}
        {hasCustomSlices ? (
          project.parallaxLayers!.map((src, idx) => {
            const depth = (idx + 1) * 7;
            return (
              <img
                key={src}
                src={src}
                alt={copy.title}
                className={`absolute inset-0 w-full h-full object-cover transition-[filter] duration-500 ${lighting.filterClass}`}
                style={{
                  transform: `translate3d(${-offset.x * depth}px, ${-offset.y * (depth * 0.65)}px, 0) scale(${1.05 + idx * 0.012})`,
                }}
              />
            );
          })
        ) : (
          <>
            {/* Plane 1: Deep Background / Sky */}
            <img
              src={project.image}
              alt={copy.title}
              className={`absolute inset-0 w-full h-full object-cover transition-[filter] duration-500 ${lighting.filterClass}`}
              style={{
                transform: `translate3d(${-offset.x * 6}px, ${-offset.y * 4}px, 0) scale(1.06)`,
              }}
            />
            {/* Plane 2: Mid-Architectural Depth Layer (masked center) */}
            <img
              src={project.image}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 w-full h-full object-cover transition-[filter] duration-500 ${lighting.filterClass}`}
              style={{
                transform: `translate3d(${-offset.x * 14}px, ${-offset.y * 9}px, 0) scale(1.09)`,
                maskImage: 'radial-gradient(ellipse 72% 64% at 48% 58%, rgba(0,0,0,0.85) 35%, transparent 78%)',
                WebkitMaskImage: 'radial-gradient(ellipse 72% 64% at 48% 58%, rgba(0,0,0,0.85) 35%, transparent 78%)',
              }}
            />
            {/* Plane 3: Foreground Depth Parallax Layer (lower third) */}
            <img
              src={project.image}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 w-full h-full object-cover transition-[filter] duration-500 ${lighting.filterClass}`}
              style={{
                transform: `translate3d(${-offset.x * 24}px, ${-offset.y * 14}px, 0) scale(1.12)`,
                maskImage: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 42%)',
                WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 42%)',
              }}
            />
            {/* Plane 4: Atmospheric Twilight Light Beam */}
            <div
              className="pointer-events-none absolute inset-0 opacity-45"
              style={{
                transform: `translate3d(${offset.x * 18}px, ${offset.y * 10}px, 0)`,
                background:
                  'radial-gradient(circle at 60% 35%, rgba(212,155,84,0.22), transparent 55%)',
              }}
            />
          </>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141B17]/85 via-transparent to-black/15" />

        {/* Top-left: Enter Fullscreen 3D Live Showroom */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEnter3D();
          }}
          className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0E1310]/85 hover:bg-[#0E1310] border border-[#D49B54]/65 text-[12.5px] font-medium text-[#D49B54] transition"
        >
          <Box className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? '3D Live' : '3D 实景'}</span>
        </button>

        {/* Top-right: 6-State Single-Button Lighting Filter */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCycleLighting();
          }}
          className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0E1310]/85 hover:bg-[#0E1310] border border-[#EFECE4]/20 hover:border-[#D49B54]/60 text-[12.5px] font-medium text-[#EFECE4] transition"
        >
          <Sun className="w-3.5 h-3.5 text-[#D49B54]" />
          <span>{lighting[lang]}</span>
          <span className="font-data-au text-[11px] text-[#A9B2AA]">
            {lightingIndex + 1}/{lightingCount}
          </span>
        </button>

        {/* Bottom-right: Fullscreen Affordance */}
        <span className="pointer-events-none absolute bottom-3.5 right-3.5 z-10 w-8 h-8 rounded-lg bg-[#0E1310]/70 border border-[#EFECE4]/15 flex items-center justify-center text-[#EFECE4]/85 group-hover:text-[#D49B54] group-hover:border-[#D49B54]/50 transition">
          <Maximize2 className="w-4 h-4" />
        </span>
      </div>

      {/* Caption Bar */}
      <div className="px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-[#EFECE4]/10">
        <div className="min-w-0">
          <h2 className="font-serif-au text-[26px] sm:text-[32px] text-[#EFECE4] leading-[1.12]">
            {copy.title}
          </h2>
          <div className="text-[13.5px] text-[#A9B2AA] mt-1">{copy.location}</div>
        </div>
        <div className="flex items-center gap-5 sm:gap-6 shrink-0 font-data-au text-[13px] pt-3 sm:pt-0 border-t sm:border-t-0 border-[#EFECE4]/10">
          <div>
            <div className="text-[#EFECE4] font-medium">{copy.budget}</div>
            <div className="font-sans text-[12px] text-[#A9B2AA]">
              {lang === 'en' ? 'Est. build' : '预估造价'}
            </div>
          </div>
          <div className="h-7 w-px bg-[#EFECE4]/12" />
          <div>
            <div className="text-[#EFECE4] font-medium">{copy.duration}</div>
            <div className="font-sans text-[12px] text-[#A9B2AA]">
              {lang === 'en' ? 'Schedule' : '施工周期'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
