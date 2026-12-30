import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TASKS } from '../src/domain/bank.ts';
import { TASK_TYPES } from '../src/domain/types.ts';

const LIMITS = { T1: [60, 120], T2: [120, 150], T3: [120, 180] } as const;

test('every task in the bank is complete and within the official limits', () => {
  const ids = new Set<string>();
  for (const task of TASKS) {
    assert.match(task.id, /^[a-z0-9-]+$/, task.id);
    assert.equal(ids.has(task.id), false, `duplicate id ${task.id}`);
    ids.add(task.id);
    assert.ok(TASK_TYPES.includes(task.type), task.id);
    assert.ok(task.title.trim() && task.prompt.trim(), task.id);
    assert.deepEqual([task.minWords, task.maxWords], LIMITS[task.type], task.id);
    assert.ok(task.minutes > 0, task.id);
    assert.ok(Array.isArray(task.documents) && task.documents.every((d) => d.trim()), task.id);
    // Tâche 3 compares two opinions given as documents.
    if (task.type === 'T3') assert.equal(task.documents.length, 2, task.id);
  }
});

test('a full exam can be drawn', () => {
  for (const type of TASK_TYPES)
    assert.ok(
      TASKS.some((t) => t.type === type),
      type,
    );
});
