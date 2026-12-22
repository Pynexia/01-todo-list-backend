function toIso(value) {
  return value ? new Date(value).toISOString() : null;
}

export function toTaskView(task) {
  const source = typeof task.toJSON === 'function' ? task.toJSON() : task;
  return {
    id: String(source.id ?? source._id),
    title: source.title,
    description: source.description ?? '',
    status: source.status,
    priority: source.priority,
    dueDate: toIso(source.dueDate),
    completedAt: toIso(source.completedAt),
    createdAt: toIso(source.createdAt),
    updatedAt: toIso(source.updatedAt),
  };
}

export function toTaskListView(tasks) {
  return tasks.map(toTaskView);
}
