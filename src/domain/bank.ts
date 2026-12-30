import raw from '../data/tasks.json' with { type: 'json' };
import type { WritingTask } from './types.ts';

/** The task bank. Its shape is checked by `test/bank.test.ts`. */
export const TASKS = raw as WritingTask[];

export const taskById = (id: string): WritingTask | undefined => TASKS.find((t) => t.id === id);
