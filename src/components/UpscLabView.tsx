import { useEffect, useState } from 'react';
import { Timer, Check, X, Bookmark, RotateCcw } from 'lucide-react';
import { AiAnalysisResult, BrandConfig, CurrentAffairItem, MainsSubmission, PrelimsQuestion } from '../types';
import { api } from '../lib/api';

interface UpscLabViewProps {
  brand: BrandConfig;
  questions: PrelimsQuestion[];
  submissions: MainsSubmission[];
  onUpdateSubmission: (updated: MainsSubmission) => void;
  onCreateSubmission: (payload: {
    studentName: string;
    batch: string;
    gsPaper: MainsSubmission['gsPaper'];
    question: string;
    excerpt: string;
  }) => Promise<void>;
  currentAffairs: CurrentAffairItem[];
  onToggleSaveAffair: (id: string) => void;
  onToast: (msg: string) => void;
}

type LabTab = 'prelims' | 'mains' | 'affairs' | 'ai';

export function UpscLabView({
  brand,
  questions,
  submissions,
  onUpdateSubmission,
  onCreateSubmission,
  currentAffairs,
  onToggleSaveAffair,
  onToast,
}: UpscLabViewProps) {
  const allTabs: { id: LabTab; label: string; enabled: boolean }[] = [
    { id: 'prelims', label: 'Prelims CBT (+2 / -0.66)', enabled: brand.modules.prelimsCbt },
    { id: 'mains', label: 'Mains Evaluation Desk', enabled: brand.modules.mainsEval },
    { id: 'affairs', label: 'Daily Current Affairs', enabled: brand.modules.currentAffairs },
    { id: 'ai', label: 'AI Study Tools', enabled: true },
  ];
  const availableTabs = allTabs.filter((t) => t.enabled);

  const [tab, setTab] = useState<LabTab>(availableTabs[0]?.id ?? 'prelims');

  // Prelims CBT state
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(480);

  // Mains Eval state
  const [selectedEvalId, setSelectedEvalId] = useState(submissions[0]?.id ?? '');
  const activeEval = submissions.find((s) => s.id === selectedEvalId) ?? submissions[0];
  const [draftFeedback, setDraftFeedback] = useState(activeEval?.feedback ?? '');
  const [draftRubric, setDraftRubric] = useState(
    activeEval?.rubric ?? { structure: 3, content: 4, examples: 2 }
  );
  const [showSubmitCopy, setShowSubmitCopy] = useState(false);
  const [copyStudent, setCopyStudent] = useState('Aarav Sharma');
  const [copyPaper, setCopyPaper] = useState<MainsSubmission['gsPaper']>('GS-II');
  const [copyQuestion, setCopyQuestion] = useState('');
  const [copyExcerpt, setCopyExcerpt] = useState('');

  const handleStudentSubmitCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!copyQuestion.trim() || !copyExcerpt.trim()) return;
    await onCreateSubmission({
      studentName: copyStudent.trim() || 'Student',
      batch: 'GS Foundation 2027 · Hybrid',
      gsPaper: copyPaper,
      question: copyQuestion.trim(),
      excerpt: copyExcerpt.trim(),
    });
    setCopyQuestion('');
    setCopyExcerpt('');
    setShowSubmitCopy(false);
    onToast('Answer copy submitted to Mains Evaluation Queue.');
  };

  // Current affairs filter
  const [gsFilter, setGsFilter] = useState<string>('All');

  // AI Study Studio state
  const [aiPaper, setAiPaper] = useState('GS-II');
  const [aiText, setAiText] = useState(
    'The Finance Commission under Article 280 recommends horizontal and vertical tax devolution between the Union and States. Strengthening fiscal federalism requires balancing autonomy for state-level welfare spending with macroeconomic prudence under FRBM targets.'
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiAnalysisResult | null>(null);

  const handleRunAi = async () => {
    if (!aiText.trim()) return;
    setAiLoading(true);
    try {
      const { result } = await api.analyzeAi(aiText, aiPaper);
      setAiResult(result);
      onToast(`Generated ${aiPaper} brief & ${result.draftMcqs.length} draft MCQs.`);
    } catch {
      onToast('API offline — start backend server (`npm run server`) to run AI extractor.');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (!availableTabs.some((t) => t.id === tab) && availableTabs[0]) {
      setTab(availableTabs[0].id);
    }
  }, [brand.modules, availableTabs, tab]);

  useEffect(() => {
    if (activeEval) {
      setDraftFeedback(activeEval.feedback);
      setDraftRubric(activeEval.rubric);
    }
  }, [selectedEvalId]);

  useEffect(() => {
    if (tab !== 'prelims' || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [tab, submitted]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const currentQ = questions[qIndex];
  let correctCount = 0;
  let wrongCount = 0;
  questions.forEach((q) => {
    if (answers[q.id] === undefined) return;
    if (answers[q.id] === q.correctIndex) correctCount += 1;
    else wrongCount += 1;
  });
  const totalScore = Math.max(0, Number((correctCount * 2 - wrongCount * 0.66).toFixed(2)));
  const maxPrelims = questions.length * 2;

  const filteredAffairs =
    gsFilter === 'All'
      ? currentAffairs
      : gsFilter === 'Saved'
      ? currentAffairs.filter((item) => item.saved)
      : currentAffairs.filter((item) => item.gsTag === gsFilter);

  const handleSaveEvaluation = () => {
    if (!activeEval) return;
    const computedScore = Math.min(
      activeEval.maxScore,
      Number((draftRubric.structure + draftRubric.content + draftRubric.examples).toFixed(1))
    );
    onUpdateSubmission({
      ...activeEval,
      status: 'Evaluated',
      score: computedScore,
      feedback: draftFeedback || 'Structured response. Cite one Finance Commission recommendation to strengthen.',
      rubric: draftRubric,
    });
    onToast(`Saved evaluation for ${activeEval.studentName}: ${computedScore}/${activeEval.maxScore}`);
  };

  if (availableTabs.length === 0) {
    return (
      <div className="border border-ink p-12 text-center space-y-2 bg-paper">
        <h2 className="font-editorial font-bold text-2xl text-ink">Exam Modules Disabled</h2>
        <p className="text-sm text-muted">Enable Prelims CBT, Mains Evaluation, or Current Affairs inside Admin.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-ink flex flex-col md:flex-row md:items-end justify-between gap-4 pb-0">
        <div className="pb-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand font-semibold">
            Civil Services Examination Desk
          </div>
          <h1 className="font-editorial font-bold text-3xl sm:text-5xl text-ink mt-1">
            Exam Lab
          </h1>
        </div>

        <div className="flex flex-wrap gap-1">
          {availableTabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-[3px] transition-colors ${
                  active
                    ? 'border-brand text-brand bg-paper'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* PRELIMS CBT */}
      {tab === 'prelims' && currentQ && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 border border-ink bg-white">
            <div className="px-6 py-4 bg-paper border-b border-ink flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="bg-ink text-white px-2.5 py-1 font-semibold">
                  Q{qIndex + 1} / {questions.length}
                </span>
                <span className="font-semibold text-brand uppercase">{currentQ.subject}</span>
                <span className="text-muted hidden sm:inline">{currentQ.yearTag}</span>
              </div>
              <div className="inline-flex items-center gap-2 font-mono text-sm font-semibold bg-accent px-3 py-1 text-ink">
                <Timer className="w-4 h-4" />
                {mins}:{secs}
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <p className="font-editorial text-xl sm:text-2xl text-ink whitespace-pre-line leading-snug">
                {currentQ.statement}
              </p>

              <div className="border-t border-l border-line">
                {currentQ.options.map((opt, idx) => {
                  const picked = answers[currentQ.id] === idx;
                  const isCorrect = idx === currentQ.correctIndex;
                  let rowStyle = 'bg-white hover:bg-paper text-ink';
                  if (submitted) {
                    if (isCorrect) rowStyle = 'bg-[#EEF7F3] text-forest font-semibold';
                    else if (picked) rowStyle = 'bg-[#FDF1EF] text-signal';
                  } else if (picked) {
                    rowStyle = 'bg-brand-soft text-brand-dark font-semibold';
                  }

                  return (
                    <button
                      key={opt}
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                      className={`w-full text-left flex items-center gap-4 px-5 py-4 border-r border-b border-line transition-colors ${rowStyle}`}
                    >
                      <span className="font-mono text-xs font-bold w-7 h-7 border border-current flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1 text-sm sm:text-base">{opt}</span>
                      {submitted && isCorrect && <Check className="w-4 h-4 text-forest shrink-0" />}
                      {submitted && picked && !isCorrect && <X className="w-4 h-4 text-signal shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="border-l-4 border-brand bg-paper p-4 text-sm text-ink space-y-1">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand">
                    Solution Note
                  </div>
                  <p className="leading-relaxed">{currentQ.explanation}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
                <div className="flex gap-2">
                  <button
                    disabled={qIndex === 0}
                    onClick={() => setQIndex((i) => Math.max(0, i - 1))}
                    className="border border-ink px-4 py-2 text-xs font-semibold disabled:opacity-35 hover:bg-paper"
                  >
                    Previous
                  </button>
                  <button
                    disabled={qIndex === questions.length - 1}
                    onClick={() => setQIndex((i) => Math.min(questions.length - 1, i + 1))}
                    className="border border-ink px-4 py-2 text-xs font-semibold disabled:opacity-35 hover:bg-paper"
                  >
                    Next
                  </button>
                </div>

                {!submitted ? (
                  <button
                    onClick={() => {
                      setSubmitted(true);
                      onToast(`Test submitted. Net score: ${totalScore} / ${maxPrelims}`);
                    }}
                    className="bg-brand hover:bg-brand-dark text-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Submit & Score
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                      setQIndex(0);
                      setSecondsLeft(480);
                    }}
                    className="inline-flex items-center gap-1.5 bg-ink text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Paper
                  </button>
                )}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="border border-ink bg-white p-5 space-y-4">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink pb-2 border-b border-line">
                Question Sheet
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {questions.map((q, idx) => {
                  const answered = answers[q.id] !== undefined;
                  const active = idx === qIndex;
                  const isCorrect = answered && answers[q.id] === q.correctIndex;
                  let cls = 'bg-white border-line text-ink';
                  if (submitted && answered) {
                    cls = isCorrect ? 'bg-forest text-white border-forest' : 'bg-signal text-white border-signal';
                  } else if (answered) {
                    cls = 'bg-brand text-white border-brand';
                  }
                  return (
                    <button
                      key={q.id}
                      onClick={() => setQIndex(idx)}
                      className={`h-11 border font-mono font-semibold text-sm ${cls} ${
                        active ? 'outline outline-2 outline-ink outline-offset-2' : ''
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>
              <div className="font-mono text-xs text-muted border-t border-line pt-3 space-y-1">
                <div>Scheme: +2.00 correct / -0.66 incorrect</div>
                <div>Attempted: {Object.keys(answers).length} of {questions.length}</div>
              </div>
            </div>

            <div className={`border border-ink p-6 ${submitted ? 'bg-accent-soft' : 'bg-paper'}`}>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                {submitted ? 'Computed Net Score' : 'Score Summary'}
              </div>
              <div className="font-mono font-semibold text-4xl text-ink mt-1">
                {submitted ? `${totalScore} / ${maxPrelims}` : `— / ${maxPrelims}`}
              </div>
              {submitted && (
                <div className="font-mono text-xs text-ink mt-2">
                  +{correctCount * 2} ({correctCount} right) · -{(wrongCount * 0.66).toFixed(2)} ({wrongCount} wrong)
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* MAINS EVALUATION DESK */}
      {tab === 'mains' && activeEval && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-mono text-muted">
              Students upload copies below; faculty & evaluators grade them in the same queue.
            </p>
            <button
              onClick={() => setShowSubmitCopy((v) => !v)}
              className="border border-ink bg-white hover:bg-brand hover:text-white hover:border-brand px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors"
            >
              {showSubmitCopy ? 'Close Copy Form' : '+ Submit Student Copy'}
            </button>
          </div>

          {showSubmitCopy && (
            <form onSubmit={handleStudentSubmitCopy} className="border-2 border-ink bg-paper p-5 space-y-3">
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  value={copyStudent}
                  onChange={(e) => setCopyStudent(e.target.value)}
                  placeholder="Student Name"
                  className="border border-ink bg-white px-3 py-2 text-sm"
                />
                <select
                  value={copyPaper}
                  onChange={(e) => setCopyPaper(e.target.value as MainsSubmission['gsPaper'])}
                  className="border border-ink bg-white px-3 py-2 text-sm"
                >
                  <option>GS-I</option>
                  <option>GS-II</option>
                  <option>GS-III</option>
                  <option>GS-IV</option>
                  <option>Essay</option>
                </select>
                <button
                  type="submit"
                  className="bg-brand hover:bg-brand-dark text-white px-4 py-2 text-xs font-bold uppercase tracking-wider"
                >
                  Send to Evaluator Queue
                </button>
              </div>
              <input
                required
                value={copyQuestion}
                onChange={(e) => setCopyQuestion(e.target.value)}
                placeholder="Paste question prompt (e.g., Evaluate the role of the GST Council...)"
                className="w-full border border-ink bg-white px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={3}
                value={copyExcerpt}
                onChange={(e) => setCopyExcerpt(e.target.value)}
                placeholder="Type answer text or paste OCR excerpt of handwritten sheet..."
                className="w-full border border-ink bg-white px-3 py-2 text-sm"
              />
            </form>
          )}

          <div className="grid lg:grid-cols-12 border border-ink">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-ink divide-y divide-line bg-white">
            <div className="px-5 py-3 bg-paper font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
              Evaluation Queue ({submissions.length})
            </div>
            {submissions.map((sub) => {
              const isSelected = sub.id === activeEval.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => setSelectedEvalId(sub.id)}
                  className={`w-full text-left p-5 transition-colors border-l-4 ${
                    isSelected ? 'bg-paper border-l-brand' : 'bg-white border-l-transparent hover:bg-paper/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-semibold text-sm text-ink">{sub.studentName}</span>
                    <span
                      className={`font-mono text-[10px] uppercase font-semibold px-1.5 py-0.5 border ${
                        sub.status === 'Evaluated'
                          ? 'border-forest text-forest bg-[#EEF7F3]'
                          : sub.status === 'In Review'
                          ? 'border-ink text-ink bg-accent-soft'
                          : 'border-signal text-signal bg-[#FDF1EF]'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted line-clamp-2 leading-relaxed">{sub.question}</p>
                  <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-muted">
                    <span>{sub.gsPaper} · {sub.wordCount}w</span>
                    <span>{sub.score !== undefined ? `${sub.score}/${sub.maxScore}` : sub.submittedAt}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 p-6 sm:p-8 bg-white space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
              <div>
                <div className="font-mono text-[11px] text-brand font-semibold uppercase tracking-wider">
                  {activeEval.gsPaper} · {activeEval.batch}
                </div>
                <h2 className="font-editorial font-bold text-2xl text-ink mt-1">
                  {activeEval.studentName}
                </h2>
              </div>
              <div className="font-mono text-xs border border-ink px-3 py-1 bg-paper">
                Max Marks: {activeEval.maxScore}
              </div>
            </div>

            <div className="bg-paper border-l-4 border-ink p-4 font-editorial text-lg text-ink leading-snug">
              {activeEval.question}
            </div>

            <div className="border border-dashed border-ink/40 p-5 bg-[#FCFCFA] space-y-2">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-muted">
                <span>Submitted Copy Excerpt</span>
                <span>{activeEval.wordCount} words</span>
              </div>
              <p className="text-sm text-ink/85 italic leading-relaxed">
                {activeEval.excerpt ||
                  '“Cooperative federalism under Article 1 and the GST Council requires fiscal autonomy aligned with macroeconomic discipline. The FRBM 3% deficit anchor safeguards intergenerational equity, while the 16th Finance Commission can incentivize prudent borrowing via capital grants rather than rigid penalties.”'}
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {(['structure', 'content', 'examples'] as const).map((key) => (
                <div key={key} className="border border-line p-4 space-y-3">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="uppercase font-semibold">{key}</span>
                    <span className="text-brand font-semibold">{draftRubric[key].toFixed(1)} / 5</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={draftRubric[key]}
                    onChange={(e) =>
                      setDraftRubric((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="w-full editorial-range"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <label className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted block">
                Evaluator Remarks
              </label>
              <textarea
                rows={3}
                value={draftFeedback}
                onChange={(e) => setDraftFeedback(e.target.value)}
                placeholder="Add structure critique, committee references, and diagram suggestions..."
                className="w-full border border-ink p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-line">
              <div className="font-mono text-sm">
                Total Score:{' '}
                <strong className="text-2xl text-brand ml-1">
                  {Math.min(
                    activeEval.maxScore,
                    Number((draftRubric.structure + draftRubric.content + draftRubric.examples).toFixed(1))
                  )}{' '}
                  / {activeEval.maxScore}
                </strong>
              </div>
              <button
                onClick={handleSaveEvaluation}
                className="bg-ink hover:bg-brand text-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Publish Grade
              </button>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* CURRENT AFFAIRS — NEWSPAPER EDITION */}
      {tab === 'affairs' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-5 border-b border-line pb-3">
            {['All', 'GS-I', 'GS-II', 'GS-III', 'GS-IV', 'Saved'].map((tag) => (
              <button
                key={tag}
                onClick={() => setGsFilter(tag)}
                className={`font-mono text-xs uppercase tracking-wider font-semibold pb-1 border-b-2 transition-colors ${
                  gsFilter === tag ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 border-t border-l border-ink">
            {filteredAffairs.map((item) => (
              <article
                key={item.id}
                className="border-r border-b border-ink p-6 bg-white flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 font-mono text-[11px]">
                      <span className="bg-ink text-white px-2 py-0.5 font-semibold">{item.gsTag}</span>
                      <span className="text-muted">{item.source} · {item.date}</span>
                    </div>
                    <button
                      onClick={() => onToggleSaveAffair(item.id)}
                      className={`p-1.5 border transition-colors ${
                        item.saved ? 'bg-accent border-ink text-ink' : 'border-line text-muted hover:text-ink'
                      }`}
                      title="Bookmark brief"
                    >
                      <Bookmark className={`w-4 h-4 ${item.saved ? 'fill-ink' : ''}`} />
                    </button>
                  </div>

                  <h3 className="font-editorial font-bold text-2xl leading-snug text-ink">{item.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{item.summary}</p>
                </div>

                <div className="space-y-2 pt-4 border-t border-line text-xs">
                  <div>
                    <span className="font-mono font-semibold uppercase text-brand mr-1.5">Prelims:</span>
                    <span className="text-ink">{item.prelimsPointer}</span>
                  </div>
                  <div>
                    <span className="font-mono font-semibold uppercase text-forest mr-1.5">Mains:</span>
                    <span className="text-ink">{item.mainsAngle}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredAffairs.length === 0 && (
            <div className="border border-line p-10 text-center text-sm text-muted bg-paper">
              No saved briefs yet. Use the bookmark icon on any digest card to build your revision file.
            </div>
          )}
        </div>
      )}

      {/* AI STUDY TOOLS */}
      {tab === 'ai' && (
        <div className="grid lg:grid-cols-12 border border-ink">
          <div className="lg:col-span-6 p-6 sm:p-8 bg-white border-b lg:border-b-0 lg:border-r border-ink space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand">
                  Phase 2 Backend · /api/ai/analyze
                </div>
                <h2 className="font-editorial font-bold text-2xl text-ink">
                  Editorial to Prelims & Mains Generator
                </h2>
              </div>
              <select
                value={aiPaper}
                onChange={(e) => setAiPaper(e.target.value)}
                className="border border-ink px-2.5 py-1.5 font-mono text-xs bg-paper"
              >
                <option>GS-I</option>
                <option>GS-II</option>
                <option>GS-III</option>
                <option>GS-IV</option>
              </select>
            </div>

            <textarea
              rows={8}
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
              placeholder="Paste any PIB release, Hindu editorial, or lecture transcript..."
              className="w-full border border-ink p-4 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand/25"
            />

            <button
              onClick={handleRunAi}
              disabled={aiLoading}
              className="bg-brand hover:bg-brand-dark disabled:opacity-60 text-white px-6 py-3 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              {aiLoading ? 'Analyzing...' : 'Generate Pointers & Draft MCQs'}
            </button>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 bg-paper space-y-5">
            {!aiResult ? (
              <div className="h-full flex flex-col justify-center text-sm text-muted py-12 space-y-2">
                <div className="font-mono text-xs uppercase tracking-wider text-ink font-semibold">
                  Ready for Input
                </div>
                <p>
                  Run the analyzer to extract key UPSC terms, Prelims facts, Mains answer framing, and 2 draft MCQs via the backend API. Add <code>GEMINI_API_KEY</code> in <code>.env</code> for full LLM generation.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-forest font-semibold border-b border-line pb-2">
                  {aiResult.provider} · {aiResult.wordCount} words
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase text-muted font-semibold mb-1">Summary</div>
                  <p className="text-sm text-ink leading-relaxed">{aiResult.summary}</p>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase text-muted font-semibold mb-1">Prelims Pointers</div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-ink">
                    {aiResult.prelimsPointers.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-l-4 border-brand bg-white p-3 text-xs text-ink">
                  <strong className="font-mono uppercase text-brand mr-1">Mains Angle:</strong>
                  {aiResult.mainsAngle}
                </div>

                <div className="space-y-2 pt-2 border-t border-line">
                  <div className="font-mono text-[10px] uppercase text-muted font-semibold">Draft Prelims MCQs</div>
                  {aiResult.draftMcqs.map((q, idx) => (
                    <div key={idx} className="bg-white border border-line p-3 text-xs space-y-1.5">
                      <div className="font-semibold text-ink">Q{idx + 1}. {q.question}</div>
                      <div className="grid grid-cols-1 gap-1 text-muted">
                        {q.options.map((opt, oi) => (
                          <div key={oi} className={oi === q.answerIndex ? 'text-forest font-semibold' : ''}>
                            {String.fromCharCode(65 + oi)}) {opt}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
