import { Worker } from "bullmq";
import { prisma } from "../lib/prisma.js";
import { redisConnection } from "../lib/redis.js";

export const startAutomationWorker = () => {
  const worker = new Worker(
    "automation-events",
    async (job) => {
      console.log(`[WORKER] Processing job: ${job.name} (id=${job.id})`);

      if (job.name === "LEAD_SITE_VISIT_SCHEDULED") {
        const { leadId, engineerId } = job.data as { leadId: string; engineerId?: string };

        // Validate engineerId is a real user ID before assigning
        let resolvedEngineerId: string | undefined;
        if (engineerId) {
          const user = await prisma.user.findUnique({ where: { id: engineerId } });
          resolvedEngineerId = user?.id;
        }

        await prisma.task.create({
          data: {
            title: "Perform site visit",
            leadId,
            assignedTo: resolvedEngineerId ?? undefined
          }
        });
        console.log(`[WORKER] Site visit task created — leadId=${leadId}`);
      }

      if (job.name === "QUOTATION_APPROVED") {
        const { quotationId } = job.data as { quotationId: string };
        const quotation = await prisma.quotation.findUnique({ where: { id: quotationId } });
        if (!quotation) {
          throw new Error(`Quotation not found: ${quotationId}`);
        }
        await prisma.project.create({
          data: {
            name: quotation.projectName,
            clientId: quotation.clientId,
            stage: "APPROVAL",
            quotationId: quotation.id
          }
        });
        console.log(`[WORKER] Project created from approved quotation — quotationId=${quotationId}`);
      }

      if (job.name === "PROJECT_MILESTONE_COMPLETED") {
        const { clientId, projectId, milestone, amount } = job.data as {
          clientId: string;
          projectId: string;
          milestone: string;
          amount: number;
        };
        const baseAmount = Number(amount);
        const totalAmount = baseAmount * 1.18; // 18% GST
        await prisma.invoice.create({
          data: {
            clientId,
            projectId,
            milestone,
            amount: baseAmount,
            totalAmount
          }
        });
        console.log(`[WORKER] Invoice created for milestone "${milestone}" — projectId=${projectId}`);
      }
    },
    { connection: redisConnection }
  );

  worker.on("completed", (job) => {
    console.log(`[WORKER] Job completed: ${job.name} (id=${job.id})`);
  });

  worker.on("failed", (job, err) => {
    console.error(`[WORKER] Job failed: ${job?.name} (id=${job?.id}) — ${err.message}`);
  });

  worker.on("error", (err) => {
    console.error(`[WORKER] Worker error:`, err.message);
  });
};
