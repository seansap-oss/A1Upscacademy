import { FormEvent, useEffect, useState } from 'react';
import { Check, RotateCcw, ExternalLink } from 'lucide-react';
import { ACCENT_PRESETS, COMPETITOR_ROWS, DEFAULT_BRAND_CONFIG, TEAM_ROLES } from '../data/seedData';
import { BrandConfig, ModuleFlags, OrderRecord, SupportInquiry, TenantRecord, UpiSettings, VideoAsset } from '../types';
import { api } from '../lib/api';
import { APP_BUILD_LABEL, APP_BUILD_TIME, GITHUB_REPO_URL } from '../version';
import { AnalyticsAiPanel, ErpSalesPanel } from './OwnerErpTabs';

interface AdminStudioViewProps {
  brand: BrandConfig;
  onChangeBrand: (next: BrandConfig) => void;
  videos: VideoAsset[];
  onAddVideo: (payload: { title: string; course: string; duration: string; sizeMb: number; resolution: string; drmEnabled: boolean }) => Promise<void>;
  onMarkVideoReady: (id: string) => Promise<void>;
  inquiries: SupportInquiry[];
  onUpdateInquiryStatus: (id: string, status: SupportInquiry['status']) => Promise<void>;
  orders: OrderRecord[];
  upiSettings: UpiSettings;
  onVerifyOrder: (id: string, status: 'Verified' | 'Rejected') => Promise<void>;
  onSaveUpiSettings: (settings: UpiSettings) => Promise<void>;
  tenants: TenantRecord[];
  onAddTenant: (payload: { name: string; slug: string; mode: TenantRecord['mode']; planId: TenantRecord['planId']; domain: string }) => Promise<void>;
  onUpdateTenantStatus: (id: string, status: TenantRecord['status']) => Promise<void>;
  apiOnline: boolean;
  onToast: (msg: string) => void;
}

const MODULE_META: { key: keyof ModuleFlags; label: string; desc: string; source: string }[] = [
  { key: 'liveStudio', label: 'Zoom & Webinar Schedule', desc: 'Enables the Live Classes tab, session modal & replay archive.', source: 'Knorish / Graphy' },
  { key: 'prelimsCbt', label: 'Prelims CBT Engine', desc: 'Interactive +2 / -0.66 simulator with timer and question sheet.', source: 'Learnyst' },
  { key: 'mainsEval', label: 'Mains Evaluation Desk', desc: 'Handwritten answer queue with rubric sliders and faculty remarks.', source: 'Learnyst' },
  { key: 'currentAffairs', label: 'Daily Current Affairs', desc: 'Newspaper-style GS I–IV briefs with Prelims & Mains notes.', source: 'Learnyst' },
  { key: 'drmWatermark', label: 'Dynamic DRM Watermark', desc: 'Drifting learner ID watermark over course video lectures.', source: 'Upclass / Learnyst' },
  { key: 'funnelsAndCoupons', label: 'Coupons & Admissions Strip', desc: 'Promo code bar and EMI notices across academy programs.', source: 'Knorish' },
  { key: 'community', label: 'Faculty Doubt Threads', desc: 'Discussion cards inside the Student Portal.', source: 'Graphy (Scenes)' },
  { key: 'pwaInstallPrompt', label: 'Mobile PWA Install Link', desc: 'Displays Safari Add-to-Home-Screen prompt in top notice rail.', source: 'Web App' },
];

type AdminTab = 'erp' | 'analytics' | 'brand' | 'modules' | 'academies' | 'videos' | 'leads' | 'orders' | 'integrations' | 'teams' | 'market';

export function AdminStudioView({
  brand,
  onChangeBrand,
  videos,
  onAddVideo,
  onMarkVideoReady,
  inquiries,
  onUpdateInquiryStatus,
  orders,
  upiSettings,
  onVerifyOrder,
  onSaveUpiSettings,
  tenants,
  onAddTenant,
  onUpdateTenantStatus,
  apiOnline,
  onToast,
}: AdminStudioViewProps) {
  const [tab, setTab] = useState<AdminTab>('erp');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCourse, setVideoCourse] = useState('Integrated GS Foundation 2027');
  const [videoRes, setVideoRes] = useState('1080p HLS');
  const [tenantName, setTenantName] = useState('');
  const [tenantMode, setTenantMode] = useState<TenantRecord['mode']>('Hybrid Institute');
  const [tenantPlan, setTenantPlan] = useState<TenantRecord['planId']>('upsc-pro');
  const [integrations, setIntegrations] = useState<
    { id: string; name: string; configured: boolean; mode: string; envKeys: string[]; note: string }[]
  >([]);

  const handleTenantSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tenantName.trim()) return;
    const slug = tenantName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    await onAddTenant({
      name: tenantName.trim(),
      slug,
      mode: tenantMode,
      planId: tenantPlan,
      domain: `${slug || 'academy'}.a1upscacademy.in`,
    });
    setTenantName('');
    onToast(`Provisioned new academy tenant: ${tenantName.trim()}`);
  };

  useEffect(() => {
    if (tab === 'integrations') {
      api
        .integrationsStatus()
        .then((res) => setIntegrations(res.integrations))
        .catch(() => {});
    }
  }, [tab]);

  const handleVideoSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) return;
    await onAddVideo({
      title: videoTitle.trim(),
      course: videoCourse,
      duration: '44:10',
      sizeMb: 485,
      resolution: videoRes,
      drmEnabled: true,
    });
    setVideoTitle('');
    onToast('Video added to HLS encoding queue.');
  };

  const updateField = <K extends keyof BrandConfig>(key: K, value: BrandConfig[K]) => {
    onChangeBrand({ ...brand, [key]: value });
  };

  const toggleModule = (key: keyof ModuleFlags) => {
    const nextValue = !brand.modules[key];
    onChangeBrand({
      ...brand,
      modules: { ...brand.modules, [key]: nextValue },
    });
    onToast(`${nextValue ? 'Enabled' : 'Disabled'} ${MODULE_META.find((m) => m.key === key)?.label}`);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-ink pb-0 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand font-semibold">
              White-Label Control Panel · {APP_BUILD_LABEL} · {APP_BUILD_TIME}
            </div>
            <h1 className="font-editorial font-bold text-3xl sm:text-5xl text-ink mt-1">
              Admin Settings
            </h1>
            <div className="font-mono text-[11px] text-muted mt-1">
              Backend: {apiOnline ? 'Connected (Phase 3 API)' : 'Local Fallback'}
            </div>
          </div>

          <button
            onClick={() => {
              onChangeBrand(DEFAULT_BRAND_CONFIG);
              onToast('Restored A1 Upsc Academy defaults.');
            }}
            className="inline-flex items-center gap-1.5 border border-ink px-3.5 py-2 font-mono text-[11px] font-semibold uppercase text-ink hover:bg-paper"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {([
            { id: 'erp', label: 'ERP & Sales' },
            { id: 'analytics', label: 'Analytics & AI' },
            { id: 'brand', label: 'Brand' },
            { id: 'modules', label: 'Modules' },
            { id: 'academies', label: `Academies (${tenants.length})` },
            { id: 'videos', label: `Videos (${videos.length})` },
            { id: 'leads', label: `Leads (${inquiries.length})` },
            { id: 'integrations', label: 'Integrations' },
            { id: 'teams', label: 'Teams' },
            { id: 'market', label: 'Benchmark' },
          ] as const).map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-[3px] transition-colors ${
                tab === item.id
                  ? 'border-brand text-brand bg-paper'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* OWNER ERP & SALES */}
      {tab === 'erp' && (
        <ErpSalesPanel
          orders={orders}
          upiSettings={upiSettings}
          onVerifyOrder={onVerifyOrder}
          onSaveUpiSettings={onSaveUpiSettings}
          onToast={onToast}
        />
      )}

      {/* TRAFFIC & AI INTEREST TRACKER */}
      {tab === 'analytics' && <AnalyticsAiPanel onToast={onToast} />}

      {/* BRAND & PALETTE */}
      {tab === 'brand' && (
        <div className="grid lg:grid-cols-12 border border-ink">
          <div className="lg:col-span-7 p-6 sm:p-8 bg-white border-b lg:border-b-0 lg:border-r border-ink space-y-5">
            <h2 className="font-editorial font-bold text-2xl text-ink border-b border-line pb-3">
              Academy Identity
            </h2>

            <div className="grid sm:grid-cols-4 gap-4">
              <div className="sm:col-span-3">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Website / Academy Name
                </label>
                <input
                  value={brand.academyName}
                  onChange={(e) => updateField('academyName', e.target.value)}
                  className="mt-1 w-full border border-ink px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand/25"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Mark
                </label>
                <input
                  maxLength={2}
                  value={brand.monogram}
                  onChange={(e) => updateField('monogram', e.target.value)}
                  className="mt-1 w-full border border-ink px-3.5 py-2.5 text-sm font-editorial font-bold uppercase text-center"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                Front-Page Headline
              </label>
              <input
                value={brand.heroHeadline}
                onChange={(e) => updateField('heroHeadline', e.target.value)}
                className="mt-1 w-full border border-ink px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                Exam Tracks
              </label>
              <input
                value={brand.examFocus}
                onChange={(e) => updateField('examFocus', e.target.value)}
                className="mt-1 w-full border border-ink px-3.5 py-2.5 text-sm font-mono"
              />
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                Top Notice Rail
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  value={brand.announcement}
                  onChange={(e) => updateField('announcement', e.target.value)}
                  className="flex-1 border border-ink px-3.5 py-2.5 text-sm"
                />
                <button
                  onClick={() => updateField('showAnnouncement', !brand.showAnnouncement)}
                  className="border border-ink px-4 font-mono text-xs font-semibold uppercase bg-paper"
                >
                  {brand.showAnnouncement ? 'Shown' : 'Hidden'}
                </button>
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                DRM Watermark Format
              </label>
              <input
                value={brand.watermarkLabel}
                onChange={(e) => updateField('watermarkLabel', e.target.value)}
                className="mt-1 w-full border border-ink px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 bg-paper space-y-6">
            <div className="space-y-3">
              <h2 className="font-editorial font-bold text-2xl text-ink border-b border-line pb-3">
                Primary Ink Accent
              </h2>
              <div className="border-t border-l border-ink">
                {ACCENT_PRESETS.map((preset) => {
                  const active = brand.accent === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        updateField('accent', preset.id);
                        onToast(`Applied accent: ${preset.name}`);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3.5 border-r border-b border-ink text-left transition-colors ${
                        active ? 'bg-white' : 'bg-paper hover:bg-white/70'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-6 h-6 border border-ink shrink-0"
                          style={{ backgroundColor: preset.primary }}
                        />
                        <div>
                          <div className="text-sm font-semibold text-ink">{preset.name}</div>
                          <div className="font-mono text-[10px] text-muted">{preset.primary} · {preset.tag}</div>
                        </div>
                      </div>
                      {active && <Check className="w-4 h-4 text-ink" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                Payment Settlement Mode
              </h3>
              <div className="grid grid-cols-2 border border-ink divide-x divide-ink">
                <button
                  onClick={() => updateField('commissionMode', 'zero-byo')}
                  className={`p-3.5 text-left transition-colors ${
                    brand.commissionMode === 'zero-byo' ? 'bg-ink text-white' : 'bg-white text-ink'
                  }`}
                >
                  <div className="font-semibold text-xs">0% Commission</div>
                  <div className="font-mono text-[10px] opacity-75 mt-0.5">Direct Razorpay/Stripe</div>
                </button>
                <button
                  onClick={() => updateField('commissionMode', 'managed')}
                  className={`p-3.5 text-left transition-colors ${
                    brand.commissionMode === 'managed' ? 'bg-ink text-white' : 'bg-white text-ink'
                  }`}
                >
                  <div className="font-semibold text-xs">Managed Billing</div>
                  <div className="font-mono text-[10px] opacity-75 mt-0.5">Auto GST & payouts</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FEATURE MODULES */}
      {tab === 'modules' && (
        <div className="border-t border-l border-ink grid sm:grid-cols-2">
          {MODULE_META.map((mod) => {
            const enabled = brand.modules[mod.key];
            return (
              <div
                key={mod.key}
                className="border-r border-b border-ink p-6 bg-white flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-editorial font-bold text-xl text-ink">{mod.label}</h3>
                    <span className="font-mono text-[10px] text-muted border border-line px-1.5 py-0.5">
                      Ref: {mod.source}
                    </span>
                  </div>
                  <p className="text-sm text-muted">{mod.desc}</p>
                </div>
                <button
                  onClick={() => toggleModule(mod.key)}
                  className={`shrink-0 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase border transition-colors ${
                    enabled
                      ? 'bg-brand text-white border-brand'
                      : 'bg-paper text-muted border-line hover:border-ink hover:text-ink'
                  }`}
                >
                  {enabled ? 'On' : 'Off'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* MULTI-TENANT ACADEMIES CONSOLE */}
      {tab === 'academies' && (
        <div className="space-y-6">
          <form onSubmit={handleTenantSubmit} className="border border-ink bg-paper p-5 grid md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                New Institute / Solo Teacher Name
              </label>
              <input
                required
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                placeholder="e.g. Chanakya State PCS Academy"
                className="mt-1 w-full border border-ink bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                Operating Mode
              </label>
              <select
                value={tenantMode}
                onChange={(e) => setTenantMode(e.target.value as TenantRecord['mode'])}
                className="mt-1 w-full border border-ink bg-white px-3 py-2 text-sm"
              >
                <option>Solo Teacher</option>
                <option>Online Academy</option>
                <option>Hybrid Institute</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                Plan Tier
              </label>
              <select
                value={tenantPlan}
                onChange={(e) => setTenantPlan(e.target.value as TenantRecord['planId'])}
                className="mt-1 w-full border border-ink bg-white px-3 py-2 text-sm"
              >
                <option value="starter">Starter</option>
                <option value="growth">Growth</option>
                <option value="upsc-pro">UPSC Pro</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
            <button
              type="submit"
              className="md:col-span-2 bg-brand hover:bg-brand-dark text-white py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              Add Academy
            </button>
          </form>

          <div className="border border-ink bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-ink font-mono text-[10px] uppercase tracking-wider text-muted bg-paper">
                  <th className="py-3 px-4">Academy</th>
                  <th className="py-3 px-4">Mode & Tier</th>
                  <th className="py-3 px-4">Domain</th>
                  <th className="py-3 px-4">Students</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                {tenants.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-ink">{t.name}</div>
                      <div className="font-mono text-[10px] text-muted">{t.slug} · {t.createdAt}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <div className="font-semibold text-ink">{t.mode}</div>
                      <div className="font-mono text-[10px] uppercase text-brand">{t.planId}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-muted">{t.domain}</td>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-ink">
                      {t.studentsCount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      {(['Active', 'Trial', 'Suspended'] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => onUpdateTenantStatus(t.id, st)}
                          className={`px-2 py-1 font-mono text-[10px] border ${
                            t.status === st
                              ? 'bg-ink text-white border-ink'
                              : 'border-line text-muted hover:text-ink'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIDEO HOSTING & DRM LIBRARY */}
      {tab === 'videos' && (
        <div className="space-y-6">
          <form onSubmit={handleVideoSubmit} className="border border-ink bg-paper p-5 grid md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                Lecture Title
              </label>
              <input
                required
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="e.g. GS-I Modern India: Quit India Movement"
                className="mt-1 w-full border border-ink bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                Target Course
              </label>
              <input
                value={videoCourse}
                onChange={(e) => setVideoCourse(e.target.value)}
                className="mt-1 w-full border border-ink bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                Output Profile
              </label>
              <select
                value={videoRes}
                onChange={(e) => setVideoRes(e.target.value)}
                className="mt-1 w-full border border-ink bg-white px-3 py-2 text-sm"
              >
                <option>1080p HLS</option>
                <option>720p HLS</option>
                <option>4K DRM</option>
              </select>
            </div>
            <button
              type="submit"
              className="md:col-span-2 bg-brand hover:bg-brand-dark text-white py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              Queue Upload
            </button>
          </form>

          <div className="border border-ink bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-ink font-mono text-[10px] uppercase tracking-wider text-muted bg-paper">
                  <th className="py-3 px-4">Video Asset</th>
                  <th className="py-3 px-4">Profile / Size</th>
                  <th className="py-3 px-4">DRM</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                {videos.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-ink">{v.title}</div>
                      <div className="font-mono text-[11px] text-muted">{v.course} · {v.uploadedAt}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs">{v.resolution} · {v.sizeMb} MB · {v.duration}</td>
                    <td className="py-3.5 px-4 font-mono text-[11px] font-semibold text-forest">
                      {v.drmEnabled ? 'Watermarked HLS' : 'Off'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-mono text-[10px] uppercase font-semibold px-2 py-0.5 border ${v.status === 'Ready' ? 'border-forest text-forest bg-[#EEF7F3]' : 'border-ink text-ink bg-accent-soft'}`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {v.status !== 'Ready' ? (
                        <button
                          onClick={() => onMarkVideoReady(v.id)}
                          className="border border-ink px-3 py-1 font-mono text-[10px] uppercase font-semibold hover:bg-ink hover:text-white"
                        >
                          Complete Encode
                        </button>
                      ) : (
                        <span className="font-mono text-[10px] text-muted">CDN Ready</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TECH SUPPORT LEADS INBOX */}
      {tab === 'leads' && (
        <div className="border border-ink bg-white overflow-x-auto">
          <div className="p-5 border-b border-ink bg-paper">
            <h2 className="font-editorial font-bold text-2xl text-ink">Tech Support & Custom Pricing Leads</h2>
            <p className="text-xs text-muted mt-0.5">Every Call / Email / Text callback submitted on the storefront is saved here.</p>
          </div>
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-ink font-mono text-[10px] uppercase tracking-wider text-muted">
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Method & Details</th>
                <th className="py-3 px-4">Setup Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {inquiries.map((inq) => (
                <tr key={inq.id}>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-ink">{inq.name}</div>
                    <div className="font-mono text-[10px] text-muted">{inq.createdAt}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">{inq.contactMethod}: {inq.contactValue}</td>
                  <td className="py-3.5 px-4 text-xs text-ink">{inq.setupType}</td>
                  <td className="py-3.5 px-4">
                    <span className={`font-mono text-[10px] uppercase font-semibold px-2 py-0.5 border ${inq.status === 'Closed' ? 'border-forest text-forest bg-[#EEF7F3]' : inq.status === 'Contacted' ? 'border-brand text-brand bg-brand-soft' : 'border-ink text-ink bg-accent-soft'}`}>
                      {inq.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1.5">
                    {(['New', 'Contacted', 'Closed'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => onUpdateInquiryStatus(inq.id, st)}
                        className={`px-2 py-1 font-mono text-[10px] border ${inq.status === st ? 'bg-ink text-white border-ink' : 'border-line text-muted hover:text-ink'}`}
                      >
                        {st}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDERS LEDGER */}
      {tab === 'orders' && (
        <div className="border border-ink bg-white overflow-x-auto">
          <div className="p-5 border-b border-ink bg-paper">
            <h2 className="font-editorial font-bold text-2xl text-ink">Enrollment Orders Ledger</h2>
            <p className="text-xs text-muted mt-0.5">Demo checkout records with coupon A1EARLY20 calculations (ready for Razorpay/Stripe webhooks).</p>
          </div>
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-ink font-mono text-[10px] uppercase tracking-wider text-muted">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Buyer</th>
                <th className="py-3 px-4">Coupon</th>
                <th className="py-3 px-4 text-right">Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-ink">{ord.id}</td>
                  <td className="py-3.5 px-4 text-xs text-ink font-medium">{ord.courseTitle}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-muted">{ord.userEmail}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-brand">{ord.couponCode || '—'}</td>
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-right text-ink">
                    ₹{ord.amountInr.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CLOUD INTEGRATIONS & MOBILE PACKAGING */}
      {tab === 'integrations' && (
        <div className="space-y-6">
          <div className="border border-ink bg-ink text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-wider text-accent font-semibold">
                {APP_BUILD_LABEL} · Repository & Mobile Build
              </div>
              <h2 className="font-editorial font-bold text-2xl">
                Connected GitHub & Capacitor iOS/Android Config
              </h2>
              <p className="text-xs text-white/75">
                CI builds run automatically via <code>.github/workflows/ci.yml</code>. Capacitor config (<code>capacitor.config.ts</code>) wraps <code>dist/</code> into native App Store & Play Store binaries.
              </p>
            </div>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center gap-2 bg-accent text-ink px-4 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#e0a800]"
            >
              Open GitHub <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="border-t border-l border-ink grid md:grid-cols-2 lg:grid-cols-3">
            {integrations.map((intg) => (
              <div key={intg.id} className="border-r border-b border-ink p-5 bg-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] uppercase font-semibold px-2 py-0.5 border ${
                      intg.configured
                        ? 'border-forest text-forest bg-[#EEF7F3]'
                        : 'border-ink text-ink bg-accent-soft'
                    }`}
                  >
                    {intg.mode}
                  </span>
                </div>
                <h3 className="font-editorial font-bold text-xl text-ink">{intg.name}</h3>
                <p className="text-xs text-muted leading-relaxed">{intg.note}</p>
                <div className="pt-2 border-t border-line font-mono text-[10px] text-muted">
                  Keys: {intg.envKeys.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TEAMS & RBAC */}
      {tab === 'teams' && (
        <div className="border-t border-l border-ink grid md:grid-cols-2 xl:grid-cols-3">
          {TEAM_ROLES.map((t) => (
            <div key={t.role} className="border-r border-b border-ink p-6 bg-white space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                <span className={`font-mono text-[11px] font-semibold uppercase px-2.5 py-1 border ${t.color}`}>
                  {t.role}
                </span>
                <span className="font-mono font-semibold text-lg text-ink">
                  {t.count.toLocaleString('en-IN')}
                </span>
              </div>
              <ul className="space-y-2 text-sm text-ink">
                {t.permissions.map((perm) => (
                  <li key={perm} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-brand shrink-0" />
                    <span>{perm}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* 5-COMPETITOR DATA */}
      {tab === 'market' && (
        <div className="border border-ink bg-white overflow-hidden">
          <div className="p-6 border-b border-ink bg-paper">
            <h2 className="font-editorial font-bold text-2xl text-ink">
              Platform Benchmark — Public Financials & UPSC Readiness
            </h2>
            <p className="text-xs text-muted mt-1">
              *Graphy standalone revenue is consolidated inside Unacademy; management reports the unit cash-flow positive.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-ink font-mono text-[10px] uppercase tracking-wider text-muted bg-white">
                  <th className="py-3.5 px-5 font-semibold">Platform</th>
                  <th className="py-3.5 px-4 font-semibold">Status & Funding</th>
                  <th className="py-3.5 px-4 font-semibold">Public Revenue</th>
                  <th className="py-3.5 px-4 font-semibold">Core Strength</th>
                  <th className="py-3.5 px-4 font-semibold">Key Gap</th>
                  <th className="py-3.5 px-5 font-semibold text-right">UPSC Fit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                {COMPETITOR_ROWS.map((row) => (
                  <tr
                    key={row.name}
                    className={row.highlight ? 'bg-accent-soft/70' : 'hover:bg-paper/60'}
                  >
                    <td className="py-4 px-5">
                      <div className="font-editorial font-bold text-lg text-ink">{row.name}</div>
                      <span className="font-mono text-[10px] uppercase text-brand font-semibold">
                        {row.tag}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-ink">
                      <div className="font-semibold">{row.foundedOrStatus}</div>
                      <div className="text-muted mt-0.5">{row.funding}</div>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs font-semibold text-ink">{row.revenue}</td>
                    <td className="py-4 px-4 text-xs text-ink max-w-[210px]">{row.strength}</td>
                    <td className="py-4 px-4 text-xs text-muted max-w-[210px]">{row.gap}</td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex flex-col items-end">
                        <span className="font-mono font-semibold text-sm text-ink">{row.upscScore}/100</span>
                        <div className="w-20 h-1.5 bg-line mt-1">
                          <div
                            className={`h-full ${row.highlight ? 'bg-brand' : 'bg-ink'}`}
                            style={{ width: `${row.upscScore}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
