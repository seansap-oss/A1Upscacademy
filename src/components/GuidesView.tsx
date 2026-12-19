import { ArrowRight, BookOpen } from 'lucide-react';
import { COACHING_GUIDES } from '../data/solutionsData';
import { ViewId } from '../types';

interface GuidesViewProps {
  onNavigate: (view: ViewId) => void;
  onJumpToSection: (sectionId: string) => void;
}

export function GuidesView({ onNavigate, onJumpToSection }: GuidesViewProps) {
  return (
    <div className="space-y-10 pb-12">
      <div className="max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
          <BookOpen className="w-4 h-4" />
          <span>Guides & Setup Playbooks</span>
        </div>
        <h1 className="font-bold text-3xl sm:text-4xl tracking-tight text-slate-900">
          Practical guides for modern coaching institutes
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Step-by-step checklists written for solo educators and hybrid coaching teams launching online classes, test series, DRM video hosting, and Mains evaluation.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {COACHING_GUIDES.map((guide) => (
          <article
            key={guide.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-brand bg-brand-soft px-2.5 py-1 rounded-full">
                  {guide.category}
                </span>
                <span className="text-slate-500 font-medium">{guide.readTime}</span>
              </div>
              <h2 className="font-bold text-xl text-slate-900 leading-snug">{guide.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{guide.summary}</p>
            </div>

            <ol className="space-y-2 pt-4 border-t border-slate-100 text-sm text-slate-700 list-decimal list-inside">
              {guide.steps.map((step) => (
                <li key={step} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>

      <div className="rounded-2xl bg-slate-900 text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1">
          <h3 className="font-bold text-2xl">Want our tech team to set this up for you?</h3>
          <p className="text-sm text-slate-300">
            Call, email, or text us — we’ll recommend the right package and migrate your first batch.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => onNavigate('admin')}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold transition-colors"
          >
            Open Admin Console
          </button>
          <button
            onClick={() => onJumpToSection('contact')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-sm font-semibold transition-colors"
          >
            <span>Talk to Tech Support</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
