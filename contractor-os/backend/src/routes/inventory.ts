import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const inventoryRouter = Router();

inventoryRouter.get("/", async (_, res) => {
  const items = await prisma.inventoryItem.findMany();
  res.json(items);
});

inventoryRouter.post("/", async (req, res) => {
  const item = await prisma.inventoryItem.create({ data: req.body });
  res.status(201).json(item);
});

inventoryRouter.post("/stock-in", async (req, res) => {
  const tx = await prisma.inventoryTransaction.create({
    data: { inventoryItemId: req.body.inventoryItemId, quantity: req.body.quantity, type: "STOCK_IN", note: req.body.note }
  });
  await prisma.inventoryItem.update({ where: { id: req.body.inventoryItemId }, data: { quantity: { increment: req.body.quantity } } });
  res.status(201).json(tx);
});

inventoryRouter.post("/stock-out", async (req, res) => {
  const tx = await prisma.inventoryTransaction.create({
    data: {
      inventoryItemId: req.body.inventoryItemId,
      quantity: req.body.quantity,
      type: "STOCK_OUT",
      projectId: req.body.projectId,
      note: req.body.note
    }
  });
  await prisma.inventoryItem.update({ where: { id: req.body.inventoryItemId }, data: { quantity: { decrement: req.body.quantity } } });
  res.status(201).json(tx);
});
