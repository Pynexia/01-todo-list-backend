import mongoose from 'mongoose';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants.js';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: { values: [...TASK_STATUSES], message: 'Invalid task status' },
      default: 'pending',
      index: true,
    },
    priority: {
      type: String,
      enum: { values: [...TASK_PRIORITIES], message: 'Invalid task priority' },
      default: 'medium',
      index: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: 'throw',
  },
);

taskSchema.index({ createdAt: -1 });
taskSchema.index({ status: 1, dueDate: 1 });

taskSchema.pre('validate', function syncCompletedAt() {
  if (this.status === 'completed') {
    if (!this.completedAt) this.completedAt = new Date();
  } else {
    this.completedAt = null;
  }
});

export const Task = mongoose.models.Task || mongoose.model('Task', taskSchema);
