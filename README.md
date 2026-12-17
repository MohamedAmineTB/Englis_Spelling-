# English Spelling Room

A spelling trainer for English learners. You hear a word, type it, and the page marks your answer letter by letter, like a teacher's red pen. Built for IELTS listening and writing practice.

**Live site:** https://mohamedaminetb.github.io/Englis_Spelling-/
**Demo video (40 s):** https://mohamedaminetb.github.io/Englis_Spelling-/docs/demo.mp4

## Features

- 22 topic books (Education, Health, Environment, Technology and more) with 7,602 words.
- Letter-by-letter correction, then the word's Arabic translation, English definition and an example sentence.
- Tests of 10 words, each asked 3 times in random order, with a score at the end.
- British, American and other voices, with adjustable speed.
- Marks and history saved on your own device. No account, no server, no tracking.
- Works on phone and desktop.

## Project structure

```
index.html              page markup
css/style.css           styles (paper, ink and red-pen theme)
js/app.js               app logic: books, tests, correction, voices, history
dict.json               Arabic, definition and example for every word
scripts/make-audio.mjs  optional: records one mp3 per word with ElevenLabs
docs/demo.mp4           demo video
```

## Run locally

The page loads `dict.json` with `fetch`, so it needs a local web server (opening the file directly blocks it):

```
npx serve .
```

or use the Live Server extension in VS Code.

## Recorded audio (optional)

By default the site uses the voices built into the browser or phone. To use one consistent recorded voice:

1. `cp .env.example .env` and add your ElevenLabs API key. `.env` is ignored by git.
2. `node scripts/make-audio.mjs` (Node 18+). It writes one mp3 per word to `audio/` and an `audio/manifest.json`. It skips words already done; use `--limit 300` to work in parts or `--dry` to only count.
3. Commit `audio/`. The site then offers the recorded voice first and falls back to the browser voice for any missing word.

Recording all words uses about 70,000 ElevenLabs characters.

## Deploy

Hosted on GitHub Pages from the `main` branch, root folder. Any static host works.
