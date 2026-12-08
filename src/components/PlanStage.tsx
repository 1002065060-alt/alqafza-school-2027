import { useState, useEffect, FormEvent } from 'react';
import {
  Check,
  Copy,
  Printer,
  Bookmark,
  Share2,
  SlidersHorizontal,
  Coins,
  PlusCircle,
  BookOpen,
  Video,
  Pencil,
  Save,
  X,
  Send,
} from 'lucide-react';
import {
  GraduationProjectPlan,
  UiLanguage,
  VidsVideoStyle,
  VidsPromptLanguage,
  VidsPromptResult,
  VOCATIONAL_TRACKS,
  getTrackLabel,
  getCoreSubjectLabel,
  getLevelLabel,
} from '../types/project';
import { UiCopy } from '../i18n/uiCopy';

interface PlanStageProps {
  copy: UiCopy;
  uiLang: UiLanguage;
  plan: GraduationProjectPlan | null;
  isGenerating: boolean;
  isAuthenticated: boolean;
  isPublishing: boolean;
  isPublished: boolean;
  isSavedDraft: boolean;
  onCopy: () => void;
  copied: boolean;
  onPrint: () => void;
  onSaveDraft: () => void;
  onPublishLibrary: () => void;
  onUpdatePlan: (updatedPlan: GraduationProjectPlan) => void;
  onQuickRefine: (prompt: string) => void;
}

export function PlanStage({
  copy,
  uiLang,
  plan,
  isGenerating,
  isAuthenticated,
  isPublishing,
  isPublished,
  isSavedDraft,
  onCopy,
  copied,
  onPrint,
  onSaveDraft,
  onPublishLibrary,
  onUpdatePlan,
  onQuickRefine,
}: PlanStageProps) {
  const [imgError, setImgError] = useState(false);
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({
    practical: 90,
    theoretical: 85,
    creativity: 88,
    timeliness: 95,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [draftEdit, setDraftEdit] = useState<GraduationProjectPlan | null>(null);
  const [customRefineText, setCustomRefineText] = useState('');

  const [vidsStyle, setVidsStyle] = useState<VidsVideoStyle>('pitch');
  const [vidsLang, setVidsLang] = useState<VidsPromptLanguage>('en');
  const [vidsResult, setVidsResult] = useState<VidsPromptResult | null>(null);
  const [isGeneratingVids, setIsGeneratingVids] = useState(false);
  const [vidsError, setVidsError] = useState<string | null>(null);
  const [vidsCopied, setVidsCopied] = useState(false);

  useEffect(() => {
    setRubricScores({
      practical: 90,
      theoretical: 85,
      creativity: 88,
      timeliness: 95,
    });
    setVidsResult(null);
    setVidsError(null);
    setVidsCopied(false);
    setIsEditing(false);
    setDraftEdit(null);
  }, [plan?.id, plan?.updatedAtIso]);

  const handleStartEdit = () => {
    if (!plan) return;
    setDraftEdit({
      ...plan,
      goals: [...plan.goals],
      phases: plan.phases.map((p) => ({ ...p })),
      rubric: plan.rubric.map((r) => ({ ...r })),
    });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setDraftEdit(null);
  };

  const handleSaveEdit = () => {
    if (!draftEdit) return;
    onUpdatePlan({
      ...draftEdit,
      updatedAtIso: new Date().toISOString(),
    });
    setIsEditing(false);
    setDraftEdit(null);
  };

  const handleCustomRefineSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customRefineText.trim();
    if (!trimmed || isGenerating) return;
    setCustomRefineText('');
    onQuickRefine(trimmed);
  };

  const handleGenerateVidsPrompt = async () => {
    if (!plan || isGeneratingVids) return;
    setIsGeneratingVids(true);
    setVidsError(null);
    setVidsCopied(false);
    try {
      const res = await fetch('/api/advisor/vids-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          videoStyle: vidsStyle,
          promptLanguage: vidsLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }
      setVidsResult(data as VidsPromptResult);
    } catch (err) {
      setVidsError(err instanceof Error ? err.message : 'تعذر توليد برومبت Google Vids.');
    } finally {
      setIsGeneratingVids(false);
    }
  };

  const handleCopyVidsPrompt = async () => {
    if (!vidsResult?.vidsPrompt) return;
    try {
      await navigator.clipboard.writeText(vidsResult.vidsPrompt);
      setVidsCopied(true);
      setTimeout(() => setVidsCopied(false), 2500);
    } catch {
      setVidsError('تعذر نسخ البرومبت تلقائياً.');
    }
  };

  if (isGenerating && !plan) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
        <div className="h-6 w-2/3 bg-slate-100 rounded animate-pulse" />
        <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
        <div className="h-4 w-5/6 bg-slate-100 rounded animate-pulse" />
        <div className="border-t border-slate-100 pt-6 space-y-3">
          <div className="h-5 w-1/3 bg-slate-100 rounded animate-pulse" />
          <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-4 w-4/5 bg-slate-100 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <>
        <div className="no-print bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="aspect-[16/9] w-full bg-slate-100 relative overflow-hidden">
            {!imgError ? (
              <img
                src="/src/assets/images/amal_tracks_colorful_1796630224157.jpg"
                alt="Amal Nazareth Vocational Studio - All Five Tracks and Core Subjects"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-sky-50 p-6 text-center">
                <BookOpen className="w-10 h-10 text-[#0369A1] mb-3" />
                <p className="text-sm font-medium text-slate-700">עמל נצרת · פרויקט גמר</p>
              </div>
            )}
          </div>
          <div className="p-6 sm:p-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900">{copy.planStageEmptyTitle}</h2>
              <button
                type="button"
                onClick={onPrint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{copy.exportPdfAlwaysBtn}</span>
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {copy.planStageEmptyBody}
            </p>
            <div className="pt-2 text-xs text-slate-500 flex flex-wrap items-center gap-2">
              {VOCATIONAL_TRACKS.map((track) => (
                <span key={track.id} className="inline-flex items-center gap-2">
                  <span>{getTrackLabel(track.id, uiLang)}</span>
                  <span aria-hidden="true">·</span>
                </span>
              ))}
              <span>
                {uiLang === 'he'
                  ? 'מקצועות ליבה'
                  : uiLang === 'bilingual'
                  ? 'مواضيع الأساس · מקצועות ליבה'
                  : 'مواضيع الأساس (מקצועות ליבה)'}
              </span>
            </div>
          </div>
        </div>

        {/* Printable blank A4 worksheet when exporting PDF before generating a plan */}
        <div className="hidden print:block print-stage bg-white p-2 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-300 pb-4">
            <div>
              <p className="text-xs font-medium text-slate-600">
                مدرسة التأهيل المهني עמל נצרת · תיכון מקצועי עמל נצרת
              </p>
              <h1 className="text-xl font-bold text-slate-900 mt-1">{copy.blankWorksheetTitle}</h1>
              <p className="text-xs text-slate-600 mt-1">{copy.blankWorksheetSubtitle}</p>
            </div>
            <div className="text-xs text-slate-500 font-mono-tabular">
              {new Date().toLocaleDateString('en-GB')}
            </div>
          </div>

          <div className="space-y-4 text-sm text-slate-800">
            <div className="border border-slate-300 rounded-lg p-4 h-24">
              <div className="font-semibold text-xs text-slate-600">{copy.section1Title}</div>
            </div>
            <div className="border border-slate-300 rounded-lg p-4 h-28">
              <div className="font-semibold text-xs text-slate-600">{copy.section2Title}</div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-slate-300 rounded-lg p-4 h-28">
                <div className="font-semibold text-xs text-slate-600">{copy.studentRoleLabel}</div>
              </div>
              <div className="border border-slate-300 rounded-lg p-4 h-28">
                <div className="font-semibold text-xs text-slate-600">{copy.coreIntegrationLabel}</div>
              </div>
            </div>
            <div className="border border-slate-300 rounded-lg p-4 h-32">
              <div className="font-semibold text-xs text-slate-600">{copy.section4Title}</div>
            </div>
            <div className="border border-slate-300 rounded-lg p-4 h-36">
              <div className="font-semibold text-xs text-slate-600">{copy.section5Title}</div>
            </div>
          </div>

          <div className="border-t border-slate-300 pt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>{copy.copyrightText}</span>
            <span dir="ltr" className="font-mono-tabular">
              fayad@nz.amalnet.k12.il
            </span>
          </div>
        </div>
      </>
    );
  }

  const weightedTotal = plan.rubric.reduce((sum, item) => {
    const score = rubricScores[item.key] ?? 85;
    return sum + (score * item.weight) / 100;
  }, 0);

  const trackDisplay =
    plan.secondaryTrack && plan.secondaryTrack !== 'none'
      ? `${getTrackLabel(plan.primaryTrack, uiLang)} + ${getTrackLabel(plan.secondaryTrack, uiLang)}`
      : getTrackLabel(plan.primaryTrack, uiLang);

  return (
    <article className="print-stage bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-7">
      {/* Print-only formal school letterhead */}
      <div className="hidden print:flex items-center justify-between border-b border-slate-300 pb-4 mb-4">
        <div>
          <p className="text-xs font-medium text-slate-600">
            مدرسة التأهيل المهني עמל נצרת · תיכון מקצועי עמל נצרת
          </p>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            وثيقة خطة مشروع التخرج | תוכנית פרויקט גמר
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {trackDisplay} · {getCoreSubjectLabel(plan.coreSubject, uiLang)} ·{' '}
            {getLevelLabel(plan.level, uiLang)}
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono-tabular">
          {new Date().toLocaleDateString('en-GB')}
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="font-medium text-slate-800">{trackDisplay}</span>
          <span aria-hidden="true">·</span>
          <span>{getCoreSubjectLabel(plan.coreSubject, uiLang)}</span>
          <span aria-hidden="true">·</span>
          <span>{getLevelLabel(plan.level, uiLang)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{copy.saveEditsBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{copy.cancelEditsBtn}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleStartEdit}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0369A1] bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{copy.editPlanBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? copy.copiedBtn : copy.copyPlanBtn}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{copy.printPdfBtn}</span>
          </button>

          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSavedDraft ? (
              <Check className="w-3.5 h-3.5 text-[#059669]" />
            ) : (
              <Bookmark className="w-3.5 h-3.5" />
            )}
            <span>{isSavedDraft ? copy.savedDraftBtn : copy.saveDraftBtn}</span>
          </button>

          <button
            type="button"
            onClick={onPublishLibrary}
            disabled={!isAuthenticated || isPublishing}
            title={!isAuthenticated ? copy.signInToPublishHint : undefined}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              isAuthenticated
                ? 'text-white bg-[#0369A1] hover:bg-[#075985] cursor-pointer'
                : 'text-slate-400 bg-slate-100 cursor-not-allowed'
            }`}
          >
            {isPublished ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
            <span>
              {isPublishing
                ? copy.publishingBtn
                : isPublished
                  ? copy.publishedLibraryBtn
                  : copy.publishLibraryBtn}
            </span>
          </button>
        </div>
      </div>

      {/* Section 1: Title & Summary */}
      <section className="space-y-2.5 print-break-avoid">
        <h3 className="text-xs font-semibold text-[#0369A1]">{copy.section1Title}</h3>
        {isEditing && draftEdit ? (
          <div className="space-y-3">
            <input
              type="text"
              value={draftEdit.title}
              onChange={(e) => setDraftEdit({ ...draftEdit, title: e.target.value })}
              className="w-full px-3 py-2 text-base font-bold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            />
            <textarea
              rows={3}
              value={draftEdit.summary}
              onChange={(e) => setDraftEdit({ ...draftEdit, summary: e.target.value })}
              className="w-full px-3 py-2 text-sm text-slate-700 bg-white border border-slate-300 rounded-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            />
          </div>
        ) : (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">{plan.title}</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{plan.summary}</p>
          </>
        )}
      </section>

      {/* Section 2: Project Goals */}
      <section className="pt-5 border-t border-slate-200 space-y-3 print-break-avoid">
        <h3 className="text-sm font-semibold text-slate-900">{copy.section2Title}</h3>
        {isEditing && draftEdit ? (
          <div className="space-y-2.5">
            {draftEdit.goals.map((goal, index) => (
              <div key={index} className="flex items-start gap-2.5">
                <span className="font-mono-tabular text-xs font-semibold text-[#0369A1] pt-2.5 shrink-0">
                  0{index + 1}.
                </span>
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => {
                    const nextGoals = [...draftEdit.goals];
                    nextGoals[index] = e.target.value;
                    setDraftEdit({ ...draftEdit, goals: nextGoals });
                  }}
                  className="flex-1 px-3 py-2 text-sm text-slate-700 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                />
              </div>
            ))}
          </div>
        ) : (
          <ol className="space-y-2.5">
            {plan.goals.map((goal, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                <span className="font-mono-tabular text-xs font-semibold text-[#0369A1] pt-0.5 shrink-0">
                  0{index + 1}.
                </span>
                <span>{goal}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Section 3: Role Division & Collaboration */}
      <section className="pt-5 border-t border-slate-200 space-y-4 print-break-avoid">
        <h3 className="text-sm font-semibold text-slate-900">{copy.section3Title}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-50 rounded-lg p-4 space-y-1.5">
            <h4 className="text-xs font-semibold text-slate-900">{copy.studentRoleLabel}</h4>
            {isEditing && draftEdit ? (
              <textarea
                rows={4}
                value={draftEdit.vocationalStudentRole}
                onChange={(e) =>
                  setDraftEdit({ ...draftEdit, vocationalStudentRole: e.target.value })
                }
                className="w-full px-3 py-2 text-sm text-slate-700 bg-white border border-slate-300 rounded-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
              />
            ) : (
              <p className="text-sm text-slate-700 leading-relaxed">{plan.vocationalStudentRole}</p>
            )}
          </div>
          <div className="bg-slate-50 rounded-lg p-4 space-y-1.5">
            <h4 className="text-xs font-semibold text-slate-900">{copy.coreIntegrationLabel}</h4>
            {isEditing && draftEdit ? (
              <textarea
                rows={4}
                value={draftEdit.coreTeacherIntegration}
                onChange={(e) =>
                  setDraftEdit({ ...draftEdit, coreTeacherIntegration: e.target.value })
                }
                className="w-full px-3 py-2 text-sm text-slate-700 bg-white border border-slate-300 rounded-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
              />
            ) : (
              <p className="text-sm text-slate-700 leading-relaxed">{plan.coreTeacherIntegration}</p>
            )}
          </div>
        </div>
      </section>

      {/* Section 4: Phases & Timeline */}
      <section className="pt-5 border-t border-slate-200 space-y-4 print-break-avoid">
        <h3 className="text-sm font-semibold text-slate-900">{copy.section4Title}</h3>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
          {isEditing && draftEdit
            ? draftEdit.phases.map((phase, idx) => (
                <div key={phase.phaseNumber} className="p-4 bg-white space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-[#0369A1] shrink-0">
                      0{phase.phaseNumber}
                    </span>
                    <input
                      type="text"
                      value={phase.title}
                      onChange={(e) => {
                        const nextPhases = [...draftEdit.phases];
                        nextPhases[idx] = { ...phase, title: e.target.value };
                        setDraftEdit({ ...draftEdit, phases: nextPhases });
                      }}
                      className="flex-1 px-2.5 py-1.5 text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                    />
                    <input
                      type="text"
                      value={phase.duration}
                      onChange={(e) => {
                        const nextPhases = [...draftEdit.phases];
                        nextPhases[idx] = { ...phase, duration: e.target.value };
                        setDraftEdit({ ...draftEdit, phases: nextPhases });
                      }}
                      className="sm:w-36 px-2.5 py-1.5 text-xs font-mono-tabular text-slate-700 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={phase.deliverables}
                    onChange={(e) => {
                      const nextPhases = [...draftEdit.phases];
                      nextPhases[idx] = { ...phase, deliverables: e.target.value };
                      setDraftEdit({ ...draftEdit, phases: nextPhases });
                    }}
                    className="w-full px-2.5 py-1.5 text-sm text-slate-600 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                  />
                </div>
              ))
            : plan.phases.map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 bg-white"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-[#0369A1]">
                        0{phase.phaseNumber}
                      </span>
                      <h4 className="text-sm font-semibold text-slate-900">{phase.title}</h4>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{phase.deliverables}</p>
                  </div>
                  <span className="font-mono-tabular text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
                    {phase.duration}
                  </span>
                </div>
              ))}
        </div>
      </section>

      {/* Section 5: Interactive Evaluation Rubric (מחוון הערכה) */}
      <section className="pt-5 border-t border-slate-200 space-y-4 print-break-avoid">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">{copy.section5Title}</h3>
          <span className="no-print text-xs text-slate-500">{copy.rubricInteractiveHint}</span>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                <th className="py-3 px-4 text-start">{copy.rubricCriterionCol}</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">{copy.rubricWeightCol}</th>
                <th className="no-print py-3 px-4 text-end whitespace-nowrap">{copy.rubricScoreCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {(isEditing && draftEdit ? draftEdit.rubric : plan.rubric).map((criterion, idx) => {
                const scoreVal = rubricScores[criterion.key] ?? 85;
                return (
                  <tr key={criterion.key} className="bg-white">
                    <td className="py-3.5 px-4 align-top">
                      {isEditing && draftEdit ? (
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            value={criterion.label}
                            onChange={(e) => {
                              const nextRubric = [...draftEdit.rubric];
                              nextRubric[idx] = { ...criterion, label: e.target.value };
                              setDraftEdit({ ...draftEdit, rubric: nextRubric });
                            }}
                            className="w-full px-2.5 py-1 text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                          />
                          <textarea
                            rows={2}
                            value={criterion.description}
                            onChange={(e) => {
                              const nextRubric = [...draftEdit.rubric];
                              nextRubric[idx] = { ...criterion, description: e.target.value };
                              setDraftEdit({ ...draftEdit, rubric: nextRubric });
                            }}
                            className="w-full px-2.5 py-1 text-xs text-slate-600 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                          />
                        </div>
                      ) : (
                        <>
                          <div className="font-semibold text-slate-900">{criterion.label}</div>
                          <div className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {criterion.description}
                          </div>
                        </>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center align-top font-mono-tabular font-semibold text-slate-800 whitespace-nowrap">
                      {isEditing && draftEdit ? (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={criterion.weight}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                            const nextRubric = [...draftEdit.rubric];
                            nextRubric[idx] = { ...criterion, weight: val };
                            setDraftEdit({ ...draftEdit, rubric: nextRubric });
                          }}
                          className="w-16 px-2 py-1 text-center text-xs font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                        />
                      ) : (
                        `${criterion.weight}%`
                      )}
                    </td>
                    <td className="no-print py-3.5 px-4 align-top">
                      <div className="flex items-center justify-end gap-3">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          aria-label={criterion.label}
                          value={scoreVal}
                          onChange={(e) =>
                            setRubricScores((prev) => ({
                              ...prev,
                              [criterion.key]: Number(e.target.value),
                            }))
                          }
                          className="w-24 accent-[#0369A1] cursor-pointer"
                        />
                        <span className="font-mono-tabular text-xs font-semibold text-slate-900 w-9 text-end">
                          {scoreVal}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200">
                <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                  {copy.rubricTotalLabel}
                </td>
                <td className="py-3 px-4 text-center font-mono-tabular text-xs font-semibold text-slate-700">
                  {isEditing && draftEdit
                    ? `${draftEdit.rubric.reduce((s, r) => s + r.weight, 0)}%`
                    : `${plan.rubric.reduce((s, r) => s + r.weight, 0)}%`}
                </td>
                <td className="no-print py-3 px-4 text-end font-mono-tabular text-base font-bold text-[#0369A1]">
                  {Math.round(weightedTotal)} / 100
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Section 6: Google Vids Video Prompt Generator */}
      <section className="no-print pt-5 border-t border-slate-200 space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Video className="w-4 h-4 text-[#0369A1]" />
            <span>{copy.vidsSectionTitle}</span>
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">{copy.vidsSectionSubtitle}</p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="vids-style-select" className="block text-xs font-semibold text-slate-800">
                {copy.vidsStyleLabel}
              </label>
              <select
                id="vids-style-select"
                value={vidsStyle}
                onChange={(e) => setVidsStyle(e.target.value as VidsVideoStyle)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
              >
                <option value="pitch">{copy.vidsStylePitch}</option>
                <option value="process">{copy.vidsStyleProcess}</option>
                <option value="marketing">{copy.vidsStyleMarketing}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vids-lang-select" className="block text-xs font-semibold text-slate-800">
                {copy.vidsLangLabel}
              </label>
              <select
                id="vids-lang-select"
                value={vidsLang}
                onChange={(e) => setVidsLang(e.target.value as VidsPromptLanguage)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
              >
                <option value="en">{copy.vidsLangEn}</option>
                <option value="ar">{copy.vidsLangAr}</option>
                <option value="he">{copy.vidsLangHe}</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateVidsPrompt}
            disabled={isGeneratingVids}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <Video className="w-3.5 h-3.5" />
            <span>{isGeneratingVids ? copy.vidsGeneratingBtn : copy.vidsGenerateBtn}</span>
          </button>

          {vidsError && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs">
              {vidsError}
            </div>
          )}

          {vidsResult && (
            <div className="space-y-4 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">
                  {copy.vidsPromptBoxLabel}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 font-mono-tabular">
                    {vidsResult.durationEstimate}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyVidsPrompt}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {vidsCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{vidsCopied ? copy.copiedBtn : copy.vidsCopyPromptBtn}</span>
                  </button>
                </div>
              </div>

              <div
                dir={vidsLang === 'en' ? 'ltr' : 'rtl'}
                className="bg-white border border-slate-200 rounded-lg p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap select-all"
              >
                {vidsResult.vidsPrompt}
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-slate-800">
                  {copy.vidsStoryboardTitle} — {vidsResult.videoTitle}
                </h4>
                <div
                  dir={vidsLang === 'en' ? 'ltr' : 'rtl'}
                  className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden bg-white"
                >
                  {vidsResult.scenes.map((scene) => (
                    <div key={scene.sceneNumber} className="p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                        <span className="font-mono-tabular text-[#0369A1]">
                          0{scene.sceneNumber}
                        </span>
                        <span>{scene.title}</span>
                      </div>
                      <p className="text-slate-600">
                        <span className="font-semibold text-slate-700">
                          {copy.vidsVisualCueLabel}:{' '}
                        </span>
                        {scene.visualCue}
                      </p>
                      <p className="text-slate-700">
                        <span className="font-semibold text-slate-800">
                          {copy.vidsVoiceoverLabel}:{' '}
                        </span>
                        {scene.voiceover}
                      </p>
                      <p className="text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {copy.vidsOnScreenLabel}:{' '}
                        </span>
                        {scene.onScreenText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Follow-up Question & Quick Refinements */}
      <section className="no-print pt-5 border-t border-slate-200 space-y-3">
        <p className="text-sm font-medium text-slate-900">{plan.followUpQuestion}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() =>
              onQuickRefine(
                uiLang === 'he'
                  ? 'התאם את רמת הקושי של הפרויקט שתתאים יותר לתלמידים.'
                  : 'عدّل مستوى الصعوبة ليكون أكثر ملاءمة لمستوى طلابي.'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#0369A1]" />
            <span>{copy.quickAdjustDifficulty}</span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={() =>
              onQuickRefine(
                uiLang === 'he'
                  ? 'הוזל עלויות וחומרים תוך שמירה על איכות הפרויקט.'
                  : 'قلل التكلفة والمواد المطلوبة مع الحفاظ على القيمة المهنية للمشروع.'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Coins className="w-3.5 h-3.5 text-[#D97706]" />
            <span>{copy.quickReduceCost}</span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={() =>
              onQuickRefine(
                uiLang === 'he'
                  ? 'הוסף פרטים מעשיים נוספים, רשימת ציוד, ונקודות ביקורת לתלמיד.'
                  : 'أضف تفاصيل عملية إضافية، قائمة أدوات أساسية، ونقاط متابعة أسبوعية.'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#059669]" />
            <span>{copy.quickAddDetails}</span>
          </button>
        </div>

        <form onSubmit={handleCustomRefineSubmit} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={customRefineText}
            onChange={(e) => setCustomRefineText(e.target.value)}
            placeholder={copy.customRefinePlaceholder}
            disabled={isGenerating}
            className="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0369A1] focus:bg-white"
          />
          <button
            type="submit"
            disabled={!customRefineText.trim() || isGenerating}
            className="px-3.5 py-2 bg-[#0369A1] hover:bg-[#075985] text-white text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{copy.customRefineBtn}</span>
          </button>
        </form>
      </section>

      {/* Print-only formal copyright footer */}
      <div className="hidden print:flex items-center justify-between border-t border-slate-300 pt-3 text-[11px] text-slate-500">
        <span>{copy.copyrightText}</span>
        <span dir="ltr" className="font-mono-tabular">
          fayad@nz.amalnet.k12.il
        </span>
      </div>
    </article>
  );
}
