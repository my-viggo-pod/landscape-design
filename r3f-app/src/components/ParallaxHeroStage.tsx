import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Sun, Box, X, Sparkles } from 'lucide-react';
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

interface SliceSpot {
  id: string;
  layer: 1 | 2 | 4;
  left: string;
  top: string;
  swatches: Array<{ hex: string; en: string; zh: string }>;
  en: { badge: string; label: string; title: string; body: string };
  zh: { badge: string; label: string; title: string; body: string };
}

const PROJECT_SLICE_SPOTS: Record<ProjectCase['id'], SliceSpot[]> = {
  'red-hill': [
    {
      id: 'pavilion',
      layer: 1,
      left: '34%',
      top: '42%',
      swatches: [
        { hex: '#231f1b', en: 'Charred', zh: '炭化黑' },
        { hex: '#5a4938', en: 'Smoked', zh: '烟熏褐' },
        { hex: '#d49b54', en: '2700K', zh: '2700K' },
      ],
      en: {
        badge: 'Material Swatch',
        label: 'Charred Pavilion',
        title: 'Shou Sugi Ban Blackbutt Pavilion',
        body: 'Charred Australian Blackbutt timber resists termites and coastal air, paired with concealed 12V IP67 2700K brass wash lights.',
      },
      zh: {
        badge: '材质色卡 · Material',
        label: '炭烧木凉亭',
        title: '炭烧黑木凉亭（Shou Sugi Ban）',
        body: '澳洲本土 Blackbutt 碳化硬木抗白蚁与海风盐雾；屋檐隐藏 2700K 12V IP67 黄铜低压洗墙灯带。',
      },
    },
    {
      id: 'eucalyptus',
      layer: 1,
      left: '18%',
      top: '48%',
      swatches: [
        { hex: '#5f7d6e', en: 'Silver Leaf', zh: '银蓝叶' },
        { hex: '#384f44', en: 'Shade', zh: '阴影绿' },
        { hex: '#9c8d7a', en: 'Bark', zh: '斑驳皮' },
      ],
      en: {
        badge: 'Native Flora',
        label: 'Silver Eucalyptus',
        title: 'Eucalyptus cinerea Canopy',
        body: 'Mature 6–10 m native canopy · Extreme drought & wind tolerance · Soft blue-silver foliage catches warm twilight uplighting.',
      },
      zh: {
        badge: '植物百科 · Flora',
        label: '银叶桉树冠',
        title: '银叶桉 Eucalyptus cinerea',
        body: '成株高 6–10 m · 耐旱耐风性能优异 · 银蓝色叶片在 2700K 暮色上照灯下层次分明。',
      },
    },
    {
      id: 'pool',
      layer: 2,
      left: '55%',
      top: '68%',
      swatches: [
        { hex: '#cab796', en: 'Sandstone', zh: '悉尼砂岩' },
        { hex: '#263235', en: 'Basalt', zh: '玄武岩' },
        { hex: '#2a7f8e', en: 'Water', zh: '倒影水' },
      ],
      en: {
        badge: 'Material Swatch',
        label: 'Hearth & Pool',
        title: 'Sunken Basalt Hearth & Reflection Pool',
        body: '40mm honed P5 slip-rated stone coping framing a dark mineral reflection pool and custom architectural firepit.',
      },
      zh: {
        badge: '材质色卡 · Material',
        label: '泳池与火塘',
        title: '下沉玄武岩火塘与倒影池',
        body: 'P5 防滑等级哑光石材压顶衔接深色矿物倒影泳池与定制建筑级火塘。',
      },
    },
    {
      id: 'grasstree',
      layer: 4,
      left: '83%',
      top: '74%',
      swatches: [
        { hex: '#4d6b45', en: 'Fronds', zh: '针叶绿' },
        { hex: '#23201b', en: 'Trunk', zh: '碳化干' },
        { hex: '#b89f6d', en: 'Spear', zh: '花穗金' },
      ],
      en: {
        badge: 'Native Flora',
        label: 'Grass Tree',
        title: 'Xanthorrhoea australis',
        body: 'Sculptural Australian native specimen · Ultra-low water demand · Anchors the foreground silhouette with crisp depth.',
      },
      zh: {
        badge: '植物百科 · Flora',
        label: '前景草树',
        title: '澳洲草树 Xanthorrhoea',
        body: '澳洲雕塑感原生大苗 · 极低耗水 · 放射状针叶与粗壮黑干强化近景 2.5D 纵深层次。',
      },
    },
  ],
  mosman: [
    {
      id: 'corten',
      layer: 1,
      left: '36%',
      top: '50%',
      swatches: [
        { hex: '#9c4e2e', en: 'Corten', zh: '耐候钢锈' },
        { hex: '#5f3220', en: 'Patina', zh: '深褐氧化' },
        { hex: '#8b8d89', en: 'Concrete', zh: '清水砼' },
      ],
      en: {
        badge: 'Material Swatch',
        label: '6mm Corten Tiers',
        title: '6mm Structural Corten Retaining',
        body: 'Engineered weathered steel plates anchored into Sydney sandstone bedrock with concealed 100mm Ag-pipe drainage behind each tier.',
      },
      zh: {
        badge: '材质色卡 · Material',
        label: '6mm 耐候钢挡墙',
        title: '6mm 结构级耐候钢阶梯挡土墙',
        body: '锚固悉尼岩层的耐候钢板，每级墙后均埋设 100mm Ag-Pipe 盲管与 20mm 碎石滤水层。',
      },
    },
    {
      id: 'steps',
      layer: 2,
      left: '58%',
      top: '68%',
      swatches: [
        { hex: '#9ca09b', en: 'Off-Form', zh: '清水灰' },
        { hex: '#5b5e5a', en: 'Shadow', zh: '阴角灰' },
        { hex: '#d49b54', en: '12V LED', zh: '踏步暖光' },
      ],
      en: {
        badge: 'Material Swatch',
        label: 'Cantilevered Steps',
        title: 'Off-Form Concrete Floating Treads',
        body: 'Poured-in-place architectural concrete risers with recessed 2700K step lighting for safe harbourside evening circulation.',
      },
      zh: {
        badge: '材质色卡 · Material',
        label: '悬挑混凝土踏步',
        title: '现浇清水混凝土悬挑台阶',
        body: '踏步下方内嵌 2700K 隐藏式 12V LED 灯带，兼顾夜间海景坡道安全与悬浮光影感。',
      },
    },
    {
      id: 'coastal-flora',
      layer: 4,
      left: '80%',
      top: '72%',
      swatches: [
        { hex: '#4b6848', en: 'Native', zh: '海岸绿' },
        { hex: '#7c8c68', en: 'Sage', zh: '灰鼠尾草' },
        { hex: '#282521', en: 'Stem', zh: '深木干' },
      ],
      en: {
        badge: 'Native Flora',
        label: 'Harbour Natives',
        title: 'Xanthorrhoea & Coastal Banksia',
        body: 'Salt-spray resilient harbour slope planting irrigated via weather-sensing subsurface drip lines.',
      },
      zh: {
        badge: '植物百科 · Flora',
        label: '海岸原生群落',
        title: '澳洲草树与海岸佛塔树',
        body: '抗海港强风盐雾的原生坡地群落，配合湿度感应地下滴灌系统大幅节水。',
      },
    },
  ],
  bondi: [
    {
      id: 'sandstone',
      layer: 1,
      left: '30%',
      top: '56%',
      swatches: [
        { hex: '#d4c3a3', en: 'Honed', zh: '哑光砂岩' },
        { hex: '#b59f7b', en: 'Vein', zh: '天然砂纹' },
        { hex: '#efe8d8', en: 'Mortar', zh: '浅灰勾缝' },
      ],
      en: {
        badge: 'Material Swatch',
        label: 'Sydney Sandstone',
        title: '40mm Honed Sydney Sandstone',
        body: 'P5 slip-rated natural coastal stone laid on full wet mortar beds—stays cool underfoot through peak Sydney summers.',
      },
      zh: {
        badge: '材质色卡 · Material',
        label: '40mm 悉尼砂岩',
        title: '40mm 哑光防滑悉尼砂岩',
        body: 'P5 级湿滑防滑标准、全湿浆铺贴，夏日烈日下赤脚行走依然清凉舒适。',
      },
    },
    {
      id: 'plunge',
      layer: 2,
      left: '56%',
      top: '66%',
      swatches: [
        { hex: '#237b8e', en: 'Mineral', zh: '矿石蓝绿' },
        { hex: '#63b7c4', en: 'Shallow', zh: '浅水碧' },
        { hex: '#cab99b', en: 'Coping', zh: '砂岩压顶' },
      ],
      en: {
        badge: 'Material Swatch',
        label: 'Curved Plunge Pool',
        title: 'Wet-Edge Curved Infinity Plunge',
        body: 'Monolithic curved concrete shell finished in coastal mineral render with flush wet-edge balance tank.',
      },
      zh: {
        badge: '材质色卡 · Material',
        label: '曲线溢水泳池',
        title: '弧形无边溢水恒温泳池',
        body: '一体浇筑弧形混凝土池体配海岸矿物饰面，视觉无缝衔接客厅落地玻璃门。',
      },
    },
    {
      id: 'rosemary',
      layer: 4,
      left: '82%',
      top: '70%',
      swatches: [
        { hex: '#66826f', en: 'Rosemary', zh: '迷迭香绿' },
        { hex: '#94ab9c', en: 'Silver', zh: '银雾叶' },
        { hex: '#c8b89d', en: 'Mulch', zh: '浅砂覆土' },
      ],
      en: {
        badge: 'Native Flora',
        label: 'Coastal Screen',
        title: 'Westringia & Silver Eucalyptus Border',
        body: 'Salt-tolerant coastal rosemary and silver foliage creating soft wind protection and year-round privacy.',
      },
      zh: {
        badge: '植物百科 · Flora',
        label: '耐盐雾绿篱',
        title: '澳洲海岸迷迭香与银叶围合',
        body: '高度耐盐雾与强日照的海岸绿篱，柔化建筑边界并营造全年私密庭院氛围。',
      },
    },
  ],
};

/**
 * Pillar 1 (Accepted ADR-0001): Architectural Photorealistic × 2.5D Album Camera-Projection Stage
 * - Center (50%, 50%) acts as the 3D virtual camera baseline projection point
 * - Pointer / gyroscope movement shifts perspectiveOrigin, camera yaw/pitch, and 5 depth planes up to 150% offset
 * - Clickable depth-anchored slice hotspots open architectural Material Swatch / Native Flora cards
 * - Clicking the open stage or "3D Live" launches the fullscreen R3F 3D Showroom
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
  const viewportRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  const [gain, setGain] = useState<number>(1.5); // Default 150% camera projection offset per ADR-0001
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);

  const spots = useMemo(() => PROJECT_SLICE_SPOTS[project.id], [project.id]);
  const activeSpot = useMemo(
    () => spots.find((s) => s.id === activeSpotId) ?? null,
    [spots, activeSpotId]
  );

  // Reset open card when switching projects
  useEffect(() => {
    setActiveSpotId(null);
  }, [project.id]);

  // Smooth RAF camera-projection loop (manipulates transforms directly without React re-renders)
  useEffect(() => {
    let raf = 0;
    const parallaxWeights = [0.32, 0.68, 1.08, 1.36, 1.75];
    const zDepths = [-85, -18, 34, 72, 114];
    const safeScales = [1.44, 1.35, 1.28, 1.22, 1.2];

    const loop = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.x += (tgt.x - cur.x) * 0.095;
      cur.y += (tgt.y - cur.y) * 0.095;

      const vp = viewportRef.current;
      const rig = rigRef.current;
      if (vp && rig) {
        const originX = 50 - cur.x * 26 * gain;
        const originY = 50 - cur.y * 20 * gain;
        vp.style.perspectiveOrigin = `${originX.toFixed(1)}% ${originY.toFixed(1)}%`;

        const rotY = cur.x * 4.8 * gain;
        const rotX = -cur.y * 3.5 * gain;
        rig.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;

        const vw = vp.clientWidth || 1200;
        const vh = vp.clientHeight || 480;
        layerRefs.current.forEach((el, idx) => {
          if (!el) return;
          const p = parallaxWeights[idx] ?? 1;
          const z = zDepths[idx] ?? 0;
          const sc = safeScales[idx] ?? 1.25;
          const tx = -cur.x * p * vw * 0.068 * gain;
          const ty = -cur.y * p * vh * 0.058 * gain;
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${z}px) scale(${sc})`;
        });
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    const onGyro = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      targetRef.current = {
        x: Math.max(-1, Math.min(1, e.gamma / 22)),
        y: Math.max(-1, Math.min(1, (e.beta - 45) / 22)),
      };
    };
    window.addEventListener('deviceorientation', onGyro);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('deviceorientation', onGyro);
    };
  }, [gain]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    targetRef.current = { x: nx, y: ny };
  };

  const handleLeave = () => {
    targetRef.current = { x: 0, y: 0 };
  };

  const copy = project[lang];
  const hasCustomSlices = Array.isArray(project.parallaxLayers) && project.parallaxLayers.length >= 3;

  const renderSpotsForLayer = (layerIdx: 1 | 2 | 4) =>
    spots
      .filter((s) => s.layer === layerIdx)
      .map((spot) => {
        const isSelected = activeSpotId === spot.id;
        return (
          <button
            key={spot.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveSpotId(isSelected ? null : spot.id);
            }}
            style={{ left: spot.left, top: spot.top }}
            className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-[11.5px] font-medium border backdrop-blur-md shadow-xl transition whitespace-nowrap ${
              isSelected
                ? 'bg-[#D49B54] text-[#0E1310] border-[#D49B54]'
                : 'bg-[#0E1310]/72 text-[#EFECE4] border-[#EFECE4]/55 hover:border-[#D49B54] hover:text-[#D49B54]'
            }`}
          >
            {spot[lang].label}
          </button>
        );
      });

  return (
    <div className="rounded-2xl overflow-hidden border border-[#EFECE4]/12 bg-[#141B17]">
      <div
        ref={viewportRef}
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
        className="group relative h-[300px] sm:h-[420px] lg:h-[520px] overflow-hidden cursor-zoom-in select-none bg-[#080C0A]"
        style={{ perspective: '900px', perspectiveOrigin: '50% 50%' }}
      >
        {/* 2.5D Album Camera Rig */}
        <div
          ref={rigRef}
          className="relative w-full h-full will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {hasCustomSlices ? (
            project.parallaxLayers!.slice(0, 5).map((src, idx) => (
              <div
                key={src}
                ref={(el) => {
                  layerRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute inset-0 will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <img
                  src={src}
                  alt={copy.title}
                  draggable={false}
                  className={`w-full h-full object-cover transition-[filter] duration-500 ${lighting.filterClass}`}
                />
                {(idx === 1 || idx === 2 || idx === 4) && renderSpotsForLayer(idx as 1 | 2 | 4)}
              </div>
            ))
          ) : (
            <>
              {/* Layer 0: Deep Backdrop / Sky */}
              <div
                ref={(el) => {
                  layerRefs.current[0] = el;
                }}
                className="pointer-events-none absolute inset-0 will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <img
                  src={project.image}
                  alt={copy.title}
                  draggable={false}
                  className={`w-full h-full object-cover transition-[filter] duration-500 brightness-[0.86] ${lighting.filterClass}`}
                />
              </div>

              {/* Layer 1: Midground Architecture Band + Anchored Hotspots */}
              <div
                ref={(el) => {
                  layerRefs.current[1] = el;
                }}
                className="pointer-events-none absolute inset-0 will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <img
                  src={project.image}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className={`w-full h-full object-cover transition-[filter] duration-500 ${lighting.filterClass}`}
                  style={{
                    maskImage:
                      'linear-gradient(to bottom, transparent 10%, rgba(0,0,0,0.92) 34%, rgba(0,0,0,0.95) 72%, transparent 94%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, transparent 10%, rgba(0,0,0,0.92) 34%, rgba(0,0,0,0.95) 72%, transparent 94%)',
                  }}
                />
                {renderSpotsForLayer(1)}
              </div>

              {/* Layer 2: Near Courtyard Focus (Pool / Firepit / Stone) + Anchored Hotspots */}
              <div
                ref={(el) => {
                  layerRefs.current[2] = el;
                }}
                className="pointer-events-none absolute inset-0 will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <img
                  src={project.image}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className={`w-full h-full object-cover transition-[filter] duration-500 contrast-[1.06] ${lighting.filterClass}`}
                  style={{
                    maskImage:
                      'radial-gradient(ellipse 68% 54% at 52% 66%, black 38%, rgba(0,0,0,0.65) 64%, transparent 86%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 68% 54% at 52% 66%, black 38%, rgba(0,0,0,0.65) 64%, transparent 86%)',
                  }}
                />
                {renderSpotsForLayer(2)}
              </div>

              {/* Layer 3: Volumetric 2700K Atmosphere Glow */}
              <div
                ref={(el) => {
                  layerRefs.current[3] = el;
                }}
                className="pointer-events-none absolute inset-0 will-change-transform"
                style={{
                  transformStyle: 'preserve-3d',
                  background:
                    'radial-gradient(ellipse 46% 36% at 54% 64%, rgba(255,180,90,0.18), transparent 62%)',
                  mixBlendMode: 'screen',
                }}
              />

              {/* Layer 4: Foreground Framing Foliage Silhouettes + Anchored Hotspots */}
              <div
                ref={(el) => {
                  layerRefs.current[4] = el;
                }}
                className="pointer-events-none absolute inset-0 will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <svg
                  viewBox="0 0 1200 675"
                  preserveAspectRatio="xMidYMid slice"
                  className="w-full h-full"
                  aria-hidden="true"
                >
                  <g fill="#080D0A" opacity="0.68">
                    <path d="M-80,700 Q40,510 150,470 Q95,575 18,700 Z" />
                    <path d="M-60,640 Q15,430 110,365 Q70,485 -10,660 Z" />
                    <path d="M1280,700 Q1155,500 1045,455 Q1100,565 1185,700 Z" />
                    <path d="M1260,640 Q1190,440 1095,380 Q1135,495 1215,660 Z" />
                  </g>
                </svg>
                {renderSpotsForLayer(4)}
              </div>
            </>
          )}
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141B17]/80 via-transparent to-black/15" />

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

        {/* Bottom-left: 2.5D Album Depth Gain Toggle (150% / 100%) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setGain((prev) => (prev >= 1.45 ? 1.0 : 1.5));
          }}
          className="absolute bottom-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0E1310]/78 hover:bg-[#0E1310] border border-[#EFECE4]/18 hover:border-[#D49B54]/55 text-[11.5px] text-[#EFECE4]/90 transition"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D49B54]" />
          <span>2.5D Album</span>
          <span className="font-data-au text-[#D49B54]">{Math.round(gain * 100)}%</span>
        </button>

        {/* Architectural Material Swatch / Native Flora Popover Card */}
        {activeSpot && (
          <aside
            onClick={(e) => e.stopPropagation()}
            className="absolute right-3.5 bottom-14 sm:right-4 sm:bottom-14 z-30 w-[min(300px,calc(100%-28px))] rounded-xl bg-[#0E1310]/92 backdrop-blur-md border border-[#D49B54]/50 p-4 text-left shadow-2xl cursor-default"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-medium text-[#D49B54]">
                {activeSpot[lang].badge}
              </span>
              <button
                type="button"
                onClick={() => setActiveSpotId(null)}
                aria-label={lang === 'en' ? 'Close card' : '关闭色卡'}
                className="text-[#A9B2AA] hover:text-[#EFECE4] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-[15px] font-semibold text-[#EFECE4] leading-snug">
              {activeSpot[lang].title}
            </h3>
            <p className="text-[12.5px] text-[#B8C0B9] leading-relaxed mt-1">
              {activeSpot[lang].body}
            </p>
            <div className="flex items-center gap-2.5 mt-3 pt-2.5 border-t border-[#EFECE4]/10">
              {activeSpot.swatches.map((sw) => (
                <div key={sw.hex} className="flex flex-col items-center gap-1">
                  <span
                    className="w-7 h-4 rounded border border-white/20 block"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <span className="text-[10px] text-[#A9B2AA]">{sw[lang]}</span>
                </div>
              ))}
            </div>
          </aside>
        )}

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
