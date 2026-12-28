import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { ANIMALS, COLORS, DEFAULT_LOOK, EXTRAS, HATS, SCENES, itemKey, lookFor, priceOf, type AvatarLook } from '../lib/avatar';
import type { Grade } from '../lib/benchmarks';
import { starsToSpend } from '../lib/rewards';
import { speak } from '../lib/speech';
import { store } from '../lib/store';
import { GENRES, type Genre } from '../data/passages';
import { useStore } from './useStore';

const SLOTS = [
  { slot: 'animal', title: 'Animal', items: ANIMALS },
  { slot: 'hat', title: 'Hat', items: HATS },
  { slot: 'extra', title: 'Wear', items: EXTRAS },
  { slot: 'scene', title: 'Place', items: SCENES },
] as const;

/** Pick a character. Free items work right away; the rest are bought with stars. */
function CharacterPicker({ look, onChange, owned, stars, onBuy }: {
  look: AvatarLook; onChange: (l: AvatarLook) => void; owned: string[]; stars: number; onBuy?: (key: string, look: AvatarLook) => void;
}) {
  const [tab, setTab] = useState(0);
  const { slot, items } = SLOTS[tab];
  return (
    <div className="picker">
      <div className="picker-me"><Avatar look={look} size={210} label="Your character" /></div>
      <div>
        <h3>Color</h3>
        <div className="row colors">
          {COLORS.map((c) => <button key={c.hex} type="button" className={`color ${look.color === c.hex ? 'on' : ''}`} style={{ background: c.hex }} aria-label={c.label} aria-pressed={look.color === c.hex} onClick={() => onChange({ ...look, color: c.hex })} />)}
        </div>
        <div className="tabs" style={{ marginTop: 16 }}>
          {SLOTS.map((s, i) => <button key={s.slot} type="button" className={`filter ${i === tab ? 'on' : ''}`} onClick={() => setTab(i)}>{s.title}</button>)}
        </div>
        <div className="items">
          {items.map((it) => {
            const key = itemKey(slot, it.id);
            const next = { ...look, [slot]: it.id } as AvatarLook;
            const have = it.cost === 0 || owned.includes(key);
            const short = it.cost - stars;
            return (
              <button key={it.id} type="button" className={`item ${look[slot] === it.id ? 'on' : ''} ${have ? '' : 'locked'}`} aria-pressed={look[slot] === it.id}
                disabled={!have && (!onBuy || short > 0)}
                onClick={() => { if (have) onChange(next); else { onBuy?.(key, next); speak(`You got it! ${it.label}!`); } }}>
                <Avatar look={next} size={72} />
                <span>{it.label}</span>
                {!have && <span className="price">{onBuy && short <= 0 ? `Get it for ${it.cost} ⭐` : onBuy ? `${short} more ⭐` : `${it.cost} ⭐`}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** A student makes their own profile: nickname, character, favorite kind of story. */
export function NewProfile() {
  const { code = '' } = useParams();
  const nav = useNavigate();
  const cls = store.classByCode(code);
  const [nickname, setNickname] = useState('');
  const [look, setLook] = useState(DEFAULT_LOOK);
  const [favorite, setFavorite] = useState<Genre | undefined>();
  const [grade, setGrade] = useState<Grade>(cls?.grade ?? 3);
  if (!cls) return <div className="kid"><p>We could not find that class.</p><Link to="/student">Go back</Link></div>;
  const name = nickname.trim();
  const taken = cls.students.some((s) => s.nickname.toLowerCase() === name.toLowerCase());

  return (
    <form className="kid wide" onSubmit={(e) => {
      e.preventDefault();
      if (!name || taken) return;
      const s = store.addStudent(cls.id, { nickname: name, look, favorite, ...(cls.home ? { grade } : {}) });
      if (s) nav(`/me/${cls.id}/${s.id}`, { replace: true });
    }}>
      <Link to={`/student/${cls.code}`} className="small back">← Back</Link>
      <h1>Make your reader</h1>
      <div className="card" style={{ textAlign: 'left' }}>
        <label className="kid-label">What should we call you?
          <input className="kid-input" value={nickname} maxLength={16} onChange={(e) => setNickname(e.target.value)} placeholder="A nickname, not your full name" autoFocus />
        </label>
        {taken && <p className="err" style={{ marginBottom: 0 }}>Someone already has that name. If it's you, go back and tap it. If not, try another one.</p>}
        {cls.home && (
          <div style={{ marginTop: 16 }}>
            <h3>What grade are you in?</h3>
            <div className="row">{([1, 2, 3, 4, 5] as Grade[]).map((g) => <button key={g} type="button" className={`filter ${grade === g ? 'on' : ''}`} onClick={() => setGrade(g)}>Grade {g}</button>)}</div>
          </div>
        )}
      </div>
      <div className="card" style={{ marginTop: 16, textAlign: 'left' }}>
        <h2>Your character</h2>
        <CharacterPicker look={look} onChange={setLook} owned={[]} stars={0} />
        <p className="muted small" style={{ marginBottom: 0 }}>Read stories to earn stars, then use them to get more.</p>
      </div>
      <div className="card" style={{ marginTop: 16, textAlign: 'left' }}><FavoritePicker value={favorite} onChange={setFavorite} /></div>
      <button className="btn big" style={{ marginTop: 20 }} disabled={!name || taken}>Start reading!</button>
    </form>
  );
}

function FavoritePicker({ value, onChange }: { value?: Genre; onChange: (g: Genre) => void }) {
  return (
    <>
      <h2>What do you like to read?</h2>
      <div className="row">{(Object.keys(GENRES) as Genre[]).map((g) => <button key={g} type="button" className={`filter ${value === g ? 'on' : ''}`} onClick={() => onChange(g)}>{GENRES[g].emoji} {GENRES[g].label}</button>)}</div>
    </>
  );
}

/** Change a character, and spend stars on new things for it. Every tap is saved. */
export function EditCharacter() {
  useStore();
  const { classId = '', studentId = '' } = useParams();
  const student = store.classById(classId)?.students.find((s) => s.id === studentId);
  if (!student) return <div className="kid"><p>We could not find that student.</p><Link to="/student">Go back</Link></div>;
  const stars = starsToSpend(store.sessionsFor(studentId), student);
  const owned = student.owned ?? [];
  const save = (look: AvatarLook) => store.updateStudent(classId, studentId, { look });
  return (
    <div className="kid wide">
      <Link to={`/me/${classId}/${studentId}`} className="small back">← My page</Link>
      <div className="row spread"><h1>{student.nickname}'s character</h1><span className="star-count">⭐ {stars} to spend</span></div>
      <div className="card" style={{ textAlign: 'left' }}>
        <CharacterPicker look={lookFor(student)} onChange={save} owned={owned} stars={stars}
          onBuy={(key, look) => { if (!owned.includes(key) && stars >= priceOf(key)) store.updateStudent(classId, studentId, { look, owned: [...owned, key] }); }} />
      </div>
      <div className="card" style={{ marginTop: 16, textAlign: 'left' }}><FavoritePicker value={student.favorite} onChange={(favorite) => store.updateStudent(classId, studentId, { favorite })} /></div>
      <Link className="btn big" style={{ marginTop: 20 }} to={`/me/${classId}/${studentId}`}>Done</Link>
    </div>
  );
}
