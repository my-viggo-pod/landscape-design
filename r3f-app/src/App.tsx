import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Box, MessageSquare, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG, type Lang } from './config/site.config';
import { ParallaxHeroStage } from './components/ParallaxHeroStage';
import { ExplodedLayersMaskCard } from './components/ExplodedLayersMaskCard';
import { GardenShowroom3D } from './components/GardenShowroom3D';
import { ConversionSections } from './components/ConversionSections';

const LazyExplodedLayers3D = lazy(() =>
  import('./components/ExplodedLayers3D').then((m) => ({ default: m.ExplodedLayers3D }))
);

export function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [projectIndex, setProjectIndex] = useState(0);
  const [lightingIndex, setLightingIndex] = useState(0);
  const [showroomOpen, setShowroomOpen] = useState(false);
  const [explodedOpen, setExplodedOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);

  const activeProject = SITE_CONFIG.projects[projectIndex];
  const activeLighting = SITE_CONFIG.lightingModes[lightingIndex];

  const cycleLighting = () => {
    setLightingIndex((prev) => (prev + 1) % SITE_CONFIG.lightingModes.length);
  };

  // Lock outer page scrolling whenever any fullscreen 3D view, drawer, or modal is active
  useEffect(() => {
    const overlayActive = showroomOpen || explodedOpen || conciergeOpen || pricingOpen;
    document.body.dataset.modalOpen = overlayActive ? 'true' : 'false';
    if (overlayActive) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overscrollBehavior = 'none';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      document.documentElement.style.overscrollBehavior = '';
    }
    return () => {
      document.body.dataset.modalOpen = 'false';
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      document.documentElement.style.overscrollBehavior = '';
    };
  }, [showroomOpen, explodedOpen, conciergeOpen, pricingOpen]);

  // Esc key closes fullscreen exploded overlay
  useEffect(() => {
    if (!explodedOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExplodedOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [explodedOpen]);

  const scrollToSection = (id: string) => {
    window.dispatchEvent(new CustomEvent('release-scroll-lock'));
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAnchorClick = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    <div className="min-h-screen bg-[#0E1310] text-[#EFECE4] selection:bg-[#D49B54] selection:text-[#0E1310]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0E1310]/85 backdrop-blur-md border-b border-[#EFECE4]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            onClick={handleAnchorClick('top')}
            className="font-serif-au text-[23px] text-[#EFECE4] tracking-wide"
          >
            {SITE_CONFIG.brand.name}
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[13.5px] text-[#A9B2AA]">
            <a
              href="#selected-works"
              onClick={handleAnchorClick('selected-works')}
              className="hover:text-[#EFECE4] transition"
            >
              {lang === 'en' ? 'Works' : '精选作品'}
            </a>
            <a
              href="#engineering-layers"
              onClick={handleAnchorClick('engineering-layers')}
              className="hover:text-[#EFECE4] transition"
            >
              {lang === 'en' ? '3D Engineering' : '三维工艺'}
            </a>
            <a
              href="#ai-preview"
              onClick={handleAnchorClick('ai-preview')}
              className="hover:text-[#EFECE4] transition"
            >
              {lang === 'en' ? 'AI Preview' : 'AI 预览'}
            </a>
            <button
              type="button"
              onClick={() => setPricingOpen(true)}
              className="hover:text-[#EFECE4] transition"
            >
              {lang === 'en' ? 'Studio Packages' : '建站方案'}
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
              className="px-2.5 py-1.5 rounded-lg border border-[#EFECE4]/20 text-[12px] font-medium text-[#EFECE4] hover:border-[#D49B54] transition"
            >
              {lang === 'en' ? '中文' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('booking')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D49B54] hover:bg-[#DFAD6D] text-[#0E1310] text-[13px] font-semibold transition"
            >
              <span>{lang === 'en' ? 'Book Site Walk' : '预约勘测'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero + Pillar 1 (2.5D Layered Parallax Stage) */}
      <main id="top">
        <section className="pt-10 pb-16 sm:pt-16 sm:pb-24 border-b border-[#EFECE4]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-8 space-y-4">
                <h1 className="font-serif-au text-[44px] sm:text-[64px] lg:text-[74px] leading-[1.02] text-[#EFECE4]">
                  {lang === 'en' ? (
                    <>
                      Architectural gardens <span className="italic text-[#D49B54]">built for</span> Australian light.
                    </>
                  ) : (
                    <>
                      为澳洲日光与地貌而生的<span className="italic text-[#D49B54]">建筑级庭院</span>
                    </>
                  )}
                </h1>
                <p className="text-[16px] sm:text-[17px] text-[#A9B2AA] max-w-2xl leading-relaxed">
                  {lang === 'en'
                    ? 'Licensed NSW structural landscaping combining Sydney sandstone, charred timber, and native bushland canopies—previewed in interactive 3D before excavation.'
                    : 'NSW 持牌结构景观工程，融合悉尼砂岩、炭烧硬木与澳洲原生林冠——动工前即可在全屏 3D 实景中漫游确认。'}
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowroomOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#D49B54] hover:bg-[#DFAD6D] text-[#0E1310] text-[14px] font-semibold transition"
                >
                  <Box className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Enter 3D Showroom' : '进入全屏 3D 展厅'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConciergeOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[#EFECE4]/25 hover:border-[#D49B54] text-[14px] text-[#EFECE4] transition"
                >
                  <MessageSquare className="w-4 h-4 text-[#D49B54]" />
                  <span>{lang === 'en' ? 'Ask AI Advisor' : 'AI 景观顾问'}</span>
                </button>
              </div>
            </div>

            {/* Project Switcher Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {SITE_CONFIG.projects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setProjectIndex(idx)}
                    className={`px-4 py-2 rounded-lg text-[13.5px] font-medium border transition ${
                      projectIndex === idx
                        ? 'border-[#D49B54] bg-[#D49B54]/15 text-[#D49B54]'
                        : 'border-[#EFECE4]/15 bg-[#141B17] text-[#A9B2AA] hover:text-[#EFECE4]'
                    }`}
                  >
                    {p[lang].suburb} · {p[lang].area}
                  </button>
                ))}
              </div>
              <span className="text-[12.5px] text-[#A9B2AA]">
                {lang === 'en'
                  ? 'Move cursor for 2.5D depth · Click stage to launch fullscreen R3F 3D'
                  : '移动光标体验 2.5D 景深视差 · 点击画面进入全屏 R3F 3D 实景'}
              </span>
            </div>

            {/* Pillar 1 Stage */}
            <ParallaxHeroStage
              project={activeProject}
              lang={lang}
              lighting={activeLighting}
              lightingIndex={lightingIndex}
              lightingCount={SITE_CONFIG.lightingModes.length}
              onCycleLighting={cycleLighting}
              onEnter3D={() => setShowroomOpen(true)}
            />
          </div>
        </section>

        {/* Credentials Strip */}
        <section className="py-8 border-b border-[#EFECE4]/10 bg-[#111714]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#A9B2AA]">
            <div className="flex items-center gap-2 text-[#EFECE4]">
              <ShieldCheck className="w-4 h-4 text-[#D49B54]" />
              <span>{SITE_CONFIG.brand.licence}</span>
            </div>
            <span>{SITE_CONFIG.brand.suburbs[lang]}</span>
            <span className="font-data-au text-[#D49B54]">10-Yr Structural Warranty</span>
          </div>
        </section>

        {/* Selected Works Gallery */}
        <section id="selected-works" className="py-16 sm:py-24 border-b border-[#EFECE4]/10 scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="max-w-2xl space-y-2.5 mb-10">
              <h2 className="font-serif-au text-[36px] sm:text-[50px] leading-[1.06] text-[#EFECE4]">
                {lang === 'en' ? 'Selected Architectural Commissions' : '精选庭院竣工案例'}
              </h2>
              <p className="text-[15px] text-[#A9B2AA]">
                {lang === 'en'
                  ? 'Select any commission to inspect its interactive 3D walkthrough and material breakdown.'
                  : '点击任意案例卡片，即可在全屏三维空间中旋转查验材料节点与光影表现。'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SITE_CONFIG.projects.map((p, idx) => {
                const c = p[lang];
                return (
                  <article
                    key={p.id}
                    onClick={() => {
                      setProjectIndex(idx);
                      setShowroomOpen(true);
                    }}
                    className="group cursor-pointer rounded-2xl overflow-hidden border border-[#EFECE4]/12 bg-[#141B17] hover:border-[#D49B54]/60 transition flex flex-col"
                  >
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={p.image}
                        alt={c.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#0E1310]/80 border border-[#D49B54]/60 text-[11.5px] font-medium text-[#D49B54]">
                        3D Live
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <div className="text-[12px] text-[#D49B54]">{c.location}</div>
                        <h3 className="font-serif-au text-[24px] leading-snug text-[#EFECE4]">
                          {c.title}
                        </h3>
                        <p className="text-[13.5px] text-[#A9B2AA] leading-relaxed">{c.desc}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-[#EFECE4]/10 font-data-au text-[12px] text-[#EFECE4]/80">
                        <span className="text-[#D49B54]">{c.budget}</span>
                        <span>{c.duration}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pillar 2: Lightweight Mask Card -> Standalone Page or Fullscreen Overlay */}
        <ExplodedLayersMaskCard lang={lang} onOpenExploded={() => setExplodedOpen(true)} />

        {/* Conversion Sections + Modals */}
        <ConversionSections
          lang={lang}
          conciergeOpen={conciergeOpen}
          onCloseConcierge={() => setConciergeOpen(false)}
          pricingOpen={pricingOpen}
          onClosePricing={() => setPricingOpen(false)}
          onOpenBooking={() => scrollToSection('booking')}
        />
      </main>

      {/* Footer */}
      <footer className="py-10 pb-24 sm:pb-10 bg-[#0B0F0D] border-t border-[#EFECE4]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#A9B2AA]">
          <div>
            <div className="font-serif-au text-[20px] text-[#EFECE4]">{SITE_CONFIG.brand.name}</div>
            <div className="mt-1">{SITE_CONFIG.brand.copyright} · {SITE_CONFIG.brand.licence}</div>
          </div>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => setPricingOpen(true)} className="hover:text-[#EFECE4]">
              {lang === 'en' ? 'B2B Packages' : 'B2B 建站方案'}
            </button>
            <button type="button" onClick={() => setConciergeOpen(true)} className="hover:text-[#EFECE4]">
              {lang === 'en' ? 'AI Concierge' : 'AI 顾问'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 sm:hidden bg-[#0E1310]/95 backdrop-blur border-t border-[#EFECE4]/15 p-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setShowroomOpen(true)}
          className="flex-1 py-2.5 rounded-lg border border-[#D49B54]/60 text-[#D49B54] text-[13px] font-medium"
        >
          {lang === 'en' ? '3D Showroom' : '3D 实景'}
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('booking')}
          className="flex-1 py-2.5 rounded-lg bg-[#D49B54] text-[#0E1310] text-[13px] font-semibold"
        >
          {lang === 'en' ? 'Book Site Walk' : '预约勘测'}
        </button>
      </div>

      {/* Pillar 2 Fallback Fullscreen Overlay (active in single-file / Canvas preview) */}
      {explodedOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 w-screen h-[100svh] overflow-hidden bg-[#090E0B] text-[#EFECE4]"
        >
          <div className="pointer-events-none fixed top-4 left-4 sm:top-6 sm:left-8 z-50 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setExplodedOpen(false)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E1310]/85 hover:bg-[#0E1310] backdrop-blur-md border border-[#EFECE4]/20 hover:border-[#D49B54] text-[12.5px] font-medium text-[#EFECE4] transition shadow-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#D49B54]" />
              <span>{lang === 'en' ? 'Back to Landing' : '返回落地页'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
              className="pointer-events-auto px-3 py-2 rounded-xl bg-[#0E1310]/85 hover:bg-[#0E1310] backdrop-blur-md border border-[#EFECE4]/20 hover:border-[#D49B54] text-[12px] font-medium text-[#EFECE4] transition shadow-lg"
            >
              {lang === 'en' ? '中文' : 'EN'}
            </button>
          </div>
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center text-[14px] text-[#A9B2AA]">
                {lang === 'en' ? 'Loading 3D Exploded Engineering View...' : '正在加载 3D 五层施工拆解...'}
              </div>
            }
          >
            <LazyExplodedLayers3D lang={lang} standalone />
          </Suspense>
        </div>
      )}

      {/* Pillar 3: Fullscreen R3F + Drei 3D Garden Showroom */}
      <GardenShowroom3D
        open={showroomOpen}
        project={activeProject}
        lang={lang}
        lighting={activeLighting}
        lightingIndex={lightingIndex}
        lightingCount={SITE_CONFIG.lightingModes.length}
        onCycleLighting={cycleLighting}
        onClose={() => setShowroomOpen(false)}
      />
    </div>
  );
}

export default App;
