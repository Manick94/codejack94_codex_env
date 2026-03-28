import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const clientsRouter = Router();

clientsRouter.get("/", async (_req, res, next) => {
  try {
    const clients = await prisma.client.findMany({
      include: { projects: true, quotations: true, payments: true }
    });
    res.json(clients);
  } catch (err) {
    next(err);
  }
});

clientsRouter.post("/", async (req, res, next) => {
  try {
    const { companyName, contactPerson, phone } = req.body;
    if (!companyName || !contactPerson || !phone) {
      return res.status(400).json({ message: "companyName, contactPerson, and phone are required." });
    }
    const client = await prisma.client.create({ data: req.body });
    res.status(201).json(client);
  } catch (err) {
    next(err);
  }
});
