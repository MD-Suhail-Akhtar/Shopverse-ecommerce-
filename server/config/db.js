import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error(
      'Make sure MongoDB is running. You can:\n' +
      '  1. Start local MongoDB:  mongod\n' +
      '  2. Use MongoDB Atlas:    Update MONGODB_URI in server/.env\n' +
      '  3. Use Docker:           docker run -d -p 27017:27017 mongo'
    );
    process.exit(1);
  }
};
