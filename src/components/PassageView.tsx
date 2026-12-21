import type { WordResult } from '../lib/align';
import { isError } from '../lib/align';

/** The passage with each word colored by how it was read. */
export function PassageView(props: {
  words: WordResult[];
  mode: 'student' | 'teacher';
  onWord?: (w: WordResult) => void;
  small?: boolean;
}) {
  return (
    <div className={`passage ${props.small ? 'small-text' : ''} ${props.mode === 'teacher' ? 'teacher' : ''}`}>
      {props.words.map((w) => {
        let cls = 'w ';
        if (props.mode === 'student') {
          if (w.status === 'not-reached') cls += 'not-reached';
          else if (isError(w) || w.hesitation) cls += 'trouble';
          else cls += 'correct';
        } else {
          cls += w.status + (w.hesitation ? ' hes' : '');
        }
        const clickable = props.onWord && (props.mode === 'teacher' ? w.status !== 'not-reached' : cls.includes('trouble'));
        const title = props.mode === 'teacher' ? describe(w) : undefined;
        return (
          <span key={w.index}>
            <span className={cls} title={title} onClick={clickable ? () => props.onWord!(w) : undefined}
              role={clickable ? 'button' : undefined} tabIndex={clickable ? 0 : undefined}
              onKeyDown={clickable ? (e) => { if (e.key === 'Enter') props.onWord!(w); } : undefined}>
              {w.display}
            </span>{' '}
          </span>
        );
      })}
    </div>
  );
}

function describe(w: WordResult): string {
  const parts: string[] = [w.status.replace('-', ' ')];
  if (w.spoken && w.spoken !== w.norm) parts.push(`heard "${w.spoken}"`);
  if (w.hesitation) parts.push('paused 3+ seconds');
  if (w.selfCorrected) parts.push('self-corrected');
  if (w.repeated) parts.push('repeated');
  if (w.start !== undefined) parts.push(`at ${w.start.toFixed(1)}s`);
  return parts.join(' · ');
}

export function TeacherLegend() {
  return (
    <div className="legend">
      <span><i className="sw" style={{ background: 'var(--warn-soft)', borderBottom: '3px solid var(--warn)' }} />Substitution</span>
      <span><i className="sw" style={{ background: 'var(--crit-soft)' }} />Skipped</span>
      <span><i className="sw" style={{ background: 'var(--dialect-soft)' }} />Dialect, not counted</span>
      <span><i className="sw" style={{ boxShadow: 'inset 0 -3px 0 #f0b400' }} />Paused 3+ seconds</span>
      <span><i className="sw" style={{ background: '#fff', border: '1px solid var(--line)' }} />Correct</span>
      <span>Click a word to change its label.</span>
    </div>
  );
}
