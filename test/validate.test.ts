import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chatCompletionsUrl } from '../src/ai/settings.ts';
import { dateText, minutesText, nclc } from '../src/domain/format.ts';
import { reviewPrompt } from '../src/domain/prompt.ts';
import type { TextRecord, WritingTask } from '../src/domain/types.ts';
import { extractJson, parseReviews, parseTexts, ValidationError } from '../src/domain/validate.ts';

const meta = { today: '2026-01-05', reviewer: null };
const record: TextRecord = {
  id: 'w-1-1',
  sessionId: 'w-1',
  taskId: 'a',
  type: 'T1',
  mode: 'single',
  startedAt: '2026-01-05T10:00:00.000Z',
  finishedAt: '2026-01-05T10:09:00.000Z',
  limitSeconds: 600,
  timedOut: false,
  spentSeconds: 540,
  recommendedSeconds: 600,
  words: 3,
  text: 'Bonjour à tous',
  review: null,
};
const problems = (fn: () => unknown): string[] => {
  try {
    fn();
  } catch (error) {
    if (error instanceof ValidationError) return error.problems;
    throw error;
  }
  return [];
};

test('JSON is found in a chat answer', () => {
  assert.deepEqual(extractJson('Voici :\n```json\n{"a":1}\n```\nBon courage !'), { a: 1 });
  assert.deepEqual(extractJson('Résultat : {"a":1} fin'), { a: 1 });
  assert.deepEqual(extractJson('[{"a":1}]'), [{ a: 1 }]);
  assert.throws(() => extractJson('pas de JSON'), ValidationError);
});

test('a review is normalized', () => {
  const [patch] = parseReviews(
    { reviews: [{ textId: 'w-1-1', score: 11, note: ' Bien. ', errors: [{ kind: 'Grammaire', wrong: 'a', right: 'b', rule: 'r' }, { wrong: 'c' }] }] },
    ['w-1-1'],
    meta,
  );
  assert.deepEqual(patch.review, {
    reviewedAt: '2026-01-05',
    score: 11,
    note: 'Bien.',
    errors: [
      { kind: 'grammaire', wrong: 'a', right: 'b', rule: 'r' },
      { kind: null, wrong: 'c', right: '', rule: '' },
    ],
    reviewer: null,
  });
});

test('a bare array and a single review are accepted', () => {
  assert.equal(parseReviews([{ textId: 'w-1-1', score: 5 }], ['w-1-1'], meta).length, 1);
  assert.equal(parseReviews({ textId: 'w-1-1', score: null }, ['w-1-1'], meta)[0].review.score, null);
});

test('a bad review is rejected as a whole, with every problem listed', () => {
  const raw = {
    reviews: [
      { textId: 'w-1-1', score: 25 },
      { textId: 'nope', score: 3 },
      { textId: 'w-1-2', score: 3, errors: [{ right: 'x' }] },
    ],
  };
  assert.equal(problems(() => parseReviews(raw, ['w-1-1', 'w-1-2'], meta)).length, 3);
  assert.equal(problems(() => parseReviews({ reviews: [] }, [], meta)).length, 1);
  assert.equal(problems(() => parseReviews('texte', [], meta)).length, 1);
});

test('saved texts are read back, invalid ones are skipped', () => {
  const { texts, problems } = parseTexts({ version: 1, texts: [{ ...record, words: 99 }, { ...record }, { id: 'x y' }, 'nope'] });
  assert.equal(texts.length, 1);
  assert.equal(texts[0].words, 3);
  assert.equal(problems.length > 2, true);
  assert.deepEqual(parseTexts([record]).texts, [record]);
  assert.equal(parseTexts([{ ...record, limitSeconds: null }]).texts[0].limitSeconds, null);
});

test('the review request names every text and its limits', () => {
  const task: WritingTask = {
    id: 'a',
    type: 'T1',
    title: 'Invitation',
    prompt: 'Écrivez un message.',
    documents: [],
    minWords: 60,
    maxWords: 120,
    minutes: 10,
  };
  const prompt = reviewPrompt([record], [task]);
  assert.match(prompt, /textId: w-1-1 · Tâche 1/);
  assert.match(prompt, /Limite : 60–120 mots\. Écrit : 3\. Temps passé : 9 min pour 10 min conseillées\./);
  assert.match(prompt, /Bonjour à tous/);
});

test('the score maps to the official NCLC levels', () => {
  assert.deepEqual([3, 4, 6, 7, 9, 10, 11, 12, 14, 16, 20].map(nclc), [null, 4, 5, 6, 6, 7, 7, 8, 9, 10, 10]);
});

test('a model answer cannot set the review date or the reviewer', () => {
  const [patch] = parseReviews({ textId: 'w-1-1', score: 5, reviewedAt: '2020-01-01', reviewer: 'someone' }, ['w-1-1'], {
    today: '2026-01-05',
    reviewer: 'model-x',
  });
  assert.equal(patch.review.reviewedAt, '2026-01-05');
  assert.equal(patch.review.reviewer, 'model-x');
});

test('an export keeps its review date, unless the date is impossible', () => {
  const review = { score: 5, note: '', errors: [], reviewer: 'model-x' };
  const read = (reviewedAt: string) => parseTexts([{ ...record, review: { ...review, reviewedAt } }]).texts[0].review;
  assert.equal(read('2026-01-07')?.reviewedAt, '2026-01-07');
  assert.equal(read('2026-01-07')?.reviewer, 'model-x');
  assert.equal(read('2026-13-45')?.reviewedAt, '2026-01-05');
});

test('numbers that JSON cannot store are rejected', () => {
  assert.equal(parseTexts([{ ...record, limitSeconds: Number.POSITIVE_INFINITY }]).texts.length, 0);
  assert.equal(problems(() => parseReviews({ textId: 'w-1-1', score: Number.NaN }, ['w-1-1'], meta)).length, 1);
});

test('dates and durations are written out', () => {
  assert.equal(dateText('2026-01-05'), '5 janvier 2026');
  assert.deepEqual([12, 45, 60, 540].map(minutesText), ['12 s', '45 s', '1 min', '9 min']);
});

test('the API address must be absolute and encrypted, except on this machine', () => {
  assert.equal(chatCompletionsUrl('https://api.openai.com/v1/'), 'https://api.openai.com/v1/chat/completions');
  assert.equal(chatCompletionsUrl(' http://localhost:11434/v1 '), 'http://localhost:11434/v1/chat/completions');
  for (const bad of ['', 'api.openai.com/v1', '/v1', 'http://example.com/v1', 'javascript:alert(1)']) assert.equal(chatCompletionsUrl(bad), null, bad);
});
