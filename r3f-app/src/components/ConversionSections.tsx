import React, { useRef, useState } from 'react';
import {
  Sparkles,
  Check,
  MessageSquare,
  X,
  Send,
  Lock,
  ArrowRight,
  SlidersHorizontal,
  ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG, type Lang } from '../config/site.config';

interface ConversionProps {
  lang: Lang;
  conciergeOpen: boolean;
  onCloseConcierge: () => void;
  pricingOpen: boolean;
  onClosePricing: () => void;
  onOpenBooking: () => void;
}

const isAllowedStripeUrl = (url: string): boolean =>
  SITE_CONFIG.stripeAllowedPrefixes.some((prefix) => url.startsWith(prefix));

export const ConversionSections: React.FC<ConversionProps> = ({
  lang,
  conciergeOpen,
  onCloseConcierge,
  pricingOpen,
  onClosePricing,
  onOpenBooking,
}) => {
  /* Before/After Slider */
  const [splitPct, setSplitPct] = useState(54);
  const sliderRef = useRef<HTMLDivElement>(null);

  /* AI 30-Second Preview State */
  const [aiStyle, setAiStyle] = useState<'twilight' | 'coastal' | 'brutalist'>('twilight');
  const [aiFileName, setAiFileName] = useState<string>('');
  const [aiGenerated, setAiGenerated] = useState(false);

  /* 3-Step Static Booking Wizard */
  const [bookStep, setBookStep] = useState<1 | 2 | 3>(1);
  const [suburb, setSuburb] = useState('Mosman');
  const [budget, setBudget] = useState('$150k–$250k');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  /* Concierge Drawer */
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'bot' | 'user'; text: string }>>([
    {
      role: 'bot',
      text:
        lang === 'en'
          ? 'Welcome to Eucalyptus & Stone. Ask about NSW DA/CDC pool permits, steep slope Corten retaining, or typical $120k–$280k build timelines.'
          : '欢迎咨询 Eucalyptus & Stone。您可以询问 NSW 泳池与挡土墙审批、陡坡耐候钢造价，或 14–16 周标准施工周期。',
    },
  ]);

  /* Stripe Redirect Guard Notice */
  const [stripeNotice, setStripeNotice] = useState<string | null>(null);

  const handleStripeClick = (url: string, label: string) => {
    if (!isAllowedStripeUrl(url)) {
      setStripeNotice(
        lang === 'en'
          ? 'Checkout link blocked by allowlist policy.'
          : '结账链接未通过 Stripe 白名单校验，已拦截。'
      );
      return;
    }
    setStripeNotice(
      lang === 'en'
        ? `Verified Stripe Checkout ready for ${label}: ${url}`
        : `已通过 Stripe 安全白名单校验（${label}）：${url}`
    );
  };

  const handleBeforeAfterPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    const rect = sliderRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(8, Math.min(92, Math.round(pct))));
  };

  const handleChatSend = (e: React.FormEvent) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    let reply =
      lang === 'en'
        ? 'Our structural team services Sydney North Shore, Eastern Suburbs, Byron Bay, and Mornington Peninsula. Book a site walk below for an engineered scope.'
        : '我们的持牌施工团队覆盖悉尼北岸、东区、拜伦湾与莫宁顿半岛。建议在下方预约现场勘测，获取结构与排水报价。';

    if (lower.includes('drain') || lower.includes('water') || q.includes('排水')) {
      reply =
        lang === 'en'
          ? 'All NSW builds include 100mm slotted Ag-pipe wrapped in geofabric inside 20mm Blue Metal gravel, pressure-tested before sandstone paving.'
          : '所有 NSW 庭院均标配土工布包裹的 100mm Ag-Pipe 穿孔盲管与 20mm Blue Metal 碎石滤层，并在砂岩铺装前做全段通水测试。';
    } else if (lower.includes('price') || lower.includes('cost') || q.includes('价格') || q.includes('预算')) {
      reply =
        lang === 'en'
          ? 'Architectural garden commissions start from $120k AUD, with typical Mosman/Bondi/Red Hill builds ranging $145k–$260k AUD over 14–16 weeks.'
          : '全案景观定制起价 $120k AUD，莫斯曼/邦迪/红山典型项目区间为 $145k–$260k AUD，工期 14–16 周。';
    }

    setMessages((prev) => [...prev, { role: 'user', text: q }, { role: 'bot', text: reply }]);
    setChatInput('');
  };

  const aiPreviewMap = {
    twilight: '/images/red-hill.jpg',
    coastal: '/images/bondi.jpg',
    brutalist: '/images/mosman.jpg',
  };

  return (
    <>
      {/* Before / After Transformation Slider */}
      <section id="transformation" className="scroll-mt-16 py-16 sm:py-24 border-b border-[#EFECE4]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-2xl space-y-2.5 mb-10">
            <h2 className="font-serif-au text-[36px] sm:text-[50px] leading-[1.06] text-[#EFECE4]">
              {lang === 'en' ? 'Raw Site to Architectural Sanctuary' : '从荒坡原貌到建筑级庭院'}
            </h2>
            <p className="text-[15px] text-[#A9B2AA] leading-relaxed">
              {lang === 'en'
                ? 'Drag the divider to compare an ungraded Sydney sandstone block against our completed twilight pavilion and plunge pool.'
                : '左右拖动分割线，直观对比未整平的原始地块与竣工后的暮色炭烧木凉亭及泳池庭院。'}
            </p>
          </div>

          <div
            ref={sliderRef}
            onPointerMove={handleBeforeAfterPointer}
            onPointerDown={handleBeforeAfterPointer}
            className="relative h-[300px] sm:h-[460px] rounded-2xl overflow-hidden border border-[#EFECE4]/12 select-none touch-none cursor-ew-resize"
          >
            {/* After Image (Full) */}
            <img
              src="/images/red-hill.jpg"
              alt={lang === 'en' ? 'Completed twilight garden' : '竣工后暮色庭院'}
              className="absolute inset-0 w-full h-full object-cover"
              draggable={false}
            />
            {/* Before Layer (Desaturated raw earth simulation clipped by splitPct) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              <img
                src="/images/mosman.jpg"
                alt={lang === 'en' ? 'Raw site before earthworks' : '施工前原始坡地'}
                className="w-full h-full object-cover grayscale contrast-90 brightness-75 sepia-[.25]"
                draggable={false}
              />
            </div>

            {/* Divider Line & Handle */}
            <div
              className="absolute inset-y-0 w-[2px] bg-[#D49B54] pointer-events-none"
              style={{ left: `${splitPct}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#0E1310] border border-[#D49B54] flex items-center justify-center text-[#D49B54] shadow-xl">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
            </div>

            <span className="absolute top-4 left-4 px-3 py-1 rounded-md bg-[#0E1310]/80 border border-[#EFECE4]/20 text-[12px] text-[#EFECE4]">
              {lang === 'en' ? 'Before · Raw Slope' : '改造前 · 原始坡地'}
            </span>
            <span className="absolute top-4 right-4 px-3 py-1 rounded-md bg-[#0E1310]/80 border border-[#D49B54]/60 text-[12px] text-[#D49B54]">
              {lang === 'en' ? 'After · Week 14' : '竣工后 · 第 14 周'}
            </span>
          </div>
        </div>
      </section>

      {/* AI 30-Second Yard Preview + $19 AUD 4K & BOM Pack */}
      <section id="ai-preview" className="scroll-mt-16 py-16 sm:py-24 border-b border-[#EFECE4]/10 bg-[#101613]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-serif-au text-[36px] sm:text-[48px] leading-[1.06] text-[#EFECE4]">
              {lang === 'en' ? '30-Second AI Yard Concept' : '30 秒 AI 庭院方案预览'}
            </h2>
            <p className="text-[15px] text-[#A9B2AA] leading-relaxed">
              {lang === 'en'
                ? 'Upload a backyard snapshot, pick an Australian architectural palette, and unlock a 4K concept render plus indicative NSW material BOM for $19 AUD.'
                : '上传自家后院照片并选择澳洲建筑风格，即可即时预览概念效果，并可选购 $19 AUD 4K 高清图与 NSW 物料估算清单。'}
            </p>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(['twilight', 'coastal', 'brutalist'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setAiStyle(style)}
                    className={`px-3.5 py-2 rounded-lg text-[13px] font-medium border transition ${
                      aiStyle === style
                        ? 'border-[#D49B54] bg-[#D49B54]/15 text-[#D49B54]'
                        : 'border-[#EFECE4]/15 bg-[#141B17] text-[#A9B2AA] hover:text-[#EFECE4]'
                    }`}
                  >
                    {style === 'twilight'
                      ? lang === 'en' ? 'Twilight Timber' : '暮色炭烧木'
                      : style === 'coastal'
                      ? lang === 'en' ? 'Coastal Sandstone' : '海岸砂岩'
                      : lang === 'en' ? 'Corten Slope' : '耐候钢坡地'}
                  </button>
                ))}
              </div>

              <label className="block border border-dashed border-[#EFECE4]/25 rounded-xl p-4 bg-[#141B17] hover:border-[#D49B54]/60 cursor-pointer transition">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setAiFileName(f.name);
                      setAiGenerated(true);
                    }
                  }}
                />
                <div className="text-[13.5px] text-[#EFECE4]">
                  {aiFileName
                    ? `${lang === 'en' ? 'Loaded:' : '已选择：'} ${aiFileName}`
                    : lang === 'en'
                    ? 'Click to attach backyard photo (stays local in browser)'
                    : '点击上传后院实景照片（纯前端本地预览，不上传隐私）'}
                </div>
              </label>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setAiGenerated(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D49B54] hover:bg-[#DFAD6D] text-[#0E1310] text-[13.5px] font-semibold transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Generate Preview' : '生成风格预览'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleStripeClick(
                      SITE_CONFIG.stripeLinks.owner4kPack,
                      lang === 'en' ? '4K Render + NSW BOM ($19 AUD)' : '4K 渲染 + NSW 清单 ($19 AUD)'
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#EFECE4]/25 hover:border-[#D49B54] text-[#EFECE4] text-[13.5px] transition"
                >
                  <span>{lang === 'en' ? 'Unlock 4K + BOM · $19 AUD' : '解锁 4K + 物料清单 · $19 AUD'}</span>
                </button>
              </div>
              {stripeNotice && (
                <p className="text-[12.5px] text-[#D49B54] bg-[#141B17] border border-[#D49B54]/30 rounded-lg px-3 py-2 break-all">
                  {stripeNotice}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-[#EFECE4]/12 bg-[#141B17]">
              <div className="relative h-[280px] sm:h-[380px]">
                <img
                  src={aiPreviewMap[aiStyle]}
                  alt="AI concept preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-xl bg-[#0E1310]/85 border border-[#EFECE4]/15 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[13px] font-medium text-[#EFECE4]">
                      {aiGenerated
                        ? lang === 'en' ? 'Indicative Concept & NSW Spec Ready' : '概念方案与 NSW 物料基准已生成'
                        : lang === 'en' ? 'Live Style Reference Preview' : '实景风格基准预览'}
                    </div>
                    <div className="font-data-au text-[11.5px] text-[#D49B54]">
                      100mm Ag-Pipe · 40mm Sandstone · 2700K Brass LEDs
                    </div>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-[#D49B54] shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Process & Client Reviews */}
      <section id="process" className="scroll-mt-16 py-16 sm:py-24 border-b border-[#EFECE4]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-serif-au text-[36px] sm:text-[50px] leading-[1.06] text-[#EFECE4]">
              {lang === 'en' ? 'Engineered Delivery in Four Stages' : '四阶段全案交付体系'}
            </h2>
            <p className="text-[15px] text-[#A9B2AA]">
              {lang === 'en'
                ? 'One licensed architectural team from soil survey and council CDC paperwork to final 2700K twilight commissioning.'
                : '从地质测绘、市政审批到最终 2700K 灯光调试，由同一支持牌工程团队全程负责。'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                en: { t: 'Site Survey & 3D Scan', d: 'Laser levels, soil testing, and interactive R3F spatial masterplan within 14 days.' },
                zh: { t: '激光测绘与 3D 方案', d: '14 天内完成标高测绘、土质检测与可交互 3D 庭院总图确认。' },
              },
              {
                en: { t: 'Council & Structural', d: 'NSW CDC/DA submissions, pool engineering, and 100mm Ag-pipe stormwater design.' },
                zh: { t: '市政审批与结构深化', d: '全权处理 NSW CDC/DA 报批、泳池结构与暴雨排水施工图。' },
              },
              {
                en: { t: 'Hardscape & Timber', d: 'Licensed excavation, Corten retaining, 40mm sandstone paving, and Shou Sugi Ban framing.' },
                zh: { t: '土建硬景与木作施工', d: '持牌土方开挖、耐候钢挡土、40mm 砂岩铺装与炭烧木凉亭搭建。' },
              },
              {
                en: { t: 'Planting & Commissioning', d: 'Mature native specimens, weather-sensing drip irrigation, and 2700K twilight tuning.' },
                zh: { t: '原生植栽与灯光调试', d: '澳洲成型原生苗木定植、智能滴灌调试与暮色灯光交付验收。' },
              },
            ].map((step) => (
              <div
                key={step.en.t}
                className="rounded-xl border border-[#EFECE4]/12 bg-[#141B17] p-6 space-y-2.5"
              >
                <h3 className="font-serif-au text-[23px] text-[#EFECE4] leading-snug">
                  {step[lang].t}
                </h3>
                <p className="text-[14px] text-[#A9B2AA] leading-relaxed">{step[lang].d}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                en: {
                  q: '“Our Mosman block drops four metres toward the harbour. Their Corten terracing and concealed drainage handled last winter’s storms without a single puddle.”',
                  a: 'David & Claire H. — Mosman, NSW',
                },
                zh: {
                  q: '“我们莫斯曼地块向海港陡降四米。他们做的耐候钢阶梯和隐蔽排水在去年暴雨季滴水不积。”',
                  a: 'David & Claire H. — 悉尼莫斯曼',
                },
              },
              {
                en: {
                  q: '“Walking through the 3D model at dusk before excavation meant zero surprises on timber shade lines or pool sightlines from the kitchen.”',
                  a: 'Marcus T. — Red Hill, VIC',
                },
                zh: {
                  q: '“动工前就在 3D 模型里走完了暮色灯光视角，凉亭遮阳线和泳池视线与最终实景分毫不差。”',
                  a: 'Marcus T. — 莫宁顿红山',
                },
              },
            ].map((rev) => (
              <blockquote
                key={rev.en.a}
                className="rounded-xl border border-[#EFECE4]/10 bg-[#141B17]/70 p-6 space-y-3"
              >
                <p className="font-serif-au italic text-[21px] text-[#EFECE4]/95 leading-snug">
                  {rev[lang].q}
                </p>
                <footer className="text-[13px] text-[#D49B54]">{rev[lang].a}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Static 3-Step Booking Wizard */}
      <section id="booking" className="scroll-mt-16 py-16 sm:py-24 border-b border-[#EFECE4]/10 bg-[#101613]">
        <div className="max-w-3xl mx-auto px-4 sm:px-8">
          <div className="rounded-2xl border border-[#EFECE4]/12 bg-[#141B17] p-6 sm:p-10 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-serif-au text-[34px] sm:text-[42px] leading-tight text-[#EFECE4]">
                {lang === 'en' ? 'Book an On-Site Consultation' : '预约现场景观勘测'}
              </h2>
              <span className="font-data-au text-[12px] text-[#D49B54]">
                {bookStep}/3
              </span>
            </div>

            {bookingSubmitted ? (
              <div className="p-6 rounded-xl bg-[#0E1310] border border-[#D49B54]/45 space-y-2">
                <div className="flex items-center gap-2 text-[#D49B54] font-medium">
                  <Check className="w-5 h-5" />
                  <span>
                    {lang === 'en'
                      ? 'Site brief prepared — zero backend required'
                      : '勘测需求单已就绪（纯静态零后端模式）'}
                  </span>
                </div>
                <p className="text-[14px] text-[#A9B2AA]">
                  {lang === 'en'
                    ? `Summary for ${contactName || 'Homeowner'} (${suburb}, ${budget}). Our senior landscape architect responds within 1 business day.`
                    : `已记录 ${contactName || '业主'}（${suburb} · ${budget}）的勘测需求，资深景观建筑师将在 1 个工作日内联系确认。`}
                </p>
              </div>
            ) : (
              <>
                {bookStep === 1 && (
                  <div className="space-y-4">
                    <div className="text-[14px] text-[#A9B2AA]">
                      {lang === 'en' ? 'Select your region' : '选择项目所在区域'}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {['Mosman', 'Bondi', 'Paddington', 'Byron Bay', 'Red Hill', 'Other AU'].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSuburb(s)}
                          className={`px-3.5 py-2.5 rounded-lg text-[13.5px] border transition ${
                            suburb === s
                              ? 'border-[#D49B54] bg-[#D49B54]/15 text-[#D49B54]'
                              : 'border-[#EFECE4]/15 bg-[#0E1310] text-[#EFECE4]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setBookStep(2)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D49B54] text-[#0E1310] text-[14px] font-semibold"
                    >
                      <span>{lang === 'en' ? 'Continue' : '下一步'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {bookStep === 2 && (
                  <div className="space-y-4">
                    <div className="text-[14px] text-[#A9B2AA]">
                      {lang === 'en' ? 'Indicative construction budget (AUD)' : '预计工程预算区间 (AUD)'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {['$120k–$150k', '$150k–$250k', '$250k+'].map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBudget(b)}
                          className={`px-4 py-3 rounded-lg font-data-au text-[13.5px] border transition ${
                            budget === b
                              ? 'border-[#D49B54] bg-[#D49B54]/15 text-[#D49B54]'
                              : 'border-[#EFECE4]/15 bg-[#0E1310] text-[#EFECE4]'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setBookStep(1)}
                        className="px-4 py-2.5 rounded-lg border border-[#EFECE4]/20 text-[13.5px] text-[#A9B2AA]"
                      >
                        {lang === 'en' ? 'Back' : '上一步'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookStep(3)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D49B54] text-[#0E1310] text-[14px] font-semibold"
                      >
                        <span>{lang === 'en' ? 'Continue' : '下一步'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {bookStep === 3 && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setBookingSubmitted(true);
                    }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder={lang === 'en' ? 'Your name' : '您的称呼'}
                        className="px-4 py-2.5 rounded-lg bg-[#0E1310] border border-[#EFECE4]/20 text-[14px] text-[#EFECE4] focus:outline-none focus:border-[#D49B54]"
                      />
                      <input
                        required
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder={lang === 'en' ? 'Email address' : '联系邮箱'}
                        className="px-4 py-2.5 rounded-lg bg-[#0E1310] border border-[#EFECE4]/20 text-[14px] text-[#EFECE4] focus:outline-none focus:border-[#D49B54]"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setBookStep(2)}
                        className="px-4 py-2.5 rounded-lg border border-[#EFECE4]/20 text-[13.5px] text-[#A9B2AA]"
                      >
                        {lang === 'en' ? 'Back' : '上一步'}
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-lg bg-[#D49B54] hover:bg-[#DFAD6D] text-[#0E1310] text-[14px] font-semibold"
                      >
                        {lang === 'en' ? 'Confirm Site Walk' : '确认预约勘测'}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* 24/7 AI Concierge Drawer */}
      {conciergeOpen && (
        <div onWheel={(e) => e.stopPropagation()} className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm overscroll-contain">
          <div className="w-full max-w-md bg-[#111714] border-l border-[#EFECE4]/15 h-full flex flex-col">
            <div className="p-4 border-b border-[#EFECE4]/12 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#EFECE4] font-medium">
                <MessageSquare className="w-4 h-4 text-[#D49B54]" />
                <span>{lang === 'en' ? '24/7 Landscape Concierge' : '24/7 AI 景观顾问'}</span>
              </div>
              <button
                type="button"
                onClick={onCloseConcierge}
                className="w-8 h-8 rounded-lg hover:bg-[#EFECE4]/10 flex items-center justify-center text-[#A9B2AA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl text-[13.5px] leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#D49B54] text-[#0E1310] ml-8'
                      : 'bg-[#19221D] text-[#EFECE4] mr-8 border border-[#EFECE4]/10'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleChatSend} className="p-3 border-t border-[#EFECE4]/12 flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={lang === 'en' ? 'Ask about drainage, cost, permits...' : '询问排水规范、造价或审批...'}
                className="flex-1 px-3.5 py-2 rounded-lg bg-[#0E1310] border border-[#EFECE4]/20 text-[13.5px] text-[#EFECE4] focus:outline-none focus:border-[#D49B54]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-[#D49B54] text-[#0E1310]"
                aria-label="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* B2B Pricing & Client Portal Modal */}
      {pricingOpen && (
        <div onWheel={(e) => e.stopPropagation()} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overscroll-contain">
          <div className="w-full max-w-2xl rounded-2xl bg-[#111714] border border-[#EFECE4]/15 p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif-au text-[30px] text-[#EFECE4] leading-tight">
                  {lang === 'en' ? 'B2B Studio Packages & Client Access' : 'B2B 景观商建站方案与客户入口'}
                </h3>
                <p className="text-[13.5px] text-[#A9B2AA] mt-1">
                  {lang === 'en'
                    ? '100% static export (Cloudflare Pages / R2) — zero server maintenance.'
                    : '100% 纯静态导出部署（Cloudflare Pages / R2），零后端维护成本。'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClosePricing}
                className="w-9 h-9 rounded-lg border border-[#EFECE4]/20 flex items-center justify-center text-[#EFECE4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#EFECE4]/15 bg-[#161E19] p-5 space-y-3">
                <div className="text-[13px] text-[#D49B54] font-medium">Tier 1</div>
                <div className="font-serif-au text-[24px] text-[#EFECE4]">
                  {lang === 'en' ? 'Brand & 3D Spatial Site' : '品牌与 3D 空间官网'}
                </div>
                <div className="font-data-au text-[18px] text-[#D49B54]">$3,800–$5,000 AUD</div>
                <p className="text-[13px] text-[#A9B2AA]">
                  {lang === 'en'
                    ? '2.5D Parallax Hero, R3F 3D Showroom, Exploded NSW Layers & site.config.ts.'
                    : '含 2.5D 视差首屏、R3F 3D 展厅、五层爆炸图与 site.config.ts 解耦配置。'}
                </p>
                <button
                  type="button"
                  onClick={() => handleStripeClick(SITE_CONFIG.stripeLinks.tier1Site, 'Tier 1 Site')}
                  className="w-full py-2 rounded-lg bg-[#D49B54] text-[#0E1310] text-[13px] font-semibold"
                >
                  {lang === 'en' ? 'Select Tier 1' : '选择 Tier 1'}
                </button>
              </div>

              <div className="rounded-xl border border-[#D49B54]/45 bg-[#161E19] p-5 space-y-3">
                <div className="text-[13px] text-[#D49B54] font-medium">Tier 2</div>
                <div className="font-serif-au text-[24px] text-[#EFECE4]">
                  {lang === 'en' ? 'AI Growth Add-On' : 'AI 获客增长插件包'}
                </div>
                <div className="font-data-au text-[18px] text-[#D49B54]">$3,200–$4,800 AUD</div>
                <p className="text-[13px] text-[#A9B2AA]">
                  {lang === 'en'
                    ? '30s AI Yard Preview, $19 AUD Stripe 4K + BOM funnel & 24/7 AI Concierge.'
                    : '含 30 秒 AI 庭院预览、$19 AUD Stripe 4K 清单变现闭环与 24/7 顾问。'}
                </p>
                <button
                  type="button"
                  onClick={() => handleStripeClick(SITE_CONFIG.stripeLinks.tier2AiAddon, 'Tier 2 AI Add-on')}
                  className="w-full py-2 rounded-lg border border-[#D49B54] text-[#D49B54] text-[13px] font-semibold"
                >
                  {lang === 'en' ? 'Select Tier 2' : '选择 Tier 2'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#EFECE4]/10 text-[12.5px] text-[#A9B2AA]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#D49B54]" />
                {lang === 'en' ? 'Client portal enabled via Stripe allowlist' : '客户结账受 Stripe 白名单保护'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClosePricing();
                  onOpenBooking();
                }}
                className="text-[#D49B54] hover:underline"
              >
                {lang === 'en' ? 'Request custom quote →' : '定制报价咨询 →'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
