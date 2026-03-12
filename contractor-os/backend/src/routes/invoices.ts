import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const invoicesRouter = Router();

invoicesRouter.get("/", async (_, res) => {
  const invoices = await prisma.invoice.findMany({ include: { client: true, project: true, payments: true } });
  res.json(invoices);
});

invoicesRouter.post("/", async (req, res) => {
  const gstPercent = req.body.gstPercent ?? 18;
  const totalAmount = req.body.amount + req.body.amount * (gstPercent / 100);
  const invoice = await prisma.invoice.create({ data: { ...req.body, gstPercent, totalAmount } });
  res.status(201).json(invoice);
});

invoicesRouter.post("/:id/payments", async (req, res) => {
  const payment = await prisma.payment.create({ data: { ...req.body, invoiceId: req.params.id } });
  res.status(201).json(payment);
});
