import { z } from 'zod';
import { TASK_PRIORITIES, TASK_SORTS, TASK_STATUSES } from '../utils/constants.js';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid task id');

const dueDateSchema = z
  .union([z.null(), z.string().datetime({ offset: true, message: 'dueDate must be an ISO-8601 datetime with timezone' })])
  .transform((value) => (value === null ? null : new Date(value)));

const titleSchema = z
  .string({ required_error: 'Title is required', invalid_type_error: 'Title must be a string' })
  .trim()
  .min(1, 'Title cannot be empty')
  .max(120, 'Title cannot exceed 120 characters');

const descriptionSchema = z
  .string({ invalid_type_error: 'Description must be a string' })
  .trim()
  .max(1000, 'Description cannot exceed 1000 characters');

const statusSchema = z.enum([...TASK_STATUSES], {
  errorMap: () => ({ message: `Status must be one of: ${TASK_STATUSES.join(', ')}` }),
});

const prioritySchema = z.enum([...TASK_PRIORITIES], {
  errorMap: () => ({ message: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}` }),
});

export const taskIdParamsSchema = z.object({ id: objectId }).strict();

export const createTaskSchema = z
  .object({
    title: titleSchema,
    description: descriptionSchema.optional(),
    status: statusSchema.optional(),
    priority: prioritySchema.optional(),
    dueDate: dueDateSchema.optional(),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    status: statusSchema.optional(),
    priority: prioritySchema.optional(),
    dueDate: dueDateSchema.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, { message: 'At least one field must be provided' });

export const updateTaskStatusSchema = z.object({ status: statusSchema }).strict();

export const listTasksQuerySchema = z
  .object({
    status: statusSchema.optional(),
    priority: prioritySchema.optional(),
    search: z.string().trim().min(1).max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    sort: z
      .enum([...TASK_SORTS], { errorMap: () => ({ message: `Sort must be one of: ${TASK_SORTS.join(', ')}` }) })
      .default('newest'),
  })
  .strict();
