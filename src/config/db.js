import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    console.log("⚠️  The server will continue running but database operations will fail.");
    console.log("⚠️  Please check your MONGO_URI in .env file.");
    // Don't exit process - allow server to run for API testing
  }
};

export default connectDB;
