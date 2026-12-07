import { useState } from 'react';
import { Trash2, ArrowUpRight, Info, Printer, ChevronRight, ChevronLeft } from 'lucide-react';
import {
  VOCATIONAL_TRACKS,
  SchoolProjectDocument,
  GraduationProjectPlan,
  VocationalTrackId,
  UiLanguage,
  getTrackLabel,
  getCoreSubjectLabel,
  getLevelLabel,
} from '../types/project';
import { UiCopy } from '../i18n/uiCopy';
import { STARTER_SCHOOL_PROJECTS } from '../data/starterTemplates';

interface SchoolLibraryViewProps {
  copy: UiCopy;
  uiLang: UiLanguage;
  sharedProjects: SchoolProjectDocument[];
  currentUserUid: string | null;
  isAuthenticated: boolean;
  onLoadProject: (plan: GraduationProjectPlan) => void;
  onExportProjectPdf: (plan: GraduationProjectPlan) => void;
  onDeleteShared: (projectId: string) => void;
}

const ITEMS_PER_PAGE = 6;

export function SchoolLibraryView({
  copy,
  uiLang,
  sharedProjects,
  currentUserUid,
  isAuthenticated,
  onLoadProject,
  onExportProjectPdf,
  onDeleteShared,
}: SchoolLibraryViewProps) {
  const [filterTrack, setFilterTrack] = useState<'all' | VocationalTrackId>('all');
  const [page, setPage] = useState(1);

  const combined: Array<SchoolProjectDocument & { isStarter: boolean }> = [
    ...sharedProjects.map((p) => ({ ...p, isStarter: false })),
    ...STARTER_SCHOOL_PROJECTS.map((p) => ({ ...p, isStarter: true })),
  ];

  const filtered =
    filterTrack === 'all'
      ? combined
      : combined.filter(
          (item) => item.primaryTrack === filterTrack || item.secondaryTrack === filterTrack
        );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const toPlan = (doc: SchoolProjectDocument): GraduationProjectPlan => ({
    id: doc.id,
    primaryTrack: doc.primaryTrack,
    secondaryTrack: doc.secondaryTrack,
    coreSubject: doc.coreSubject,
    level: doc.level,
    outputLanguage: doc.outputLanguage,
    title: doc.title,
    summary: doc.summary,
    goals: doc.goals,
    vocationalStudentRole: doc.vocationalStudentRole,
    coreTeacherIntegration: doc.coreTeacherIntegration,
    phases: doc.phases,
    rubric: doc.rubric,
    followUpQuestion:
      doc.outputLanguage === 'he'
        ? 'האם תרצה להתאים את רמת הקושי, להוזיל עלויות או להוסיף פרטים נוספים?'
        : 'هل تود تعديل مستوى الصعوبة، تقليل التكلفة، أو إضافة تفاصيل أخرى؟',
  });

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">{copy.libraryTitle}</h1>
        <p className="text-sm text-slate-600 max-w-2xl">{copy.librarySubtitle}</p>
      </div>

      {!isAuthenticated && (
        <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
          <Info className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
          <span>{copy.librarySignInNotice}</span>
        </div>
      )}

      {/* Track Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => {
            setFilterTrack('all');
            setPage(1);
          }}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            filterTrack === 'all'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {copy.libraryFilterAll}
        </button>
        {VOCATIONAL_TRACKS.map((track) => (
          <button
            key={track.id}
            type="button"
            onClick={() => {
              setFilterTrack(track.id);
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filterTrack === track.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {uiLang === 'he' ? track.shortHe : track.shortAr}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {pagedItems.map((item) => {
          const trackLine =
            item.secondaryTrack && item.secondaryTrack !== 'none'
              ? `${getTrackLabel(item.primaryTrack, uiLang)} + ${getTrackLabel(
                  item.secondaryTrack,
                  uiLang
                )}`
              : getTrackLabel(item.primaryTrack, uiLang);

          const plan = toPlan(item);

          return (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                  <span>{item.isStarter ? copy.libraryStarterLabel : copy.librarySharedLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.authorName}</span>
                </div>

                <h2 className="text-base font-semibold text-slate-900 leading-snug">
                  {item.title}
                </h2>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {item.summary}
                </p>

                <div className="pt-1 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-slate-700">{trackLine}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getCoreSubjectLabel(item.coreSubject, uiLang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getLevelLabel(item.level, uiLang)}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onLoadProject(plan)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>{copy.libraryLoadBtn}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onExportProjectPdf(plan)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{copy.libraryPdfBtn}</span>
                  </button>
                </div>

                {!item.isStarter && currentUserUid && item.authorUid === currentUserUid && (
                  <button
                    type="button"
                    onClick={() => onDeleteShared(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{copy.libraryDeleteBtn}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{copy.prevPageBtn}</span>
          </button>

          <span className="font-mono-tabular text-xs text-slate-600">
            {copy.pageLabel} {safePage} {copy.ofLabel} {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <span>{copy.nextPageBtn}</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
