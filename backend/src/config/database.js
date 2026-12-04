import mongoose from "mongoose";

let memoryServer = null;

export const connectDatabase = async () => {
  const useInMemory = process.env.USE_IN_MEMORY_DB === "true";
  let uri = process.env.MONGODB_URI;

  if (useInMemory) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log("Using in-memory MongoDB instance for local development/testing");
  }

  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }

  mongoose.set("strictQuery", true);

  const conn = await mongoose.connect(uri, {
    autoIndex: true,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export const disconnectDatabase = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
