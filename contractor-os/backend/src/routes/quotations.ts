import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { aiService } from "../services/aiService.js";
import { emitAutomationEvent } from "../services/automationEngine.js";

export const quotationsRouter = Router();

quotationsRouter.get("/", async (_req, res, next) => {
  try {
    const quotations = await prisma.quotation.findMany({ include: { items: true, client: true } });
    res.json(quotations);
  } catch (err) {
    next(err);
  }
});

quotationsRouter.post("/", async (req, res, next) => {
  try {
    const { clientId, projectName, items, gstPercent } = req.body;
    if (!clientId || !projectName) {
      return res.status(400).json({ message: "clientId and projectName are required." });
    }

    const lineItems: Array<{ quantity: number; rate: number; [key: string]: unknown }> = Array.isArray(items)
      ? items
      : [];

    const subtotal = lineItems.reduce(
      (sum, i) => sum + Number(i.quantity || 0) * Number(i.rate || 0),
      0
    );
    const gst = Number(gstPercent ?? 18);
    const grandTotal = subtotal + subtotal * (gst / 100);

    const quotation = await prisma.quotation.create({
      data: {
        clientId,
        projectName,
        gstPercent: gst,
        subtotal,
        grandTotal,
        items: {
          create: lineItems.map((i) => ({
            ...i,
            quantity: Number(i.quantity),
            rate: Number(i.rate),
            amount: Number(i.quantity) * Number(i.rate)
          }))
        }
      },
      include: { items: true }
    });

    res.status(201).json(quotation);
  } catch (err) {
    next(err);
  }
});

quotationsRouter.post("/ai-boq", async (req, res, next) => {
  try {
    const { projectType } = req.body;
    if (!projectType) {
      return res.status(400).json({ message: "projectType is required." });
    }
    const draft = await aiService.generateBOQDraft(projectType);
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

quotationsRouter.post("/:id/approve", async (req, res, next) => {
  try {
    const quotation = await prisma.quotation.update({
      where: { id: req.params.id },
      data: { status: "APPROVED", approvedAt: new Date() }
    });
    await emitAutomationEvent({
      type: "QUOTATION_APPROVED",
      payload: { quotationId: quotation.id }
    });
    res.json({ quotation, message: "Quotation approved. Project creation triggered." });
  } catch (err) {
    next(err);
  }
});
