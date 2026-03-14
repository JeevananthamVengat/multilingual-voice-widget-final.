import { useState } from 'react';
import { useStore } from '../store/useStore';
import { LANGUAGES } from '../config/languages';

export default function LanguageSelector() {
  const { language, region, setLanguage, setRegion } = useStore();
  const [langOpen, setLangOpen]     = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {/* Language Dropdown */}
      <div className="relative">
        <button
          onClick={() => { setLangOpen(!langOpen); setRegionOpen(false); }}
          className="flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-medium text-white transition-all"
        >
          <span>{language.flag}</span>
          <span>{language.name}</span>
          <span className="text-white/60 text-xs">{language.nativeName}</span>
          <span className="text-white/40">▾</span>
        </button>

        {langOpen && (
          <div className="absolute top-full left-0 mt-1 w-64 bg-gray-800 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-slide-up">
            <div className="p-2 max-h-72 overflow-y-auto scrollbar-thin">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => { setLanguage(lang); setLangOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                    language.id === lang.id
                      ? 'bg-indigo-500/30 text-indigo-300'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                  <span className="text-white/40 text-xs ml-auto">{lang.nativeName}</span>
                  {lang.regions.length > 1 && (
                    <span className="text-xs bg-white/10 px-1.5 py-0.5 rounded-full text-white/50">
                      {lang.regions.length} regions
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Region / Dialect Dropdown */}
      {language.regions.length > 0 && (
        <div className="relative">
          <button
            onClick={() => { setRegionOpen(!regionOpen); setLangOpen(false); }}
            className="flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm text-white transition-all"
          >
            <span>{region?.flag}</span>
            <span className="font-medium">{region?.shortName}</span>
            <span className="text-white/50 text-xs hidden sm:block">{region?.accent}</span>
            <span className="text-white/40">▾</span>
          </button>

          {regionOpen && (
            <div className="absolute top-full left-0 mt-1 w-56 bg-gray-800 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-slide-up">
              <div className="p-2">
                {language.regions.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => { setRegion(r); setRegionOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                      region?.id === r.id
                        ? 'bg-teal-500/30 text-teal-300'
                        : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-lg">{r.flag}</span>
                    <div className="text-left">
                      <div className="font-medium">{r.shortName}</div>
                      <div className="text-white/40 text-xs">{r.accent}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Close dropdowns when clicking outside */}
      {(langOpen || regionOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => { setLangOpen(false); setRegionOpen(false); }}
        />
      )}
    </div>
  );
}
