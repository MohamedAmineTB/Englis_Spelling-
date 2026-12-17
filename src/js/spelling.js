// Spelling comparison: text normalisation, UK/US and number-word equivalence, letter alignment.
const norm = s => s.normalize('NFC').trim().toLowerCase().replace(/[‘’]/g, "'");

const NUMW = {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const UKUS = w => w.length > 5 ? w.replace(/our(s?)$/, 'or$1').replace(/tre(s?)$/, 'ter$1').replace(/is(e|es|ed|ing|ation|ations)$/, 'iz$1').replace(/mme(s?)$/, 'm$1') : w;
function toksD(str){
  const out = [];
  for (const x of norm(str).replace(/%/g, ' percent').replace(/per cent/g, 'percent').replace(/[-–—\/]/g, ' ').split(/\s+/).map(y => y.replace(/[^a-z0-9']/g, '').replace(/^'+|'+$/g, '')).filter(Boolean)) {
    const n = NUMW[x], p = out[out.length - 1];
    if (n != null && n < 10 && p && p.tens) { p.v = String(+p.v + n); p.d += '-' + x; p.tens = false; continue; }
    out.push(n != null ? {v: String(n), d: x, tens: n >= 20 && n % 10 === 0} : {v: UKUS(x), d: x});
  }
  return out;
}
const toks = str => toksD(str).map(o => o.v);
const same = (a, b) => /\s/.test(b) ? toks(a).join(' ') === toks(b).join(' ') : norm(a) === norm(b);
console.assert(toks('In 2015 the figure for Germany was 65 per cent.').join(' ') === toks('In 2015, the figure for Germany was sixty-five percent').join(' ') && toks('city centres behaviour').join(' ') === toks('city centers behavior').join(' '), 'fair sentence marking');
// Levenshtein alignment: columns {op:'ok'|'sub'|'del'|'ins', t, c}
function align(typed, target){
  const a = Array.isArray(typed) ? typed : [...typed], b = Array.isArray(target) ? target : [...target], m = a.length, n = b.length, eq = (x, y) => x.toLowerCase() === y.toLowerCase();
  const d = Array.from({length:m+1}, (_, i) => Array.from({length:n+1}, (_, j) => i ? (j ? 0 : i) : j));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i-1][j-1] + (eq(a[i-1], b[j-1]) ? 0 : 1), d[i-1][j] + 1, d[i][j-1] + 1);
  const out = []; let i = m, j = n;
  while (i || j) {
    if (i && j && d[i][j] === d[i-1][j-1] + (eq(a[i-1], b[j-1]) ? 0 : 1)) { out.push({op: eq(a[i-1], b[j-1]) ? 'ok' : 'sub', t:a[i-1], c:b[j-1]}); i--; j--; }
    else if (i && d[i][j] === d[i-1][j] + 1) { out.push({op:'del', t:a[i-1], c:''}); i--; }
    else { out.push({op:'ins', t:'', c:b[j-1]}); j--; }
  }
  return out.reverse();
}
console.assert(align('recieve','receive').filter(x => x.op !== 'ok').length === 2, 'align swap');
console.assert(align('','cat').every(x => x.op === 'ins'), 'align empty');

if (typeof module !== 'undefined') module.exports = { norm, toks, same, align };
