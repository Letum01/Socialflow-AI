import { NextResponse } from "next/server";
import { batchGenerateContent } from "@/services/ai-content.service";

/**
 * POST /api/ai/batch
 * Sinh nội dung AI theo batch (nhiều nội dung cùng lúc)
 * Body: { workspaceId, userId, contentType, items: [{ prompt, tone?, language?, productId?, categoryId?, mediaIds? }] }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, userId, ...data } = body;

    if (!workspaceId || !userId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspace hoặc người dùng" },
        { status: 400 }
      );
    }

    const result = await batchGenerateContent({
      workspaceId,
      userId,
      ...data,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      results: result.results,
      success: result.success,
      totalTokens: result.totalTokens,
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}
