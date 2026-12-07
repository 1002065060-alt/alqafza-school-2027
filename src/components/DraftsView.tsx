import { useState } from 'react';
import { ArrowUpRight, Trash2, Printer, ChevronRight, ChevronLeft } from 'lucide-react';
import {
  GraduationProjectPlan,
  UiLanguage,
  getTrackLabel,
  getCoreSubjectLabel,
  getLevelLabel,
} from '../types/project';
import { UiCopy } from '../i18n/uiCopy';

interface DraftsViewProps {
  copy: UiCopy;
  uiLang: UiLanguage;
  drafts: GraduationProjectPlan[];
  onLoadDraft: (plan: GraduationProjectPlan) => void;
  onExportDraftPdf: (plan: GraduationProjectPlan) => void;
  onDeleteDraft: (projectId: string) => void;
}

const ITEMS_PER_PAGE = 6;

export function DraftsView({
  copy,
  uiLang,
  drafts,
  onLoadDraft,
  onExportDraftPdf,
  onDeleteDraft,
}: DraftsViewProps) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(drafts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedDrafts = drafts.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">{copy.draftsTitle}</h1>
        <p className="text-sm text-slate-600 max-w-2xl">{copy.draftsSubtitle}</p>
      </div>

      {drafts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-600">{copy.draftsEmpty}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {pagedDrafts.map((draft) => {
              const trackLine =
                draft.secondaryTrack && draft.secondaryTrack !== 'none'
                  ? `${getTrackLabel(draft.primaryTrack, uiLang)} + ${getTrackLabel(
                      draft.secondaryTrack,
                      uiLang
                    )}`
                  : getTrackLabel(draft.primaryTrack, uiLang);

              return (
                <div
                  key={draft.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="text-xs text-slate-500 font-mono-tabular">
                      {draft.updatedAtIso
                        ? new Date(draft.updatedAtIso).toLocaleDateString('en-GB')
                        : ''}
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 leading-snug">
                      {draft.title}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {draft.summary}
                    </p>
                    <div className="pt-1 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                      <span className="font-medium text-slate-700">{trackLine}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getCoreSubjectLabel(draft.coreSubject, uiLang)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getLevelLabel(draft.level, uiLang)}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadDraft(draft)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>{copy.draftLoadBtn}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onExportDraftPdf(draft)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{copy.libraryPdfBtn}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteDraft(draft.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{copy.draftDeleteBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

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
        </>
      )}
    </section>
  );
}
