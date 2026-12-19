import { useState } from 'react';
import { Play, Pause, ShieldCheck, Lock, CheckSquare, Square, ArrowUpRight } from 'lucide-react';
import { BrandConfig, CourseItem, ViewId } from '../types';

interface DashboardViewProps {
  brand: BrandConfig;
  courses: CourseItem[];
  onNavigate: (view: ViewId) => void;
  onToast: (msg: string) => void;
}

export function DashboardView({ brand, courses, onNavigate, onToast }: DashboardViewProps) {
  const [selectedLesson, setSelectedLesson] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [completedTasks, setCompletedTasks] = useState<string[]>(['task-1']);

  const lessons = [
    {
      code: 'GS2-L14',
      title: 'Directive Principles (DPSP) vs Fundamental Rights — Landmark Cases',
      module: 'GS-II Indian Polity',
      duration: '58 min',
      faculty: 'Dr. Kavita Rao',
    },
    {
      code: 'GS3-L15',
      title: 'Monetary Policy Framework & Inflation Targeting Committee',
      module: 'GS-III Economy',
      duration: '47 min',
      faculty: 'Prof. Arvind Menon',
    },
    {
      code: 'MNS-L16',
      title: 'Writing 150-Word Introductions Using Data & Committee Reports',
      module: 'Mains Answer Lab',
      duration: '36 min',
      faculty: 'Neha Deshmukh (AIR 84)',
    },
  ];

  const dailyTasks = [
    { id: 'task-1', label: 'Revise 15 Polity constitutional articles (Part III & IV)', tag: 'Prelims' },
    { id: 'task-2', label: 'Write one GS-II 250-word answer and upload PDF copy', tag: 'Mains' },
    { id: 'task-3', label: 'Read today’s PIB and editorial digest (4 briefs)', tag: 'Current Affairs' },
    { id: 'task-4', label: 'Join 6:30 PM Zoom Budget & Survey decoding session', tag: 'Live Class' },
  ];

  const toggleTask = (id: string) => {
    setCompletedTasks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const active = lessons[selectedLesson];

  return (
    <div className="space-y-10 pb-12">
      {/* Header Ledger */}
      <section className="border-b border-ink pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand font-semibold">
            Student Portal · Batch 2026–27
          </div>
          <h1 className="font-editorial font-bold text-3xl sm:text-5xl text-ink mt-1">
            Aarav Sharma — Study Desk
          </h1>
        </div>

        <div className="grid grid-cols-3 border border-ink divide-x divide-ink shrink-0">
          <div className="px-5 py-3 bg-white">
            <div className="font-mono font-semibold text-xl text-ink">64%</div>
            <div className="text-[10px] uppercase tracking-wider text-muted">Syllabus</div>
          </div>
          <div className="px-5 py-3 bg-accent-soft">
            <div className="font-mono font-semibold text-xl text-ink">118.4</div>
            <div className="text-[10px] uppercase tracking-wider text-muted">Avg / 200</div>
          </div>
          <div className="px-5 py-3 bg-white">
            <div className="font-mono font-semibold text-xl text-brand">14d</div>
            <div className="text-[10px] uppercase tracking-wider text-muted">Streak</div>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* DRM Protected Player */}
        <section className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div>
              <span className="font-mono text-[11px] text-brand font-semibold uppercase tracking-wider">
                {active.code} · {active.module}
              </span>
              <h2 className="font-editorial font-bold text-2xl text-ink mt-0.5">{active.title}</h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold px-2.5 py-1 border ${
                brand.modules.drmWatermark
                  ? 'border-forest bg-[#EEF7F3] text-forest'
                  : 'border-line bg-paper text-muted'
              }`}
            >
              {brand.modules.drmWatermark ? <ShieldCheck className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {brand.modules.drmWatermark ? 'DRM Watermark Active' : 'Watermark Disabled'}
            </span>
          </div>

          <div className="relative overflow-hidden aspect-video bg-ink border border-ink flex items-center justify-center p-6 select-none">
            <div className="relative z-10 text-center space-y-4 max-w-lg">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                Encrypted HLS Stream · 1080p
              </div>
              <h3 className="font-editorial font-semibold text-2xl sm:text-3xl text-white leading-snug">
                {active.title}
              </h3>
              <p className="font-mono text-xs text-white/70">
                {active.faculty} · {active.duration}
              </p>
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-2 bg-accent hover:bg-[#e0a800] text-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Pause Lecture' : 'Play Lecture'}</span>
              </button>
            </div>

            {brand.modules.drmWatermark && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="watermark-float inline-block bg-black/50 border border-white/25 px-3 py-1 font-mono text-[11px] text-white/70 tracking-wide">
                  {brand.watermarkLabel} · {new Date().toLocaleDateString('en-IN')}
                </div>
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 bg-black/80 px-4 py-2.5 flex items-center gap-3 font-mono text-[11px] text-white/80">
              <span>18:24</span>
              <div className="flex-1 h-1 bg-white/20">
                <div
                  className={`h-full bg-accent transition-all duration-500 ${isPlaying ? 'w-[42%]' : 'w-[36%]'}`}
                />
              </div>
              <span>{active.duration}</span>
            </div>
          </div>

          <div className="border-t border-l border-line grid sm:grid-cols-3">
            {lessons.map((lesson, idx) => (
              <button
                key={lesson.code}
                onClick={() => setSelectedLesson(idx)}
                className={`text-left p-4 border-r border-b border-line transition-colors ${
                  idx === selectedLesson ? 'bg-paper border-t-2 border-t-brand' : 'bg-white hover:bg-paper/60'
                }`}
              >
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                  {lesson.code} · {lesson.duration}
                </div>
                <div className="font-semibold text-sm text-ink mt-1.5 leading-snug">{lesson.title}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Daily Checklist & Discussion */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-ink bg-white">
            <div className="px-5 py-3.5 border-b border-ink bg-paper flex items-center justify-between">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                Daily Plan
              </h2>
              <span className="font-mono text-xs font-semibold text-brand">
                {completedTasks.length} / {dailyTasks.length}
              </span>
            </div>

            <div className="divide-y divide-line">
              {dailyTasks.map((task) => {
                const done = completedTasks.includes(task.id);
                return (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className="w-full text-left flex items-start gap-3 px-5 py-4 hover:bg-paper/60 transition-colors"
                  >
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className={`text-sm font-medium leading-snug ${done ? 'line-through text-muted' : 'text-ink'}`}>
                        {task.label}
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted mt-1 block">
                        {task.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {brand.modules.community && (
            <div className="border border-ink bg-brand-soft/60 p-5 space-y-3">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-brand font-semibold">
                <span>Faculty Doubt Thread</span>
                <span>32 Online</span>
              </div>
              <p className="font-editorial text-lg leading-snug text-ink">
                “Should post-judgment Article 370 federalism points be placed in the GS-II introduction or body?”
              </p>
              <button
                onClick={() => onToast('Discussion threads ready. Real-time WebSocket replies connect in Phase 2.')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline underline-offset-4 hover:text-brand"
              >
                Open Thread <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Enrolled Batches Progress Ledger */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-ink pb-3">
          <h2 className="font-editorial font-bold text-2xl text-ink">Enrolled Cohorts</h2>
          <button
            onClick={() => onNavigate('upsc')}
            className="text-xs font-mono uppercase tracking-wider font-semibold text-brand hover:underline"
          >
            Go to Exam Lab →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-ink">
          {courses.map((c) => (
            <div key={c.id} className="border-r border-b border-ink p-5 bg-white space-y-3">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                <span className="text-brand font-semibold">{c.category}</span>
                <span className="text-ink font-semibold">{c.progress}%</span>
              </div>
              <h3 className="font-editorial font-bold text-xl text-ink leading-snug">{c.title}</h3>
              <div className="h-1.5 bg-line">
                <div className="h-full bg-brand" style={{ width: `${c.progress}%` }} />
              </div>
              <div className="font-mono text-[11px] text-muted">
                {c.lessonsCount} modules · {c.instructor}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
