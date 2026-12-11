import mongoose from "mongoose";

function getTestMongoUri(): string {
  const baseUri =
    process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/event_ticket_booking_test";
  const workerId =
    process.env.VITEST_WORKER_ID ?? process.env.VITEST_POOL_ID ?? "default";

  const parsed = new URL(baseUri);
  const baseDbName =
    parsed.pathname && parsed.pathname !== "/"
      ? parsed.pathname.replace(/^\/+/, "")
      : "event_ticket_booking_test";

  parsed.pathname = `/${baseDbName}_w${workerId}`;
  return parsed.toString();
}

export async function connectTestDb(): Promise<void> {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(getTestMongoUri());
  }
}

export async function resetTestDb(): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    await connectTestDb();
  }

  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
}

export async function disconnectTestDb(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}