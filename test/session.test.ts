import assert from 'node:assert/strict';
import { test } from 'node:test';
import { endsAt, finishDraft, limitChoices, newDraft, pacing, pickTask, setText, spentSeconds, switchTask } from '../src/domain/session.ts';
import type { TextRecord, WritingTask } from '../src/domain/types.ts';

const task = (id: string, type: WritingTask['type'], minutes: number): WritingTask => ({
  id,
  type,
  title: id,
  prompt: 'p',
  documents: [],
  minWords: 1,
  maxWords: 9,
  minutes,
});
const exam = [task('a', 'T1', 10), task('b', 'T2', 20), task('c', 'T3', 30)];
const start = new Date('2026-01-05T10:00:00Z');
const at = (minutes: number) => start.getTime() + minutes * 60_000;

test('an exam lasts 60 minutes, a single task its recommended time', () => {
  assert.equal(newDraft('exam', exam, start).limitSeconds, 3600);
  assert.equal(newDraft('single', [exam[1]], start).limitSeconds, 1200);
  assert.equal(newDraft('single', [exam[0]], start, 900).limitSeconds, 900);
  assert.equal(newDraft('exam', exam, start, 900).limitSeconds, 3600);
});

test('without a limit the session never times out and keeps all the time spent', () => {
  const draft = newDraft('single', [exam[0]], start, null);
  assert.equal(endsAt(draft), Number.POSITIVE_INFINITY);
  const [record] = finishDraft(draft, exam, at(95), false);
  assert.deepEqual([record.limitSeconds, record.spentSeconds, record.finishedAt], [null, 5700, new Date(at(95)).toISOString()]);
});

test('time is booked on the task that was open', () => {
  let draft = newDraft('exam', exam, start);
  draft = switchTask(draft, 1, at(12));
  draft = switchTask(draft, 2, at(30));
  assert.deepEqual(spentSeconds(draft, at(45)), [720, 1080, 900]);
  assert.equal(switchTask(draft, 2, at(50)), draft);
});

test('finishing saves one text per task and stops counting at the limit', () => {
  let draft = setText(newDraft('exam', exam, start), 'Bonjour à tous');
  draft = switchTask(draft, 1, at(10));
  const records = finishDraft(draft, exam, at(75), true);
  assert.deepEqual(
    records.map((r) => [r.id.slice(-2), r.words, r.spentSeconds, r.recommendedSeconds, r.timedOut]),
    [
      ['-1', 3, 600, 600, true],
      ['-2', 0, 3000, 1200, true],
      ['-3', 0, 0, 1800, true],
    ],
  );
  assert.equal(Date.parse(records[0].finishedAt), endsAt(draft));
});

test('pacing reports the overrun and what the next tasks still need', () => {
  const draft = newDraft('exam', exam, start);
  assert.deepEqual(pacing(draft, exam, at(5)), { over: 0, untouched: [1, 2], needed: 3000 });
  assert.equal(pacing(draft, exam, at(14)).over, 240);
});

test('tasks written least often are picked first', () => {
  const written = (taskId: string) => ({ taskId }) as TextRecord;
  const bank = [task('a', 'T1', 10), task('b', 'T1', 10), task('c', 'T2', 20)];
  assert.equal(pickTask('T1', bank, [written('a')])?.id, 'b');
  assert.equal(pickTask('T1', bank, [written('a'), written('b')], () => 0.99)?.id, 'b');
  assert.equal(pickTask('T3', bank, []), undefined);
});

test('a single task offers its recommended time and longer ones, up to 30 minutes', () => {
  assert.deepEqual(exam.map(limitChoices), [[10, 15, 20, 30], [20, 25, 30], [30]]);
});
