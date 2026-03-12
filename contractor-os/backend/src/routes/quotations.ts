import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { aiService } from "../services/aiService.js";
import { emitAutomationEvent } from "../services/automationEngine.js";

export const quotationsRouter = Router();

quotationsRouter.get("/", async (_, res) => {
  const quotations = await prisma.quotation.findMany({ include: { items: true, client: true } });
  res.json(quotations);
});

quotationsRouter.post("/", async (req, res) => {
  const items = req.body.items || [];
  const subtotal = items.reduce((sum: number, i: any) => sum + i.quantity * i.rate, 0);
  const gstPercent = req.body.gstPercent ?? 18;
  const grandTotal = subtotal + subtotal * (gstPercent / 100);

  const quotation = await prisma.quotation.create({
    data: {
      clientId: req.body.clientId,
      projectName: req.body.projectName,
      gstPercent,
      subtotal,
      grandTotal,
      items: { create: items.map((i: any) => ({ ...i, amount: i.quantity * i.rate })) }
    },
    include: { items: true }
  });

  res.status(201).json(quotation);
});

quotationsRouter.post("/ai-boq", async (req, res) => {
  const draft = await aiService.generateBOQDraft(req.body.projectType);
  res.json(draft);
});

quotationsRouter.post("/:id/approve", async (req, res) => {
  const quotation = await prisma.quotation.update({ where: { id: req.params.id }, data: { status: "APPROVED", approvedAt: new Date() } });
  await emitAutomationEvent({ type: "QUOTATION_APPROVED", payload: { quotationId: quotation.id } });
  res.json({ quotation, message: "Project creation triggered." });
});
