import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const tasksRouter = Router();

// Map frontend display values → Prisma TaskStatus enum
const STATUS_MAP: Record<string, "TODO" | "IN_PROGRESS" | "DONE"> = {
  PENDING: "TODO",
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "DONE",
  DONE: "DONE",
  CANCELLED: "DONE",
};

tasksRouter.get("/", async (_req, res, next) => {
  try {
    res.json(
      await prisma.task.findMany({
        include: { assignee: true, lead: true, project: true },
        orderBy: { createdAt: "desc" }
      })
    );
  } catch (err) {
    next(err);
  }
});

tasksRouter.post("/", async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ message: "title is required." });
    }
    const rawStatus = req.body.status ?? "PENDING";
    const status = STATUS_MAP[rawStatus] ?? "TODO";

    res.status(201).json(
      await prisma.task.create({
        data: {
          ...req.body,
          status,
          leadId: req.body.leadId || undefined,
          projectId: req.body.projectId || undefined,
          assignedTo: req.body.assignedTo || undefined,
        }
      })
    );
  } catch (err) {
    next(err);
  }
});
