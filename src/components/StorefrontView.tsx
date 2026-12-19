import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Check,
  ShieldCheck,
  Video,
  Sparkles,
  Server,
  Layers,
  Smartphone,
  Phone,
  Mail,
  MessageCircle,
  Play,
} from 'lucide-react';
import { BrandConfig, CourseItem, PackageTier, ViewId } from '../types';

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
  const [contactMethod, setContactMethod] = useState<'Call' | 'Email' | 'Text'>('Call');
  const [contactName, setContactName] = useState('');
  const [contactValue, setContactValue] = useState('');
  const [instituteSize, setInstituteSize] = useState('Single Teacher / Solo Creator');
  const [contactSent, setContactSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
      onToast(`Request saved for ${contactName.trim()} (${contactMethod}).`);
    } catch {
      onToast('Could not submit request. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-20 sm:space-y-24 pb-16">
      {/* Simple, Clean Commercial Hero */}
      <section className="grid lg:grid-cols-12 gap-12 items-center pt-2 sm:pt-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-soft text-brand px-3.5 py-1.5 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>For single teachers &amp; hybrid coaching institutes</span>
          </div>

          <h1 className="font-bold text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] tracking-tight text-slate-900">
            Run your coaching institute, protect every video, and grow faster.
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            {brand.academyName} brings together course hosting, DRM watermarking, Zoom live classes, Prelims CBT tests, Mains answer evaluation, and AI study tools — starting on web &amp; iPhone PWA from day one.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 bg-brand hover:bg-brand-dark text-white px-6 py-3.5 rounded-xl text-sm font-semibold shadow-sm transition-colors"
            >
              <span>Book a Free Demo</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => onNavigate('upsc')}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 px-6 py-3.5 rounded-xl text-sm font-semibold transition-colors"
            >
              <span>Try Exam Lab</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-4 h-4 text-brand" /> Plans from ₹1,999/month
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-4 h-4 text-brand" /> 0% commission option
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-4 h-4 text-brand" /> Backend video hosting included
            </span>
          </div>
        </div>

        {/* Clean Real-Product Mobile + Course Preview */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[360px]">
            <div className="rounded-3xl bg-slate-900 p-3 shadow-2xl border border-slate-800">
              <div className="rounded-[20px] bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-brand text-white text-[10px] font-bold flex items-center justify-center">
                      {brand.monogram.slice(0, 2)}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{brand.academyName}</span>
                  </div>
                  <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                    DRM On
                  </span>
                </div>

                <div className="p-4 space-y-4">
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="w-full rounded-xl bg-slate-900 aspect-video flex flex-col items-center justify-center text-white relative overflow-hidden group"
                  >
                    <div className="w-11 h-11 rounded-full bg-white/95 text-slate-900 flex items-center justify-center shadow group-hover:scale-105 transition-transform">
                      <Play className="w-4 h-4 fill-slate-900 ml-0.5" />
                    </div>
                    <span className="text-[11px] font-medium text-white/80 mt-2">
                      GS-II Polity · DPSP Lecture
                    </span>
                    <span className="absolute top-2.5 right-2.5 text-[9px] font-mono bg-white/15 px-1.5 py-0.5 rounded text-white/80">
                      watermarked
                    </span>
                  </button>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">Prelims Mock #12</span>
                      <span className="text-brand font-semibold">118.4 / 200</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full w-3/5 bg-brand rounded-full" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => onNavigate('live')}
                      className="rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-left text-[11px] font-semibold"
                    >
                      ● Live Zoom · 6:30 PM
                    </button>
                    <button
                      onClick={() => onNavigate('upsc')}
                      className="rounded-lg bg-amber-50 text-amber-800 px-3 py-2 text-left text-[11px] font-semibold"
                    >
                      Mains Copy Ready
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={onOpenPwaModal}
              className="mt-4 w-full text-center text-xs font-medium text-slate-500 hover:text-brand inline-flex items-center justify-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Install on iPhone or Android as an app (PWA)</span>
            </button>
          </div>
        </div>
      </section>

      {/* Clean Features Band */}
      <section id="features" className="scroll-mt-24 space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-brand">Features</div>
          <h2 className="font-bold text-3xl sm:text-4xl tracking-tight text-slate-900">
            Everything serious coaching institutes need, without clutter.
          </h2>
          <p className="text-base text-slate-600">
            Start with just the modules you need as a solo teacher — add more as your batches grow online or hybrid.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              tint: '#FFF1F2',
              color: '#BE123C',
              title: 'DRM & Leak Protection',
              desc: 'Dynamic floating watermarks showing each student’s email and phone, signed HLS playback, and single-device session controls.',
            },
            {
              icon: Server,
              tint: '#EFF6FF',
              color: '#1D4ED8',
              title: 'Backend Video Hosting Included',
              desc: 'Adaptive 720p/1080p HLS encoding queue and CDN delivery built right into your admin dashboard — no separate video bill.',
            },
            {
              icon: Video,
              tint: '#ECFDF5',
              color: '#047857',
              title: 'Zoom Live & Hybrid Classrooms',
              desc: 'Schedule Zoom Meetings or Webinars, log offline classroom attendance alongside online learners, and archive replays automatically.',
            },
            {
              icon: Sparkles,
              tint: '#FDF4FF',
              color: '#A21CAF',
              title: 'AI Study & Faculty Tools',
              desc: 'Turn PIB releases, editorials, or lecture notes into crisp Prelims pointers, Mains frameworks, and draft MCQs in seconds.',
            },
            {
              icon: Layers,
              tint: '#FFFBEB',
              color: '#B45309',
              title: 'Prelims CBT & Mains Evaluation',
              desc: 'Full +2 / -0.66 mock simulator plus a structured Mains answer-writing queue where students submit copies and faculty grade with rubrics.',
            },
            {
              icon: Smartphone,
              tint: '#F0F9FF',
              color: '#0369A1',
              title: 'PWA Now, Native Apps Next',
              desc: 'iPhone and Android students install straight from Safari/Chrome today, with Capacitor ready to ship App Store & Play Store builds.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 hover:shadow-md transition-shadow"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: feat.tint, color: feat.color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-slate-900">{feat.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Courses Strip */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-brand">Demo Storefront</div>
            <h2 className="font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 mt-1">
              How your courses appear to students
            </h2>
          </div>
          <button
            onClick={() => onNavigate('admin')}
            className="text-sm font-semibold text-brand hover:underline self-start sm:self-auto"
          >
            Customize brand &amp; colors →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {courses.map((course) => (
            <div
              key={course.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-brand bg-brand-soft px-2.5 py-0.5 rounded-full">
                    {course.category}
                  </span>
                  <span className="text-slate-500 font-medium">{course.language}</span>
                </div>
                <h3 className="font-bold text-base text-slate-900 leading-snug">{course.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{course.subtitle}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-lg text-slate-900">
                    ₹{course.price.toLocaleString('en-IN')}
                  </span>
                  {course.emiAvailable && (
                    <div className="text-[11px] font-medium text-emerald-700">EMI available</div>
                  )}
                </div>
                <button
                  onClick={() =>
                    onEnrollCourse(course, brand.modules.funnelsAndCoupons ? 'A1EARLY20' : undefined)
                  }
                  className="rounded-lg bg-slate-900 hover:bg-brand text-white px-3.5 py-2 text-xs font-semibold transition-colors"
                >
                  Enroll
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Simple Modular Pricing */}
      <section id="pricing" className="scroll-mt-24 space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-brand">Pricing</div>
          <h2 className="font-bold text-3xl sm:text-4xl tracking-tight text-slate-900">
            Modular packages — pay for what you use
          </h2>
          <p className="text-base text-slate-600">
            Click any tier to preview how modules toggle across your site instantly. Custom pricing available for every setup.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
          {packages.map((pkg) => {
            const isSelected = brand.activePlanId === pkg.id;
            const isPopular = Boolean(pkg.badge);
            return (
              <div
                key={pkg.id}
                className={`rounded-2xl p-6 flex flex-col justify-between gap-6 border transition-shadow ${
                  isPopular
                    ? 'border-brand ring-2 ring-brand/15 bg-brand-soft/30 shadow-sm'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-xl text-slate-900">{pkg.name}</h3>
                    {pkg.badge && (
                      <span className="text-[11px] font-bold bg-brand text-white px-2.5 py-0.5 rounded-full">
                        {pkg.badge}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="font-bold text-3xl text-slate-900">{pkg.monthlyPrice}</span>
                    {pkg.monthlyPrice !== 'Custom' && (
                      <span className="text-sm text-slate-500"> / mo</span>
                    )}
                    <div className="text-xs text-slate-500 mt-1">{pkg.yearlyNote}</div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{pkg.description}</p>
                  <ul className="space-y-2.5 text-sm text-slate-700">
                    {pkg.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onSelectPlan(pkg.id)}
                  className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : isPopular
                      ? 'bg-brand hover:bg-brand-dark text-white'
                      : 'border border-slate-300 bg-white text-slate-900 hover:border-brand hover:text-brand'
                  }`}
                >
                  {isSelected ? 'Active Demo Plan' : `Preview ${pkg.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Talk to Tech Support — Call / Email / Text */}
      <section
        id="contact"
        className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden grid lg:grid-cols-12"
      >
        <div className="lg:col-span-5 p-7 sm:p-10 bg-slate-900 text-white flex flex-col justify-between gap-8">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Tech Support &amp; Custom Pricing
            </div>
            <h2 className="font-bold text-3xl leading-tight">
              Give us a call, email, or text.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Whether you’re a single teacher or a multi-branch hybrid institute, our team will find the right package — storage, DRM, AI, and apps — at agreed pricing.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <a
              href="tel:+919800000000"
              className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/15 transition-colors"
            >
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>+91 98XXX XXXXX</span>
            </a>
            <a
              href="mailto:support@a1upscacademy.in"
              className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/15 transition-colors"
            >
              <Mail className="w-4 h-4 text-sky-400" />
              <span>support@a1upscacademy.in</span>
            </a>
            <a
              href="sms:+919800000000"
              className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/15 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>Text / WhatsApp callback</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 p-7 sm:p-10 bg-slate-50">
          {contactSent ? (
            <div className="h-full flex flex-col justify-center space-y-4 py-8">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-xs font-semibold">
                <Check className="w-3.5 h-3.5" /> Request Received
              </div>
              <h3 className="font-bold text-2xl text-slate-900">Thank you, {contactName}.</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Our tech support team will contact you via <strong>{contactMethod}</strong> at{' '}
                <strong>{contactValue}</strong> to agree on the best package for{' '}
                <strong>{instituteSize}</strong>.
              </p>
              <button
                onClick={() => {
                  setContactSent(false);
                  setContactName('');
                  setContactValue('');
                }}
                className="self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-100"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleInquiry} className="space-y-4">
              <h3 className="font-bold text-xl text-slate-900">
                Tell us what you need — we’ll call you back
              </h3>

              <div className="grid grid-cols-3 gap-2">
                {(['Call', 'Email', 'Text'] as const).map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setContactMethod(m)}
                    className={`py-2 rounded-xl text-sm font-semibold border transition-colors ${
                      contactMethod === m
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Your Name</label>
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    {contactMethod === 'Email' ? 'Email Address' : 'Phone Number'}
                  </label>
                  <input
                    required
                    type={contactMethod === 'Email' ? 'email' : 'tel'}
                    value={contactValue}
                    onChange={(e) => setContactValue(e.target.value)}
                    placeholder={contactMethod === 'Email' ? 'you@academy.in' : '+91 98XXX XXXXX'}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Institute Size</label>
                <select
                  value={instituteSize}
                  onChange={(e) => setInstituteSize(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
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
                className="w-full rounded-xl bg-brand hover:bg-brand-dark disabled:opacity-60 text-white py-3 text-sm font-semibold shadow-sm transition-colors"
              >
                {submitting ? 'Submitting...' : 'Request Custom Package & Pricing'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
