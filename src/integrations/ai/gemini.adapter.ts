/**
 * Gemini Publisher Adapter
 * Triển khai AI Provider cho Google Gemini, kế thừa BaseAIProvider
 */

import { BaseAIProvider } from "./ai.provider";
import {
  geminiGenerateContent,
  getGeminiApiKey,
  estimateGeminiTokens,
} from "./gemini.client";
import {
  AIProvider,
  AIGenerateParams,
  AIGenerateResult,
  AIValidationResult,
} from "@/types/ai";

export class GeminiProvider extends BaseAIProvider {
  readonly name: "gemini" = "gemini" as const;
  readonly model = "gemini-3.5-flash-lite";

  async generateContent(params: AIGenerateParams): Promise<AIGenerateResult> {
    try {
      const apiKey = getGeminiApiKey();

      const result = await geminiGenerateContent({
        apiKey,
        prompt: params.prompt,
        model: this.model,
        temperature: params.temperature ?? 0.7,
        maxTokens: params.maxTokens ?? 1024,
      });

      return this.handleSuccess({
        content: result.text,
        tokensUsed: result.tokensUsed ?? estimateGeminiTokens(params.prompt),
      });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async validateContent(content: string): Promise<AIValidationResult> {
    const errors: string[] = [];

    if (!content || content.trim().length === 0) {
      errors.push("Nội dung AI không được để trống");
    }

    if (content.length > 4000) {
      errors.push("Nội dung AI không được quá 4000 ký tự");
    }

    return {
      isValid: errors.length === 0,
      errors,
      suggestions: errors.length > 0 ? ["Vui lòng ngắn gọn nội dung hoặc tạo lại"] : [],
    };
  }

  estimateTokens(text: string): number {
    return estimateGeminiTokens(text);
  }
}

export function createGeminiProvider(): GeminiProvider {
  return new GeminiProvider();
}

/**
 * Factory tạo provider theo tên
 */
export function createAIProvider(providerName: AIProvider["name"]): AIProvider {
  switch (providerName) {
    case "gemini":
      return createGeminiProvider();
    default:
      throw new Error(`AI provider không được hỗ trợ: ${providerName}`);
  }
}
