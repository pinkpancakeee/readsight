/** The five genre slides of the landing hero. Snippets are real lines from the passage library. */
export type PieceKind = 'star' | 'heart' | 'moon' | 'leaf' | 'note' | 'bubble' | 'pencil' | 'sun' | 'crown' | `letter:${string}`;

export interface Piece { kind: PieceKind; x: number; y: number; w: number; rot: number; layer: 'fruit' | 'corner'; tone?: 'white' }

export interface Slide {
  key: string;
  tab: string;
  word: string;
  color: string;
  accent: string;
  passage: { id: string; title: string; grade: number; text: string; tricky: string; wcpm: number };
  pieces: Piece[];
}

const LAYOUT = (k: PieceKind[], corners: PieceKind[], white: number[] = []): Piece[] => ([
  { kind: k[0], x: 372, y: 170, w: 108, rot: -8, layer: 'fruit' },
  { kind: k[1], x: 1020, y: 190, w: 116, rot: 10, layer: 'fruit' },
  { kind: k[2], x: 270, y: 560, w: 124, rot: -12, layer: 'fruit' },
  { kind: k[3], x: 1235, y: 450, w: 118, rot: 14, layer: 'fruit' },
  { kind: k[4], x: 1050, y: 640, w: 104, rot: 22, layer: 'fruit' },
  { kind: corners[0], x: -20, y: 600, w: 250, rot: 0, layer: 'corner' },
  { kind: corners[1], x: 1280, y: 36, w: 200, rot: 12, layer: 'corner' },
] as Piece[]).map((p, i) => (white.includes(i) ? { ...p, tone: 'white' as const } : p));

export const SLIDES: Slide[] = [
  {
    key: 'fiction', tab: 'Fiction', word: 'Stories', color: '#C2B0DC', accent: '#6E4FB8',
    passage: { id: 'snow-day', grade: 2, title: 'The Big Snow Day', text: 'When Jalen woke up, the window was white. Snow was falling fast and the street was quiet.', tricky: 'falling', wcpm: 72 },
    pieces: LAYOUT(['star', 'moon', 'letter:A', 'heart', 'letter:?'], ['star', 'moon'], [2, 4]),
  },
  {
    key: 'nonfiction', tab: 'Nonfiction', word: 'Facts', color: '#9ED3B6', accent: '#2F7D55',
    passage: { id: 'bees', grade: 3, title: 'How Bees Make Honey', text: 'Honey bees are busy insects. They live together in a home called a hive.', tricky: 'insects', wcpm: 91 },
    pieces: LAYOUT(['leaf', 'sun', 'letter:b', 'leaf', 'bubble'], ['sun', 'leaf'], [2]),
  },
  {
    key: 'biography', tab: 'Biography', word: 'Heroes', color: '#F2CF72', accent: '#A86E0C',
    passage: { id: 'mae-jemison', grade: 3, title: 'Mae Jemison Reaches for the Stars', text: 'When Mae Jemison was a little girl in Chicago, she loved to look up at the stars.', tricky: 'Chicago', wcpm: 86 },
    pieces: LAYOUT(['star', 'crown', 'pencil', 'star', 'letter:Z'], ['star', 'crown'], [4]),
  },
  {
    key: 'folktale', tab: 'Folktales', word: 'Fables', color: '#F2AFC0', accent: '#B8436A',
    passage: { id: 'lion-mouse', grade: 2, title: 'The Lion and the Mouse', text: 'A lion was sleeping in the sun when a little mouse ran across his nose.', tricky: 'little', wcpm: 68 },
    pieces: LAYOUT(['crown', 'heart', 'letter:m', 'leaf', 'moon'], ['moon', 'heart'], [2]),
  },
  {
    key: 'poetry', tab: 'Poetry', word: 'Poems', color: '#9FC3EE', accent: '#2D62B5',
    passage: { id: 'rain-roof', grade: 1, title: 'Rain on the Roof', text: 'Tap, tap, tap, the rain is here. It drips on the roof and the window, too.', tricky: 'window', wcpm: 48 },
    pieces: LAYOUT(['note', 'heart', 'letter:r', 'star', 'bubble'], ['note', 'star'], [2]),
  },
];
