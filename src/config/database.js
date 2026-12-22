import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);
mongoose.set('sanitizeFilter', true);

export async function connectDatabase() {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
    autoIndex: true,
  });
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export function databaseState() {
  return mongoose.connection.readyState;
}
