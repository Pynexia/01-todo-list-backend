import { Router } from 'express';
import { createTask, deleteTask, getTask, listTasks, completeTask, updateTask, updateTaskStatus } from '../controllers/task.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createTaskSchema,
  listTasksQuerySchema,
  taskIdParamsSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '../validators/task.validator.js';

const router = Router();

router.get('/', validate({ query: listTasksQuerySchema }), asyncHandler(listTasks));
router.post('/', validate({ body: createTaskSchema }), asyncHandler(createTask));

router.get('/:id', validate({ params: taskIdParamsSchema }), asyncHandler(getTask));
router.patch(
  '/:id',
  validate({ params: taskIdParamsSchema, body: updateTaskSchema }),
  asyncHandler(updateTask),
);
router.patch(
  '/:id/status',
  validate({ params: taskIdParamsSchema, body: updateTaskStatusSchema }),
  asyncHandler(updateTaskStatus),
);
router.patch('/:id/complete', validate({ params: taskIdParamsSchema }), asyncHandler(completeTask));
router.delete('/:id', validate({ params: taskIdParamsSchema }), asyncHandler(deleteTask));

export default router;
