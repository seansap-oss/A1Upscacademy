import { FormEvent, useEffect, useState } from 'react';
import { Smartphone, Share, PlusSquare, X, Check, LogOut, MessageCircle } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { StorefrontView } from './components/StorefrontView';
import { DashboardView } from './components/DashboardView';
import { UpscLabView } from './components/UpscLabView';
import { LiveStudioView } from './components/LiveStudioView';
import { GuidesView } from './components/GuidesView';
import { AdminStudioView } from './components/AdminStudioView';
import { UpiCheckoutModal } from './components/UpiCheckoutModal';
import { trackEvent } from './lib/tracker';
import {
  ACCENT_PRESETS,
  COURSES,
  DEFAULT_BRAND_CONFIG,
  INITIAL_CURRENT_AFFAIRS,
  INITIAL_LIVE_SESSIONS,
  INITIAL_MAINS_SUBMISSIONS,
  PACKAGE_TIERS,
  PRELIMS_QUESTIONS,
} from './data/seedData';
import { api } from './lib/api';
import {
  AuthUser,
  BrandConfig,
  CourseItem,
  CurrentAffairItem,
  LearnerSegment,
  LiveSession,
  MainsSubmission,
  OrderRecord,
  PackageTier,
  SupportInquiry,
  TenantRecord,
  UpiSettings,
  VideoAsset,
  ViewId,
} from './types';
import { APP_BUILD_LABEL, APP_BUILD_TIME } from './version';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function App() {
  const [brand, setBrand] = useState<BrandConfig>(DEFAULT_BRAND_CONFIG);
  const [sessions, setSessions] = useState<LiveSession[]>(INITIAL_LIVE_SESSIONS);
  const [submissions, setSubmissions] = useState<MainsSubmission[]>(INITIAL_MAINS_SUBMISSIONS);
  const [affairs, setAffairs] = useState<CurrentAffairItem[]>(INITIAL_CURRENT_AFFAIRS);
  const [videos, setVideos] = useState<VideoAsset[]>([]);
  const [inquiries, setInquiries] = useState<SupportInquiry[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [tenants, setTenants] = useState<TenantRecord[]>([]);
  const [upiSettings, setUpiSettings] = useState<UpiSettings>({
    upiId: 'a1upscacademy@upi',
    payeeName: 'A1 Upsc Academy',
    notePrefix: 'A1UPSC',
    instructions: 'Scan using PhonePe, Google Pay, Paytm, or BHIM. Enter your 12-digit UTR number below so our ERP verifies your enrollment with 0% gateway fee.',
  });
  const [checkoutCourse, setCheckoutCourse] = useState<{ course: CourseItem; coupon?: string } | null>(null);
  const [apiOnline, setApiOnline] = useState(false);

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [registerName, setRegisterName] = useState('');
  const [loginEmail, setLoginEmail] = useState('admin@a1upsc.in');
  const [loginPassword, setLoginPassword] = useState('admin123');
  const [loginError, setLoginError] = useState('');

  const [activeView, setActiveView] = useState<ViewId>('storefront');
  const [toast, setToast] = useState<string | null>(null);
  const [showPwaModal, setShowPwaModal] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Purge any legacy brand keys and old service worker caches on mount
  useEffect(() => {
    try {
      Object.keys(window.localStorage).forEach((k) => {
        if (k.startsWith('sankalp_') || k === 'a1_upsc_brand_v2') {
          window.localStorage.removeItem(k);
        }
      });
      if ('caches' in window) {
        window.caches.keys().then((names) => {
          names
            .filter((n) => n.startsWith('sankalp-'))
            .forEach((n) => window.caches.delete(n));
        });
      }
    } catch {
      // ignore storage errors
    }

    // Bootstrap from Phase 2 API
    api
      .bootstrap()
      .then((data) => {
        setApiOnline(true);
        if (data.brand) setBrand(data.brand);
        if (data.sessions) setSessions(data.sessions);
        if (data.mainsSubmissions) setSubmissions(data.mainsSubmissions);
        if (data.currentAffairs) setAffairs(data.currentAffairs);
        if (data.videos) setVideos(data.videos);
        if (data.inquiries) setInquiries(data.inquiries);
        if (data.orders) setOrders(data.orders);
        if (data.tenants) setTenants(data.tenants);
        if (data.upiSettings) setUpiSettings(data.upiSettings);
      })
      .catch(() => {
        setApiOnline(false);
      });

    // Restore auth session if token exists
    if (window.localStorage.getItem('a1_auth_token')) {
      api
        .me()
        .then((res) => setCurrentUser(res.user))
        .catch(() => window.localStorage.removeItem('a1_auth_token'));
    }
  }, []);

  // Apply dynamic accent CSS variables & browser title
  useEffect(() => {
    const hexToRgb = (hex: string) => {
      const clean = hex.replace('#', '');
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `${r} ${g} ${b}`;
    };
    const preset = ACCENT_PRESETS.find((p) => p.id === brand.accent) ?? ACCENT_PRESETS[0];
    document.documentElement.style.setProperty('--brand-primary', preset.primary);
    document.documentElement.style.setProperty('--brand-primary-rgb', hexToRgb(preset.primary));
    document.documentElement.style.setProperty('--brand-soft-rgb', hexToRgb(preset.soft));
    document.documentElement.style.setProperty('--brand-dark-rgb', hexToRgb(preset.dark));
    document.title = `${brand.academyName} (${APP_BUILD_LABEL})`;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', preset.primary);
    }
  }, [brand.accent, brand.academyName]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleBrandChange = (next: BrandConfig) => {
    setBrand(next);
    if (apiOnline) {
      api.updateBrand(next).catch(() => {});
    }
  };

  const handleSelectPlan = (planId: PackageTier['id']) => {
    const pkg = PACKAGE_TIERS.find((p) => p.id === planId);
    if (!pkg) return;
    handleBrandChange({
      ...brand,
      activePlanId: planId,
      modules: {
        liveStudio: pkg.includedModules.includes('liveStudio'),
        prelimsCbt: pkg.includedModules.includes('prelimsCbt'),
        mainsEval: pkg.includedModules.includes('mainsEval'),
        currentAffairs: pkg.includedModules.includes('currentAffairs'),
        drmWatermark: pkg.includedModules.includes('drmWatermark'),
        funnelsAndCoupons: pkg.includedModules.includes('funnelsAndCoupons'),
        community: pkg.includedModules.includes('community'),
        pwaInstallPrompt: pkg.includedModules.includes('pwaInstallPrompt'),
      },
    });
    showToast(`Switched active package to ${pkg.name}.`);
  };

  const handleEnrollCourse = async (course: CourseItem, couponCode?: string) => {
    trackEvent('checkout_open', `UPI Checkout → ${course.title}`);
    setCheckoutCourse({ course, coupon: couponCode });
  };

  const handleSubmitUpiOrder = async (payload: {
    userName: string;
    userEmail: string;
    courseId: string;
    courseTitle: string;
    originalInr: number;
    couponCode?: string;
    utrNumber: string;
    learnerSegment: LearnerSegment;
    stateRegion: string;
  }) => {
    const { order } = await api.submitUpiOrder(payload);
    setOrders((prev) => [order, ...prev]);
    trackEvent('upi_submitted', payload.courseTitle, {
      segment: payload.learnerSegment,
      stateRegion: payload.stateRegion,
    });
    showToast(`UPI payment ${order.id} submitted! Check Admin → ERP & Sales to verify.`);
  };

  const handleVerifyOrder = async (id: string, status: 'Verified' | 'Rejected') => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    if (apiOnline) {
      await api.verifyOrder(id, status);
    }
    showToast(`Order marked ${status}.`);
  };

  const handleSaveUpiSettings = async (settings: UpiSettings) => {
    const { upiSettings: saved } = await api.updateUpiSettings(settings);
    setUpiSettings(saved);
  };

  const handleSubmitInquiry = async (payload: {
    name: string;
    contactMethod: string;
    contactValue: string;
    setupType: string;
  }) => {
    if (apiOnline) {
      const { inquiry } = await api.createInquiry(payload);
      setInquiries((prev) => [inquiry, ...prev]);
    } else {
      setInquiries((prev) => [
        {
          id: `inq-${Date.now()}`,
          ...payload,
          status: 'New',
          createdAt: new Date().toLocaleString('en-IN'),
        },
        ...prev,
      ]);
    }
  };

  const handleAddSession = (created: LiveSession) => {
    setSessions((prev) => [created, ...prev]);
    if (apiOnline) {
      api
        .createSession(created)
        .then(({ session }) => {
          setSessions((prev) => prev.map((s) => (s.id === created.id ? session : s)));
        })
        .catch(() => {});
    }
  };

  const handleToggleSessionBookmark = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    const nextBookmarked = !target?.bookmarked;
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, bookmarked: nextBookmarked } : s)));
    if (apiOnline) {
      api.updateSession(id, { bookmarked: nextBookmarked }).catch(() => {});
    }
    showToast('Updated reminder.');
  };

  const handleUpdateSubmission = (updated: MainsSubmission) => {
    setSubmissions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    if (apiOnline) {
      api
        .evaluateMains(updated.id, {
          score: updated.score,
          feedback: updated.feedback,
          rubric: updated.rubric,
        })
        .catch(() => {});
    }
  };

  const handleToggleSaveAffair = (id: string) => {
    const item = affairs.find((a) => a.id === id);
    if (item) {
      trackEvent('article_read', item.title);
    }
    setAffairs((prev) => prev.map((a) => (a.id === id ? { ...a, saved: !a.saved } : a)));
    if (apiOnline) {
      api.toggleAffairBookmark(id).catch(() => {});
    }
    showToast('Updated saved briefs.');
  };

  const handleAddVideo = async (payload: {
    title: string;
    course: string;
    duration: string;
    sizeMb: number;
    resolution: string;
    drmEnabled: boolean;
  }) => {
    if (apiOnline) {
      const { video } = await api.createVideo(payload);
      setVideos((prev) => [video, ...prev]);
    } else {
      setVideos((prev) => [
        {
          id: `vid-${Date.now()}`,
          ...payload,
          status: 'Encoding',
          uploadedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
    }
  };

  const handleMarkVideoReady = async (id: string) => {
    setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, status: 'Ready' } : v)));
    if (apiOnline) {
      await api.updateVideo(id, { status: 'Ready' });
    }
    showToast('HLS DRM encoding complete — ready on CDN.');
  };

  const handleUpdateInquiryStatus = async (id: string, status: SupportInquiry['status']) => {
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    if (apiOnline) {
      await api.updateInquiryStatus(id, status);
    }
    showToast(`Marked lead as ${status}.`);
  };

  const handleCreateSubmission = async (payload: {
    studentName: string;
    batch: string;
    gsPaper: MainsSubmission['gsPaper'];
    question: string;
    excerpt: string;
  }) => {
    if (apiOnline) {
      const { submission } = await api.createMainsSubmission(payload);
      setSubmissions((prev) => [submission, ...prev]);
    } else {
      setSubmissions((prev) => [
        {
          id: `eval-${Date.now()}`,
          ...payload,
          submittedAt: 'Just now',
          wordCount: payload.excerpt.split(/\s+/).filter(Boolean).length,
          status: 'Pending',
          maxScore: 15,
          evaluator: 'Assigned Faculty',
          feedback: '',
          rubric: { structure: 3, content: 3.5, examples: 2 },
        },
        ...prev,
      ]);
    }
  };

  const handleHybridCheckIn = (id: string, mode: 'offline' | 'online') => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, registered: Math.min(s.capacity, s.registered + 1) } : s))
    );
    if (apiOnline) {
      api.checkInSession(id, mode).catch(() => {});
    }
    showToast(`Logged +1 ${mode} classroom attendance.`);
  };

  const handleAddTenant = async (payload: {
    name: string;
    slug: string;
    mode: TenantRecord['mode'];
    planId: TenantRecord['planId'];
    domain: string;
  }) => {
    if (apiOnline) {
      const { tenant } = await api.createTenant(payload);
      setTenants((prev) => [tenant, ...prev]);
    } else {
      setTenants((prev) => [
        {
          id: `ten-${Date.now()}`,
          ...payload,
          status: 'Trial',
          studentsCount: 0,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
    }
  };

  const handleUpdateTenantStatus = async (id: string, status: TenantRecord['status']) => {
    setTenants((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    if (apiOnline) {
      await api.updateTenantStatus(id, status);
    }
    showToast(`Updated academy status to ${status}.`);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const { token, user } =
        authMode === 'register'
          ? await api.register(registerName, loginEmail, loginPassword)
          : await api.login(loginEmail, loginPassword);
      window.localStorage.setItem('a1_auth_token', token);
      setCurrentUser(user);
      setShowAuthModal(false);
      showToast(
        authMode === 'register'
          ? `Account created! Welcome, ${user.name}`
          : `Signed in as ${user.name} (${user.role})`
      );
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem('a1_auth_token');
    setCurrentUser(null);
    setShowAuthModal(false);
    showToast('Signed out.');
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      setDeferredPrompt(null);
      setShowPwaModal(false);
    } else {
      setShowPwaModal(true);
    }
  };

  const handleJumpToSection = (sectionId: string) => {
    if (activeView !== 'storefront') {
      setActiveView('storefront');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectView = (view: ViewId) => {
    setActiveView(view);
    trackEvent('page_view', view === 'storefront' ? 'Home Storefront' : view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white pb-16">
      <Navbar
        activeView={activeView}
        onSelectView={handleSelectView}
        onJumpToSection={handleJumpToSection}
        brand={brand}
        onOpenPwaModal={handleInstallPwa}
        onOpenAuthModal={() => setShowAuthModal(true)}
        currentUser={currentUser}
        apiOnline={apiOnline}
        onToast={showToast}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
        {activeView === 'storefront' && (
          <StorefrontView
            brand={brand}
            courses={COURSES}
            packages={PACKAGE_TIERS}
            onNavigate={setActiveView}
            onSelectPlan={handleSelectPlan}
            onOpenPwaModal={handleInstallPwa}
            onEnrollCourse={handleEnrollCourse}
            onSubmitInquiry={handleSubmitInquiry}
            onToast={showToast}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            brand={brand}
            courses={COURSES}
            onNavigate={setActiveView}
            onToast={showToast}
          />
        )}

        {activeView === 'upsc' && (
          <UpscLabView
            brand={brand}
            questions={PRELIMS_QUESTIONS}
            submissions={submissions}
            onUpdateSubmission={handleUpdateSubmission}
            onCreateSubmission={handleCreateSubmission}
            currentAffairs={affairs}
            onToggleSaveAffair={handleToggleSaveAffair}
            onToast={showToast}
          />
        )}

        {activeView === 'live' && (
          <LiveStudioView
            sessions={sessions}
            onAddSession={handleAddSession}
            onToggleBookmark={handleToggleSessionBookmark}
            onCheckIn={handleHybridCheckIn}
            onToast={showToast}
          />
        )}

        {activeView === 'guides' && (
          <GuidesView
            onNavigate={setActiveView}
            onJumpToSection={handleJumpToSection}
          />
        )}

        {activeView === 'admin' && (
          <AdminStudioView
            brand={brand}
            onChangeBrand={handleBrandChange}
            videos={videos}
            onAddVideo={handleAddVideo}
            onMarkVideoReady={handleMarkVideoReady}
            inquiries={inquiries}
            onUpdateInquiryStatus={handleUpdateInquiryStatus}
            orders={orders}
            upiSettings={upiSettings}
            onVerifyOrder={handleVerifyOrder}
            onSaveUpiSettings={handleSaveUpiSettings}
            tenants={tenants}
            onAddTenant={handleAddTenant}
            onUpdateTenantStatus={handleUpdateTenantStatus}
            apiOnline={apiOnline}
            onToast={showToast}
          />
        )}
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 sm:pr-40 pt-8 pb-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-bold text-sm text-slate-900">{brand.academyName}</span>
          <button onClick={() => setActiveView('dashboard')} className="hover:text-brand">Student App</button>
          <button onClick={() => setActiveView('upsc')} className="hover:text-brand">Exam Lab</button>
          <button onClick={() => setActiveView('live')} className="hover:text-brand">Live Classes</button>
          <button onClick={() => setActiveView('guides')} className="hover:text-brand">Guides</button>
          <button onClick={() => setActiveView('admin')} className="hover:text-brand">Admin Studio</button>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          {APP_BUILD_LABEL} · {APP_BUILD_TIME} · {apiOnline ? 'API Live' : 'Local'}
        </span>
      </footer>

      {/* Clean Floating Talk to Us CTA (shown on public views, hidden inside Admin ERP) */}
      {activeView !== 'admin' && (
        <button
          onClick={() => handleJumpToSection('contact')}
          className="hidden sm:inline-flex fixed bottom-5 right-5 z-40 items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white px-5 py-3 text-sm font-semibold shadow-lg transition-colors"
        >
          <MessageCircle className="w-4 h-4 fill-white/15" />
          <span>Talk to Us</span>
        </button>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border-2 border-ink p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-ink pb-3">
              <div>
                <h2 className="font-editorial font-bold text-2xl text-ink">
                  {currentUser ? 'Account Session' : 'Sign In'}
                </h2>
                <p className="font-mono text-[10px] uppercase text-muted">
                  HMAC Token + scrypt Password Auth (/api/auth/login)
                </p>
              </div>
              <button onClick={() => setShowAuthModal(false)} className="p-1 hover:bg-paper">
                <X className="w-5 h-5" />
              </button>
            </div>

            {currentUser ? (
              <div className="space-y-4">
                <div className="border border-line bg-paper p-4 space-y-1">
                  <div className="font-semibold text-base text-ink">{currentUser.name}</div>
                  <div className="font-mono text-xs text-muted">{currentUser.email}</div>
                  <div className="inline-block mt-2 font-mono text-[10px] uppercase font-semibold bg-brand text-white px-2 py-0.5">
                    {currentUser.role}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 border border-ink py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="grid grid-cols-2 border border-ink divide-x divide-ink">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setLoginError(''); }}
                    className={`py-2 text-xs font-semibold uppercase ${authMode === 'login' ? 'bg-ink text-white' : 'bg-white text-ink'}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('register'); setLoginEmail(''); setLoginPassword(''); setLoginError(''); }}
                    className={`py-2 text-xs font-semibold uppercase ${authMode === 'register' ? 'bg-ink text-white' : 'bg-white text-ink'}`}
                  >
                    Create Student Account
                  </button>
                </div>

                {authMode === 'login' && (
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'Super Admin', email: 'admin@a1upsc.in', pass: 'admin123' },
                      { label: 'Faculty', email: 'faculty@a1upsc.in', pass: 'faculty123' },
                      { label: 'Evaluator', email: 'evaluator@a1upsc.in', pass: 'eval123' },
                      { label: 'Student', email: 'student@a1upsc.in', pass: 'student123' },
                    ].map((acct) => (
                      <button
                        type="button"
                        key={acct.label}
                        onClick={() => {
                          setLoginEmail(acct.email);
                          setLoginPassword(acct.pass);
                        }}
                        className="border border-line bg-paper hover:border-ink px-2.5 py-1.5 text-left font-mono text-[10px]"
                      >
                        <div className="font-semibold text-ink">{acct.label}</div>
                        <div className="text-muted truncate">{acct.email}</div>
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-3">
                  {authMode === 'register' && (
                    <div>
                      <label className="font-mono text-[10px] uppercase text-muted font-semibold">Full Name</label>
                      <input
                        required
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        placeholder="e.g. Neha Patel"
                        className="mt-1 w-full border border-ink px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                  <div>
                    <label className="font-mono text-[10px] uppercase text-muted font-semibold">Email</label>
                    <input
                      required
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="mt-1 w-full border border-ink px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-muted font-semibold">Password</label>
                    <input
                      required
                      minLength={authMode === 'register' ? 6 : undefined}
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="mt-1 w-full border border-ink px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {loginError && (
                  <div className="text-xs font-semibold text-signal border border-signal bg-[#FDF1EF] px-3 py-2">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-brand hover:bg-brand-dark text-white py-2.5 text-xs font-bold uppercase tracking-wider"
                >
                  {authMode === 'register' ? 'Create Account' : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* PWA Install Modal */}
      {showPwaModal && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border-2 border-ink p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-ink pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-ink text-accent flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-editorial font-bold text-xl text-ink">Install Mobile App</h2>
                  <p className="font-mono text-[10px] uppercase text-muted">iPhone & Android PWA</p>
                </div>
              </div>
              <button onClick={() => setShowPwaModal(false)} className="p-1 hover:bg-paper">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="border border-line bg-paper p-4 space-y-2">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand">
                  iPhone (Safari)
                </div>
                <p className="flex items-center gap-2 text-ink">
                  <Share className="w-4 h-4 shrink-0" />
                  <span>1. Tap <strong>Share</strong> in Safari’s bottom bar.</span>
                </p>
                <p className="flex items-center gap-2 text-ink">
                  <PlusSquare className="w-4 h-4 shrink-0" />
                  <span>2. Select <strong>Add to Home Screen</strong>.</span>
                </p>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Later phases wrap this exact API into native Play Store and App Store builds with hardware DRM screenshot blocking.
              </p>
            </div>

            <button
              onClick={() => setShowPwaModal(false)}
              className="w-full bg-ink text-white py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {checkoutCourse && (
        <UpiCheckoutModal
          course={checkoutCourse.course}
          upiSettings={upiSettings}
          defaultCoupon={checkoutCourse.coupon}
          defaultEmail={currentUser?.email || ''}
          defaultName={currentUser?.name || ''}
          onClose={() => setCheckoutCourse(null)}
          onSubmitUpi={handleSubmitUpiOrder}
          onToast={showToast}
        />
      )}

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 sm:bottom-5 z-50 max-w-sm rounded-xl bg-slate-900 text-white px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
