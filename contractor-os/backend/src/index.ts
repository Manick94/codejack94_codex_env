import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";
import { leadsRouter } from "./routes/leads.js";
import { clientsRouter } from "./routes/clients.js";
import { projectsRouter } from "./routes/projects.js";
import { quotationsRouter } from "./routes/quotations.js";
import { inventoryRouter } from "./routes/inventory.js";
import { procurementRouter } from "./routes/procurement.js";
import { invoicesRouter } from "./routes/invoices.js";
import { tasksRouter } from "./routes/tasks.js";
import { dashboardRouter } from "./routes/dashboard.js";
import { aiRouter } from "./routes/ai.js";
import { whatsappRouter } from "./routes/whatsapp.js";
import { startAutomationWorker } from "./workers/automationWorker.js";
import { prisma } from "./lib/prisma.js";
import { redisConnection } from "./lib/redis.js";

// ---------------------------------------------------------------------------
// Environment validation — fail fast before binding the port
// ---------------------------------------------------------------------------
const REQUIRED_ENV = ["DATABASE_URL", "JWT_SECRET"];
const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length > 0) {
  console.error(`[FATAL] Missing required environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

if (process.env.JWT_SECRET === "super-secret-jwt" || process.env.JWT_SECRET === "dev-secret") {
  console.warn("[WARN] JWT_SECRET is set to a weak default value. Change it before going to production.");
}

// ---------------------------------------------------------------------------
// App setup
// ---------------------------------------------------------------------------
const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
  : ["http://localhost:3000"];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, Postman, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));

// ---------------------------------------------------------------------------
// Request logger (lightweight, no external deps)
// ---------------------------------------------------------------------------
app.use((req: Request, _res: Response, next: NextFunction) => {
  const start = Date.now();
  _res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(`[HTTP] ${req.method} ${req.path} ${_res.statusCode} ${ms}ms`);
  });
  next();
});

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "connected", uptime: Math.floor(process.uptime()) });
  } catch {
    res.status(503).json({ ok: false, db: "disconnected" });
  }
});

app.use("/auth", authRouter);
app.use(requireAuth);
app.use("/leads", leadsRouter);
app.use("/clients", clientsRouter);
app.use("/projects", projectsRouter);
app.use("/quotations", quotationsRouter);
app.use("/inventory", inventoryRouter);
app.use("/procurement", procurementRouter);
app.use("/invoices", invoicesRouter);
app.use("/tasks", tasksRouter);
app.use("/dashboard", dashboardRouter);
app.use("/ai", aiRouter);
app.use("/whatsapp", whatsappRouter);

// ---------------------------------------------------------------------------
// Global error handler — catches next(err) from all route handlers
// ---------------------------------------------------------------------------
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(`[ERROR] ${err.message}`);
  const isDev = process.env.NODE_ENV !== "production";
  res.status(500).json({
    message: "An unexpected error occurred. Please try again.",
    ...(isDev && { detail: err.message })
  });
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------
const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => {
  console.log(`[INFO] ContractorOS backend running on port ${port} (NODE_ENV=${process.env.NODE_ENV || "development"})`);
  // Automation worker is optional — app runs without Redis for demo
  try {
    startAutomationWorker();
    console.log("[INFO] Automation worker started.");
  } catch (err) {
    console.warn("[WARN] Automation worker failed to start (Redis may be down):", (err as Error).message);
  }
});

// ---------------------------------------------------------------------------
// Graceful shutdown — ensures clean teardown for Docker / PM2
// ---------------------------------------------------------------------------
const shutdown = async (signal: string) => {
  console.log(`[INFO] ${signal} received — shutting down gracefully...`);
  server.close(async () => {
    try {
      await prisma.$disconnect();
      await redisConnection.quit();
      console.log("[INFO] Connections closed. Goodbye.");
    } catch (e) {
      console.error("[ERROR] Error during shutdown:", e);
    }
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error("[ERROR] Unhandled promise rejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("[ERROR] Uncaught exception:", err.message);
  shutdown("uncaughtException");
});
