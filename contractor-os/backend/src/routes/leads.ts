import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { aiService } from "../services/aiService.js";
import { emitAutomationEvent } from "../services/automationEngine.js";

export const leadsRouter = Router();

leadsRouter.get("/", async (_, res) => {
  const leads = await prisma.lead.findMany({ include: { activities: true } });
  res.json(leads);
});

leadsRouter.post("/", async (req, res) => {
  const lead = await prisma.lead.create({ data: req.body });
  res.status(201).json(lead);
});

leadsRouter.post("/:id/activities", async (req, res) => {
  const activity = await prisma.leadActivity.create({
    data: { leadId: req.params.id, type: req.body.type, note: req.body.note }
  });
  const summary = await aiService.summarize(req.body.note);
  res.status(201).json({ activity, summary });
});

leadsRouter.post("/:id/site-visit", async (req, res) => {
  const lead = await prisma.lead.update({ where: { id: req.params.id }, data: { stage: "SITE_VISIT" } });
  await emitAutomationEvent({ type: "LEAD_SITE_VISIT_SCHEDULED", payload: { leadId: lead.id, engineerId: req.body.engineerId } });
  res.json({ lead, message: "Site visit scheduled and task created." });
});
