import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const tasksRouter = Router();

tasksRouter.get("/", async (_, res) => {
  res.json(await prisma.task.findMany({ include: { assignee: true, lead: true, project: true } }));
});

tasksRouter.post("/", async (req, res) => {
  res.status(201).json(await prisma.task.create({ data: req.body }));
});
