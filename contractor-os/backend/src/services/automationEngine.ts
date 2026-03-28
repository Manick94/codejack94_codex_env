import { Queue } from "bullmq";
import { redisConnection } from "../lib/redis.js";

export const automationQueue = new Queue("automation-events", { connection: redisConnection });

export type AutomationEvent =
  | { type: "LEAD_SITE_VISIT_SCHEDULED"; payload: { leadId: string; engineerId?: string } }
  | { type: "QUOTATION_APPROVED"; payload: { quotationId: string } }
  | { type: "PROJECT_MILESTONE_COMPLETED"; payload: { projectId: string; milestone: string; amount: number; clientId: string } };

export const emitAutomationEvent = async (event: AutomationEvent): Promise<void> => {
  try {
    await automationQueue.add(event.type, event.payload, { removeOnComplete: true, attempts: 2 });
    console.log(`[AUTOMATION] Queued event: ${event.type}`);
  } catch (err) {
    // Degrade gracefully — log the failure but don't propagate to the HTTP response
    console.warn(`[AUTOMATION] Failed to queue event ${event.type} (Redis may be down):`, (err as Error).message);
  }
};
