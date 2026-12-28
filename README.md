# Readsight

**A free reading check that listens to kids read, shows them where they got stuck, helps them sound it out, tracks their speed, and checks that they understood.**

Readsight is a browser app for grades 1 to 5. A child reads a short passage out loud for one minute, then tells the story back. In about three minutes, the child gets help on their tricky words and a next step, and the adult (teacher, tutor, or parent) learns how fast and accurately the child reads, which phonics skills are tripping them up, and whether they understood what they read.

It is built for under-resourced classrooms: it is free, runs on an ordinary school Chromebook, needs no accounts for kids, and keeps every recording on the device.

**Live site:** https://readsight-beta.vercel.app

Built for **ConstructEd 2026**.

<!-- Swap these for your own screenshots any time. Files live in docs/screenshots/. -->
<p align="center">
  <img src="docs/screenshots/home-desktop.png" alt="Readsight home page: a colorful genre slider with an open book showing a passage, reading speed, and a tricky word split into chunks" width="760">
</p>

| A student's page | Make a character |
| :---: | :---: |
| <img src="docs/screenshots/student-page.png" alt="A student's page with their character, level, weekly goal, next story and finished stories" width="420"> | <img src="docs/screenshots/character.png" alt="Character maker with animals, colors, hats and places" width="420"> |

| Instant feedback | Class averages and plan |
| :---: | :---: |
| <img src="docs/screenshots/question.png" alt="A multiple-choice question showing the right answer after a wrong pick" width="420"> | <img src="docs/screenshots/teacher-dashboard.png" alt="Teacher dashboard with class averages and this week's plan" width="420"> |

| Phone | Words missed | Add your own text |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home-phone.png" alt="Readsight home page on a phone" width="200"> | <img src="docs/screenshots/words-missed.png" alt="Table of missed words with the students who missed them" width="320"> | <img src="docs/screenshots/add-your-own-text.png" alt="Page for adding your own passage from a photo" width="260"> |

---

## Contents

- [Why I built this](#why-i-built-this)
- [The problem](#the-problem)
- [Features](#features)
- [How it works](#how-it-works)
- [Results](#results)
- [What works and what doesn't](#what-works-and-what-doesnt)
- [Limitations](#limitations)
- [Set up and run](#set-up-and-run)
- [Credits, tools and honest AI use](#credits-tools-and-honest-ai-use)
- [Repository map](#repository-map)
- [Provenance and disclosure](#provenance-and-disclosure)

---

## Why I built this

I tutor with Learn to Be and work as a center assistant at Kumon. Every week I sit next to kids who are working hard at reading, and I see two different problems that look the same from far away. Some kids get stuck sounding out words. Others read quickly and smoothly, but when I ask what happened in the story, they can't tell me.

<!-- Add a short story in your own words here: one kid, one moment, what you noticed. Judges remember stories. -->

A teacher with 25 students can't listen to every child read every week, and most reading apps only measure speed. I wanted a tool that listens like a tutor does: it hears every word, helps right away, keeps track of progress, and also checks whether the child understood.

## The problem

| | |
| --- | --- |
| **Many kids can't read well.** | On the 2024 NAEP (the Nation's Report Card), about **40% of U.S. 4th graders scored below Basic** in reading. ([Nation's Report Card](https://www.nationsreportcard.gov/)) |
| **Listening to each child read takes time teachers don't have.** | A one-minute oral reading check per student is standard practice, but with a full class it eats a whole period, so it often happens only a few times a year. |
| **Speed alone misses kids.** | Fluency tests count words correct per minute. A "word caller" can read fast and still not understand, and a speed-only test marks them as on track. |
| **Speech technology is less accurate for some voices.** | A Stanford study found speech recognition systems made about **35% word errors for Black speakers versus 19% for white speakers**. ([Koenecke et al., PNAS 2020](https://www.pnas.org/doi/10.1073/pnas.1915768117)) An automated reading check can unfairly mark dialect as mistakes. |
| **Free tools are scarce where they're needed most.** | Many reading assessment tools are paid per student and need logins, fast devices, or uploading children's voices to the cloud. |

## Features

### For kids
- **Read out loud.** Readsight follows along word by word for one minute. All instructions are spoken aloud, so a child who can't read the instructions can still use it.
- **See where you got stuck.** After reading, words are shown in green (smooth) or yellow (practice). There are no red X's.
- **Word coach.** Tap a tricky word to **hear it** slowly, **break it down** into chunks (like *win·dow*) with a phonics tip, then **try it** and get instant feedback.
- **Tell it back.** The child retells the story by voice, taps answers to two multiple-choice questions, and speaks answers to two more.
- **Find out right away.** After every question the child hears and sees if they were right, with a good answer shown when they weren't. A review page shows every answer and which ideas their retell included.
- **A profile and a character.** Kids pick a nickname, an animal, a color, a place, and their favorite kind of story. They can join a class or read at home without a code.
- **Rewards that favor effort.** Stars for finishing, retelling, answering, practicing and beating their own speed. Stars unlock hats, capes, places and two more animals. There are 8 levels, 10 badges and a goal of 3 reading days a week. Nothing is ever taken away, and kids are never ranked against each other.
- **Their own page.** A shelf of every story they have finished, a speed chart, and their tricky words to tap, practice and win back.
- **Next steps.** Up to three spoken goals, progress since last time, and the right next passage: harder after an accurate, well-understood read, easier when the text was too hard.

### For teachers, tutors and parents
- **Join in seconds.** Students join with a 4-letter class code and tap their nickname. No passwords, no emails.
- **Four reader groups.** Every child lands in one group, based on speed and understanding together:

  | | **Understood the text** | **Did not understand** |
  | --- | --- | --- |
  | **Reads at grade speed** | On track | Reads fast, misses meaning ("word caller") |
  | **Reads slowly** | Understands, decoding is slow | Needs a 1-on-1 check-in |

- **This week's plan.** Who to listen to 1-on-1, small groups by phonics skill, words for the whole class, and who is ready to move up.
- **Class averages.** Speed, accuracy and understanding for the whole class, week by week, plus a spreadsheet download.
- **Words missed.** Every missed word across all readings, who missed it, its phonics pattern, and whether it is still tricky. For the class or one student.
- **Understanding, by type.** Retelling, big idea, details, reading between the lines, and word meaning, each with an activity to try when it is weak.
- **Passages finished.** What each student has read, how they did, and who still has to read the assigned passage.
- **Student pages.** Speed and understanding over time next to the class average, words to practice, a phonics skill profile, every past reading with each error marked, and every "dialect, not an error" decision. Any word's label or question's mark can be changed by clicking it.
- **Family report.** A one-page printable note in plain words: what's going well and what to try at home.
- **More than one device.** A class link sets up the class on another device, and students can save a progress file for the teacher to import.
- **Passage library.** **105 original passages**, 21 per grade, across fiction, nonfiction, biography, folktales and fables, and poetry. Filter by grade and genre, hear any passage read aloud, and assign it to a class in one tap.
- **Add your own text.** Paste it, upload a .txt file, or **take a photo of a book page**. Readsight reads the photo on the device, suggests a grade level, and builds the understanding check automatically. The adult can edit everything.
- **Demo class.** Explore a full dashboard without any recordings.

### Fair and private by design
- **Dialect-fair scoring.** 10 common African American English pronunciation and grammar patterns (like "dis" for "this" or "walk" for "walked") are not counted as reading errors. Adults can see and change every call.
- **Nothing leaves the device.** Speech recognition and photo reading run in the browser. Audio and photos are never uploaded or saved. Students are stored by nickname in the browser only.
- **Works where school filters are strict.** The speech and photo-reading engines are served by the site itself, not from outside content networks.

## How it works

```mermaid
flowchart LR
    A[Child reads aloud<br/>60 seconds] --> B[Whisper speech model<br/>in the browser<br/>word + timestamp]
    B --> C[Align to the passage<br/>word by word]
    C --> D[Dialect-fair check]
    D --> E[Fluency<br/>WCPM, accuracy,<br/>error types]
    D --> F[Phonics tagger<br/>14 skills]
    G[Child retells<br/>+ speaks answers] --> B2[Whisper] --> H[Key idea matching]
    M[Child taps<br/>multiple choice] --> H
    E --> I{Four groups}
    H --> I
    F --> J[Word coach +<br/>weekly plan]
    I --> J
    H --> K[Stars, badges,<br/>student page]
    E --> K
```

### The scoring pipeline

| Step | What happens | File |
| --- | --- | --- |
| 1. Record | The microphone is recorded and converted to 16 kHz mono audio. | `src/asr/audio.ts` |
| 2. Speech to text | Whisper (`whisper-base.en`) runs in a web worker with transformers.js and ONNX Runtime. It returns every word with a start and end time. It uses the GPU (WebGPU) when the device has one and falls back to the CPU (WebAssembly). | `src/asr/worker.ts` |
| 3. Align | An edit-distance alignment lines up what was said with the passage. Each passage word is labeled correct, substitution, omission, or not reached. Repeats, self-corrections and added words are noted but not counted as errors, following standard oral reading fluency rules. A pause over 3 seconds is flagged as a hesitation. | `src/lib/align.ts` |
| 4. Dialect check | Before a word is marked wrong, it is compared against dialect variants of the target word (th-sounds, dropped final consonants, -ing/-in, -ed, -s, r after vowels, ask/aks, and more). | `src/lib/dialect.ts` |
| 5. Fluency | Words correct per minute = words correct × 60 ÷ seconds spent reading. Accuracy = words correct ÷ words attempted. | `src/lib/align.ts` |
| 6. Phonics | Each error is tagged with the phonics skills in the word (short vowels, blends, digraphs, silent e, vowel teams, r-controlled vowels, diphthongs, silent letters, soft c/g, endings, consonant + le, multisyllable words, contractions, tricky sight words). Words are split into chunks for the word coach. | `src/lib/phonics.ts` |
| 7. Understanding | Each passage has key ideas with keywords. The retell is matched by word stems, so "ran" and "running" both count. Multiple-choice answers are marked exactly; spoken answers are matched by key words. Score = 60% retell + 40% questions (retell only when a passage has no questions), turned into a 0 to 4 level. | `src/lib/comprehension.ts` |
| 8. Grade goals | Speed is compared with the Hasbrouck and Tindal (2017) national norms for the grade and time of year. The fluency goal is the 50th percentile minus 10, with at least 95% accuracy. | `src/lib/benchmarks.ts` |
| 9. Rewards | Stars, levels, badges and the weekly goal are worked out from the saved readings, so they can't drift from what really happened. | `src/lib/rewards.ts` |
| 10. Groups and plans | Fluency and understanding decide the group. Guidance turns groups and skill gaps into next steps, activities, and when to check again. | `src/lib/triage.ts`, `src/lib/guidance.ts` |

### What a reading session looks like

```mermaid
sequenceDiagram
    participant K as Child
    participant R as Readsight (in the browser)
    participant T as Teacher dashboard
    K->>R: Join with class code, tap nickname
    R->>K: Mic check (spoken instructions)
    K->>R: Reads passage aloud (60 s)
    K->>R: Retells the story (45 s)
    K->>R: Taps 2 multiple-choice answers
    R->>K: Right or not quite, right away
    K->>R: Speaks 2 answers (15 s each)
    R->>K: Right or not quite, with a good answer
    R->>R: Transcribe, align, score (all on device)
    R->>K: Stars, green/yellow words, word coach
    R->>K: Stars and badges, up to 3 goals, next passage
    R->>T: Session saved: WCPM, accuracy, skills, retell, group
```

### Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| App | React 19, TypeScript, React Router (hash routing) | Simple static site that runs on any static host |
| Build and tests | Vite 8, Vitest | Fast builds, fast unit tests for the scoring engine |
| Speech recognition | Whisper via `@huggingface/transformers` + ONNX Runtime Web, in a Web Worker | Runs privately on the device; the page stays responsive |
| Photo to text | Tesseract.js (English LSTM model), in a Web Worker | Reads book pages on the device; about 3 MB of language data |
| Text to speech | Browser SpeechSynthesis | Free, built in, no network needed |
| Storage | `localStorage` (`readsight-v1`, `readsight-passages-v1`) | No server, no accounts, data stays on the school device |
| Hosting | Vercel | Free; publishes `main`. GitHub Actions runs the tests and build on every push to `main` |
| Optional | FastAPI + Faster-Whisper server (`server/`) | For devices too slow to run Whisper themselves |

## Results

### What has been tested

| Check | Result |
| --- | --- |
| Automated tests (scoring engine, dialect rules, phonics, comprehension, guidance, passages, question bank, rewards, progress tracking, storage) | **50 of 50 pass** (`npm test`) |
| Every one of the 105 passages fits a one-minute read for its grade | Pass (checked in tests) |
| Every key idea in every passage can be found when the passage is retold | Pass (checked in tests) |
| All 105 passages have two multiple-choice questions, and every model answer is marked right by the scorer | Pass (checked in tests) |
| Speech model loads and transcribes a sample clip on CPU only (no GPU) | Pass |
| Photo of a printed page turned into text | Every word correct, in under 1 second, in a headless browser |
| Pages on desktop (1440×900) and phone (390×844) | No layout overflow, no page errors |

### Validation study (accuracy against human scorers)

The real question is whether Readsight scores a reading the way a trained person would. The plan, tools and analysis script are in [`validation/`](validation/README.md): record at least 20 readings, have two people score each one by hand without comparing notes, then compare both of them with the app.

<!-- Fill this table in after running: python validation/analyze.py rater_a.csv rater_b.csv app_words.csv -->

| Measure | Target | Result |
| --- | --- | --- |
| Agreement between the two human scorers (Cohen's kappa) | over 0.80 | _to be measured_ |
| Words-per-minute difference, app vs. humans (mean absolute error) | under 4 WCPM | _to be measured_ |
| Words-per-minute correlation, app vs. humans (Pearson r) | over 0.90 | _to be measured_ |
| Word-level error detection (F1) | over 0.80 | _to be measured_ |
| Dialect features wrongly counted as errors, **without** the dialect check | (baseline) | _to be measured_ |
| Dialect features wrongly counted as errors, **with** the dialect check | close to 0% | _to be measured_ |

## What works and what doesn't

| Works well | Not yet, or not as well |
| --- | --- |
| Clear, steady reading in a quiet room | Very noisy rooms; several kids reading near one mic |
| Finding skipped words, swapped words, and long pauses | Whisper sometimes "fixes" a misread word into the right word, which can hide a real mistake. This is the main thing the validation study checks. |
| Chromebooks and laptops from the last few years | Very old or low-memory devices: the first speech model download (about 80 MB) is slow, and transcription can take a while. The optional server or the smaller `whisper-tiny.en` model helps. |
| Retells that use words from the story | Retells that use very different words for the same idea. Keyword matching can miss them. An optional AI scorer exists in code but is off by default. |
| Photos of printed text, flat and well lit | Handwriting, curved pages, and very low light |
| Chrome and Edge | Spoken instructions sound different across browsers, because each browser has its own voices |

## Limitations

- **Not validated yet.** Until the study above is done, treat scores as a helpful signal for adults, not a formal assessment or diagnosis.
- **English only.** Passages, speech model and photo reading are English.
- **No automatic sync.** Data lives in one browser, which fits a classroom reading-station Chromebook. For more devices, readings are moved with a progress file, not automatically. Clearing the browser clears the data, so teachers can back up a class to a file.
- **Profiles have no password.** Anyone using the same device can open any student's page.
- **Spoken answers are matched by key words.** A good answer in unusual words can be marked "not quite." The child always sees a good answer, and an adult can change the mark.
- **Dialect rules cover common patterns, not everything.** The 10 rules come from African American English research. Other dialects and accents (for example, English learners) need their own rules.
- **Norms are national.** Hasbrouck and Tindal norms are averages and may not fit every child or school.
- **Custom passages.** Grade suggestions use a reading-level formula (Flesch-Kincaid), and automatic key ideas are a starting point that an adult should check.

## Set up and run

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
git clone https://github.com/pinkpancakeee/readsight.git
cd readsight
npm install
npm run dev        # open http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app locally. It first copies the speech and photo-reading engines into `public/`. |
| `npm test` | Runs the 50 automated tests |
| `npm run typecheck` | Checks TypeScript types |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |

The first time someone reads, the browser downloads the Whisper model from Hugging Face (about 80 MB) and caches it for next time.

**Options** (put them in a `.env` file):

| Variable | Use |
| --- | --- |
| `VITE_ASR_MODEL` | A different Whisper model, for example `Xenova/whisper-tiny.en` for slower Chromebooks |
| `VITE_ASR_SERVER_URL` | Send audio to your own Faster-Whisper server (`server/`) instead of running it in the browser |

**Deploy:** import the repository in Vercel as a single project. `vercel.json` sets the Vite preset, build command and output folder, and each push to `main` is then published. The optional speech server in `server/` is left out (`.vercelignore`) because the site runs without it. Because the site is only static files, any other static host works too.

**Run the validation analysis:** `python validation/analyze.py rater_a.csv rater_b.csv app_words.csv` (Python 3, no extra packages).

## Credits, tools and honest AI use

**Research and data**
- Hasbrouck, J. and Tindal, G. (2017), oral reading fluency norms, via [Reading Rockets](https://www.readingrockets.org/topics/fluency/articles/fluency-norms-chart-2017-update).
- Koenecke, A. et al. (2020), "Racial disparities in automated speech recognition," *PNAS*.
- National Assessment of Educational Progress, 2024 Reading results.

**Open-source tools**
- [Whisper](https://github.com/openai/whisper) speech model (OpenAI), run with [transformers.js](https://github.com/huggingface/transformers.js) and [ONNX Runtime Web](https://onnxruntime.ai/).
- [Tesseract.js](https://github.com/naptha/tesseract.js) for photo-to-text.
- [React](https://react.dev/), [Vite](https://vite.dev/), [Vitest](https://vitest.dev/), [React Router](https://reactrouter.com/).
- Fonts: [Baloo 2](https://fonts.google.com/specimen/Baloo+2) and [Poppins](https://fonts.google.com/specimen/Poppins) (SIL Open Font License), via Fontsource.

**AI use**

ConstructEd 2026 allows and encourages AI. I used **Claude Code** (Anthropic's AI coding assistant) as a coding and writing partner.

| I did | Claude Code helped with |
| --- | --- |
| Came up with the idea from tutoring kids at Learn to Be and Kumon | Researching statistics and reading-assessment practice |
| Decided who it is for and what it should do: fluency **and** understanding, dialect fairness, privacy | Writing the code for the app, scoring engine and tests |
| Made the product decisions: the name, putting listening and help first, adding your own text, growing the library to 100+ passages | Drafting the passages, the questions, the spec, and this README |
| Reviewed and merged every change | Testing in a headless browser and fixing bugs it found |
| Running the validation study with real readers and human scoring | Designing the website from a free web template |

Commits made with Claude Code are marked with a `Co-Authored-By: Claude` line, so the history shows exactly which changes it helped with.

## Repository map

Every file and what it does:

```
readsight/
├── index.html                    Page shell: title, description, icon
├── package.json                  Dependencies and scripts (dev, test, build)
├── vite.config.ts                Build settings; relative paths so it works on any static host
├── tsconfig.json                 TypeScript settings
├── .github/workflows/test.yml    Tests and builds the site on every push to main
├── docs/screenshots/             Images used in this README
│
├── scripts/
│   ├── copy-ort.mjs              Copies the ONNX Runtime (speech engine) into public/ort
│   └── copy-ocr.mjs              Copies Tesseract (photo reading) into public/ocr
│
├── server/                       Optional, for slow devices
│   ├── asr_server.py             FastAPI + Faster-Whisper; same output as the browser worker
│   └── requirements.txt          Python packages for the server
│
├── validation/
│   ├── README.md                 How to run the accuracy study with two human scorers
│   └── analyze.py                Kappa, WCPM error, Pearson r, F1, dialect false-error rate
│
└── src/
    ├── main.tsx                  Starts the app; loads fonts and styles
    ├── App.tsx                   Routes and the top navigation bar
    ├── styles.css                App-wide styles
    │
    ├── landing/                  The home page hero
    │   ├── GenreHero.tsx         Genre slider: wipe transition, autoplay, swipe, keyboard
    │   ├── slides.ts             The five genre slides: colors, passage, floating shapes
    │   ├── Icons.tsx             Hand-drawn SVG shapes (stars, leaves, notes, letters)
    │   └── landing.css           Hero and home page section styles
    │
    ├── pages/
    │   ├── Home.tsx              Home page: hero, how it works, groups, fairness, library
    │   ├── StudentJoin.tsx       Class code, class link, and nickname picker
    │   ├── ProfileMaker.tsx      Make a profile; change a character and spend stars
    │   ├── StudentHome.tsx       A student's page: level, next story, shelf, words, badges
    │   ├── ReadingSession.tsx    The reading: mic check, read, retell, questions, review, stars
    │   ├── TeacherHome.tsx       List of classes; create a class; demo class
    │   ├── ClassDashboard.tsx    Averages, weekly plan, students, words missed, understanding, passages
    │   ├── StudentDetail.tsx     One student: next steps, trends, words, passages, each reading
    │   ├── FamilyReport.tsx      Printable one-page note for families
    │   ├── Library.tsx           Browse passages by grade and genre; passage detail page
    │   ├── AddPassage.tsx        Add your own text by paste, file, or photo
    │   ├── Lab.tsx               Validation lab: batch-score recordings, export CSVs
    │   └── useStore.ts           Re-renders pages when saved data changes
    │
    ├── components/
    │   ├── Avatar.tsx            Draws a student's character from the pieces they picked
    │   ├── Charts.tsx            Line chart over time and share bars
    │   ├── Choice.tsx            Multiple-choice question and right-or-not-quite feedback
    │   ├── PassageView.tsx       Passage with each word colored by how it was read
    │   ├── WordCoach.tsx         Hear it, break it down, try it
    │   ├── Sparkline.tsx         Small words-per-minute trend line
    │   ├── ModelStatus.tsx       Speech model download progress
    │   └── useRecorder.ts        Microphone recording with a live loudness meter
    │
    ├── asr/                      Speech recognition
    │   ├── worker.ts             Whisper in a web worker (WebGPU, falls back to CPU)
    │   ├── asr.ts                Talks to the worker, or to the optional server
    │   └── audio.ts              Records the mic and converts to 16 kHz mono
    │
    ├── lib/                      The scoring engine and app logic
    │   ├── text.ts               Word cleanup, stems, edit distance, similarity
    │   ├── align.ts              Lines up speech with the passage; WCPM and error types
    │   ├── dialect.ts            10 dialect patterns that are not reading errors
    │   ├── phonics.ts            14 phonics skills, syllables, word chunks
    │   ├── comprehension.ts      Retell and question scoring; 0 to 4 level
    │   ├── benchmarks.ts         Hasbrouck & Tindal grade norms and goals
    │   ├── triage.ts             The four reader groups
    │   ├── guidance.ts           Next passage, student goals, adult plans, weekly plan
    │   ├── analytics.ts          Class and student summaries, averages, missed words
    │   ├── rewards.ts            Stars, levels, badges, weekly goal
    │   ├── avatar.ts             Character pieces and what they cost
    │   ├── dates.ts              Weeks and short dates
    │   ├── download.ts           Saves files; makes the spreadsheet
    │   ├── customPassages.ts     Saves your own passages; builds key ideas; grade estimate
    │   ├── ocr.ts                Reads text from a photo with Tesseract
    │   ├── speech.ts             Spoken instructions and feedback (text to speech)
    │   ├── store.ts              Local storage, class links, progress files
    │   ├── demo.ts               Demo class scored by the real engine
    │   ├── aiScoring.ts          Optional AI retell scoring (off by default)
    │   ├── engine.test.ts        Tests: alignment, dialect, phonics, comprehension
    │   ├── guidance.test.ts      Tests: library, guidance, custom passages
    │   └── progress.test.ts      Tests: questions, rewards, tracking, storage
    │
    └── data/
        ├── checks/               Multiple-choice questions and model answers, by grade
        ├── passages.ts           Passage type, genres, and the first core passages
        ├── morePassages.ts       More passages across grades and genres
        └── library/
            ├── build.ts          Short way to write a passage with key ideas and questions
            ├── grade1.ts …       New passages for each grade (grade1.ts to grade5.ts)
            └── index.ts          Combines the grade files into the library
```

## Provenance and disclosure

- **Passages and questions.** All 105 passages and their questions were written for Readsight. Folktales and fables are new retellings of traditional public-domain stories (Aesop, the Brothers Grimm, Hans Christian Andersen, Greek myths, and folk tales from India, West Africa and the United States). Biographies use well-documented public facts, and they were written with AI help, so check them before classroom use.
- **Statistics.** Every number in this README links to its source.
- **Grade norms** are published research (Hasbrouck & Tindal, 2017), not our own data.
- **Dialect rules** are based on published descriptions of African American English. They are a starting point, not a complete model of any dialect.
- **The validation results above are empty on purpose.** No numbers will be reported until the study is actually run.
- **Recordings.** Any child recordings for the validation study are collected only with written parent permission and are not stored in this repository.
- **Design.** The home page layout was adapted from a free web design template, with new copy, colors, artwork and interactions made for Readsight.
- **AI.** See [Credits, tools and honest AI use](#credits-tools-and-honest-ai-use).
