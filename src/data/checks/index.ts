/** Reads the multiple-choice questions and model answers for the built-in passages. */
import type { ChoiceKind, ChoiceQuestion } from '../passages';
import { CHECKS_12 } from './grade12';
import { CHECKS_3 } from './grade3';
import { CHECKS_4 } from './grade4';
import { CHECKS_5 } from './grade5';

export interface PassageCheck { modelAnswers: string[]; choices: ChoiceQuestion[] }

function parse(text: string): [string, PassageCheck][] {
  return text.split(/^# /m).slice(1).map((block) => {
    const [id, ...lines] = block.trim().split('\n');
    const check: PassageCheck = { modelAnswers: [], choices: [] };
    for (const line of lines) {
      if (line.startsWith('=')) check.modelAnswers.push(line.slice(1).trim());
      else if (line.includes('|')) {
        const [kind, prompt, answer, ...wrong] = line.split('|').map((x) => x.trim());
        check.choices.push({ id: `c${check.choices.length + 1}`, kind: kind as ChoiceKind, prompt, answer, wrong });
      }
    }
    return [id.trim(), check];
  });
}

export const CHECKS: Record<string, PassageCheck> = Object.fromEntries([CHECKS_12, CHECKS_3, CHECKS_4, CHECKS_5].flatMap(parse));
