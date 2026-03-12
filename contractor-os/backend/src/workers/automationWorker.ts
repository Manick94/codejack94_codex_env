import { Worker } from "bullmq";
import { prisma } from "../lib/prisma.js";
import { redisConnection } from "../lib/redis.js";

export const startAutomationWorker = () => {
  const worker = new Worker(
    "automation-events",
    async (job) => {
      if (job.name === "LEAD_SITE_VISIT_SCHEDULED") {
        await prisma.task.create({
          data: {
            title: "Perform site visit",
            leadId: job.data.leadId,
            assignedTo: job.data.engineerId
          }
        });
      }

      if (job.name === "QUOTATION_APPROVED") {
        const quotation = await prisma.quotation.findUnique({ where: { id: job.data.quotationId } });
        if (quotation) {
          await prisma.project.create({
            data: {
              name: quotation.projectName,
              clientId: quotation.clientId,
              stage: "APPROVAL",
              quotationId: quotation.id
            }
          });
        }
      }

      if (job.name === "PROJECT_MILESTONE_COMPLETED") {
        const totalAmount = job.data.amount * 1.18;
        await prisma.invoice.create({
          data: {
            clientId: job.data.clientId,
            projectId: job.data.projectId,
            milestone: job.data.milestone,
            amount: job.data.amount,
            totalAmount
          }
        });
      }
    },
    { connection: redisConnection }
  );

  worker.on("completed", (job) => console.log(`Automation job completed: ${job.id}`));
  worker.on("failed", (job, err) => console.error(`Automation job failed: ${job?.id}`, err));
};
