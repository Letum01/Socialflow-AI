import { NextResponse } from "next/server";
import { countUnreadNotifications } from "@/services/notification.service";

/**
 * GET /api/notifications/unread-count
 * Đếm thông báo chưa đọc
 * Query: ?userId=...&workspaceId=?
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const workspaceId = searchParams.get("workspaceId") || undefined;

    if (!userId) {
      return NextResponse.json(
        { error: "Thiếu thông tin người dùng" },
        { status: 400 }
      );
    }

    const result = await countUnreadNotifications(userId, workspaceId);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }

    return NextResponse.json({ count: result.count, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}