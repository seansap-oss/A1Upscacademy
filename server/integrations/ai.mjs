export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function localFallbackAnalysis(text, gsPaper) {
  const cleaned = String(text || '').trim();
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  const words = cleaned.split(/\s+/).filter(Boolean);
  const keyTerms = Array.from(
    new Set(
      words
        .map((w) => w.replace(/[^a-zA-Z0-9-]/g, ''))
        .filter((w) => w.length >= 7)
    )
  ).slice(0, 6);

  return {
    provider: 'Built-in Local Extractor (add GEMINI_API_KEY in .env for live Gemini LLM)',
    gsPaper,
    wordCount: words.length,
    summary:
      sentences.slice(0, 2).join(' ') ||
      'Provide at least 2 sentences of editorial, PIB, or lecture notes to generate structured UPSC output.',
    keyTerms,
    prelimsPointers: [
      keyTerms[0] ? `Verify constitutional/statutory basis linked to "${keyTerms[0]}".` : 'Check nodal ministry and implementing body.',
      keyTerms[1] ? `Note targets, timelines, or index rankings involving "${keyTerms[1]}".` : 'Review committee recommendations cited in recent PIB briefs.',
      'Differentiate between advisory frameworks and legally binding mandates.',
    ],
    mainsAngle: `Use a 3-part structure for ${gsPaper}: (1) Data-backed introduction, (2) Stakeholders, bottlenecks & federalism/equity dimension, (3) Actionable way forward aligned with national targets.`,
    draftMcqs: [
      {
        question: `With reference to the passage (${gsPaper}), which of the following best reflects its central focus?`,
        options: [
          keyTerms[0] ? `Policy implications related to ${keyTerms[0]} and institutional governance` : 'Institutional reform and policy governance',
          'Complete deregulation of all public-sector programs',
          'Abolition of constitutional bodies and state legislatures',
          'Exclusive focus on short-term speculative markets',
        ],
        answerIndex: 0,
      },
      {
        question: `Which pair of themes from the source text is most relevant for ${gsPaper} answer writing?`,
        options: [
          keyTerms.length >= 2 ? `${keyTerms[0]} and ${keyTerms[1]}` : 'Accountability and implementation capacity',
          'Unrelated medieval trade routes only',
          'Astronomical navigation formulas',
          'None of the above',
        ],
        answerIndex: 0,
      },
    ],
  };
}

export async function analyzeStudyText(text, gsPaper = 'GS-II') {
  if (!isGeminiConfigured()) {
    return localFallbackAnalysis(text, gsPaper);
  }
  try {
    const prompt = `Analyze this UPSC ${gsPaper} source text and return strictly valid JSON with keys: summary (string), keyTerms (string[]), prelimsPointers (string[]), mainsAngle (string), draftMcqs (array of {question, options (4 strings), answerIndex (0-3)}).\n\nTEXT:\n${String(text).slice(0, 6000)}`;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      process.env.GEMINI_API_KEY
    )}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const payload = await res.json();
    const raw = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = JSON.parse(raw);
    return {
      provider: 'Gemini 2.5 Flash (Live API)',
      gsPaper,
      wordCount: String(text).trim().split(/\s+/).filter(Boolean).length,
      ...parsed,
    };
  } catch {
    return localFallbackAnalysis(text, gsPaper);
  }
}
