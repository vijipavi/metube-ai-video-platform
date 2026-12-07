import mongoose from "mongoose";

/**
 * Connects to MongoDB using the MONGO_URI environment variable.
 * In production, exits if the database is unreachable.
 * In development, logs a warning so non-DB endpoints (e.g. Google Drive) stay available.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
    console.warn("Continuing in development mode without MongoDB (Auth routes require MongoDB).");
    return false;
  }
};

export default connectDB;
