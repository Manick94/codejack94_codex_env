import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { emitAutomationEvent } from "../services/automationEngine.js";
import { aiService } from "../services/aiService.js";

export const projectsRouter = Router();

projectsRouter.get("/", async (_, res) => {
  const projects = await prisma.project.findMany({ include: { milestones: true, client: true, engineer: true } });
  res.json(projects);
});

projectsRouter.post("/", async (req, res) => {
  const project = await prisma.project.create({ data: req.body });
  res.status(201).json(project);
});

projectsRouter.post("/:id/milestones", async (req, res) => {
  const milestone = await prisma.projectMilestone.create({
    data: { projectId: req.params.id, name: req.body.name, dueDate: req.body.dueDate }
  });
  res.status(201).json(milestone);
});

projectsRouter.post("/:id/milestones/:milestoneId/complete", async (req, res) => {
  await prisma.projectMilestone.update({ where: { id: req.params.milestoneId }, data: { completedAt: new Date() } });
  await emitAutomationEvent({
    type: "PROJECT_MILESTONE_COMPLETED",
    payload: { projectId: req.params.id, milestone: req.body.milestone, amount: req.body.amount, clientId: req.body.clientId }
  });
  const summary = await aiService.suggestNextAction(`Milestone ${req.body.milestone} completed for project ${req.params.id}`);
  res.json({ message: "Milestone completed. Invoice automation triggered.", summary });
});
