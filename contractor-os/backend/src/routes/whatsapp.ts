import { Router } from "express";
import { sendWhatsAppMessage } from "../services/whatsappService.js";

export const whatsappRouter = Router();

whatsappRouter.post("/send", async (req, res) => {
  res.json(await sendWhatsAppMessage(req.body.phone, req.body.message));
});
