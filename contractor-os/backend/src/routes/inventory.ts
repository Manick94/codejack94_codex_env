import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const inventoryRouter = Router();

inventoryRouter.get("/", async (_req, res, next) => {
  try {
    const items = await prisma.inventoryItem.findMany();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post("/", async (req, res, next) => {
  try {
    const { name, sku, unit } = req.body;
    if (!name || !sku || !unit) {
      return res.status(400).json({ message: "name, sku, and unit are required." });
    }
    const item = await prisma.inventoryItem.create({ data: req.body });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post("/stock-in", async (req, res, next) => {
  try {
    const { inventoryItemId, quantity, note } = req.body;
    if (!inventoryItemId || !quantity) {
      return res.status(400).json({ message: "inventoryItemId and quantity are required." });
    }
    const qty = Number(quantity);
    if (qty <= 0) {
      return res.status(400).json({ message: "quantity must be greater than zero." });
    }

    // Atomic: record transaction + update stock in a single DB transaction
    const [tx] = await prisma.$transaction([
      prisma.inventoryTransaction.create({
        data: { inventoryItemId, quantity: qty, type: "STOCK_IN", note }
      }),
      prisma.inventoryItem.update({
        where: { id: inventoryItemId },
        data: { quantity: { increment: qty } }
      })
    ]);

    res.status(201).json(tx);
  } catch (err) {
    next(err);
  }
});

inventoryRouter.post("/stock-out", async (req, res, next) => {
  try {
    const { inventoryItemId, quantity, projectId, note } = req.body;
    if (!inventoryItemId || !quantity) {
      return res.status(400).json({ message: "inventoryItemId and quantity are required." });
    }
    const qty = Number(quantity);
    if (qty <= 0) {
      return res.status(400).json({ message: "quantity must be greater than zero." });
    }

    // Guard: check sufficient stock before decrementing
    const item = await prisma.inventoryItem.findUnique({ where: { id: inventoryItemId } });
    if (!item) {
      return res.status(404).json({ message: "Inventory item not found." });
    }
    if (item.quantity < qty) {
      return res.status(422).json({
        message: `Insufficient stock. Available: ${item.quantity} ${item.unit}, requested: ${qty}.`
      });
    }

    // Atomic: record transaction + decrement stock in a single DB transaction
    const [tx] = await prisma.$transaction([
      prisma.inventoryTransaction.create({
        data: { inventoryItemId, quantity: qty, type: "STOCK_OUT", projectId, note }
      }),
      prisma.inventoryItem.update({
        where: { id: inventoryItemId },
        data: { quantity: { decrement: qty } }
      })
    ]);

    res.status(201).json(tx);
  } catch (err) {
    next(err);
  }
});
