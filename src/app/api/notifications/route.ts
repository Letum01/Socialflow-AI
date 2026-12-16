import { NextResponse } from "next/server";
import {
  createNotification,
  getNotifications,
} from "@/services/notification.service";

/**
 * GET /api/notifications
 * Lấy danh sách thông báo của người dùng
 * Query: ?userId=...&workspaceId=?&limit=?
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const workspaceId = searchParams.get("workspaceId") || undefined;
    const limit = parseInt(searchParams.get("limit") || "50");

    if (!userId) {
      return NextResponse.json(
        { error: "Thiếu thông tin người dùng" },
        { status: 400 }
      );
    }

    const result = await getNotifications(userId, workspaceId, limit);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }

    return NextResponse.json({ notifications: result.notifications, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/notifications
 * Tạo thông báo mới
 * Body: { workspaceId, userId, type, title, message, relatedPostId?, relatedCampaignId?, actionUrl? }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await createNotification(body);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ notification: result.notification, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}