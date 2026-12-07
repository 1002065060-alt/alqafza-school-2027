import { Play, Printer, ArrowRight } from 'lucide-react';
import { VOCATIONAL_TRACKS, CORE_SUBJECTS, UiLanguage } from '../types/project';
import { UiCopy } from '../i18n/uiCopy';

interface HelpViewProps {
  copy: UiCopy;
  uiLang: UiLanguage;
  onTryExample: (examplePrompt: string) => void;
  onExportPdf: () => void;
  onGoToAdvisor: () => void;
}

const SHORTHAND_EXAMPLES = [
  {
    prompt: '4 مع 3، متوسط، عربي',
    arDesc: 'دمج الطهي (4) مع التسويق الرقمي (3)، مستوى متوسط، مخرجات بالعربية.',
    heDesc: 'שילוב טבחות (4) עם שיווק דיגיטלי (3), רמה בינונית, פלט בערבית.',
  },
  {
    prompt: '5 مع 1، رياضيات، متقدم، ثنائي اللغة',
    arDesc: 'دمج الأوتوترونيكا (5) مع الحوسبة (1) والرياضيات، متقدم، ثنائي اللغة.',
    heDesc: 'אוטוטרוניקה (5) עם תקשוב (1) ומתמטיקה, מתקדם, פלט דו-לשוני.',
  },
  {
    prompt: '2، لغة إنجليزية، مبتدئ، عبري',
    arDesc: 'تصفيف الشعر والمكياج (2) مع اللغة الإنجليزية، مستوى مبتدئ، مخرجات بالعبرية.',
    heDesc: 'עיצוב שיער ואיפור (2) עם אנגלית, רמת מתחיל, פלט בעברית.',
  },
];

export function HelpView({
  copy,
  uiLang,
  onTryExample,
  onExportPdf,
  onGoToAdvisor,
}: HelpViewProps) {
  return (
    <section className="space-y-8 max-w-4xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">{copy.helpTitle}</h1>
        <p className="text-sm text-slate-600 leading-relaxed">{copy.helpSubtitle}</p>
      </div>

      {/* How it works 4 steps */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">{copy.helpHowItWorksTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700">
          <div className="bg-slate-50 rounded-lg p-4 space-y-1">
            <span className="font-mono-tabular text-xs font-semibold text-[#0369A1]">01</span>
            <p>{copy.welcomeStep1}</p>
          </div>
          <div className="bg-slate-50 rounded-lg p-4 space-y-1">
            <span className="font-mono-tabular text-xs font-semibold text-[#0369A1]">02</span>
            <p>{copy.welcomeStep2}</p>
          </div>
          <div className="bg-slate-50 rounded-lg p-4 space-y-1">
            <span className="font-mono-tabular text-xs font-semibold text-[#0369A1]">03</span>
            <p>{copy.welcomeStep3}</p>
          </div>
          <div className="bg-slate-50 rounded-lg p-4 space-y-1">
            <span className="font-mono-tabular text-xs font-semibold text-[#0369A1]">04</span>
            <p>{copy.welcomeStep4}</p>
          </div>
        </div>
      </div>

      {/* Shorthand Chat Examples */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">{copy.helpShorthandTitle}</h2>
          <p className="text-xs text-slate-600 leading-relaxed">{copy.helpShorthandDesc}</p>
        </div>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
          {SHORTHAND_EXAMPLES.map((ex, idx) => (
            <div
              key={idx}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
            >
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900">{ex.prompt}</div>
                <p className="text-xs text-slate-600">
                  {uiLang === 'he' ? ex.heDesc : ex.arDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onTryExample(ex.prompt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{copy.helpTryBtn}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* School Track & Core Subject Reference */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">{copy.helpTracksTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
            {VOCATIONAL_TRACKS.map((t) => (
              <div key={t.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">
                  {t.ar} · {t.he}
                </span>
                <span className="font-mono-tabular font-semibold text-[#0369A1]">0{t.number}</span>
              </div>
            ))}
          </div>
          <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
            {CORE_SUBJECTS.filter((c) => c.id !== 'none').map((c, idx) => (
              <div key={c.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">
                  {c.ar} · {c.he}
                </span>
                <span className="font-mono-tabular text-slate-500">0{idx + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Always Export to PDF Guide */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">{copy.helpPdfTitle}</h2>
        <p className="text-sm text-slate-600 leading-relaxed">{copy.helpPdfBody}</p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{copy.exportPdfAlwaysBtn}</span>
          </button>

          <button
            type="button"
            onClick={onGoToAdvisor}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>{copy.helpBackAdvisorBtn}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
