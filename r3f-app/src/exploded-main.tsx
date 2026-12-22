import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { ArrowLeft } from 'lucide-react';
import type { Lang } from './config/site.config';
import { ExplodedLayers3D } from './components/ExplodedLayers3D';
import './index.css';

function getInitialLang(): Lang {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('lang') === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

function StandaloneExplodedApp() {
  const [lang, setLang] = useState<Lang>(getInitialLang);

  return (
    <div className="relative w-screen h-[100svh] overflow-hidden bg-[#090E0B] text-[#EFECE4]">
      {/* Standalone Top Navigation Bar (Back to Landing + Language Toggle) */}
      <div className="pointer-events-none fixed top-4 left-4 sm:top-6 sm:left-8 z-40 flex items-center gap-2.5">
        <a
          href="./index.html#engineering-layers"
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E1310]/85 hover:bg-[#0E1310] backdrop-blur-md border border-[#EFECE4]/20 hover:border-[#D49B54] text-[12.5px] font-medium text-[#EFECE4] transition shadow-lg"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#D49B54]" />
          <span>{lang === 'en' ? 'Back to Landing' : '返回落地页'}</span>
        </a>

        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
          className="pointer-events-auto px-3 py-2 rounded-xl bg-[#0E1310]/85 hover:bg-[#0E1310] backdrop-blur-md border border-[#EFECE4]/20 hover:border-[#D49B54] text-[12px] font-medium text-[#EFECE4] transition shadow-lg"
        >
          {lang === 'en' ? '中文' : 'EN'}
        </button>
      </div>

      {/* Fullscreen 3D Exploded Showcase */}
      <ExplodedLayers3D lang={lang} standalone />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <StandaloneExplodedApp />
  </React.StrictMode>
);
