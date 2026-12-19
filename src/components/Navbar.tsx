import { useRef, useState } from 'react';
import {
  ChevronDown,
  MessageCircle,
  ArrowRight,
  Menu,
  X,
  Landmark,
  Map,
  Shield,
  BadgeDollarSign,
  TrainFront,
  Siren,
  Award,
  Monitor,
  BookOpen,
  Headphones,
  Zap,
  Building2,
  TrendingUp,
  Scale,
  Palette,
  HeartPulse,
  Stethoscope,
  Settings,
  Briefcase,
  Calculator,
  Plane,
  Languages,
  School,
  Trophy,
  Cpu,
  Smartphone,
  ShieldCheck,
  ListChecks,
  FilePenLine,
  Video,
  SlidersHorizontal,
} from 'lucide-react';
import { AuthUser, BrandConfig, ViewId } from '../types';
import { PRODUCT_MENU_ITEMS, SOLUTION_COLUMNS } from '../data/solutionsData';
import { trackEvent } from '../lib/tracker';

interface NavbarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  onJumpToSection: (sectionId: string) => void;
  brand: BrandConfig;
  onOpenPwaModal: () => void;
  onOpenAuthModal: () => void;
  currentUser: AuthUser | null;
  apiOnline: boolean;
  onToast: (msg: string) => void;
}

const EXAM_ICONS: Record<string, typeof Landmark> = {
  upsc: Landmark,
  'state-psc': Map,
  ras: Shield,
  ssc: BadgeDollarSign,
  railways: TrainFront,
  police: Siren,
  defence: Award,
  ctet: Monitor,
  net: BookOpen,
  jam: Headphones,
  jee: Zap,
  cuet: Building2,
  cat: TrendingUp,
  clat: BookOpen,
  design: Palette,
  sainik: Award,
  neetpg: HeartPulse,
  nursing: Stethoscope,
  gate: Settings,
  ca: Briefcase,
  acca: Calculator,
  judiciary: Scale,
  trading: TrendingUp,
  ielts: Plane,
  lang: Languages,
  k12: School,
  olympiad: Trophy,
  it: Cpu,
};

const PRODUCT_ICONS = {
  app: Smartphone,
  drm: ShieldCheck,
  mock: ListChecks,
  mains: FilePenLine,
  live: Video,
  admin: SlidersHorizontal,
};

export function Navbar({
  activeView,
  onSelectView,
  onJumpToSection,
  brand,
  onOpenAuthModal,
  currentUser,
  onToast,
}: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<'solutions' | 'products' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);

  const openDropdown = (menu: 'solutions' | 'products') => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpenMenu(menu);
  };

  const scheduleClose = () => {
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 160);
  };

  const handleExamPick = (label: string, target: ViewId) => {
    setOpenMenu(null);
    setMobileOpen(false);
    trackEvent('exam_interest', label);
    onSelectView(target);
    onToast(`Opened ${label} workspace`);
  };

  const handleProductPick = (title: string, target: ViewId) => {
    setOpenMenu(null);
    setMobileOpen(false);
    trackEvent('button_click', `Product → ${title}`);
    onSelectView(target);
    onToast(`Switched to ${title}`);
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200"
        onMouseLeave={scheduleClose}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-4 relative">
          {/* Clean Commercial Brand Mark */}
          <button
            onClick={() => {
              onSelectView('storefront');
              setOpenMenu(null);
            }}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <span className="w-9 h-9 rounded-lg bg-brand text-white font-bold text-sm flex items-center justify-center shadow-sm">
              {brand.monogram.slice(0, 2).toUpperCase()}
            </span>
            <span className="font-bold text-[18px] tracking-tight text-slate-900">
              {brand.academyName}
            </span>
          </button>

          {/* Desktop SaaS Navigation with Hover Mega-Menus */}
          <nav className="hidden lg:flex items-center gap-1 text-[14.5px] font-medium text-slate-700">
            {/* Solutions Mega-Menu Trigger */}
            <div
              onMouseEnter={() => openDropdown('solutions')}
              className="relative"
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'solutions' ? null : 'solutions')}
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg transition-colors ${
                  openMenu === 'solutions'
                    ? 'bg-brand-soft text-brand font-semibold'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span>Solutions</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openMenu === 'solutions' ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onJumpToSection('features')}
              className="px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Features
            </button>

            <button
              type="button"
              onClick={() => onJumpToSection('pricing')}
              className="px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Pricing
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onSelectView('guides');
              }}
              className={`px-3.5 py-2 rounded-lg transition-colors ${
                activeView === 'guides'
                  ? 'bg-brand-soft text-brand font-semibold'
                  : 'hover:bg-slate-100'
              }`}
            >
              Guides
            </button>

            {/* Products Dropdown Trigger */}
            <div
              onMouseEnter={() => openDropdown('products')}
              className="relative"
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'products' ? null : 'products')}
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg transition-colors ${
                  openMenu === 'products'
                    ? 'bg-brand-soft text-brand font-semibold'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span>Our Products</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openMenu === 'products' ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          </nav>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              onClick={onOpenAuthModal}
              className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-slate-950 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {currentUser ? currentUser.role : 'Log In'}
            </button>
            <button
              onClick={() => onJumpToSection('contact')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#16A34A] hover:bg-emerald-50 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Talk to Us</span>
            </button>
            <button
              onClick={() => onJumpToSection('contact')}
              className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-dark text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-colors"
            >
              <span>Book a Free Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-800"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* SOLUTIONS MEGA-MENU (Hover / Click) */}
          {openMenu === 'solutions' && (
            <div
              onMouseEnter={() => openDropdown('solutions')}
              onMouseLeave={scheduleClose}
              className="hidden lg:block absolute top-full left-1/2 -translate-x-1/2 mt-1.5 w-[min(1040px,94vw)] max-h-[calc(100vh-86px)] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl z-50"
            >
              <div className="p-5 space-y-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {brand.academyName} for your kind of coaching
                </div>

                <div className="grid grid-cols-4 gap-5">
                  {SOLUTION_COLUMNS.map((column, colIdx) => (
                    <div key={colIdx} className="space-y-4">
                      {column.map((group) => (
                        <div key={group.heading} className="space-y-1.5">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-brand">
                            {group.heading}
                          </div>
                          <ul className="space-y-0.5">
                            {group.items.map((item) => {
                              const Icon = EXAM_ICONS[item.key] || Landmark;
                              return (
                                <li key={item.label}>
                                  <button
                                    type="button"
                                    onClick={() => handleExamPick(item.label, item.target)}
                                    className="w-full flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-slate-50 text-left text-[13px] font-medium text-slate-800 transition-colors"
                                  >
                                    <span
                                      className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                                      style={{ backgroundColor: item.tint, color: item.color }}
                                    >
                                      <Icon className="w-3.5 h-3.5" />
                                    </span>
                                    <span className="truncate">{item.label}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-brand">
                    Products for Coaching Institutes
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {PRODUCT_MENU_ITEMS.slice(0, 3).map((prod) => {
                      const Icon = PRODUCT_ICONS[prod.key];
                      return (
                        <button
                          key={prod.title}
                          type="button"
                          onClick={() => handleProductPick(prod.title, prod.target)}
                          className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-50 text-left transition-colors"
                        >
                          <span
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: prod.tint, color: prod.color }}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div>
                            <div className="text-[13px] font-semibold text-slate-900">{prod.title}</div>
                            <div className="text-[11.5px] text-slate-500 leading-snug">{prod.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onSelectView('storefront');
                }}
                className="w-full px-5 py-3 bg-slate-50 hover:bg-slate-100 border-t border-slate-200 flex items-center justify-between text-sm font-semibold text-brand transition-colors"
              >
                <span>All coaching types & packages</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* OUR PRODUCTS DROPDOWN (Hover / Click) */}
          {openMenu === 'products' && (
            <div
              onMouseEnter={() => openDropdown('products')}
              onMouseLeave={scheduleClose}
              className="hidden lg:block absolute top-full right-16 mt-2 w-[620px] bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 z-50"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-2 pb-3">
                Explore Platform Workspaces
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PRODUCT_MENU_ITEMS.map((prod) => {
                  const Icon = PRODUCT_ICONS[prod.key];
                  return (
                    <button
                      key={prod.title}
                      type="button"
                      onClick={() => handleProductPick(prod.title, prod.target)}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 text-left transition-colors"
                    >
                      <span
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: prod.tint, color: prod.color }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{prod.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5 leading-snug">{prod.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
              <button onClick={() => { onSelectView('storefront'); setMobileOpen(false); }} className="text-left px-3 py-2 rounded-lg bg-slate-50">Home</button>
              <button onClick={() => { onSelectView('dashboard'); setMobileOpen(false); }} className="text-left px-3 py-2 rounded-lg bg-slate-50">Student App</button>
              <button onClick={() => { onSelectView('upsc'); setMobileOpen(false); }} className="text-left px-3 py-2 rounded-lg bg-slate-50">Exam Lab</button>
              <button onClick={() => { onSelectView('live'); setMobileOpen(false); }} className="text-left px-3 py-2 rounded-lg bg-slate-50">Live Classes</button>
              <button onClick={() => { onSelectView('guides'); setMobileOpen(false); }} className="text-left px-3 py-2 rounded-lg bg-slate-50">Guides</button>
              <button onClick={() => { onSelectView('admin'); setMobileOpen(false); }} className="text-left px-3 py-2 rounded-lg bg-slate-50">Admin Studio</button>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <div className="text-[11px] font-bold uppercase text-brand mb-2">Popular Exam Tracks</div>
              <div className="flex flex-wrap gap-1.5">
                {['UPSC CSE', 'State PSC', 'SSC & Banking', 'JEE & NEET', 'Judiciary', 'CA & CFA'].map((name) => (
                  <button
                    key={name}
                    onClick={() => handleExamPick(name, 'upsc')}
                    className="px-2.5 py-1 rounded-md bg-slate-100 text-xs font-medium text-slate-700"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-200">
              <button
                onClick={() => { onOpenAuthModal(); setMobileOpen(false); }}
                className="flex-1 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold"
              >
                {currentUser ? currentUser.role : 'Log In'}
              </button>
              <button
                onClick={() => { onJumpToSection('contact'); setMobileOpen(false); }}
                className="flex-1 py-2.5 rounded-lg bg-brand text-white text-sm font-semibold"
              >
                Book Demo
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
