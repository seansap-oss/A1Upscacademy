import { FormEvent, useState } from 'react';
import { CalendarPlus, Copy, Bell, X } from 'lucide-react';
import { LiveSession } from '../types';

interface LiveStudioViewProps {
  sessions: LiveSession[];
  onAddSession: (session: LiveSession) => void;
  onToggleBookmark: (id: string) => void;
  onCheckIn: (id: string, mode: 'offline' | 'online') => void;
  onToast: (msg: string) => void;
}

export function LiveStudioView({
  sessions,
  onAddSession,
  onToggleBookmark,
  onCheckIn,
  onToast,
}: LiveStudioViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'live' | 'upcoming' | 'recorded'>('all');
  const [title, setTitle] = useState('');
  const [instructor, setInstructor] = useState('Dr. Kavita Rao');
  const [provider, setProvider] = useState<LiveSession['provider']>('Zoom Webinar');
  const [category, setCategory] = useState('GS-II Polity');
  const [dateLabel, setDateLabel] = useState('Wed, 24 Dec');
  const [timeLabel, setTimeLabel] = useState('6:00 PM IST');

  const visible = filter === 'all' ? sessions : sessions.filter((s) => s.status === filter);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created: LiveSession = {
      id: `live-${Date.now()}`,
      title: title.trim(),
      instructor: instructor.trim() || 'Lead Faculty',
      provider,
      category,
      dateLabel,
      timeLabel,
      duration: '60 min',
      status: 'upcoming',
      registered: 1,
      capacity: provider === 'Zoom Webinar' ? 3000 : 1000,
      meetingCode: `${Math.floor(100 + Math.random() * 899)} ${Math.floor(1000 + Math.random() * 8999)} ${Math.floor(1000 + Math.random() * 8999)}`,
    };
    onAddSession(created);
    setTitle('');
    setShowModal(false);
    onToast(`Scheduled ${provider}: "${created.title}"`);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-ink pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand font-semibold">
            Zoom & Webinar Schedule
          </div>
          <h1 className="font-editorial font-bold text-3xl sm:text-5xl text-ink mt-1">
            Live Classes
          </h1>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-brand hover:bg-brand-dark text-white px-5 py-3 text-xs font-bold uppercase tracking-wider transition-colors self-start md:self-auto"
        >
          <CalendarPlus className="w-4 h-4" />
          Schedule Session
        </button>
      </div>

      {/* Technical Integration Strip */}
      <div className="grid sm:grid-cols-3 border border-ink divide-y sm:divide-y-0 sm:divide-x divide-ink">
        <div className="p-4 bg-white">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">Provider</div>
          <div className="font-semibold text-sm text-ink mt-1">Zoom Server-to-Server OAuth</div>
        </div>
        <div className="p-4 bg-paper">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">Archive Pipeline</div>
          <div className="font-semibold text-sm text-ink mt-1">Auto-sync recordings to DRM courses</div>
        </div>
        <div className="p-4 bg-accent-soft">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">Active Seats</div>
          <div className="font-mono font-semibold text-sm text-ink mt-1">6,105 Registered Across Cohorts</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-5 border-b border-line pb-3">
        {(['all', 'live', 'upcoming', 'recorded'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`font-mono text-xs uppercase tracking-wider font-semibold pb-1 border-b-2 transition-colors ${
              filter === f ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {f === 'all' ? 'All Sessions' : f}
          </button>
        ))}
      </div>

      <div className="border-t border-l border-ink grid md:grid-cols-2">
        {visible.map((s) => {
          const pct = Math.min(100, Math.round((s.registered / s.capacity) * 100));
          return (
            <div
              key={s.id}
              className="border-r border-b border-ink p-6 bg-white flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <div className="flex items-center gap-2">
                    {s.status === 'live' && (
                      <span className="bg-[#C81E1E] text-white px-2 py-0.5 font-semibold uppercase">
                        Live Now
                      </span>
                    )}
                    {s.status === 'upcoming' && (
                      <span className="bg-accent text-ink px-2 py-0.5 font-semibold uppercase">
                        Upcoming
                      </span>
                    )}
                    {s.status === 'recorded' && (
                      <span className="bg-paper border border-line text-ink px-2 py-0.5 font-semibold uppercase">
                        Replay
                      </span>
                    )}
                    <span className="text-muted">{s.provider}</span>
                  </div>
                  <span className="font-semibold text-brand uppercase">{s.category}</span>
                </div>

                <h3 className="font-editorial font-bold text-2xl leading-snug text-ink">{s.title}</h3>
                <div className="font-mono text-xs text-muted">
                  {s.instructor} · {s.dateLabel} · {s.timeLabel} · {s.duration}
                </div>

                <div className="pt-1 space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-muted">
                    <span>{s.registered.toLocaleString('en-IN')} / {s.capacity.toLocaleString('en-IN')} seats</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-line">
                    <div
                      className={`h-full ${s.status === 'live' ? 'bg-[#C81E1E]' : 'bg-brand'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-line">
                <button
                  onClick={() => onToast(`Copied ID: ${s.meetingCode}`)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-ink"
                >
                  <Copy className="w-3.5 h-3.5" /> {s.meetingCode}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onCheckIn(s.id, 'offline')}
                    className="border border-line px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase text-ink hover:border-ink"
                    title="Log offline classroom student"
                  >
                    +1 Room
                  </button>
                  <button
                    onClick={() => onToggleBookmark(s.id)}
                    className={`border px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 ${
                      s.bookmarked ? 'bg-accent-soft border-ink text-ink' : 'border-line text-muted hover:text-ink'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" /> {s.bookmarked ? 'Saved' : 'Remind'}
                  </button>
                  <button
                    onClick={() =>
                      onToast(
                        s.status === 'recorded'
                          ? `Playing replay for "${s.title}"`
                          : `Launching ${s.provider} room (${s.meetingCode})`
                      )
                    }
                    className="bg-ink hover:bg-brand text-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    {s.status === 'live' ? 'Join' : s.status === 'recorded' ? 'Watch' : 'Open'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg bg-white border-2 border-ink p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-ink pb-3">
              <h2 className="font-editorial font-bold text-2xl text-ink">Schedule Live Class</h2>
              <button type="button" onClick={() => setShowModal(false)} className="p-1 hover:bg-paper">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Session Title
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Modern History Revision: 1857 to 1947"
                  className="mt-1 w-full border border-ink px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Provider
                  </label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as LiveSession['provider'])}
                    className="mt-1 w-full border border-ink px-3 py-2 text-sm bg-white"
                  >
                    <option>Zoom Webinar</option>
                    <option>Zoom Meeting</option>
                    <option>Native Live</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Paper / Category
                  </label>
                  <input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full border border-ink px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Faculty
                  </label>
                  <input
                    value={instructor}
                    onChange={(e) => setInstructor(e.target.value)}
                    className="mt-1 w-full border border-ink px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Date
                  </label>
                  <input
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="mt-1 w-full border border-ink px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Time
                  </label>
                  <input
                    value={timeLabel}
                    onChange={(e) => setTimeLabel(e.target.value)}
                    className="mt-1 w-full border border-ink px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="border border-ink px-4 py-2 text-xs font-semibold uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand hover:bg-brand-dark text-white px-5 py-2 text-xs font-bold uppercase tracking-wider"
              >
                Create Session
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
