# English Spelling Room

[![CI](https://github.com/MohamedAmineTB/Englis_Spelling-/actions/workflows/ci.yml/badge.svg)](https://github.com/MohamedAmineTB/Englis_Spelling-/actions/workflows/ci.yml)

**[Live site](https://mohamedaminetb.github.io/Englis_Spelling-/)**

<p align="center">
  <a href="https://github.com/MohamedAmineTB/Englis_Spelling-/raw/main/docs/demo.mp4">
    <img src="docs/demo-poster.jpg" alt="English Spelling Room: hear it, spell it right" width="300">
  </a>
  <br>
  <a href="https://github.com/MohamedAmineTB/Englis_Spelling-/raw/main/docs/demo.mp4"><b>▶ Watch the 40-second demo</b></a>
</p>

English Spelling Room is a spelling trainer for English learners preparing for exams such as IELTS.
You hear a word, type it, and the page marks your answer letter by letter, like a teacher's red pen.
It covers 7,000+ words in 22 topics, each with its Arabic translation, an English definition and an
example sentence.

## The problem

In IELTS Listening and Writing, a word that is misspelled is a wrong answer. Learners often know a
word when they hear it but cannot write it correctly, and most vocabulary apps test meaning, not
spelling. Arabic-speaking learners also need a quick way to check what a word means without leaving
the exercise.

## Features

- **22 topic books** (Education, Health, Environment, Technology, Housing and more), 7,000+ words.
- **Letter-by-letter correction**: missing, extra and wrong letters are marked in red.
- **Meaning on demand**: Arabic translation, English definition and an example sentence.
- **Tests of 10 words**, each asked 3 times in random order, with a mark at the end.
- **Voices**: British, American and other English voices, with adjustable speed.
- **Sentences too**: number words, "per cent" and UK/US spellings are accepted as equal.
- **Private by design**: marks and history stay on your own device. No account, no server.
- **Phone and desktop** layouts.

## Tech stack

Plain HTML, CSS and JavaScript, with no framework and no build step. Hosted on GitHub Pages.
Tests run on Node's built-in test runner. Optional recorded audio uses the ElevenLabs API.

## Architecture

```
index.html               page markup
src/css/style.css        styles (paper, ink and red-pen theme)
src/js/spelling.js       answer checking: normalisation, word equivalence, letter alignment
src/js/app.js            books, tests, voices, meanings and history
data/dict.json           Arabic translation, definition and example for every word
assets/favicon.svg       site icon
scripts/make-audio.mjs   optional: records one mp3 per word with ElevenLabs
tests/                   unit tests for the answer checking
docs/                    demo video
```

The answer checker aligns the typed word with the right one using edit distance, then marks each
letter as correct, missing, extra or wrong. Word lists and progress live in the browser
(`localStorage`); meanings load once from `data/dict.json`.

## Run locally

The page loads `data/dict.json` with `fetch`, so it needs a local web server:

```
npx serve .
```

or the Live Server extension in VS Code.

## Tests

```
npm test        # answer-checking unit tests
npm run check   # syntax check and dictionary validation
```

Both run on every push in GitHub Actions.

## Recorded audio (optional)

By default the site uses the voices built into the browser or phone. To use one consistent
recorded voice:

1. `cp .env.example .env` and add your ElevenLabs API key. `.env` is ignored by git.
2. `npm run audio` (Node 18+). It writes one mp3 per word to `audio/` and an
   `audio/manifest.json`. It skips words already done; add `-- --limit 300` to work in parts or
   `-- --dry` to only count.
3. Commit `audio/`. The site then offers the recorded voice first and falls back to the browser
   voice for any missing word.
