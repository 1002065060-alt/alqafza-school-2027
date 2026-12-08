/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { User } from 'firebase/auth';
import { LogIn, LogOut, Globe, Printer, ChevronRight, ChevronLeft, Mail } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar, AppView } from './components/TopBar';
import { AdvisorPane, BuilderSelections } from './components/AdvisorPane';
import { PlanStage } from './components/PlanStage';
import { SchoolLibraryView } from './components/SchoolLibraryView';
import { DraftsView } from './components/DraftsView';
import { HelpView } from './components/HelpView';
import {
  GraduationProjectPlan,
  SchoolProjectDocument,
  ChatMessage,
  UiLanguage,
  VocationalTrackId,
  TrackRequirementFile,
} from './types/project';
import { getUiCopy } from './i18n/uiCopy';
import {
  subscribeAuth,
  signInWithGoogle,
  signOutTeacher,
  subscribeSchoolLibrary,
  publishProjectToLibrary,
  deleteLibraryProject,
  saveCloudDraft,
  subscribeCloudDrafts,
  deleteCloudDraft,
} from './lib/firebase';
import {
  loadLocalDrafts,
  saveLocalDraft,
  deleteLocalDraft,
  formatPlanAsText,
  TrackRequirementsMap,
  loadTrackRequirements,
  saveTrackRequirements,
} from './lib/planStorage';

function generateProjectId() {
  return `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const DEFAULT_SELECTIONS: BuilderSelections = {
  primaryTrack: 'culinary',
  secondaryTrack: 'none',
  coreSubject: 'math',
  level: 'intermediate',
  outputLanguage: 'ar',
};

const VIEW_ORDER: AppView[] = ['advisor', 'library', 'drafts', 'help'];

function parseViewFromHash(): AppView {
  const hash = window.location.hash.replace('#', '').trim();
  if (VIEW_ORDER.includes(hash as AppView)) {
    return hash as AppView;
  }
  return 'advisor';
}

function AppContent() {
  const [uiLang, setUiLang] = useState<UiLanguage>('ar');
  const copy = getUiCopy(uiLang);

  const [activeView, setActiveView] = useState<AppView>(() => parseViewFromHash());
  const [selections, setSelections] = useState<BuilderSelections>(DEFAULT_SELECTIONS);
  const [currentPlan, setCurrentPlan] = useState<GraduationProjectPlan | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastPayload, setLastPayload] = useState<{
    message?: string;
    selections?: BuilderSelections;
    currentPlan?: GraduationProjectPlan | null;
    userDisplayBubble?: string;
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [isSavedDraft, setIsSavedDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [pendingPrint, setPendingPrint] = useState(false);

  const [drafts, setDrafts] = useState<GraduationProjectPlan[]>(() => loadLocalDrafts());
  const [trackRequirements, setTrackRequirements] = useState<TrackRequirementsMap>(() =>
    loadTrackRequirements()
  );
  const [sharedProjects, setSharedProjects] = useState<SchoolProjectDocument[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSetTrackRequirement = useCallback(
    (trackId: VocationalTrackId, file: TrackRequirementFile | null) => {
      setTrackRequirements((prev) => {
        const next: TrackRequirementsMap = { ...prev };
        if (file) {
          next[trackId] = file;
        } else {
          delete next[trackId];
        }
        saveTrackRequirements(next);
        return next;
      });
    },
    []
  );

  useEffect(() => {
    document.documentElement.lang = uiLang === 'he' ? 'he' : 'ar';
    document.documentElement.dir = 'rtl';
  }, [uiLang]);

  const navigateToView = useCallback((view: AppView) => {
    setActiveView(view);
    if (window.location.hash !== `#${view}`) {
      window.location.hash = view;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(parseViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (pendingPrint && activeView === 'advisor') {
      const timer = setTimeout(() => {
        setPendingPrint(false);
        window.print();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [pendingPrint, activeView, currentPlan?.id]);

  useEffect(() => {
    const unsubscribe = subscribeAuth((firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setSharedProjects([]);
      setDrafts(loadLocalDrafts());
      return;
    }
    const unsubscribeLibrary = subscribeSchoolLibrary(
      true,
      (projects) => {
        setSharedProjects(projects);
      },
      (err) => {
        setAuthError(err.message);
      }
    );
    const unsubscribeDrafts = subscribeCloudDrafts(
      user.uid,
      (cloudDrafts) => {
        const local = loadLocalDrafts();
        const mergedMap = new Map<string, GraduationProjectPlan>();
        local.forEach((d) => mergedMap.set(d.id, d));
        cloudDrafts.forEach((d) => mergedMap.set(d.id, d));
        const merged = Array.from(mergedMap.values()).sort((a, b) =>
          (b.updatedAtIso || '').localeCompare(a.updatedAtIso || '')
        );
        setDrafts(merged);
      },
      (err) => {
        setAuthError(err.message);
      }
    );
    return () => {
      unsubscribeLibrary();
      unsubscribeDrafts();
    };
  }, [authReady, user]);

  const callAdvisorApi = useCallback(
    async (
      payload: {
        message?: string;
        selections?: BuilderSelections;
        currentPlan?: GraduationProjectPlan | null;
        userDisplayBubble?: string;
      },
      options?: { isRetry?: boolean }
    ) => {
      setIsGenerating(true);
      setErrorMessage(null);
      setLastPayload(payload);

      const userBubbleText = options?.isRetry
        ? ''
        : payload.userDisplayBubble || payload.message || '';
      const nextHistory: ChatMessage[] = userBubbleText
        ? [
            ...messages,
            {
              id: `u_${Date.now()}`,
              role: 'user',
              text: userBubbleText,
              timestamp: new Date().toISOString(),
            },
          ]
        : messages;

      if (userBubbleText) {
        setMessages(nextHistory);
      }

      try {
        const targetPrimary =
          payload.selections?.primaryTrack ?? payload.currentPlan?.primaryTrack ?? selections.primaryTrack;
        const targetSecondary =
          payload.selections?.secondaryTrack ??
          payload.currentPlan?.secondaryTrack ??
          selections.secondaryTrack;

        const activeReqFiles: TrackRequirementFile[] = [];
        const primaryReq = trackRequirements[targetPrimary];
        if (primaryReq) {
          activeReqFiles.push(primaryReq);
        }
        if (targetSecondary !== 'none' && targetSecondary !== targetPrimary) {
          const secondaryReq = trackRequirements[targetSecondary];
          if (secondaryReq) {
            activeReqFiles.push(secondaryReq);
          }
        }

        const res = await fetch('/api/advisor/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: payload.message,
            selections: payload.selections,
            currentPlan: payload.currentPlan,
            history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
            requirementsFiles: activeReqFiles,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || `Request failed (${res.status})`);
        }

        let nextPlan: GraduationProjectPlan | null = payload.currentPlan ?? null;
        if (data.plan) {
          const createdPlan: GraduationProjectPlan = {
            ...data.plan,
            id: payload.currentPlan?.id || generateProjectId(),
            updatedAtIso: new Date().toISOString(),
          };
          nextPlan = createdPlan;
          setCurrentPlan(createdPlan);
          setSelections({
            primaryTrack: createdPlan.primaryTrack,
            secondaryTrack: createdPlan.secondaryTrack,
            coreSubject: createdPlan.coreSubject,
            level: createdPlan.level,
            outputLanguage: createdPlan.outputLanguage,
          });
          setIsSavedDraft(false);
          setIsPublished(false);
          setCopied(false);
        }

        const assistantText =
          data.assistantMessage ||
          (nextPlan
            ? `${nextPlan.title}\n\n${nextPlan.followUpQuestion}`
            : copy.welcomeGreeting);

        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: assistantText,
            timestamp: new Date().toISOString(),
            planSnapshot: nextPlan,
          },
        ]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'حدث خطأ أثناء الاتصال بالمستشار الذكي.';
        setErrorMessage(msg);
      } finally {
        setIsGenerating(false);
      }
    },
    [messages, copy.welcomeGreeting, selections.primaryTrack, selections.secondaryTrack, trackRequirements]
  );

  const handleGenerateFromBuilder = () => {
    const promptSummary =
      uiLang === 'he'
        ? `צור תוכנית פרויקט גמר בהתאם לבחירות: מגמה ${selections.primaryTrack}${
            selections.secondaryTrack !== 'none' ? ` בשילוב ${selections.secondaryTrack}` : ''
          }, מקצוע ליבה ${selections.coreSubject}, רמה ${selections.level}, שפת פלט ${
            selections.outputLanguage
          }.`
        : `ولّد خطة مشروع تخرج حسب الاختيارات: التخصص ${selections.primaryTrack}${
            selections.secondaryTrack !== 'none' ? ` مع ${selections.secondaryTrack}` : ''
          }، موضوع الأساس ${selections.coreSubject}، المستوى ${selections.level}، لغة المخرجات ${
            selections.outputLanguage
          }.`;

    callAdvisorApi({
      message: promptSummary,
      selections,
      currentPlan: null,
      userDisplayBubble:
        uiLang === 'he' ? 'בקשה ליצירת תוכנית מהבחירה המהירה' : 'طلب توليد خطة من لوحة الاختيار السريع',
    });
  };

  const handleUpdatePlanFromBuilder = () => {
    if (!currentPlan) {
      handleGenerateFromBuilder();
      return;
    }
    const promptSummary =
      uiLang === 'he'
        ? `עדכן והתאם את התוכנית הקיימת לבחירות המעודכנות: מגמה ${selections.primaryTrack}${
            selections.secondaryTrack !== 'none' ? ` בשילוב ${selections.secondaryTrack}` : ''
          }, מקצוע ליבה ${selections.coreSubject}, רמה ${selections.level}, שפת פלט ${
            selections.outputLanguage
          }.`
        : `عدّل وحدّث الخطة الحالية لتناسب الاختيارات المحدثة: التخصص ${selections.primaryTrack}${
            selections.secondaryTrack !== 'none' ? ` مع ${selections.secondaryTrack}` : ''
          }، موضوع الأساس ${selections.coreSubject}، المستوى ${selections.level}، لغة المخرجات ${
            selections.outputLanguage
          }.`;

    callAdvisorApi({
      message: promptSummary,
      selections,
      currentPlan,
      userDisplayBubble:
        uiLang === 'he' ? 'עדכון התוכנית הקיימת לפי הבחירות' : 'تحديث الخطة الحالية وفق الاختيارات',
    });
  };

  const handleDirectUpdatePlan = useCallback((updatedPlan: GraduationProjectPlan) => {
    setCurrentPlan(updatedPlan);
    setIsSavedDraft(false);
    setIsPublished(false);
    setCopied(false);
  }, []);

  const handleSendChat = (text: string) => {
    setChatInput('');
    callAdvisorApi({
      message: text,
      selections: currentPlan ? undefined : selections,
      currentPlan,
      userDisplayBubble: text,
    });
  };

  const handleTryExampleFromHelp = (examplePrompt: string) => {
    navigateToView('advisor');
    callAdvisorApi({
      message: examplePrompt,
      selections: undefined,
      currentPlan: null,
      userDisplayBubble: examplePrompt,
    });
  };

  const handleNewProject = () => {
    setCurrentPlan(null);
    setMessages([]);
    setErrorMessage(null);
    setIsSavedDraft(false);
    setIsPublished(false);
    setCopied(false);
    navigateToView('advisor');
  };

  const handleResetBuilder = useCallback(() => {
    setSelections({
      primaryTrack: 'ict',
      secondaryTrack: 'none',
      coreSubject: 'none',
      level: 'intermediate',
      outputLanguage: uiLang,
    });
    setTrackRequirements({});
    saveTrackRequirements({});
    setChatInput('');
    setCurrentPlan(null);
    setMessages([]);
    setErrorMessage(null);
    setLastPayload(null);
    setIsSavedDraft(false);
    setIsPublished(false);
    setCopied(false);
  }, [uiLang]);

  const handleCopyPlan = async () => {
    if (!currentPlan) return;
    try {
      await navigator.clipboard.writeText(formatPlanAsText(currentPlan, uiLang));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorMessage('تعذر النسخ إلى الحافظة تلقائياً.');
    }
  };

  const handleAlwaysExportPdf = () => {
    if (activeView === 'advisor') {
      window.print();
    } else {
      navigateToView('advisor');
      setPendingPrint(true);
    }
  };

  const handleExportSpecificPlanPdf = (plan: GraduationProjectPlan) => {
    handleLoadProject(plan);
    setPendingPrint(true);
  };

  const handleSaveDraft = async () => {
    if (!currentPlan) return;
    const updated = saveLocalDraft(currentPlan);
    setDrafts(updated);
    setIsSavedDraft(true);
    if (user) {
      try {
        await saveCloudDraft(currentPlan, user);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'تعذر مزامنة المسودة مع Firebase.');
      }
    }
  };

  const handleDeleteDraft = async (projectId: string) => {
    setDrafts(deleteLocalDraft(projectId));
    if (user) {
      try {
        await deleteCloudDraft(user.uid, projectId);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'تعذر حذف المسودة من Firebase.');
      }
    }
  };

  const handlePublishLibrary = async () => {
    if (!currentPlan || !user) return;
    setIsPublishing(true);
    setAuthError(null);
    try {
      await publishProjectToLibrary(currentPlan, user);
      setIsPublished(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'تعذر النشر في مكتبة المدرسة.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDeleteShared = async (projectId: string) => {
    try {
      await deleteLibraryProject(projectId);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'تعذر حذف المشروع من المكتبة.');
    }
  };

  const handleLoadProject = (plan: GraduationProjectPlan) => {
    setCurrentPlan(plan);
    setSelections({
      primaryTrack: plan.primaryTrack,
      secondaryTrack: plan.secondaryTrack,
      coreSubject: plan.coreSubject,
      level: plan.level,
      outputLanguage: plan.outputLanguage,
    });
    setMessages([
      {
        id: `loaded_${Date.now()}`,
        role: 'assistant',
        text: `${plan.title}\n\n${plan.followUpQuestion}`,
        timestamp: new Date().toISOString(),
        planSnapshot: plan,
      },
    ]);
    setIsSavedDraft(false);
    setIsPublished(false);
    setCopied(false);
    navigateToView('advisor');
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'تعذر تسجيل الدخول بحساب Google.');
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    try {
      await signOutTeacher();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'تعذر تسجيل الخروج.');
    }
  };

  const currentViewIdx = VIEW_ORDER.indexOf(activeView);
  const prevView = currentViewIdx > 0 ? VIEW_ORDER[currentViewIdx - 1] : null;
  const nextView = currentViewIdx < VIEW_ORDER.length - 1 ? VIEW_ORDER[currentViewIdx + 1] : null;

  const viewLabel = (v: AppView) => {
    if (v === 'advisor') return copy.navAdvisor;
    if (v === 'library') return copy.navLibrary;
    if (v === 'drafts') return copy.navDrafts;
    return copy.navHelp;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <TopBar
        copy={copy}
        activeView={activeView}
        onSelectView={navigateToView}
        onNewProject={handleNewProject}
      />

      {/* Workspace Sub-Toolbar: Language Toggle, Persistent PDF Export & Teacher Auth */}
      <div className="no-print border-b border-slate-200 bg-white/70">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">{copy.uiLangLabel}:</span>
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'ar', label: 'العربية' },
                  { id: 'he', label: 'עברית' },
                  { id: 'bilingual', label: 'ثنائي اللغة' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setUiLang(opt.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    uiLang === opt.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleAlwaysExportPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{copy.exportPdfAlwaysBtn}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-3 text-xs">
                <span className="text-slate-700 font-medium truncate max-w-[180px]">
                  {user.displayName || user.email || copy.teacherConnected}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{copy.signOutBtn}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0369A1]" />
                <span>{copy.signInBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {authError && (
        <div className="no-print max-w-[1360px] mx-auto w-full px-4 sm:px-6 pt-4">
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-2.5 text-xs">
            {authError}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeView === 'advisor' && (
          <div className="space-y-6">
            <div className="no-print space-y-1.5 max-w-3xl">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                {copy.heroTitle}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">{copy.heroSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 xl:col-span-4">
                <AdvisorPane
                  copy={copy}
                  uiLang={uiLang}
                  selections={selections}
                  onChangeSelections={setSelections}
                  onGenerateFromBuilder={handleGenerateFromBuilder}
                  onUpdateFromBuilder={handleUpdatePlanFromBuilder}
                  hasActivePlan={Boolean(currentPlan)}
                  onResetBuilder={handleResetBuilder}
                  messages={messages}
                  chatInput={chatInput}
                  onChangeChatInput={setChatInput}
                  onSendChat={handleSendChat}
                  isGenerating={isGenerating}
                  errorMessage={errorMessage}
                  onRetry={
                    lastPayload
                      ? () => callAdvisorApi(lastPayload, { isRetry: true })
                      : undefined
                  }
                  trackRequirements={trackRequirements}
                  onSetTrackRequirement={handleSetTrackRequirement}
                />
              </div>

              <div className="lg:col-span-7 xl:col-span-8">
                <PlanStage
                  copy={copy}
                  uiLang={uiLang}
                  plan={currentPlan}
                  isGenerating={isGenerating}
                  isAuthenticated={Boolean(user)}
                  isPublishing={isPublishing}
                  isPublished={isPublished}
                  isSavedDraft={isSavedDraft}
                  onCopy={handleCopyPlan}
                  copied={copied}
                  onPrint={handleAlwaysExportPdf}
                  onSaveDraft={handleSaveDraft}
                  onPublishLibrary={handlePublishLibrary}
                  onUpdatePlan={handleDirectUpdatePlan}
                  onQuickRefine={(refinePrompt) =>
                    callAdvisorApi({
                      message: refinePrompt,
                      currentPlan,
                      userDisplayBubble: refinePrompt,
                    })
                  }
                />
              </div>
            </div>
          </div>
        )}

        {activeView === 'library' && (
          <SchoolLibraryView
            copy={copy}
            uiLang={uiLang}
            sharedProjects={sharedProjects}
            currentUserUid={user?.uid ?? null}
            isAuthenticated={Boolean(user)}
            onLoadProject={handleLoadProject}
            onExportProjectPdf={handleExportSpecificPlanPdf}
            onDeleteShared={handleDeleteShared}
          />
        )}

        {activeView === 'drafts' && (
          <DraftsView
            copy={copy}
            uiLang={uiLang}
            drafts={drafts}
            onLoadDraft={handleLoadProject}
            onExportDraftPdf={handleExportSpecificPlanPdf}
            onDeleteDraft={handleDeleteDraft}
          />
        )}

        {activeView === 'help' && (
          <HelpView
            copy={copy}
            uiLang={uiLang}
            onTryExample={handleTryExampleFromHelp}
            onExportPdf={handleAlwaysExportPdf}
            onGoToAdvisor={() => navigateToView('advisor')}
          />
        )}
      </main>

      {/* Page-to-Page Navigation Footer */}
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {prevView ? (
              <button
                type="button"
                onClick={() => navigateToView(prevView)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                <span>
                  {copy.prevPageBtn}: {viewLabel(prevView)}
                </span>
              </button>
            ) : (
              <span className="text-xs text-slate-400">עמל נצרת · פרויקט גמר</span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs">
            {VIEW_ORDER.map((v, idx) => (
              <button
                key={v}
                type="button"
                onClick={() => navigateToView(v)}
                className={`font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeView === v
                    ? 'text-[#0369A1] underline underline-offset-4'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span className="font-mono-tabular">0{idx + 1}.</span> {viewLabel(v)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {nextView ? (
              <button
                type="button"
                onClick={() => navigateToView(nextView)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>
                  {copy.nextPageBtn}: {viewLabel(nextView)}
                </span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAlwaysExportPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{copy.exportPdfAlwaysBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Copyright & Contact Row */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>{copy.copyrightText}</span>
            <a
              href="mailto:fayad@nz.amalnet.k12.il"
              className="inline-flex items-center gap-1.5 text-[#0369A1] hover:underline font-medium"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{copy.contactEmailLabel}</span>
              <span dir="ltr" className="font-mono-tabular">
                fayad@nz.amalnet.k12.il
              </span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
