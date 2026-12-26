import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('sanitizeFilter', false); // filters are built server-side from coerced strings
export const connectDB = () => mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
