import * as taskService from '../services/task.service.js';
import { toTaskListView, toTaskView } from '../views/task.view.js';

export async function listTasks(req, res) {
  const { tasks, meta } = await taskService.listTasks(req.validated.query);
  res.status(200).json({ success: true, data: toTaskListView(tasks), meta });
}

export async function getTask(req, res) {
  const task = await taskService.getTaskById(req.validated.params.id);
  res.status(200).json({ success: true, data: toTaskView(task) });
}

export async function createTask(req, res) {
  const task = await taskService.createTask(req.validated.body);
  res.status(201).json({ success: true, data: toTaskView(task) });
}

export async function updateTask(req, res) {
  const task = await taskService.updateTask(req.validated.params.id, req.validated.body);
  res.status(200).json({ success: true, data: toTaskView(task) });
}

export async function updateTaskStatus(req, res) {
  const task = await taskService.updateTaskStatus(req.validated.params.id, req.validated.body.status);
  res.status(200).json({ success: true, data: toTaskView(task) });
}

export async function completeTask(req, res) {
  const task = await taskService.completeTask(req.validated.params.id);
  res.status(200).json({ success: true, data: toTaskView(task) });
}

export async function deleteTask(req, res) {
  await taskService.deleteTask(req.validated.params.id);
  res.status(204).send();
}
