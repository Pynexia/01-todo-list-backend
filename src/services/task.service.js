import mongoose from 'mongoose';
import { Task } from '../models/task.model.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegExp, pickDefined } from '../utils/helpers.js';

const WRITABLE_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

const SORT_MAP = Object.freeze({
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1, createdAt: -1 },
  title: { title: 1 },
  priority: { priority: 1, createdAt: -1 },
});

function buildFilter({ status, priority, search }) {
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  if (search) {
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [
      { title: mongoose.trusted({ $regex: pattern }) },
      { description: mongoose.trusted({ $regex: pattern }) },
    ];
  }

  return filter;
}

export async function listTasks(query) {
  const { page, limit, sort } = query;
  const filter = buildFilter(query);
  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(SORT_MAP[sort]).skip(skip).limit(limit).exec(),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    meta: {
      total,
      page,
      limit,
      pages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

export async function getTaskById(id) {
  const task = await Task.findById(id).exec();
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
}

export async function createTask(payload) {
  return Task.create(pickDefined(payload, WRITABLE_FIELDS));
}

export async function updateTask(id, payload) {
  const task = await getTaskById(id);
  const fields = pickDefined(payload, WRITABLE_FIELDS);

  for (const [key, value] of Object.entries(fields)) {
    task[key] = value;
  }

  await task.save();
  return task;
}

export async function updateTaskStatus(id, status) {
  const task = await getTaskById(id);
  if (task.status !== status) {
    task.status = status;
    await task.save();
  }
  return task;
}

export async function completeTask(id) {
  const task = await getTaskById(id);
  if (task.status !== 'completed') {
    task.status = 'completed';
    task.completedAt = new Date();
    await task.save();
  }
  return task;
}

export async function deleteTask(id) {
  const task = await Task.findByIdAndDelete(id).exec();
  if (!task) throw new ApiError(404, 'Task not found');
}
