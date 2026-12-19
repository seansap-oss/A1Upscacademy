import { FormEvent, useEffect, useState } from 'react';
import { Download, RefreshCw, Sparkles, Check, X, Shield } from 'lucide-react';
import { AnalyticsSummary, OrderRecord, UpiSettings } from '../types';
import { api } from '../lib/api';

interface ErpSalesPanelProps {
  orders: OrderRecord[];
  upiSettings: UpiSettings;
  onVerifyOrder: (id: string, status: 'Verified' | 'Rejected') => Promise<void>;
  onSaveUpiSettings: (settings: UpiSettings) => Promise<void>;
  onToast: (msg: string) => void;
}

export function ErpSalesPanel({
  orders,
  upiSettings,
  onVerifyOrder,
  onSaveUpiSettings,
  onToast,
}: ErpSalesPanelProps) {
  const [draftUpi, setDraftUpi] = useState(upiSettings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraftUpi(upiSettings);
  }, [upiSettings]);

  const verifiedOrders = orders.filter(
    (o) => o.status === 'Verified' || o.status === 'Paid (Demo)'
  );
  const pendingOrders = orders.filter((o) => o.status === 'Awaiting Verification');
  const verifiedRevenue = verifiedOrders.reduce((sum, o) => sum + Number(o.amountInr || 0), 0);
  const pendingRevenue = pendingOrders.reduce((sum, o) => sum + Number(o.amountInr || 0), 0);
  const feesSaved = Math.round(verifiedRevenue * 0.02);
  const avgOrder = verifiedOrders.length ? Math.round(verifiedRevenue / verifiedOrders.length) : 0;

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveUpiSettings(draftUpi);
      onToast(`Saved UPI merchant ID: ${draftUpi.upiId}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not update UPI settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = 'OrderID,Date,Name,Email,Course,AmountINR,Coupon,Method,UTR,Segment,State,Status';
    const rows = orders.map((o) =>
      [
        o.id,
        `"${o.createdAt}"`,
        `"${o.userName || ''}"`,
        o.userEmail,
        `"${o.courseTitle}"`,
        o.amountInr,
        o.couponCode || '',
        o.paymentMethod || 'Demo',
        o.utrNumber || '',
        `"${o.learnerSegment || ''}"`,
        `"${o.stateRegion || ''}"`,
        `"${o.status}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `a1-upsc-erp-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Exported ERP sales CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 text-white p-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            <Shield className="w-3.5 h-3.5" /> Private Owner ERP · 0% Gateway Fee Mode
          </div>
          <p className="text-xs text-slate-300">
            Verify direct UPI UTR references, track gross sales, and configure the QR account. Locked to Super Admin when <code>REQUIRE_AUTH=true</code>.
          </p>
        </div>
        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Verified Revenue</div>
          <div className="font-bold text-2xl text-slate-900 mt-1">
            ₹{verifiedRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            {verifiedOrders.length} verified order(s)
          </div>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="text-xs font-medium text-amber-800">Pending UPI Checks</div>
          <div className="font-bold text-2xl text-slate-900 mt-1">
            {pendingOrders.length}
          </div>
          <div className="text-[11px] text-amber-800 font-semibold mt-1">
            ₹{pendingRevenue.toLocaleString('en-IN')} awaiting review
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Average Order Value</div>
          <div className="font-bold text-2xl text-slate-900 mt-1">
            ₹{avgOrder.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Per verified learner</div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="text-xs font-medium text-emerald-800">Razorpay Fees Saved</div>
          <div className="font-bold text-2xl text-emerald-900 mt-1">
            ₹{feesSaved.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">Est. 2% kept via direct UPI</div>
        </div>
      </div>

      {/* UPI Merchant Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl border border-slate-200 bg-slate-50 p-5 grid md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-4">
          <label className="text-xs font-semibold text-slate-600">Your UPI ID (Receives QR Payments)</label>
          <input
            required
            value={draftUpi.upiId}
            onChange={(e) => setDraftUpi({ ...draftUpi, upiId: e.target.value })}
            placeholder="yourname@okicici"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
          />
        </div>
        <div className="md:col-span-3">
          <label className="text-xs font-semibold text-slate-600">Payee Name</label>
          <input
            required
            value={draftUpi.payeeName}
            onChange={(e) => setDraftUpi({ ...draftUpi, payeeName: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-3">
          <label className="text-xs font-semibold text-slate-600">QR Reference Prefix</label>
          <input
            value={draftUpi.notePrefix}
            onChange={(e) => setDraftUpi({ ...draftUpi, notePrefix: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono uppercase"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="md:col-span-2 rounded-xl bg-brand hover:bg-brand-dark text-white py-2.5 text-xs font-semibold"
        >
          {saving ? 'Saving...' : 'Update QR'}
        </button>
      </form>

      {/* Orders & Verification Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Order &amp; Date</th>
              <th className="py-3 px-4">Learner / Group / State</th>
              <th className="py-3 px-4">Course &amp; Amount</th>
              <th className="py-3 px-4">UTR / Ref</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">ERP Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {orders.map((ord) => (
              <tr key={ord.id} className={ord.status === 'Awaiting Verification' ? 'bg-amber-50/50' : ''}>
                <td className="py-3.5 px-4">
                  <div className="font-mono text-xs font-bold text-slate-900">{ord.id}</div>
                  <div className="text-[11px] text-slate-500">{ord.createdAt}</div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-xs text-slate-900">{ord.userName || ord.userEmail}</div>
                  <div className="text-[11px] text-slate-500">
                    {ord.learnerSegment || 'Unspecified'} · {ord.stateRegion || '—'}
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="text-xs font-medium text-slate-900">{ord.courseTitle}</div>
                  <div className="font-mono text-xs font-bold text-slate-900">
                    ₹{ord.amountInr.toLocaleString('en-IN')}{' '}
                    {ord.couponCode && (
                      <span className="text-emerald-700 font-normal">({ord.couponCode})</span>
                    )}
                  </div>
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                  {ord.utrNumber || '—'}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      ord.status === 'Verified' || ord.status === 'Paid (Demo)'
                        ? 'bg-emerald-100 text-emerald-800'
                        : ord.status === 'Rejected'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {ord.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                  {ord.status !== 'Verified' && (
                    <button
                      onClick={() => onVerifyOrder(ord.id, 'Verified')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-xs font-semibold"
                    >
                      <Check className="w-3 h-3" /> Approve
                    </button>
                  )}
                  {ord.status !== 'Rejected' && (
                    <button
                      onClick={() => onVerifyOrder(ord.id, 'Rejected')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 hover:border-rose-400 hover:text-rose-700 px-2.5 py-1 text-xs font-semibold text-slate-600"
                    >
                      <X className="w-3 h-3" /> Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BarList({ title, rows, accent = 'bg-brand' }: { title: string; rows: { label: string; count: number }[]; accent?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
      <h3 className="font-bold text-sm text-slate-900">{title}</h3>
      <div className="space-y-2.5">
        {rows.length === 0 ? (
          <div className="text-xs text-slate-400">No events yet.</div>
        ) : (
          rows.map((r) => (
            <div key={r.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700 truncate pr-2">{r.label}</span>
                <span className="font-mono font-semibold text-slate-900">{r.count}</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${accent}`}
                  style={{ width: `${Math.max(6, Math.round((r.count / max) * 100))}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AnalyticsAiPanel({ onToast }: { onToast: (msg: string) => void }) {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(false);

  const loadSummary = () => {
    setLoading(true);
    api
      .analyticsSummary()
      .then(setSummary)
      .catch(() => onToast('Analytics API offline — start backend server.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (!summary) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-500">
        {loading ? 'Loading live analytics...' : 'Click refresh to fetch tracked events.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-2xl text-slate-900">Traffic, Audience &amp; AI Interest Tracker</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tracks real clicks, page views, exam picks, and article reads. Uses Cloudflare/Vercel geo headers in production; timezone + self-selected State locally.
          </p>
        </div>
        <button
          onClick={loadSummary}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Tracked Events</div>
          <div className="font-bold text-3xl text-slate-900 mt-1">{summary.totalEvents}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Unique Sessions</div>
          <div className="font-bold text-3xl text-slate-900 mt-1">{summary.uniqueSessions}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Top Country</div>
          <div className="font-bold text-2xl text-slate-900 mt-1">{summary.byCountry[0]?.label || '—'}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Top Learner Group</div>
          <div className="font-bold text-lg text-brand mt-2 truncate">{summary.bySegment[0]?.label || '—'}</div>
        </div>
      </div>

      {/* AI Insights Box */}
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-2.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
          <Sparkles className="w-4 h-4" /> AI Insights From Real User Interest
        </div>
        <ul className="space-y-1.5 text-sm text-slate-800 list-disc pl-5">
          {summary.aiInsights.map((insight, idx) => (
            <li key={idx}>{insight}</li>
          ))}
        </ul>
      </div>

      {/* Breakdown Grids */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        <BarList
          title="Most Clicked Pages, Exams & Buttons"
          rows={summary.topTargets.map((t) => ({ label: t.label, count: t.count }))}
          accent="bg-brand"
        />
        <BarList
          title="Learner Groups (School / College / Working)"
          rows={summary.bySegment}
          accent="bg-emerald-600"
        />
        <BarList
          title="Traffic by State / Region"
          rows={summary.byState}
          accent="bg-amber-500"
        />
        <BarList title="Traffic by Country" rows={summary.byCountry} accent="bg-indigo-600" />
        <BarList title="Devices" rows={summary.byDevice} accent="bg-slate-800" />
        <BarList title="Referrer Sources" rows={summary.byReferrer} accent="bg-rose-500" />
      </div>

      {/* Recent Raw Event Stream */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 font-bold text-sm text-slate-900">
          Recent Live Event Stream
        </div>
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-2.5 px-4">Type</th>
              <th className="py-2.5 px-4">Target / Label</th>
              <th className="py-2.5 px-4">Group</th>
              <th className="py-2.5 px-4">Country / State</th>
              <th className="py-2.5 px-4">Device</th>
              <th className="py-2.5 px-4 text-right">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {summary.recentEvents.map((ev) => (
              <tr key={ev.id}>
                <td className="py-2.5 px-4 font-mono text-brand font-semibold">{ev.eventType}</td>
                <td className="py-2.5 px-4 font-medium text-slate-800">{ev.label}</td>
                <td className="py-2.5 px-4 text-slate-600">{ev.segment}</td>
                <td className="py-2.5 px-4 text-slate-600">{ev.country} · {ev.stateRegion}</td>
                <td className="py-2.5 px-4 text-slate-500">{ev.device}</td>
                <td className="py-2.5 px-4 text-right text-slate-400">{ev.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
