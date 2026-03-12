import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const procurementRouter = Router();

procurementRouter.get("/vendors", async (_, res) => {
  res.json(await prisma.vendor.findMany());
});

procurementRouter.post("/vendors", async (req, res) => {
  res.status(201).json(await prisma.vendor.create({ data: req.body }));
});

procurementRouter.post("/purchase-orders", async (req, res) => {
  res.status(201).json(await prisma.purchaseOrder.create({ data: req.body }));
});
