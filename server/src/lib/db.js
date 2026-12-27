import mongoose from "mongoose";

let cached = global.__auramartDb;

if (!cached) {
  cached = global.__auramartDb = { conn: null, promise: null };
}

export async function connectDb() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        dbName: process.env.MONGODB_DB || "auramart",
        serverSelectionTimeoutMS: 12000,
        maxPoolSize: 8,
      })
      .then((m) => m.connection);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
