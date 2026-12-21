# Readsight

**Most reading tools tell teachers how fast a kid reads. Readsight tells them whether the kid understood it, and why they stumbled, and it's built to be fair to every child's voice.**

A child reads a short passage aloud on a school Chromebook, then retells it and answers two questions. In about three minutes the teacher learns:

1. **Decoding**: words correct per minute (WCPM) and accuracy, against Hasbrouck and Tindal grade norms.
2. **Why they stumbled**: each error is tagged with its phonics skill (vowel teams, silent letters, multisyllable words, and more).
3. **Understanding**: which key ideas the child retold and whether they answered a literal and an inference question.

Students then land in one of four groups: on track, reads fast but misses the meaning ("word callers"), understands but decodes slowly, or needs a 1-on-1 check-in.

Built for ConstructEd 2026.

## Features

**Passage library** (`#/library`)
- 22 original passages for grades 1 to 5 in five genres: fiction, nonfiction, biography, folktales and fables, and poetry.
- Filter by grade and genre, search by title, preview a passage, hear it read aloud, see the key ideas and questions Readsight checks.
- Start a reading for any student, or a quick practice with no class (for tutors and parents), or assign the passage to a whole class.

**Next steps after every reading**
- Students get up to three spoken goals (practice words, a comprehension strategy, re-reading for fluency), their progress since last time, and a recommended next passage. It steps up a grade after an accurate, well-understood read and down when the text was too hard.
- Teachers get a plan per student (focus, activities, phonics practice for their weakest skills, ideas missed in the retell, the next passage, and when to check again), plus a weekly class plan: 1-on-1 listening, small groups, whole-class words, who is ready to move up, and who is due for a check.

**Students** (all instructions are spoken aloud)
- Join with a 4-letter class code and tap their nickname, with no password.
- Microphone and room-noise check.
- Read for up to 60 seconds, retell for up to 45 seconds, answer two questions by voice.
- Effort-first celebration, then the passage in green (smooth) and yellow (practice) with no red X's.
- Word coaching: **Hear it** (slow text-to-speech), **Break it down** (syllables and a phonics tip), **Try it** (say the word and get instant feedback).
- Practice loop on their 3 trickiest words.

**Teachers and tutors**
- Four-group triage grid for the whole class.
- Skill groups: students who share a phonics gap, with a teaching tip.
- Class trouble words to review on the board.
- Student pages: WCPM trend, error types on the passage, phonics skill profile, retell with key ideas checked off, and every "dialect, not error" decision.
- Click any word to change its label. Totals update.
- A demo class for exploring without recordings.

**Fairness and privacy**
- Dialect-fair scoring: pronunciations that match common African American English patterns (for example "dis" for "this", "tes" for "test", dropped -ed or -s, left-out "is") are not counted as reading errors. See `src/lib/dialect.ts`.
- Comprehension is scored on ideas, not grammar.
- Speech recognition (Whisper) runs inside the browser with transformers.js. No audio leaves the device or is saved.
- Students are stored by nickname only, in the browser's local storage.

**Validation lab** (`#/lab`)
- Run the scorer on a set of recordings and export CSVs, then compare with two human raters using `validation/analyze.py`. See [validation/README.md](validation/README.md).

## How the scoring works

| Stage | File |
| --- | --- |
| Speech to text with word timestamps (Whisper in a web worker) | `src/asr/worker.ts` |
| Word alignment, WCPM, substitutions, omissions, repeats, self-corrections, 3-second hesitations | `src/lib/align.ts` |
| Dialect-fair check | `src/lib/dialect.ts` |
| Phonics skill tagging and syllable chunking | `src/lib/phonics.ts` |
| Retell and question scoring | `src/lib/comprehension.ts` |
| Grade norms and four-group triage | `src/lib/benchmarks.ts`, `src/lib/triage.ts` |

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # scoring engine tests
npm run build     # static site in dist/
```

The first time a student reads, the browser downloads the Whisper model from Hugging Face (about 80 MB for `whisper-base.en`), then caches it.

Options (set in `.env`):
- `VITE_ASR_MODEL`: a different transformers.js Whisper model, for example `Xenova/whisper-tiny.en` for slower Chromebooks.
- `VITE_ASR_SERVER_URL`: use the optional Faster-Whisper server in `server/` instead of in-browser recognition.

## Deploy

It is a static site. On Vercel, import the repository and keep the Vite defaults (build `npm run build`, output `dist`).

## Limits right now

- Data is stored in one browser, which suits a classroom reading-station Chromebook. A shared database is planned for multi-device classes.
- AI comprehension scoring (`src/lib/aiScoring.ts`) is off by default; the rule-based scorer is used.

## AI use

Built with help from Claude Code (Anthropic), as allowed and encouraged by ConstructEd 2026's rules.

## Website

The home page is a kid-friendly genre slider (Stories, Facts, Heroes, Fables, Poems) followed by how it works, the four reader groups, dialect fairness, and the passage library.

To put it online with GitHub Pages: make the repository public, open **Settings → Pages**, set **Source** to **GitHub Actions**, then merge to `main`. The workflow in `.github/workflows/pages.yml` tests, builds and deploys the site to `https://<owner>.github.io/readsight/`.

## Your own passages

Teachers, tutors and parents can add their own text from **Library → Add your own text**: paste it, upload a .txt file, or take a photo of a book page. Photos are read in the browser with Tesseract (files self-hosted in `public/ocr` by `scripts/copy-ocr.mjs`), so the image never leaves the device. Readsight suggests a grade level, builds key ideas for the retell check (editable), and lets the adult add up to two questions. Custom passages are saved in this browser (`readsight-passages-v1`).
