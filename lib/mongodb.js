import { MongoClient } from "mongodb";

// One MongoDB connection shared by BetterAuth (important on Vercel and in dev hot-reload).
const uri = process.env.MONGODB_URI;

if (!uri) {
  console.warn("MONGODB_URI is not set. Authentication will not work until you add it.");
}

const client = globalThis.__mongoClient || new MongoClient(uri || "mongodb://localhost:27017");

if (process.env.NODE_ENV !== "production") {
  globalThis.__mongoClient = client;
}

// The database name comes from the connection string (.../caterpro?...)
export const db = client.db();
export { client };
