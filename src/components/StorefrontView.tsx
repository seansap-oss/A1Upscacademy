import { useState, FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Check, Phone, Mail, MessageSquare } from 'lucide-react';
import { BrandConfig, CourseItem, ModuleFlags, PackageTier, ViewId } from '../types';

interface StorefrontViewProps {
  brand: BrandConfig;
  courses: CourseItem[];
  packages: PackageTier[];
  onNavigate: (view: ViewId) => void;
  onSelectPlan: (planId: PackageTier['id']) => void;
  onOpenPwaModal: () => void;
  onEnrollCourse: (course: CourseItem, couponCode?: string) => Promise<void>;
  onSubmitInquiry: (payload: {
    name: string;
    contactMethod: string;
    contactValue: string;
    setupType: string;
  }) => Promise<void>;
  onToast: (msg: string) => void;
}

const MODULE_LABELS: Record<keyof ModuleFlags, string> = {
  liveStudio: 'Zoom & Live',
  prelimsCbt: 'Prelims CBT',
  mainsEval: 'Mains Eval',
  currentAffairs: 'Current Affairs',
  drmWatermark: 'DRM Guard',
  funnelsAndCoupons: 'Funnels',
  community: 'Discussions',
  pwaInstallPrompt: 'Mobile PWA',
};

export function StorefrontView({
  brand,
  courses,
  packages,
  onNavigate,
  onSelectPlan,
  onOpenPwaModal,
  onEnrollCourse,
  onSubmitInquiry,
  onToast,
}: StorefrontViewProps) {
  const [courseFilter, setCourseFilter] = useState<string>('All');
  const [contactMethod, setContactMethod] = useState<'Call' | 'Email' | 'Text'>('Call');
  const [contactName, setContactName] = useState('');
  const [contactValue, setContactValue] = useState('');
  const [instituteSize, setInstituteSize] = useState('Single Teacher / Solo Creator');
  const [contactSent, setContactSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const categories = ['All', 'UPSC CSE', 'Test Series', 'State PCS', 'Optional'];
  const filteredCourses =
    courseFilter === 'All' ? courses : courses.filter((c) => c.category === courseFilter);

  const handleInquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactValue.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitInquiry({
        name: contactName.trim(),
        contactMethod,
        contactValue: contactValue.trim(),
        setupType: instituteSize,
      });
      setContactSent(true);
      onToast(`Saved lead for ${contactName.trim()} (${contactMethod}) — visible in Admin → Leads Inbox.`);
    } catch {
      onToast('Could not submit request. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-20 pb-12">
      {/* Front-Page Broadsheet Hero */}
      <section className="border-b border-ink pb-10 sm:pb-14">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-8 border-b border-line font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          <span>{brand.examFocus}</span>
          <span>Edition: 2026–27 Admissions · Web + iPhone PWA</span>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Primary Editorial Lead */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-editorial font-bold text-4xl sm:text-6xl lg:text-[64px] leading-[1.03] tracking-tight text-ink">
              {brand.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-muted max-w-2xl leading-relaxed">
              {brand.tagline}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => onNavigate('upsc')}
                className="inline-flex items-center gap-2 bg-brand hover:bg-brand-dark text-white px-6 py-3.5 text-sm font-semibold transition-colors"
              >
                <span>Open Prelims & Mains Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 border border-ink bg-white hover:bg-paper text-ink px-6 py-3.5 text-sm font-semibold transition-colors"
              >
                <span>Preview Student Portal</span>
              </button>
              <button
                onClick={onOpenPwaModal}
                className="inline-flex items-center gap-1.5 px-3 py-3.5 text-sm font-semibold text-ink underline underline-offset-4 decoration-accent decoration-2 hover:text-brand"
              >
                <span>Install on iPhone</span>
              </button>
            </div>

            {/* Crisp Key Facts Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-b border-ink divide-y sm:divide-y-0 sm:divide-x divide-line mt-8">
              {[
                { val: '+2 / -0.66', label: 'Prelims CBT Marking' },
                { val: '48 Hours', label: 'Mains Copy SLA' },
                { val: '0% Fee', label: 'Direct Gateway Cut' },
                { val: '8 / 8', label: 'Modular SaaS Blocks' },
              ].map((stat) => (
                <div key={stat.label} className="py-4 px-0 sm:px-4 first:sm:pl-0 last:sm:pr-0">
                  <div className="font-mono font-semibold text-lg text-ink">{stat.val}</div>
                  <div className="text-[11px] uppercase tracking-wider text-muted mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Front-Page Dispatch Ledger ("Today at A1") */}
          <aside className="lg:col-span-5 lg:border-l lg:border-line lg:pl-10">
            <div className="flex items-center justify-between pb-3 border-b-2 border-ink">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                Today at {brand.academyName}
              </h2>
              <span className="inline-block bg-accent text-ink font-mono text-[10px] font-semibold uppercase px-2 py-0.5">
                Live Desk
              </span>
            </div>

            <div className="divide-y divide-line">
              <button
                onClick={() => onNavigate('live')}
                className="w-full text-left py-5 group"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-signal font-semibold uppercase tracking-wider mb-1.5">
                  <span>● Live on Zoom · 6:30 PM IST</span>
                  <ArrowUpRight className="w-4 h-4 text-ink group-hover:text-brand" />
                </div>
                <div className="font-editorial font-semibold text-xl leading-snug text-ink group-hover:text-brand transition-colors">
                  Budget & Economic Survey 2026 — High-Yield Prelims Decoding
                </div>
                <div className="text-xs text-muted mt-1.5">
                  Prof. Arvind Menon · 1,420 registered · Auto-replay archived with DRM
                </div>
              </button>

              <button
                onClick={() => onNavigate('upsc')}
                className="w-full text-left py-5 group"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-brand font-semibold uppercase tracking-wider mb-1.5">
                  <span>Mains Evaluation Queue</span>
                  <ArrowUpRight className="w-4 h-4 text-ink group-hover:text-brand" />
                </div>
                <div className="font-editorial font-semibold text-xl leading-snug text-ink group-hover:text-brand transition-colors">
                  GS-II Cooperative Federalism & FRBM Copy Ready for Review
                </div>
                <div className="text-xs text-muted mt-1.5">
                  Structured rubric scoring (Structure / Content / Examples) + faculty remarks
                </div>
              </button>

              <button
                onClick={() => onNavigate('upsc')}
                className="w-full text-left py-5 group"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-forest font-semibold uppercase tracking-wider mb-1.5">
                  <span>Daily Current Affairs · 20 Dec</span>
                  <ArrowUpRight className="w-4 h-4 text-ink group-hover:text-brand" />
                </div>
                <div className="font-editorial font-semibold text-xl leading-snug text-ink group-hover:text-brand transition-colors">
                  One Nation, One Subscription & Green Hydrogen Port Corridors
                </div>
                <div className="text-xs text-muted mt-1.5">
                  4 crisp briefs sourced from PIB, The Hindu & Indian Express
                </div>
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* Flagship Programs Catalog */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-ink pb-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand font-semibold">
              Programs & Cohorts
            </div>
            <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-ink mt-1">
              Courses built for every stage
            </h2>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCourseFilter(cat)}
                className={`pb-1 font-semibold border-b-2 transition-colors ${
                  courseFilter === cat
                    ? 'border-brand text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {brand.modules.funnelsAndCoupons && (
          <div className="bg-accent-soft border-l-4 border-accent px-4 py-3 text-sm text-ink flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Admissions Offer:</strong> Apply code{' '}
              <span className="font-mono font-semibold bg-white border border-ink/20 px-1.5 py-0.5">
                A1EARLY20
              </span>{' '}
              for 20% fee waiver on integrated cohorts. No-cost EMI enabled.
            </span>
            <span className="font-mono text-xs text-muted">Coupon & funnel module active</span>
          </div>
        )}

        <div
          className={`grid border-t border-l border-ink ${
            filteredCourses.length === 1
              ? 'md:grid-cols-1 max-w-xl'
              : filteredCourses.length === 2
              ? 'md:grid-cols-2'
              : 'md:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="border-r border-b border-ink bg-white flex flex-col justify-between p-6 hover:bg-paper transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 ${course.accentBg} ${course.accentText}`}>
                    {course.category}
                  </span>
                  <span className="font-mono text-[11px] text-muted">{course.badge}</span>
                </div>

                <h3 className="font-editorial font-bold text-2xl leading-snug text-ink min-h-[64px]">
                  {course.title}
                </h3>

                <p className="text-sm text-muted leading-relaxed">{course.subtitle}</p>

                <dl className="grid grid-cols-2 gap-y-2 pt-3 border-t border-line text-xs">
                  <dt className="text-muted">Faculty</dt>
                  <dd className="font-semibold text-ink text-right">{course.instructor}</dd>
                  <dt className="text-muted">Medium</dt>
                  <dd className="font-semibold text-ink text-right">{course.language}</dd>
                  <dt className="text-muted">Enrolled</dt>
                  <dd className="font-mono font-medium text-ink text-right">{course.students}</dd>
                </dl>
              </div>

              <div className="mt-6 pt-4 border-t border-line flex items-end justify-between gap-2">
                <div>
                  <div className="font-mono text-xs text-muted line-through">
                    ₹{course.originalPrice.toLocaleString('en-IN')}
                  </div>
                  <div className="font-mono font-semibold text-xl text-ink">
                    ₹{course.price.toLocaleString('en-IN')}
                  </div>
                  {course.emiAvailable && (
                    <div className="text-[11px] font-medium text-forest">EMI available</div>
                  )}
                </div>
                <button
                  onClick={() => onEnrollCourse(course, brand.modules.funnelsAndCoupons ? 'A1EARLY20' : undefined)}
                  className="bg-ink hover:bg-brand text-white px-4 py-2 text-xs font-semibold transition-colors"
                >
                  Enroll
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modular SaaS Packages */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-ink pb-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand font-semibold">
              Modular SaaS Architecture
            </div>
            <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-ink mt-1">
              Packages by module & scale
            </h2>
          </div>
          <button
            onClick={() => onNavigate('admin')}
            className="text-sm font-semibold text-brand hover:underline underline-offset-4 self-start md:self-auto"
          >
            Compare vs Classplus, Learnyst, Graphy, Knorish & Upclass →
          </button>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 border-t border-l border-ink">
          {packages.map((pkg) => {
            const isSelected = brand.activePlanId === pkg.id;
            return (
              <div
                key={pkg.id}
                className={`border-r border-b border-ink flex flex-col justify-between p-6 relative ${
                  pkg.badge ? 'bg-paper' : 'bg-white'
                }`}
              >
                {pkg.badge && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-accent" />
                )}

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial font-bold text-2xl text-ink">{pkg.name}</h3>
                    {pkg.badge && (
                      <span className="bg-accent text-ink font-mono text-[10px] font-semibold uppercase px-2 py-0.5">
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  <div className="font-mono text-xs font-semibold text-brand">{pkg.revenueCut}</div>

                  <div>
                    <span className="font-mono font-semibold text-3xl text-ink">{pkg.monthlyPrice}</span>
                    {pkg.monthlyPrice !== 'Custom' && (
                      <span className="text-xs text-muted ml-1">/ month</span>
                    )}
                    <div className="text-xs text-muted mt-1">{pkg.yearlyNote}</div>
                  </div>

                  <p className="text-sm text-muted leading-relaxed border-t border-line pt-4">
                    {pkg.description}
                  </p>

                  <ul className="space-y-2 text-sm text-ink">
                    {pkg.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {pkg.includedModules.map((m) => (
                      <span
                        key={m}
                        className="font-mono text-[10px] px-2 py-0.5 border border-line bg-white text-muted"
                      >
                        {MODULE_LABELS[m]}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => onSelectPlan(pkg.id)}
                  className={`mt-6 w-full py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors border ${
                    isSelected
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-ink border-ink hover:bg-brand hover:text-white hover:border-brand'
                  }`}
                >
                  {isSelected ? 'Active Plan' : `Activate ${pkg.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modern Infrastructure: Solo Teacher → Hybrid Institute */}
      <section className="space-y-6">
        <div className="border-b border-ink pb-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand font-semibold">
            Built for the Modern Generation
          </div>
          <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-ink mt-1">
            Works for a single teacher or a multi-branch hybrid institute
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 border-t border-l border-ink">
          {[
            {
              tag: '01 · AI Suite',
              title: 'AI Study & Faculty Tools',
              desc: 'Auto-summarize PIB & editorials, generate Prelims MCQs from PDF notes, assist Mains rubric checks, and run 24/7 doubt triage.',
            },
            {
              tag: '02 · Security',
              title: 'DRM & Anti-Piracy Guard',
              desc: 'Signed HLS streaming, dynamic floating learner watermark (email/phone), device login limits, and PDF copy deterrence.',
            },
            {
              tag: '03 · Infrastructure',
              title: 'Backend Video Hosting Included',
              desc: 'Adaptive bitrate transcoding, CDN delivery, and encrypted offline app storage — no third-party Vimeo or Wistia bill required.',
            },
            {
              tag: '04 · Hybrid Mode',
              title: 'Classroom + Online Sync',
              desc: 'Start solo on one laptop or stream smartboard classes live to Zoom/app, archive replays into batches, and manage offline tests together.',
            },
          ].map((item) => (
            <div key={item.tag} className="border-r border-b border-ink p-6 bg-white space-y-3">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand">
                {item.tag}
              </div>
              <h3 className="font-editorial font-bold text-2xl text-ink leading-snug">
                {item.title}
              </h3>
              <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Tech Support — Custom Package & Agreed Pricing */}
      <section className="grid lg:grid-cols-12 border-2 border-ink bg-white">
        <div className="lg:col-span-6 p-6 sm:p-10 bg-ink text-white space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="inline-block bg-accent text-ink font-mono text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1">
              Direct Tech Support & Sales
            </span>
            <h2 className="font-editorial font-bold text-3xl sm:text-4xl leading-tight">
              Need a custom package at an agreed price?
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Every package is modular and depends on your student count, video hosting storage, AI tools, DRM level, and whether you run solo or hybrid. Give us a call, send an email, or drop a text — our tech team will match the right setup for you.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t border-white/20 text-xs">
            <a
              href="tel:+919800000000"
              className="border border-white/25 hover:border-accent p-3.5 transition-colors block"
            >
              <Phone className="w-4 h-4 text-accent mb-2" />
              <div className="font-mono text-[10px] uppercase text-white/60">Call Us</div>
              <div className="font-semibold text-white mt-0.5">+91 98XXX XXXXX</div>
            </a>
            <a
              href="mailto:support@a1upscacademy.in"
              className="border border-white/25 hover:border-accent p-3.5 transition-colors block"
            >
              <Mail className="w-4 h-4 text-accent mb-2" />
              <div className="font-mono text-[10px] uppercase text-white/60">Email Us</div>
              <div className="font-semibold text-white mt-0.5 break-all">support@a1upscacademy.in</div>
            </a>
            <a
              href="sms:+919800000000"
              className="border border-white/25 hover:border-accent p-3.5 transition-colors block"
            >
              <MessageSquare className="w-4 h-4 text-accent mb-2" />
              <div className="font-mono text-[10px] uppercase text-white/60">Text / WhatsApp</div>
              <div className="font-semibold text-white mt-0.5">Instant callback</div>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-10 bg-paper">
          {contactSent ? (
            <div className="h-full flex flex-col justify-center space-y-4 py-8">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-forest">
                Request Logged
              </div>
              <h3 className="font-editorial font-bold text-3xl text-ink">
                Thank you, {contactName}.
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Our tech support team will contact you via <strong>{contactMethod}</strong> at{' '}
                <span className="font-mono text-ink">{contactValue}</span> to tailor the best package for{' '}
                <strong>{instituteSize}</strong> at agreed pricing.
              </p>
              <button
                onClick={() => {
                  setContactSent(false);
                  setContactName('');
                  setContactValue('');
                }}
                className="self-start border border-ink bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-white transition-colors"
              >
                Send Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleInquiry} className="space-y-4">
              <h3 className="font-editorial font-bold text-2xl text-ink">
                Request a callback from tech support
              </h3>

              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Preferred Contact Method
                </div>
                <div className="grid grid-cols-3 border border-ink divide-x divide-ink">
                  {(['Call', 'Email', 'Text'] as const).map((method) => (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setContactMethod(method)}
                      className={`py-2 text-xs font-semibold uppercase transition-colors ${
                        contactMethod === method ? 'bg-brand text-white' : 'bg-white text-ink hover:bg-paper'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Your Name
                  </label>
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="mt-1 w-full border border-ink bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                    {contactMethod === 'Email' ? 'Email Address' : 'Phone Number'}
                  </label>
                  <input
                    required
                    type={contactMethod === 'Email' ? 'email' : 'tel'}
                    value={contactValue}
                    onChange={(e) => setContactValue(e.target.value)}
                    placeholder={contactMethod === 'Email' ? 'you@academy.in' : '+91 98XXX XXXXX'}
                    className="mt-1 w-full border border-ink bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25"
                  />
                </div>
              </div>

              <div>
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Setup Type
                </label>
                <select
                  value={instituteSize}
                  onChange={(e) => setInstituteSize(e.target.value)}
                  className="mt-1 w-full border border-ink bg-white px-3 py-2.5 text-sm"
                >
                  <option>Single Teacher / Solo Creator</option>
                  <option>Growing Online Academy (500–5,000 students)</option>
                  <option>Hybrid Institute (Offline Classroom + Online App)</option>
                  <option>Multi-Branch Enterprise</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-ink hover:bg-brand disabled:opacity-60 text-white py-3 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                {submitting ? 'Saving Request...' : 'Request Custom Package & Pricing'}
              </button>
              <p className="font-mono text-[10px] text-muted">
                Saved straight to the Phase 2 backend database — view & manage in Admin → Leads Inbox.
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
