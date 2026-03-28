import { Router } from "express";
import { sendWhatsAppMessage } from "../services/whatsappService.js";

export const whatsappRouter = Router();

whatsappRouter.post("/send", async (req, res, next) => {
  try {
    const { phone, message } = req.body;
    if (!phone || !message) {
      return res.status(400).json({ message: "phone and message are required." });
    }
    res.json(await sendWhatsAppMessage(phone, message));
  } catch (err) {
    next(err);
  }
});
