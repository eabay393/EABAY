import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { SUPPORTED_LANGUAGES, LanguageDefinition } from '../locales/languages';
import { Check, Search, Globe } from 'lucide-react';
import { useTranslation } from '../lib/i18n';

interface LanguageSelectorProps {
  onLanguageChanged?: (code: string) => void;
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
  onLanguageChanged,
  compact = false 
}) => {
  const { language, setLanguage } = useAppStore();
  const { t } = useTranslation(language);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLanguages = SUPPORTED_LANGUAGES.filter((lang) => {
    if (!lang.enabled) return false;
    const q = searchQuery.toLowerCase();
    return (
      lang.languageName.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q) ||
      lang.languageCode.toLowerCase().includes(q) ||
      (lang.regionHint && lang.regionHint.toLowerCase().includes(q))
    );
  });

  const handleSelect = (lang: LanguageDefinition) => {
    setLanguage(lang.languageCode);
    if (lang.direction === 'rtl') {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
    if (onLanguageChanged) {
      onLanguageChanged(lang.languageCode);
    }
  };

  return (
    <div className="w-full text-left">
      {/* Search Input for ~30 Languages */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('common.search') + ' (' + SUPPORTED_LANGUAGES.length + ' languages)...'}
          className="w-full bg-slate-100/80 border border-slate-200 rounded-2xl py-2.5 pl-10 pr-4 text-sm font-semibold outline-none focus:bg-white focus:border-emerald-500 transition-all text-slate-800 placeholder:text-slate-400"
        />
      </div>

      {/* Grid of Languages */}
      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'} gap-2.5 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar`}>
        {filteredLanguages.map((lang) => {
          const isSelected = language === lang.languageCode;
          return (
            <button
              key={lang.languageCode}
              onClick={() => handleSelect(lang)}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-50/80 text-emerald-950 font-bold shadow-xs'
                  : 'border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0 flex-1 mr-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black truncate">{lang.nativeName}</span>
                  {lang.direction === 'rtl' && (
                    <span className="px-1.5 py-0.5 text-[10px] font-black rounded-md bg-amber-100 text-amber-800 uppercase tracking-wider">
                      RTL
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                  <span className="font-semibold">{lang.languageName}</span>
                  {lang.regionHint && (
                    <>
                      <span>•</span>
                      <span className="truncate">{lang.regionHint}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="shrink-0 flex items-center justify-center">
                {isSelected ? (
                  <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-300" />
                )}
              </div>
            </button>
          );
        })}

        {filteredLanguages.length === 0 && (
          <div className="col-span-full py-8 text-center text-slate-500 text-sm">
            {t('common.noData')}
          </div>
        )}
      </div>
    </div>
  );
};
