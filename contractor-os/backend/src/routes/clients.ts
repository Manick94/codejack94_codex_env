import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const clientsRouter = Router();

clientsRouter.get("/", async (_, res) => {
  const clients = await prisma.client.findMany({ include: { projects: true, quotations: true, payments: true } });
  res.json(clients);
});

clientsRouter.post("/", async (req, res) => {
  const client = await prisma.client.create({ data: req.body });
  res.status(201).json(client);
});
