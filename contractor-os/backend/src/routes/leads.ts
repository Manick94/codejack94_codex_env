import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { aiService } from "../services/aiService.js";
import { emitAutomationEvent } from "../services/automationEngine.js";

export const leadsRouter = Router();

leadsRouter.get("/", async (_req, res, next) => {
  try {
    const leads = await prisma.lead.findMany({
      include: { activities: true },
      orderBy: { createdAt: "desc" }
    });
    res.json(leads);
  } catch (err) {
    next(err);
  }
});

leadsRouter.post("/", async (req, res, next) => {
  try {
    const { name, phone, projectType, location } = req.body;
    if (!name || !phone || !projectType) {
      return res.status(400).json({ message: "name, phone, and projectType are required." });
    }
    // Default location to "TBD" if not provided, since schema requires it
    const lead = await prisma.lead.create({
      data: {
        ...req.body,
        location: location || "TBD"
      }
    });
    res.status(201).json(lead);
  } catch (err) {
    next(err);
  }
});

leadsRouter.post("/:id/activities", async (req, res, next) => {
  try {
    const { type, note } = req.body;
    if (!type || !note) {
      return res.status(400).json({ message: "type and note are required." });
    }
    const activity = await prisma.leadActivity.create({
      data: { leadId: req.params.id, type, note }
    });
    const summary = await aiService.summarize(note);
    res.status(201).json({ activity, summary });
  } catch (err) {
    next(err);
  }
});

leadsRouter.post("/:id/site-visit", async (req, res, next) => {
  try {
    const lead = await prisma.lead.update({
      where: { id: req.params.id },
      data: { stage: "SITE_VISIT" }
    });
    await emitAutomationEvent({
      type: "LEAD_SITE_VISIT_SCHEDULED",
      payload: { leadId: lead.id, engineerId: req.body.engineerId }
    });
    res.json({ lead, message: "Site visit scheduled and task created." });
  } catch (err) {
    next(err);
  }
});
