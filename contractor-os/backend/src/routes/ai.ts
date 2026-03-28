import { Router } from "express";
import { aiService } from "../services/aiService.js";
import { parseDocument } from "../services/documentParser.js";

export const aiRouter = Router();

aiRouter.post("/summarize", async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ message: "text is required." });
    }
    res.json({ result: await aiService.summarize(text) });
  } catch (err) {
    next(err);
  }
});

aiRouter.post("/next-action", async (req, res, next) => {
  try {
    const { context } = req.body;
    if (!context) {
      return res.status(400).json({ message: "context is required." });
    }
    res.json({ result: await aiService.suggestNextAction(context) });
  } catch (err) {
    next(err);
  }
});

aiRouter.post("/parse-document", async (req, res, next) => {
  try {
    const { fileUrl } = req.body;
    if (!fileUrl) {
      return res.status(400).json({ message: "fileUrl is required." });
    }
    res.json(await parseDocument(fileUrl));
  } catch (err) {
    next(err);
  }
});
