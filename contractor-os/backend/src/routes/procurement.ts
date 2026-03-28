import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const procurementRouter = Router();

procurementRouter.get("/vendors", async (_req, res, next) => {
  try {
    res.json(await prisma.vendor.findMany({ orderBy: { name: "asc" } }));
  } catch (err) {
    next(err);
  }
});

procurementRouter.post("/vendors", async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Vendor name is required." });
    }
    res.status(201).json(await prisma.vendor.create({ data: req.body }));
  } catch (err) {
    next(err);
  }
});

procurementRouter.get("/purchase-orders", async (_req, res, next) => {
  try {
    res.json(await prisma.purchaseOrder.findMany({ include: { vendor: true }, orderBy: { createdAt: "desc" } }));
  } catch (err) {
    next(err);
  }
});

procurementRouter.post("/purchase-orders", async (req, res, next) => {
  try {
    const { vendorId, description, amount } = req.body;
    if (!vendorId) {
      return res.status(400).json({ message: "vendorId is required." });
    }
    // Accept either description or items as the description field
    const desc = description || req.body.items || "Purchase Order";
    const amt = Number(amount) || 0;
    res.status(201).json(
      await prisma.purchaseOrder.create({
        data: {
          vendorId,
          description: desc,
          amount: amt,
          status: "CREATED"
        }
      })
    );
  } catch (err) {
    next(err);
  }
});
