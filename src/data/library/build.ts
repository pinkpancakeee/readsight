/**
 * A compact way to write passages. Each key idea is [text, keywords]; a text
 * starting with * is a main idea. Keywords are separated by |, and each must
 * appear in the passage so a full retell can find it. The first question is
 * literal (answer is in the text), the second is an inference.
 */
import type { Genre, Passage } from '../passages';

type Idea = [string, string];
type Question = [string, string];

export function p(id: string, title: string, grade: Passage['grade'], genre: Genre, text: string, ideas: Idea[], questions: [Question, Question]): Passage {
  return {
    id, title, grade, genre,
    text: text.replace(/\s+/g, ' ').trim(),
    keyIdeas: ideas.map(([t, k], i) => ({
      id: `k${i + 1}`,
      text: t.replace(/^\*/, ''),
      ...(t.startsWith('*') ? { main: true } : {}),
      keywords: k.split('|').map((w) => w.trim()).filter(Boolean),
    })),
    questions: questions.map(([prompt, accept], i) => ({
      id: `q${i + 1}`,
      kind: i === 0 ? 'literal' : 'inference',
      prompt,
      accept: accept.split('|').map((w) => w.trim()).filter(Boolean),
    })),
  };
}
