import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const connectTestDB = async () => {
  const uri = process.env.MONGODB_URI_TEST || process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce_test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
};

export const closeTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

export const clearCollections = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};
