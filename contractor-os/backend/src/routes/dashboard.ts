import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const dashboardRouter = Router();

dashboardRouter.get("/", async (_, res) => {
  const [totalLeads, activeProjects, pendingQuotations, pendingPayments, items] = await Promise.all([
    prisma.lead.count(),
    prisma.project.count({ where: { stage: { not: "COMPLETED" } } }),
    prisma.quotation.count({ where: { status: { in: ["DRAFT", "SENT"] } } }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true }, where: { status: { not: "PAID" } } }),
    prisma.inventoryItem.findMany()
  ]);

  const lowStockMaterials = items.filter((item) => item.quantity <= item.minQuantity);

  res.json({
    totalLeads,
    activeProjects,
    pendingQuotations,
    pendingPayments: pendingPayments._sum.totalAmount || 0,
    lowStockMaterials
  });
});
