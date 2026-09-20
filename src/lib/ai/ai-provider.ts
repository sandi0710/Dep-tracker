// Provider-Agnostic AI Abstraction Layer
import OpenAI from "openai";

export interface AICompletionOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  jsonMode?: boolean;
}

export interface AIProvider {
  name: string;
  isConfigured(): boolean;
  generateText(options: AICompletionOptions): Promise<string>;
  generateJSON<T>(options: AICompletionOptions): Promise<T>;
}

export class OpenAIProvider implements AIProvider {
  name = "OpenAI";
  private client: OpenAI | null = null;
  private model: string;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    this.model = process.env.OPENAI_MODEL || "gpt-4o";
    if (apiKey && apiKey.trim().length > 0 && !apiKey.startsWith("your-")) {
      this.client = new OpenAI({ apiKey });
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async generateText(options: AICompletionOptions): Promise<string> {
    if (!this.client) {
      throw new Error("OpenAI API key is not configured");
    }

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: "system", content: options.systemPrompt },
        { role: "user", content: options.userPrompt },
      ],
      temperature: options.temperature ?? 0.2,
    });

    return response.choices[0]?.message?.content || "";
  }

  async generateJSON<T>(options: AICompletionOptions): Promise<T> {
    if (!this.client) {
      throw new Error("OpenAI API key is not configured");
    }

    const response = await this.client.chat.completions.create({
      model: this.model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `${options.systemPrompt}\nIMPORTANT: Respond ONLY with valid JSON conforming to the requested schema.`,
        },
        { role: "user", content: options.userPrompt },
      ],
      temperature: options.temperature ?? 0.1,
    });

    const raw = response.choices[0]?.message?.content || "{}";
    return JSON.parse(raw) as T;
  }
}

// Pluggable AI Factory
class AIServiceFactory {
  private static instance: AIProvider;

  static getProvider(): AIProvider {
    if (!this.instance) {
      this.instance = new OpenAIProvider();
    }
    return this.instance;
  }
}

export const aiProvider = AIServiceFactory.getProvider();
