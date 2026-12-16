import { NextResponse } from "next/server";
import { collectAnalytics, getAnalytics, getAnalyticsSummary } from "@/services/analytics.service";

/**
 * GET /api/analytics
 * Lấy danh sách analytics hoặc tổng hợp
 * Query: ?workspaceId=...&userId=...&platform=?&startDate=?&endDate=?&summary=true
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    const platform = searchParams.get("platform") || undefined;
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;
    const summary = searchParams.get("summary") === "true";

    if (!workspaceId) {
      return NextResponse.json(
        { error: "Thiếu workspaceId" },
        { status: 400 }
      );
    }

    if (summary) {
      const result = await getAnalyticsSummary(workspaceId);
      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 403 });
      }
      return NextResponse.json({ summary: result.summary, error: null });
    }

    const result = await getAnalytics(
      {
        workspaceId,
        platform: platform as
          | "facebook"
          | "instagram"
          | "threads"
          | undefined,
        startDate,
        endDate,
      }
    );

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }

    return NextResponse.json({ analytics: result.analytics, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/analytics
 * Thu thập số liệu analytics cho bài đăng
 * Body: { userId, postTargetId, platform, remotePostId?, impressions?, reach?, ... }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { ...data } = body;
    const result = await collectAnalytics(data);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ analytics: result.analytics, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}