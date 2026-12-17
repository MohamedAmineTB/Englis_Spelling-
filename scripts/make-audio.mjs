// Makes one mp3 per word with ElevenLabs and writes audio/manifest.json.
// Usage:  node scripts/make-audio.mjs            (all missing words)
//         node scripts/make-audio.mjs --limit 300 (only 300 new words, then stop)
//         node scripts/make-audio.mjs --dry       (count only, no API calls)
// Needs Node 18+. The key is read from .env (never commit it).
import fs from 'node:fs';

const env = Object.fromEntries(
  (fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8').split('\n') : [])
    .filter(l => l.includes('=') && !l.trim().startsWith('#'))
    .map(l => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
const get = (k, d) => process.env[k] || env[k] || d;
const KEY = get('ELEVENLABS_API_KEY');
const VOICE = get('ELEVENLABS_VOICE_ID', 'JBFqnCBsd6RMkjVDRZzb');
const VOICE_NAME = get('ELEVENLABS_VOICE_NAME', 'George');
const MODEL = get('ELEVENLABS_MODEL', 'eleven_flash_v2_5'); // cheapest model; clear enough for single words
const PARALLEL = +get('ELEVENLABS_PARALLEL', 3);
const arg = n => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null;
const dry = process.argv.includes('--dry'), limit = +(arg('--limit') || Infinity);

const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); // same rule as the page
const words = Object.keys(JSON.parse(fs.readFileSync('data/dict.json', 'utf8')));
fs.mkdirSync('audio', { recursive: true });
const todo = words.filter(w => !fs.existsSync(`audio/${slug(w)}.mp3`)).slice(0, limit);
console.log(`${words.length} words, ${words.length - todo.length} done, ${todo.length} to make${dry ? ' (dry run)' : ''}.`);
if (dry) process.exit(0);
if (!KEY) { console.error('Missing ELEVENLABS_API_KEY. Copy .env.example to .env and add your key.'); process.exit(1); }

async function make(w, tries = 5) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`, {
    method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: w, model_id: MODEL })
  });
  if (r.status === 429 && tries) { await new Promise(s => setTimeout(s, 2000 * (6 - tries))); return make(w, tries - 1); }
  if (!r.ok) throw new Error(`${w}: HTTP ${r.status} ${(await r.text()).slice(0, 160)}`);
  fs.writeFileSync(`audio/${slug(w)}.mp3`, Buffer.from(await r.arrayBuffer()));
}

let n = 0, stop = false;
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  while (todo.length && !stop) {
    const w = todo.shift();
    try { await make(w); if (++n % 50 === 0) console.log(`${n} made`); }
    catch (e) { console.error(e.message); if (/HTTP (401|402|403)/.test(e.message)) stop = true; }
  }
}));
const have = words.map(slug).filter(s => fs.existsSync(`audio/${s}.mp3`));
fs.writeFileSync('audio/manifest.json', JSON.stringify({ voice: VOICE_NAME, words: have }));
console.log(`Done. ${n} new files, ${have.length} words in audio/manifest.json.${stop ? ' Stopped early: check your key or credits.' : ''}`);
