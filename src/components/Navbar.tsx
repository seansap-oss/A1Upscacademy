import {
  LayoutDashboard,
  Compass,
  BookOpenCheck,
  Video,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import { AuthUser, BrandConfig, ViewId } from '../types';
import { APP_BUILD_LABEL } from '../version';

interface NavbarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  brand: BrandConfig;
  onOpenPwaModal: () => void;
  onOpenAuthModal: () => void;
  currentUser: AuthUser | null;
  apiOnline: boolean;
}

export function Navbar({
  activeView,
  onSelectView,
  brand,
  onOpenPwaModal,
  onOpenAuthModal,
  currentUser,
  apiOnline,
}: NavbarProps) {
  const allNavItems: { id: ViewId; label: string; shortLabel: string; icon: typeof Compass; visible: boolean }[] = [
    { id: 'storefront', label: 'Academy', shortLabel: 'Home', icon: Compass, visible: true },
    { id: 'dashboard', label: 'Student Portal', shortLabel: 'Portal', icon: LayoutDashboard, visible: true },
    {
      id: 'upsc',
      label: 'Exam Lab',
      shortLabel: 'Exams',
      icon: BookOpenCheck,
      visible: brand.modules.prelimsCbt || brand.modules.mainsEval || brand.modules.currentAffairs,
    },
    {
      id: 'live',
      label: 'Live Classes',
      shortLabel: 'Live',
      icon: Video,
      visible: brand.modules.liveStudio,
    },
    { id: 'admin', label: 'Admin', shortLabel: 'Admin', icon: SlidersHorizontal, visible: true },
  ];
  const navItems = allNavItems.filter((item) => item.visible);

  return (
    <>
      {brand.showAnnouncement && (
        <div className="bg-ink text-white text-xs border-b-2 border-accent">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
            <p className="font-medium truncate">
              <span className="inline-block bg-accent text-ink font-mono font-semibold text-[10px] uppercase tracking-wider px-1.5 py-0.5 mr-2">
                {APP_BUILD_LABEL}
              </span>
              <span
                className={`inline-block font-mono text-[10px] uppercase tracking-wider mr-2.5 px-1.5 py-0.5 border ${
                  apiOnline ? 'border-[#22c55e] text-[#86efac]' : 'border-white/30 text-white/70'
                }`}
              >
                {apiOnline ? '● API Live' : '○ Local'}
              </span>
              {brand.announcement}
            </p>
            {brand.modules.pwaInstallPrompt && (
              <button
                onClick={onOpenPwaModal}
                className="shrink-0 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-accent hover:underline"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Install App</span>
              </button>
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white border-b border-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-6">
            {/* Editorial Wordmark */}
            <button
              onClick={() => onSelectView('storefront')}
              className="flex items-center gap-3 text-left min-w-0 group"
            >
              <div className="w-10 h-10 bg-ink text-white border-b-[3px] border-accent font-editorial font-bold text-lg flex items-center justify-center shrink-0 group-hover:bg-brand transition-colors">
                {brand.monogram.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-editorial font-bold text-xl sm:text-[22px] text-ink leading-none truncate">
                  {brand.academyName}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mt-1 truncate hidden sm:block">
                  {brand.commissionMode === 'zero-byo' ? 'Civil Services · 0% Rev-Share' : 'Civil Services · Managed SaaS'}
                </div>
              </div>
            </button>

            {/* Razor-sharp underline navigation */}
            <nav className="hidden md:flex items-center h-full gap-1">
              {navItems.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectView(item.id)}
                    className={`h-full px-4 text-sm font-semibold transition-colors relative flex items-center ${
                      isActive ? 'text-brand' : 'text-ink/75 hover:text-ink'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-brand" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => onSelectView('admin')}
                className="hidden sm:inline-flex items-center gap-2 border border-ink px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper transition-colors"
              >
                <span className="w-2.5 h-2.5 bg-brand inline-block" />
                <span>Customize</span>
              </button>
              <button
                onClick={onOpenAuthModal}
                className="inline-flex items-center bg-ink hover:bg-brand text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-colors"
              >
                {currentUser ? `${currentUser.role}` : 'Login'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Sharp Mobile Bottom Tab Bar (iPhone PWA) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-ink bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                className={`flex flex-col items-center justify-center py-2.5 gap-1 relative transition-colors ${
                  isActive ? 'text-brand bg-paper' : 'text-muted'
                }`}
              >
                {isActive && <span className="absolute top-0 left-0 right-0 h-[2px] bg-brand" />}
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-semibold leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
