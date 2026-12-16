import { NextResponse } from "next/server";
import { generateContent } from "@/services/ai-content.service";
import { createAIProvider } from "@/integrations/ai/gemini.adapter";
import { AIContentType, AITone } from "@/types/ai";

/**
 * POST /api/ai/generate
 * Sinh nội dung AI qua Gemini
 * Nếu có workspaceId & userId hợp lệ trong DB -> lưu vào generated_content.
 * Nếu chưa có workspace/DB -> vẫn sinh nội dung trực tiếp qua Gemini (chế độ xem trước/nháp).
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, userId, contentType, prompt, tone, language, maxTokens, temperature, ...rest } = body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Vui lòng nhập prompt" },
        { status: 400 }
      );
    }

    // Nếu có đủ workspaceId và userId, thử lưu qua service DB
    if (workspaceId && userId) {
      const result = await generateContent({
        workspaceId,
        userId,
        contentType: (contentType || "caption") as AIContentType,
        prompt,
        tone: tone as AITone | undefined,
        language: language || "vi",
        maxTokens,
        temperature,
        ...rest,
      });

      if (!result.error && result.generatedContent) {
        return NextResponse.json({
          generatedContent: result.generatedContent,
          savedToDb: true,
          error: null,
        });
      }

      // Nếu lỗi do DB chưa có bảng/chưa tạo workspace, fallback sang sinh trực tiếp và thông báo rõ
      const dbMissingOrNoAccess =
        result.error?.includes("schema cache") ||
        result.error?.includes("Không có quyền truy cập workspace") ||
        result.error?.includes("does not exist");

      if (!dbMissingOrNoAccess) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
    }

    // Sinh trực tiếp qua Gemini Provider (không cần workspace/DB)
    const provider = createAIProvider("gemini");
    const toneLabels: Record<string, string> = {
      professional: "trang trọng, chuyên nghiệp",
      friendly: "thân thiện, gần gũi",
      energetic: "năng động, sôi nổi",
      luxury: "đẳng cấp, sang trọng",
      casual: "tự nhiên, thoải mái",
      persuasive: "thuyết phục, thu hút hành động",
    };

    const fullPrompt = [
      `Bạn là chuyên gia viết nội dung marketing mạng xã hội.`,
      `Loại nội dung: ${contentType || "caption"}.`,
      `Ngôn ngữ: ${language === "en" ? "Tiếng Anh" : "Tiếng Việt"}.`,
      tone ? `Giọng văn: ${toneLabels[tone] || tone}.` : "",
      `Yêu cầu: ${prompt}`,
    ]
      .filter(Boolean)
      .join("\n");

    const aiResult = await provider.generateContent({
      provider: "gemini",
      contentType: (contentType || "caption") as AIContentType,
      prompt: fullPrompt,
      tone: tone as AITone | undefined,
      language: language || "vi",
      maxTokens,
      temperature,
      workspaceId: workspaceId || "preview",
      userId: userId || "preview",
    });

    if (!aiResult.success) {
      return NextResponse.json(
        { error: aiResult.error || "Sinh nội dung AI thất bại" },
        { status: 500 }
      );
    }

    const previewItem = {
      id: `preview-${Date.now()}`,
      workspace_id: workspaceId || "preview",
      user_id: userId || "preview",
      provider: "gemini",
      content_type: (contentType || "caption") as AIContentType,
      prompt,
      generated_content: aiResult.content || "",
      structured_output: aiResult.structuredOutput || null,
      status: "completed" as const,
      tone: (tone || null) as AITone | null,
      language: language || "vi",
      tokens_used: aiResult.tokensUsed ?? null,
      product_id: null,
      category_id: null,
      media_ids: null,
      error_message: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return NextResponse.json({
      generatedContent: previewItem,
      savedToDb: false,
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}
