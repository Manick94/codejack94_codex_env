import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const invoicesRouter = Router();

invoicesRouter.get("/", async (_req, res, next) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: { client: true, project: true, payments: true },
      orderBy: { issuedAt: "desc" }
    });
    res.json(invoices);
  } catch (err) {
    next(err);
  }
});

invoicesRouter.post("/", async (req, res, next) => {
  try {
    const { clientId, projectId, amount } = req.body;
    if (!clientId || !projectId || amount === undefined) {
      return res.status(400).json({ message: "clientId, projectId, and amount are required." });
    }
    const baseAmount = Number(amount);
    if (baseAmount <= 0) {
      return res.status(400).json({ message: "amount must be greater than zero." });
    }
    const gstPercent = Number(req.body.gstPercent ?? 18);
    const totalAmount = baseAmount + baseAmount * (gstPercent / 100);
    const invoice = await prisma.invoice.create({
      data: {
        clientId,
        projectId,
        milestone: req.body.milestone || "Manual Invoice",
        amount: baseAmount,
        gstPercent,
        totalAmount
      }
    });
    res.status(201).json(invoice);
  } catch (err) {
    next(err);
  }
});

invoicesRouter.post("/:id/payments", async (req, res, next) => {
  try {
    const { amount, method, mode, reference } = req.body;
    if (!amount) {
      return res.status(400).json({ message: "amount is required." });
    }
    // Fetch invoice to get clientId (required by Payment model)
    const invoice = await prisma.invoice.findUnique({ where: { id: req.params.id } });
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found." });
    }
    const payment = await prisma.payment.create({
      data: {
        clientId: invoice.clientId,
        invoiceId: req.params.id,
        amount: Number(amount),
        mode: mode || method || "Bank Transfer",   // accept both field names
        paidAt: new Date()
      }
    });
    // Mark invoice as PAID if full amount received
    const paid = (invoice.payments as unknown as { amount: number }[] ?? [])
      .reduce((s: number, p: { amount: number }) => s + p.amount, 0) + Number(amount);
    if (paid >= invoice.totalAmount) {
      await prisma.invoice.update({ where: { id: req.params.id }, data: { status: "PAID" } });
    }
    res.status(201).json(payment);
  } catch (err) {
    next(err);
  }
});
