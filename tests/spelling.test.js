const test = require('node:test');
const assert = require('node:assert/strict');
const { norm, toks, same, align } = require('../src/js/spelling.js');

const errors = (typed, word) => align(typed, word).filter(c => c.op !== 'ok');

test('exact answer has no errors', () => {
  assert.equal(errors('accommodate', 'accommodate').length, 0);
});

test('missing letters are marked as insertions', () => {
  const e = errors('acomodate', 'accommodate');
  assert.deepEqual(e.map(c => c.op), ['ins', 'ins']);
  assert.deepEqual(e.map(c => c.c).sort(), ['c', 'm']);
});

test('swapped letters count as two substitutions', () => {
  assert.equal(errors('recieve', 'receive').length, 2);
});

test('extra letter is marked as a deletion', () => {
  const e = errors('happpy', 'happy');
  assert.deepEqual(e.map(c => c.op), ['del']);
});

test('empty answer marks every letter as missing', () => {
  assert.ok(align('', 'cat').every(c => c.op === 'ins'));
});

test('case, spaces and curly apostrophes are ignored', () => {
  assert.equal(norm('  Don’t '), "don't");
  assert.ok(same('Receive', 'receive'));
});

test('sentences accept number words, per cent and UK/US spelling', () => {
  assert.ok(same('In 2015, the figure was sixty-five percent', 'In 2015 the figure was 65 per cent.'));
  assert.ok(same('city centres and behaviour', 'city centers and behavior'));
  assert.equal(toks('twenty one').join(' '), '21');
});

test('a wrong word in a sentence is not accepted', () => {
  assert.equal(same('the figure was 60 per cent', 'the figure was 65 per cent'), false);
});
