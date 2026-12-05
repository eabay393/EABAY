import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { SUPPORTED_LANGUAGES, LanguageDefinition } from '../../locales/languages';
import { getTranslationCompleteness, getMissingKeysLog, getTotalKeyCount } from '../../lib/i18n';
import { Languages, Search, CheckCircle2, AlertTriangle, ShieldCheck, Eye, ToggleLeft, ToggleRight, Info } from 'lucide-react';

export const AdminLanguagesPanel: React.FC = () => {
  const { language, setLanguage } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguageForAudit, setSelectedLanguageForAudit] = useState<LanguageDefinition | null>(null);

  // In-memory toggle of enabled state for admin
  const [languagesState, setLanguagesState] = useState<LanguageDefinition[]>(SUPPORTED_LANGUAGES);

  const totalKeys = getTotalKeyCount();
  const missingKeysLog = getMissingKeysLog();

  const handleToggle = (langCode: string) => {
    if (langCode === 'en') {
      alert('The English fallback language cannot be disabled.');
      return;
    }
    setLanguagesState(prev => prev.map(l => {
      if (l.languageCode === langCode) {
        return { ...l, enabled: !l.enabled };
      }
      return l;
    }));
  };

  const filteredLanguages = languagesState.filter(lang => {
    const q = searchQuery.toLowerCase();
    return (
      lang.languageName.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q) ||
      lang.languageCode.toLowerCase().includes(q) ||
      (lang.regionHint && lang.regionHint.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Global Language & Localization</h2>
              <p className="text-xs text-slate-500 font-medium">
                Centrally manage {languagesState.length} supported regional and international languages, RTL layout engine, and translation completeness.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
            System Keys: <span className="text-slate-900 font-black">{totalKeys}</span>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
            Active: <span className="font-black">{languagesState.filter(l => l.enabled).length}</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search language, locale, or region..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>English (en) is permanent fallback</span>
        </div>
      </div>

      {/* Languages Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3.5 px-4">Language & Native Name</th>
                <th className="py-3.5 px-4">Locale Code</th>
                <th className="py-3.5 px-4">Direction</th>
                <th className="py-3.5 px-4">Region / Target</th>
                <th className="py-3.5 px-4">Completeness</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
              {filteredLanguages.map((lang) => {
                const completeness = getTranslationCompleteness(lang.languageCode);
                const missingCount = missingKeysLog[lang.languageCode]?.length || 0;
                const isCurrentActive = language === lang.languageCode;

                return (
                  <tr key={lang.languageCode} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-2">
                            <span>{lang.nativeName}</span>
                            <span className="text-slate-400 font-normal">({lang.languageName})</span>
                            {isCurrentActive && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-100 text-indigo-800">
                                Active UI
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">Version {lang.translationVersion}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono text-[11px] font-bold text-slate-700">
                        {lang.languageCode}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                        lang.direction === 'rtl' 
                          ? 'bg-amber-100 text-amber-900 border border-amber-200' 
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {lang.direction.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      {lang.regionHint || 'Global'}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="w-32">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-bold">{completeness}%</span>
                          {completeness === 100 ? (
                            <span className="text-emerald-600 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Ready
                            </span>
                          ) : (
                            <span className="text-amber-600 font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> Fallback
                            </span>
                          )}
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              completeness >= 90 ? 'bg-emerald-500' : completeness >= 50 ? 'bg-indigo-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${completeness}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggle(lang.languageCode)}
                        disabled={lang.languageCode === 'en'}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                          lang.languageCode === 'en'
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : lang.enabled
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        {lang.enabled ? (
                          <>
                            <ToggleRight className="w-4 h-4 text-emerald-600" />
                            <span>Enabled</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-4 h-4 text-slate-400" />
                            <span>Disabled</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedLanguageForAudit(lang)}
                          className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Inspect Keys & Diagnostics"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setLanguage(lang.languageCode)}
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-bold transition-colors"
                        >
                          Test UI
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Diagnostics / Missing Keys Modal */}
      {selectedLanguageForAudit && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-base font-display">
                  {selectedLanguageForAudit.nativeName} ({selectedLanguageForAudit.languageName})
                </h3>
                <p className="text-xs text-slate-500">
                  Locale: <span className="font-mono font-bold">{selectedLanguageForAudit.languageCode}</span> • Direction: <span className="uppercase font-bold">{selectedLanguageForAudit.direction}</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedLanguageForAudit(null)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-slate-500 font-semibold mb-1">Completeness</div>
                  <div className="text-xl font-black text-slate-900 font-display">
                    {getTranslationCompleteness(selectedLanguageForAudit.languageCode)}%
                  </div>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-slate-500 font-semibold mb-1">Missing Keys Logged</div>
                  <div className="text-xl font-black text-slate-900 font-display">
                    {missingKeysLog[selectedLanguageForAudit.languageCode]?.length || 0}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-indigo-600" />
                  Fallback Behavior
                </h4>
                <p className="text-slate-600 leading-relaxed bg-indigo-50/60 p-3.5 rounded-2xl border border-indigo-100/60">
                  Any missing keys in {selectedLanguageForAudit.languageName} seamlessly render English fallback text with zero application crashing, preserving complete UI stability.
                </p>
              </div>

              {missingKeysLog[selectedLanguageForAudit.languageCode]?.length ? (
                <div>
                  <h4 className="font-bold text-slate-900 mb-2">Recently Queried Missing Keys</h4>
                  <div className="bg-slate-900 text-slate-100 p-3 rounded-2xl font-mono text-[11px] max-h-40 overflow-y-auto space-y-1">
                    {missingKeysLog[selectedLanguageForAudit.languageCode].map((k) => (
                      <div key={k} className="text-rose-300">
                        • {k}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-800 font-medium text-center">
                  Zero missing key exceptions recorded during session.
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedLanguageForAudit(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
