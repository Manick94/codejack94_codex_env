import IORedis from "ioredis";

// Default to localhost for local dev; Docker Compose overrides via env
export const redisConnection = new IORedis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
    lazyConnect: true,          // Don't connect immediately — avoids startup crash if Redis is down
    enableOfflineQueue: false,  // Don't queue commands while disconnected
  }
);

redisConnection.on("error", (err) => {
  // Log but don't crash — automation queue degrades gracefully without Redis
  console.warn(`[REDIS] Connection error (automation queue disabled): ${err.message}`);
});
