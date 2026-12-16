/**
 * Gemini API Client
 * Gọi Google Generative Language API (Gemini) theo tài liệu chính thức:
 * https://ai.google.dev/gemini-api/docs
 * Endpoint: POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent
 */

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-3.8-flash"];

interface GeminiGenerateContentRequest {
  contents: Array<{
    parts: Array<{ text: string }>;
  }>;
  generationConfig?: {
    temperature?: number;
    maxOutputTokens?: number;
    topP?: number;
    topK?: number;
  };
  safetySettings?: Array<{
    category: string;
    threshold: string;
  }>;
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text: string }>;
    };
    finishReason?: string;
    safetyRatings?: Array<{ category: string; probability: string }>;
  }>;
  usageMetadata?: {
    totalTokenCount?: number;
  };
  error?: {
    code: number;
    message: string;
    status: string;
  };
}

/**
 * Lấy API key từ biến môi trường (chỉ gọi ở server-side)
 */
export function getGeminiApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Thiếu GEMINI_API_KEY trong biến môi trường");
  }
  return apiKey;
}

/**
 * Gọi Gemini generateContent API
 */
export async function geminiGenerateContent(params: {
  apiKey: string;
  prompt: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<{ text: string; tokensUsed?: number | null }> {
  const requestedModel = params.model ?? GEMINI_MODEL;
  const modelsToTry = Array.from(new Set([requestedModel, ...FALLBACK_MODELS]));
  const apiKey = params.apiKey;

  const requestBody: GeminiGenerateContentRequest = {
    contents: [
      {
        parts: [{ text: params.prompt }],
      },
    ],
    generationConfig: {
      temperature: params.temperature ?? 0.7,
      maxOutputTokens: params.maxTokens ?? 1024,
      topP: 0.95,
      topK: 40,
    },
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
    ],
  };

  let lastError = "Gemini API error";
  for (const model of modelsToTry) {
    const response = await fetch(
      `${GEMINI_API_BASE}/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      }
    );

    const data: GeminiGenerateContentResponse = await response.json();

    if (response.ok && !data.error) {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const tokensUsed = data.usageMetadata?.totalTokenCount ?? null;
      return { text, tokensUsed };
    }

    lastError = data.error?.message || `Gemini API error: ${response.status}`;
    // Nếu lỗi do key không hợp lệ hoặc bị chặn (400/401/403), dừng ngay
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error(lastError);
    }
  }

  throw new Error(lastError);
}

/**
 * Ước lượng số token từ văn bản (rough estimate, ~4 ký tự = 1 token)
 */
export function estimateGeminiTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
