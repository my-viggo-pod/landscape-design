import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Layers, Maximize2 } from 'lucide-react';
import { SITE_CONFIG, type Lang } from '../config/site.config';

interface Props {
  lang: Lang;
  onOpenExploded: () => void;
}

/**
 * Lightweight landing-page mask entry for Style 2 (3D Exploded NSW Construction).
 * Contains ZERO Three.js / R3F / procedural texture code on initial load.
 * - In multi-page HTTP deployments where ./exploded.html is reachable, navigates to ./exploded.html?lang=...
 * - In single-file HTML / Canvas / offline preview (or if ./exploded.html is absent), seamlessly opens
 *   the lazy-loaded fullscreen 3D exploded overlay with zero broken links.
 */
export const ExplodedLayersMaskCard: React.FC<Props> = ({ lang, onOpenExploded }) => {
  const targetHref = `./exploded.html?lang=${lang}`;
  const [canNavigateExternal, setCanNavigateExternal] = useState(false);

  useEffect(() => {
    if (typeof __SINGLEFILE__ !== 'undefined' && __SINGLEFILE__) {
      setCanNavigateExternal(false);
      return;
    }
    const proto = window.location.protocol;
    if (proto !== 'http:' && proto !== 'https:') {
      setCanNavigateExternal(false);
      return;
    }
    let active = true;
    fetch('./exploded.html', { method: 'HEAD' })
      .then((res) => {
        if (active) setCanNavigateExternal(res.ok);
      })
      .catch(() => {
        if (active) setCanNavigateExternal(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLaunchClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!canNavigateExternal) {
      e.preventDefault();
      onOpenExploded();
    }
  };

  return (
    <section
      id="engineering-layers"
      className="py-16 sm:py-24 border-b border-[#EFECE4]/10 bg-[#101613] scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-serif-au text-[36px] sm:text-[50px] leading-[1.06] text-[#EFECE4]">
              {lang === 'en' ? '3D Exploded NSW Construction' : '三维立体五层 NSW 施工拆解'}
            </h2>
            <p className="text-[15px] text-[#A9B2AA] leading-relaxed">
              {lang === 'en'
                ? 'Inspect every subterranean drainage pipe, compacted roadbase lift, and timber joint in a dedicated fullscreen 3D engineering page.'
                : '在独立全屏 3D 工程页面中逐层拆解土方压实、NSW 暴雨盲管、悉尼砂岩铺装、炭烧木凉亭与原生植栽。'}
            </p>
          </div>
          <a
            href={canNavigateExternal ? targetHref : '#engineering-layers'}
            onClick={handleLaunchClick}
            className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 rounded-lg border border-[#D49B54]/60 text-[#D49B54] hover:bg-[#D49B54] hover:text-[#0E1310] text-[13.5px] font-medium transition shrink-0"
          >
            <Maximize2 className="w-4 h-4" />
            <span>{lang === 'en' ? 'Open Standalone Fullscreen' : '打开独立全屏页'}</span>
          </a>
        </div>

        {/* Full-Width Mask Stage Card */}
        <a
          href={canNavigateExternal ? targetHref : '#engineering-layers'}
          onClick={handleLaunchClick}
          aria-label={
            lang === 'en'
              ? 'Open standalone fullscreen 3D exploded NSW engineering showcase'
              : '进入独立全屏三维五层 NSW 施工拆解页'
          }
          className="group relative block rounded-2xl overflow-hidden border border-[#EFECE4]/15 hover:border-[#D49B54]/75 bg-[#090E0B] h-[380px] sm:h-[480px] lg:h-[540px] transition duration-300 shadow-2xl"
        >
          {/* Background Architectural Visual */}
          <img
            src="/images/mosman.jpg"
            alt={lang === 'en' ? 'NSW 5-layer structural cutaway preview' : 'NSW 五层施工剖面预览'}
            className="absolute inset-0 w-full h-full object-cover scale-[1.02] group-hover:scale-105 transition duration-700 brightness-[0.52] saturate-[0.85]"
          />

          {/* Frosted Dark Architectural Mask Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#090E0B]/95 via-[#090E0B]/68 to-[#090E0B]/55 backdrop-blur-[2px] group-hover:backdrop-blur-[1px] transition duration-500" />

          {/* Subtle Blueprint Grid Lines */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(212,155,84,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,155,84,0.22) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />

          {/* Center Mask Interactive Prompt */}
          <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10">
            {/* Top-left lightweight indicator */}
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0E1310]/85 border border-[#EFECE4]/15 text-[12px] font-data-au text-[#D49B54]">
                <Layers className="w-3.5 h-3.5" />
                <span>
                  {lang === 'en'
                    ? 'Standalone 3D Cutaway · Zero Landing-Page Overhead'
                    : '独立全屏 3D 剖面页 · 落地页零 3D 负载'}
                </span>
              </span>
              <span className="hidden sm:inline font-data-au text-[12px] text-[#A9B2AA]">
                AS 3798 · 100mm Ag-Pipe · P5 Sandstone
              </span>
            </div>

            {/* Center CTA + Visual Stack Preview */}
            <div className="my-auto flex flex-col items-center text-center max-w-xl mx-auto space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#D49B54]/15 border border-[#D49B54]/60 group-hover:bg-[#D49B54] group-hover:text-[#0E1310] text-[#D49B54] flex items-center justify-center transition duration-300 shadow-[0_0_40px_rgba(212,155,84,0.25)]">
                <Maximize2 className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <h3 className="font-serif-au text-[30px] sm:text-[42px] leading-tight text-[#EFECE4]">
                  {lang === 'en'
                    ? 'Launch Fullscreen 3D Exploded View'
                    : '点击进入全屏 3D 五层施工拆解'}
                </h3>
                <p className="text-[14px] sm:text-[15px] text-[#C4CCC5]">
                  {lang === 'en'
                    ? 'Opens in a dedicated fullscreen page with wheel-scrubbed explode animation, 360° orbit, and clickable NSW specs.'
                    : '点击后进入独立全屏页面，支持滚轮丝滑拆解、360° 旋转与五层 NSW 施工规范实时查验。'}
                </p>
              </div>

              <span className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D49B54] group-hover:bg-[#E4B06C] text-[#0E1310] text-[14px] font-semibold shadow-xl transition">
                <span>{lang === 'en' ? 'Enter Fullscreen 3D Page' : '进入独立全屏 3D 页面'}</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            {/* Bottom 5-Layer Index Strip */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SITE_CONFIG.explodedLayers.map((l) => (
                <span
                  key={l.id}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0E1310]/80 border border-[#EFECE4]/12 text-[12px] text-[#EFECE4]/90"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: l.color }}
                  />
                  <span className="font-data-au text-[#D49B54]">0{l.id + 1}</span>
                  <span>{l[lang].short}</span>
                </span>
              ))}
            </div>
          </div>
        </a>
      </div>
    </section>
  );
};
