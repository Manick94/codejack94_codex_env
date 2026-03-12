export type AIProvider = "openai" | "ollama" | "local";

export class AIService {
  constructor(private provider: AIProvider = "local") {}

  async summarize(text: string) {
    return `[${this.provider}] Summary: ${text.slice(0, 160)}`;
  }

  async suggestNextAction(context: string) {
    return `[${this.provider}] Suggested next step: Schedule follow-up and share revised quotation. Context: ${context.slice(0, 90)}`;
  }

  async generateBOQDraft(projectType: string) {
    return [
      { item: `${projectType} Core Material`, description: "Recommended by AI", quantity: 1, unit: "lot", rate: 100000 }
    ];
  }
}

export const aiService = new AIService((process.env.AI_PROVIDER as AIProvider) || "local");
