import { useState } from 'react';
import { asr } from '../asr/asr';
import { decodeTo16k } from '../asr/audio';
import { ModelStatus } from '../components/ModelStatus';
import { scoreReading, type FluencyResult, type SpokenWord } from '../lib/align';
import { PASSAGES } from '../data/passages';
import { tokenizePassage } from '../lib/text';
import { download } from './ClassDashboard';

interface Row { file: string; passageId: string; spoken: SpokenWord[]; fair: FluencyResult; strict: FluencyResult }

const csv = (rows: (string | number)[][]) => rows.map((r) => r.map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(',')).join('\n');

/**
 * Validation lab: run the scorer on a folder of recordings and export CSVs
 * to compare against human scoring (see validation/README.md).
 */
export function Lab() {
  const [passageId, setPassageId] = useState(PASSAGES[0].id);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState('');
  const [typed, setTyped] = useState('');
  const passage = PASSAGES.find((p) => p.id === passageId)!;

  async function runFiles(files: FileList) {
    asr.load();
    const out: Row[] = [];
    for (const file of Array.from(files)) {
      setBusy(`Transcribing ${file.name}…`);
      try {
        const audio = await decodeTo16k(file);
        const spoken = await asr.transcribe(audio.slice(0, 16000 * 60));
        out.push(score(file.name, spoken));
        setRows([...rows, ...out]);
      } catch (e) {
        setBusy(`Could not score ${file.name}: ${e instanceof Error ? e.message : e}`);
        return;
      }
    }
    setBusy('');
  }

  function score(file: string, spoken: SpokenWord[]): Row {
    return { file, passageId, spoken, fair: scoreReading(passage.text, spoken, { maxSeconds: 60 }), strict: scoreReading(passage.text, spoken, { maxSeconds: 60, dialectFair: false }) };
  }

  function runTyped() {
    // Typed transcripts get even 0.45 s timing; good for checking the scorer, not for WCPM.
    const spoken = typed.split(/\s+/).filter(Boolean).map((t, i) => ({ text: t, start: i * 0.45, end: i * 0.45 + 0.4 }));
    setRows([...rows, score(`typed-${rows.length + 1}`, spoken)]);
  }

  function exportSummary() {
    download('app_scores.csv', csv([
      ['file', 'passage', 'seconds', 'words_attempted', 'words_correct', 'errors', 'wcpm', 'accuracy', 'dialect_tags', 'strict_errors', 'strict_wcpm', 'transcript'],
      ...rows.map((r) => [r.file, r.passageId, r.fair.seconds, r.fair.wordsAttempted, r.fair.wordsCorrect, r.fair.errors, r.fair.wcpm, r.fair.accuracy.toFixed(3), r.fair.dialectTags, r.strict.errors, r.strict.wcpm, r.spoken.map((w) => w.text).join(' ')]),
    ]), 'text/csv');
  }

  function exportWords() {
    download('app_words.csv', csv([
      ['file', 'passage', 'index', 'word', 'app_status', 'app_status_strict', 'heard', 'dialect_rule', 'start_sec'],
      ...rows.flatMap((r) => r.fair.words.map((w, i) => [r.file, r.passageId, w.index, w.norm, w.status, r.strict.words[i].status, w.spoken ?? '', w.dialectRule ?? '', w.start?.toFixed(2) ?? ''])),
    ]), 'text/csv');
  }

  function exportTemplate() {
    download(`human_template_${passageId}.csv`, csv([
      ['file', 'passage', 'index', 'word', 'human_status', 'dialect_feature'],
      ...(rows.length ? rows : [{ file: 'clip01.webm' } as Row]).flatMap((r) => tokenizePassage(passage.text).map((t, i) => [r.file, passageId, i, t.norm, '', ''])),
    ]), 'text/csv');
  }

  return (
    <div className="wrap grid">
      <div>
        <h1>Validation lab</h1>
        <p className="muted">Score a set of recordings with the app, then compare with human scoring using <code>validation/analyze.py</code>. Each file should be one reading of the selected passage.</p>
      </div>
      <ModelStatus />
      <div className="card grid">
        <label>Passage
          <select value={passageId} onChange={(e) => setPassageId(e.target.value)}>
            {PASSAGES.map((p) => <option key={p.id} value={p.id}>{p.title} (grade {p.grade})</option>)}
          </select>
        </label>
        <label>Audio files (webm, wav, mp3, m4a)
          <input type="file" accept="audio/*" multiple onChange={(e) => e.target.files && void runFiles(e.target.files)} />
        </label>
        <label>Or type a transcript to test the scorer
          <textarea value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="the cat sit on mat…" />
        </label>
        <div className="row">
          <button className="btn secondary" onClick={runTyped} disabled={!typed.trim()}>Score typed transcript</button>
          <button className="btn ghost" onClick={exportTemplate}>Download human scoring sheet</button>
        </div>
        {busy && <p className="notice">{busy}</p>}
      </div>
      {rows.length > 0 && (
        <div className="card">
          <div className="row spread"><h2>Results</h2><div className="row"><button className="btn" onClick={exportSummary}>Download app_scores.csv</button><button className="btn secondary" onClick={exportWords}>Download app_words.csv</button></div></div>
          <table>
            <thead><tr><th>File</th><th>WCPM</th><th>Errors</th><th>Dialect tags</th><th>Errors without dialect check</th><th>Heard</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.file}><td>{r.file}</td><td>{r.fair.wcpm}</td><td>{r.fair.errors}</td><td>{r.fair.dialectTags}</td><td>{r.strict.errors}</td><td className="small muted">{r.spoken.map((w) => w.text).join(' ').slice(0, 120)}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
