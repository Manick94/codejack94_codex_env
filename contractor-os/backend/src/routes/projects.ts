import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { emitAutomationEvent } from "../services/automationEngine.js";
import { aiService } from "../services/aiService.js";

export const projectsRouter = Router();

projectsRouter.get("/", async (_req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      include: { milestones: true, client: true, engineer: true },
      orderBy: { createdAt: "desc" }
    });
    res.json(projects);
  } catch (err) {
    next(err);
  }
});

projectsRouter.post("/", async (req, res, next) => {
  try {
    const { name, clientId } = req.body;
    if (!name || !clientId) {
      return res.status(400).json({ message: "name and clientId are required." });
    }
    // Map frontend stage values to schema ProjectStage enum values
    const stageMap: Record<string, string> = {
      PLANNING: "DESIGN",
      DESIGN: "DESIGN",
      APPROVAL: "APPROVAL",
      EXECUTION: "INSTALLATION",
      INSTALLATION: "INSTALLATION",
      TESTING: "TESTING",
      COMPLETED: "COMPLETED",
      QUOTATION: "QUOTATION",
      PROCUREMENT: "PROCUREMENT",
    };
    const rawStage = req.body.stage || "DESIGN";
    const stage = stageMap[rawStage] ?? "DESIGN";
    const project = await prisma.project.create({
      data: { ...req.body, stage, engineerId: req.body.engineerId || undefined }
    });
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

projectsRouter.post("/:id/milestones", async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Milestone name is required." });
    }
    const milestone = await prisma.projectMilestone.create({
      data: { projectId: req.params.id, name, dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined }
    });
    res.status(201).json(milestone);
  } catch (err) {
    next(err);
  }
});

projectsRouter.post("/:id/milestones/:milestoneId/complete", async (req, res, next) => {
  try {
    const { milestone, amount, clientId } = req.body;
    if (!milestone || amount === undefined || !clientId) {
      return res.status(400).json({ message: "milestone, amount, and clientId are required." });
    }
    await prisma.projectMilestone.update({
      where: { id: req.params.milestoneId },
      data: { completedAt: new Date() }
    });
    await emitAutomationEvent({
      type: "PROJECT_MILESTONE_COMPLETED",
      payload: {
        projectId: req.params.id,
        milestone,
        amount: Number(amount),
        clientId
      }
    });
    const summary = await aiService.suggestNextAction(
      `Milestone "${milestone}" completed for project ${req.params.id}`
    );
    res.json({ message: "Milestone completed. Invoice automation triggered.", summary });
  } catch (err) {
    next(err);
  }
});
