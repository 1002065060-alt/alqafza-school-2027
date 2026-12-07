import { FormEvent, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import {
  VOCATIONAL_TRACKS,
  CORE_SUBJECTS,
  STUDENT_LEVELS,
  OUTPUT_LANGUAGES,
  VocationalTrackId,
  SecondaryTrackId,
  CoreSubjectId,
  StudentLevel,
  OutputLanguage,
  UiLanguage,
  ChatMessage,
} from '../types/project';
import { UiCopy } from '../i18n/uiCopy';

export interface BuilderSelections {
  primaryTrack: VocationalTrackId;
  secondaryTrack: SecondaryTrackId;
  coreSubject: CoreSubjectId;
  level: StudentLevel;
  outputLanguage: OutputLanguage;
}

interface AdvisorPaneProps {
  copy: UiCopy;
  uiLang: UiLanguage;
  selections: BuilderSelections;
  onChangeSelections: (next: BuilderSelections) => void;
  onGenerateFromBuilder: () => void;
  messages: ChatMessage[];
  chatInput: string;
  onChangeChatInput: (val: string) => void;
  onSendChat: (text: string) => void;
  isGenerating: boolean;
  errorMessage: string | null;
}

export function AdvisorPane({
  copy,
  uiLang,
  selections,
  onChangeSelections,
  onGenerateFromBuilder,
  messages,
  chatInput,
  onChangeChatInput,
  onSendChat,
  isGenerating,
  errorMessage,
}: AdvisorPaneProps) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isGenerating) return;
    onSendChat(trimmed);
  };

  const trackDisplayName = (ar: string, he: string) => {
    if (uiLang === 'he') return he;
    if (uiLang === 'bilingual') return `${ar} · ${he}`;
    return `${ar} (${he})`;
  };

  return (
    <aside className="no-print bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
      {/* Welcome & Numbered Guide */}
      <div className="p-5 border-b border-slate-200 bg-slate-50/70 space-y-2.5">
        <p className="text-sm text-slate-800 leading-relaxed font-medium">
          {copy.welcomeGreeting}
        </p>
        <ul className="text-xs text-slate-600 space-y-1">
          <li>{copy.welcomeStep1}</li>
          <li>{copy.welcomeStep2}</li>
          <li>{copy.welcomeStep3}</li>
          <li>{copy.welcomeStep4}</li>
        </ul>
      </div>

      {/* Quick Builder Controls */}
      <div className="p-5 border-b border-slate-200 space-y-4">
        <h2 className="text-xs font-semibold text-slate-500">{copy.quickBuilderTitle}</h2>

        {/* 1. Primary Track */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-800">
            {copy.primaryTrackLabel}
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {VOCATIONAL_TRACKS.map((track) => {
              const active = selections.primaryTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    const nextSecondary =
                      selections.secondaryTrack === track.id ? 'none' : selections.secondaryTrack;
                    onChangeSelections({
                      ...selections,
                      primaryTrack: track.id,
                      secondaryTrack: nextSecondary,
                    });
                  }}
                  className={`w-full text-start px-3 py-2 rounded-lg text-xs font-medium border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-[#0369A1] text-white border-[#0369A1]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{trackDisplayName(track.ar, track.he)}</span>
                  <span
                    className={`font-mono-tabular text-[11px] shrink-0 ${
                      active ? 'text-sky-100' : 'text-slate-400'
                    }`}
                  >
                    0{track.number}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Combine Secondary Track */}
        <div className="space-y-1.5">
          <label
            htmlFor="secondary-track-select"
            className="block text-xs font-semibold text-slate-800"
          >
            {copy.secondaryTrackLabel}
          </label>
          <select
            id="secondary-track-select"
            value={selections.secondaryTrack}
            onChange={(e) =>
              onChangeSelections({
                ...selections,
                secondaryTrack: e.target.value as SecondaryTrackId,
              })
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
          >
            <option value="none">{copy.noCombineOption}</option>
            {VOCATIONAL_TRACKS.filter((t) => t.id !== selections.primaryTrack).map((track) => (
              <option key={track.id} value={track.id}>
                0{track.number} — {trackDisplayName(track.ar, track.he)}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Core Subject */}
        <div className="space-y-1.5">
          <label htmlFor="core-subject-select" className="block text-xs font-semibold text-slate-800">
            {copy.coreSubjectLabel}
          </label>
          <select
            id="core-subject-select"
            value={selections.coreSubject}
            onChange={(e) =>
              onChangeSelections({
                ...selections,
                coreSubject: e.target.value as CoreSubjectId,
              })
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
          >
            {CORE_SUBJECTS.map((subj) => (
              <option key={subj.id} value={subj.id}>
                {trackDisplayName(subj.ar, subj.he)}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Level & 4. Output Language */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-800">{copy.levelLabel}</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {STUDENT_LEVELS.map((lvl) => {
                const active = selections.level === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => onChangeSelections({ ...selections, level: lvl.id })}
                    className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {uiLang === 'he' ? lvl.he : lvl.ar}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-800">
              {copy.outputLangLabel}
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {OUTPUT_LANGUAGES.map((lang) => {
                const active = selections.outputLanguage === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => onChangeSelections({ ...selections, outputLanguage: lang.id })}
                    className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {uiLang === 'he' ? lang.he : lang.ar}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onGenerateFromBuilder}
          disabled={isGenerating}
          className="w-full py-2.5 px-4 bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isGenerating ? copy.generatingBtn : copy.generatePlanBtn}</span>
        </button>
      </div>

      {/* Interactive Chat History & Free Input */}
      <div className="flex-1 flex flex-col min-h-[220px]">
        <div className="flex-1 max-h-[260px] overflow-y-auto p-4 space-y-3 bg-slate-50/40">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`text-xs leading-relaxed rounded-lg px-3.5 py-2.5 ${
                msg.role === 'user'
                  ? 'bg-[#0369A1] text-white ms-6'
                  : 'bg-white border border-slate-200 text-slate-800 me-4'
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>
            </div>
          ))}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs space-y-1">
              <div className="font-semibold">{copy.errorTitle}</div>
              <div>{errorMessage}</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 bg-white space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => onChangeChatInput(e.target.value)}
              placeholder={copy.chatPlaceholder}
              disabled={isGenerating}
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0369A1] focus:bg-white"
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || isGenerating}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{copy.sendChatBtn}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-normal">{copy.shorthandHint}</p>
        </form>
      </div>
    </aside>
  );
}
