import { UiCopy } from '../i18n/uiCopy';

export type AppView = 'advisor' | 'library' | 'drafts' | 'help';

interface TopBarProps {
  copy: UiCopy;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onNewProject: () => void;
}

export function TopBar({ copy, activeView, onSelectView, onNewProject }: TopBarProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'advisor', label: copy.navAdvisor },
    { id: 'library', label: copy.navLibrary },
    { id: 'drafts', label: copy.navDrafts },
    { id: 'help', label: copy.navHelp },
  ];

  return (
    <header className="no-print bg-white border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('advisor')}
          className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copy.brandTitle}
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === item.id
                  ? 'text-[#0369A1] border-[#0369A1]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onNewProject}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0369A1] rounded-lg hover:bg-[#075985] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.newProjectBtn}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav className="flex md:hidden items-center justify-around border-t border-slate-100 px-2 py-2 text-xs font-medium">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectView(item.id)}
            className={`px-3 py-1.5 whitespace-nowrap shrink-0 ${
              activeView === item.id ? 'text-[#0369A1] font-semibold' : 'text-slate-600'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
