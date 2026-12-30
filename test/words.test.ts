import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { WritingTask } from '../src/domain/types.ts';
import { countWords, splitParts, wordStatus } from '../src/domain/words.ts';

const task = (over: Partial<WritingTask>): WritingTask => ({
  id: 't',
  type: 'T1',
  title: '',
  prompt: '',
  documents: [],
  minWords: 3,
  maxWords: 5,
  minutes: 10,
  ...over,
});

test('a word is anything between two spaces', () => {
  assert.equal(countWords('Un bon sujet'), 3);
  assert.equal(countWords("C'est-à-dire"), 1);
  assert.equal(countWords("  l'ami   d'hier\n\nest là ! "), 5);
  assert.equal(countWords(''), 0);
});

test('Tâche 3 splits at the first line break', () => {
  assert.deepEqual(splitParts('un deux\n\ntrois\nquatre'), ['un deux', '\n\ntrois\nquatre']);
  assert.deepEqual(splitParts('un seul bloc'), ['un seul bloc', '']);
});

test('word status follows the task limits', () => {
  assert.equal(wordStatus('un deux', task({})).state, 'under');
  assert.equal(wordStatus('un deux trois', task({})).state, 'ok');
  assert.equal(wordStatus('un deux trois quatre cinq six', task({})).state, 'over');
  assert.equal(wordStatus('un deux', task({})).parts, null);
  assert.deepEqual(wordStatus('un deux\ntrois', task({ type: 'T3' })).parts, [2, 1]);
});
