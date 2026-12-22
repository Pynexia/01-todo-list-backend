import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTaskSchema,
  listTasksQuerySchema,
  taskIdParamsSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '../src/validators/task.validator.js';

test('createTaskSchema accepts a valid payload', () => {
  const result = createTaskSchema.parse({
    title: '  Finish backend assignment  ',
    description: 'Add validation and tests',
    priority: 'high',
    status: 'in_progress',
    dueDate: '2026-12-31T18:00:00.000Z',
  });

  assert.equal(result.title, 'Finish backend assignment');
  assert.equal(result.priority, 'high');
  assert.ok(result.dueDate instanceof Date);
});

test('createTaskSchema rejects invalid status', () => {
  const result = createTaskSchema.safeParse({ title: 'Task', status: 'done' });
  assert.equal(result.success, false);
});

test('createTaskSchema rejects whitespace-only titles and unknown fields', () => {
  assert.equal(createTaskSchema.safeParse({ title: '   ' }).success, false);
  assert.equal(createTaskSchema.safeParse({ title: 'Task', isAdmin: true }).success, false);
});

test('createTaskSchema rejects non-string title objects', () => {
  assert.equal(createTaskSchema.safeParse({ title: { $ne: '' } }).success, false);
});

test('updateTaskSchema requires at least one allowed field', () => {
  assert.equal(updateTaskSchema.safeParse({}).success, false);
  assert.equal(updateTaskSchema.safeParse({ completedAt: new Date() }).success, false);
  assert.equal(updateTaskSchema.safeParse({ priority: 'low' }).success, true);
});

test('taskIdParamsSchema only accepts 24 hex characters', () => {
  assert.equal(taskIdParamsSchema.safeParse({ id: '507f1f77bcf86cd799439011' }).success, true);
  assert.equal(taskIdParamsSchema.safeParse({ id: '../../etc/passwd' }).success, false);
  assert.equal(taskIdParamsSchema.safeParse({ id: '507f1f77bcf86cd799439011', extra: 'x' }).success, false);
});

test('updateTaskStatusSchema validates status values', () => {
  assert.equal(updateTaskStatusSchema.safeParse({ status: 'completed' }).success, true);
  assert.equal(updateTaskStatusSchema.safeParse({ status: 'archived' }).success, false);
});

test('listTasksQuerySchema applies safe pagination defaults and bounds', () => {
  const defaults = listTasksQuerySchema.parse({});
  assert.deepEqual(defaults, { page: 1, limit: 20, sort: 'newest' });

  assert.equal(listTasksQuerySchema.safeParse({ limit: '101' }).success, false);
  assert.equal(listTasksQuerySchema.safeParse({ page: '0' }).success, false);
  assert.equal(listTasksQuerySchema.safeParse({ status: 'pending', unknown: 'x' }).success, false);
});
