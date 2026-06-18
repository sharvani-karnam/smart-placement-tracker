import mongoose from 'mongoose';
import { setDbConnected } from './inMemoryDb.js';

export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn('⚠️ Warning: MONGODB_URI environment variable is missing.');
    console.warn('⚠️ Initializing Smart Placement Tracker in temporary local-memory development mode.');
    setDbConnected(false);
    return false;
  }
  
  try {
    await mongoose.connect(mongoUri);
    console.log('🚀 MongoDB Atlas connected successfully.');
    setDbConnected(true);
    return true;
  } catch (err) {
    console.warn('⚠️ Standard Connection Failed parsing MONGODB_URI:', err.message);
    console.warn('⚠️ Initializing Smart Placement Tracker in temporary local-memory development mode.');
    setDbConnected(false);
    return false;
  }
};
