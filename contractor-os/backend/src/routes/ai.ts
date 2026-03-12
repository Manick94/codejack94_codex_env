import { Router } from "express";
import { aiService } from "../services/aiService.js";
import { parseDocument } from "../services/documentParser.js";

export const aiRouter = Router();

aiRouter.post("/summarize", async (req, res) => {
  res.json({ result: await aiService.summarize(req.body.text) });
});

aiRouter.post("/next-action", async (req, res) => {
  res.json({ result: await aiService.suggestNextAction(req.body.context) });
});

aiRouter.post("/parse-document", async (req, res) => {
  res.json(await parseDocument(req.body.fileUrl));
});
