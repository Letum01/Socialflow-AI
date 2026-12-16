/**
 * AI Provider Interface
 * Định nghĩa giao diện chung cho tất cả các nhà cung cấp AI (Gemini, OpenAI, v.v.)
 * Tách biệt logic AI vào các provider riêng biệt, dễ dàng mở rộng nền tảng mới.
 */

import {
  AIProvider,
  AIGenerateParams,
  AIGenerateResult,
  AIValidationResult,
} from "@/types/ai";

export abstract class BaseAIProvider implements AIProvider {
  abstract name: "gemini";
  abstract model: string;

  abstract generateContent(
    params: AIGenerateParams
  ): Promise<AIGenerateResult>;

  abstract validateContent(content: string): Promise<AIValidationResult>;

  abstract estimateTokens(text: string): number;

  /**
   * Chuẩn hóa lỗi từ provider về dạng AIGenerateResult
   */
  protected handleError(error: unknown): AIGenerateResult {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi AI không xác định",
      provider: this.name,
      model: this.model,
    };
  }

  /**
   * Chuẩn hóa kết quả thành công
   */
  protected handleSuccess(data: {
    content: string;
    structuredOutput?: Record<string, unknown> | null;
    tokensUsed?: number;
  }): AIGenerateResult {
    return {
      success: true,
      content: data.content,
      structuredOutput: data.structuredOutput ?? null,
      tokensUsed: data.tokensUsed,
      provider: this.name,
      model: this.model,
    };
  }
}
