/**
 * Optional AI comprehension scoring. If the server endpoint /api/score-retell
 * is deployed with an API key, the retell is scored by an LLM against the
 * passage's key ideas. Otherwise this returns null and the rule-based scorer
 * is used. Only text is sent, never audio, and no student name.
 */
import { combine, scoreChoices, type ComprehensionResult } from './comprehension';
import type { Passage } from '../data/passages';

const ENABLED = import.meta.env.VITE_AI_SCORING === 'on';

export async function scoreComprehensionWithAi(passage: Passage, retell: string, answers: string[], picks: string[] = []): Promise<ComprehensionResult | null> {
  if (!ENABLED) return null;
  try {
    const res = await fetch('/api/score-retell', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        passage: passage.text,
        keyIdeas: passage.keyIdeas.map((k) => ({ id: k.id, text: k.text })),
        questions: passage.questions.map((q) => ({ id: q.id, prompt: q.prompt, examples: q.accept })),
        retell,
        answers,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ideas: { id: string; found: boolean; evidence?: string }[]; questions: { id: string; correct: boolean }[] };
    const ideas = passage.keyIdeas.map((k) => {
      const hit = data.ideas.find((i) => i.id === k.id);
      return { id: k.id, text: k.text, main: !!k.main, found: !!hit?.found, evidence: hit?.evidence };
    });
    const questions = passage.questions.map((q, i) => ({
      id: q.id, prompt: q.prompt, kind: q.kind, format: 'spoken' as const, model: q.model, answer: answers[i] ?? '', correct: !!data.questions.find((x) => x.id === q.id)?.correct,
    }));
    return combine(ideas, [...scoreChoices(passage, picks), ...questions], 'ai');
  } catch {
    return null;
  }
}
