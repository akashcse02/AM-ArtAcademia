import mongoose from 'mongoose';
import { config } from './config.js';

let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(config.mongoUri, { dbName: 'artverse' }).catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
}
