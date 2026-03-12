import "dotenv/config";
import express from "express";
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

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_, res) => res.json({ ok: true }));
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

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  startAutomationWorker();
  console.log(`Backend running on port ${port}`);
});
