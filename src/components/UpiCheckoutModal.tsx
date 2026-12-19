import { FormEvent, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, ShieldCheck } from 'lucide-react';
import { CourseItem, LearnerSegment, UpiSettings } from '../types';
import { getSavedSegment, getSavedState, saveLearnerProfile } from '../lib/tracker';

interface UpiCheckoutModalProps {
  course: CourseItem;
  upiSettings: UpiSettings;
  defaultCoupon?: string;
  defaultEmail?: string;
  defaultName?: string;
  onClose: () => void;
  onSubmitUpi: (payload: {
    userName: string;
    userEmail: string;
    courseId: string;
    courseTitle: string;
    originalInr: number;
    couponCode?: string;
    utrNumber: string;
    learnerSegment: LearnerSegment;
    stateRegion: string;
  }) => Promise<void>;
  onToast: (msg: string) => void;
}

const INDIAN_STATES = [
  'Delhi',
  'Uttar Pradesh',
  'Bihar',
  'Maharashtra',
  'Rajasthan',
  'Madhya Pradesh',
  'Karnataka',
  'Tamil Nadu',
  'West Bengal',
  'Gujarat',
  'Telangana',
  'Kerala',
  'Other / Outside India',
];

export function UpiCheckoutModal({
  course,
  upiSettings,
  defaultCoupon = '',
  defaultEmail = '',
  defaultName = '',
  onClose,
  onSubmitUpi,
  onToast,
}: UpiCheckoutModalProps) {
  const [coupon, setCoupon] = useState(defaultCoupon);
  const [userName, setUserName] = useState(defaultName);
  const [userEmail, setUserEmail] = useState(defaultEmail);
  const [utr, setUtr] = useState('');
  const [segment, setSegment] = useState<LearnerSegment>(
    getSavedSegment() === 'Unspecified' ? 'College Student' : getSavedSegment()
  );
  const [stateRegion, setStateRegion] = useState(getSavedState() || 'Delhi');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const cleanCoupon = coupon.trim().toUpperCase();
  const discountPct = cleanCoupon === 'A1EARLY20' ? 0.2 : cleanCoupon === 'A1SOLO10' ? 0.1 : 0;
  const finalAmount = Math.max(0, Math.round(course.price * (1 - discountPct)));

  const upiUri = `upi://pay?pa=${encodeURIComponent(upiSettings.upiId)}&pn=${encodeURIComponent(
    upiSettings.payeeName
  )}&am=${finalAmount}&cu=INR&tn=${encodeURIComponent(`${upiSettings.notePrefix}-${course.id}`)}`;

  useEffect(() => {
    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 1,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [upiUri]);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(upiSettings.upiId).catch(() => {});
    setCopied(true);
    onToast(`Copied UPI ID: ${upiSettings.upiId}`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (utr.replace(/[^a-zA-Z0-9]/g, '').length < 6) {
      setError('Please enter a valid UPI UTR / reference number (at least 6 characters).');
      return;
    }
    setSubmitting(true);
    try {
      saveLearnerProfile(segment, stateRegion);
      await onSubmitUpi({
        userName: userName.trim() || 'Student',
        userEmail: userEmail.trim() || 'student@a1upsc.in',
        courseId: course.id,
        courseTitle: course.title,
        originalInr: course.price,
        couponCode: discountPct > 0 ? cleanCoupon : undefined,
        utrNumber: utr.trim(),
        learnerSegment: segment,
        stateRegion,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit payment reference.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Direct 0%-Fee UPI / QR Checkout
            </div>
            <h2 className="font-bold text-xl text-slate-900 mt-0.5">{course.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid md:grid-cols-12">
          {/* Left: Dynamic Scannable QR */}
          <div className="md:col-span-5 p-6 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col items-center text-center space-y-4">
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Scan to pay via UPI" className="w-48 h-48 block" />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-xs text-slate-400">
                  Generating QR...
                </div>
              )}
            </div>

            <div>
              <div className="text-xs text-slate-500">Amount Payable</div>
              <div className="font-bold text-3xl text-slate-900">
                ₹{finalAmount.toLocaleString('en-IN')}
              </div>
              {discountPct > 0 && (
                <div className="text-xs font-semibold text-emerald-700 mt-0.5">
                  Coupon {cleanCoupon} applied ({discountPct * 100}% off)
                </div>
              )}
            </div>

            <div className="w-full space-y-1.5">
              <div className="text-[11px] font-medium text-slate-500">{upiSettings.payeeName}</div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-semibold text-slate-800 hover:border-brand"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="truncate">{upiSettings.upiId}</span>
              </button>
              <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                {upiSettings.instructions}
              </p>
            </div>
          </div>

          {/* Right: UTR + Student Details */}
          <form onSubmit={handleSubmit} className="md:col-span-7 p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">Full Name</label>
                <input
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Email</label>
                <input
                  required
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">Coupon Code</label>
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="A1EARLY20 or A1SOLO10"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono uppercase"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">UPI UTR / Ref Number *</label>
                <input
                  required
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="e.g. 435581920411"
                  className="mt-1 w-full rounded-xl border border-brand bg-brand-soft/30 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">You are a</label>
                <select
                  value={segment}
                  onChange={(e) => setSegment(e.target.value as LearnerSegment)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option>School Student</option>
                  <option>College Student</option>
                  <option>Working Professional</option>
                  <option>Full-Time Aspirant</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">State / Region</label>
                <select
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand hover:bg-brand-dark disabled:opacity-60 text-white py-3 text-sm font-semibold shadow-sm transition-colors"
            >
              {submitting ? 'Sending to ERP...' : 'I Have Paid — Submit UTR for Verification'}
            </button>
            <p className="text-[11px] text-slate-500 text-center">
              Direct bank transfer — saves ~2% payment gateway fee. Razorpay will be added as an optional toggle later.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
