export type AIProvider = "openai" | "ollama" | "local";

const BOQ_TEMPLATES: Record<string, Array<{ item: string; description: string; quantity: number; unit: string; rate: number }>> = {
  "Fire Alarm": [
    { item: "Addressable Smoke Detector", description: "EN54 certified, loop-powered", quantity: 24, unit: "Nos", rate: 3200 },
    { item: "Manual Call Point", description: "Break-glass type with LED indicator", quantity: 8, unit: "Nos", rate: 1800 },
    { item: "Fire Alarm Control Panel", description: "4-loop addressable FACP with battery backup", quantity: 1, unit: "Nos", rate: 85000 },
    { item: "Hooter cum Strobe", description: "High-decibel sounder + visual flash", quantity: 12, unit: "Nos", rate: 2400 },
    { item: "2-core shielded cable (1.5mm²)", description: "Fire-resistant FRLS cable", quantity: 500, unit: "Mtr", rate: 38 }
  ],
  "CCTV": [
    { item: "4MP IR Dome Camera", description: "Varifocal 2.8–12mm, IP67, IK10", quantity: 16, unit: "Nos", rate: 6500 },
    { item: "32-Channel NVR", description: "4K decode, 2 SATA bays, PoE switch built-in", quantity: 1, unit: "Nos", rate: 32000 },
    { item: "4TB Surveillance HDD", description: "WD Purple / Seagate Skyhawk", quantity: 2, unit: "Nos", rate: 8500 },
    { item: "Cat-6 UTP Cable", description: "24AWG solid, 305m pull-out box", quantity: 3, unit: "Box", rate: 7200 },
    { item: "27-inch Full HD Monitor", description: "IPS panel, VESA mount", quantity: 1, unit: "Nos", rate: 14000 }
  ],
  "EPC": [
    { item: "LT Panel (200A TPN)", description: "Sheet steel, IP54, with MCCB incomer", quantity: 1, unit: "Nos", rate: 95000 },
    { item: "XLPE Armoured Cable 3.5C×70mm²", description: "1.1kV grade, IS 7098-1", quantity: 200, unit: "Mtr", rate: 420 },
    { item: "Earth Electrode (Copper-bonded)", description: "3-metre, 17mm dia, with GI strip", quantity: 4, unit: "Nos", rate: 5800 },
    { item: "LED Street Light 60W", description: "IP66, 5700K, photocell control", quantity: 20, unit: "Nos", rate: 4200 }
  ]
};

const NEXT_ACTIONS: Record<string, string> = {
  default: "Schedule a follow-up call within 48 hours, share the revised quotation with the client, and update the lead stage to 'Proposal Sent' in ContractorOS.",
  milestone: "Raise the milestone invoice immediately, notify the client via WhatsApp, and assign the next milestone to the project engineer.",
  site_visit: "Prepare the site survey checklist, assign the field engineer, and set a reminder for the pre-visit briefing 24 hours in advance."
};

export class AIService {
  constructor(private provider: AIProvider = "local") {}

  async summarize(text: string): Promise<string> {
    const trimmed = text.slice(0, 200);
    return `Key insight: ${trimmed}${text.length > 200 ? "…" : ""} — Follow-up recommended within 48 hours.`;
  }

  async suggestNextAction(context: string): Promise<string> {
    const lower = context.toLowerCase();
    if (lower.includes("milestone")) return NEXT_ACTIONS.milestone;
    if (lower.includes("site visit") || lower.includes("survey")) return NEXT_ACTIONS.site_visit;
    return NEXT_ACTIONS.default;
  }

  async generateBOQDraft(
    projectType: string
  ): Promise<Array<{ item: string; description: string; quantity: number; unit: string; rate: number }>> {
    const template = BOQ_TEMPLATES[projectType] ?? [
      {
        item: `${projectType} Core Material`,
        description: "Primary equipment — specify exact model before ordering",
        quantity: 1,
        unit: "Lot",
        rate: 100000
      }
    ];
    return template;
  }
}

export const aiService = new AIService((process.env.AI_PROVIDER as AIProvider) || "local");
