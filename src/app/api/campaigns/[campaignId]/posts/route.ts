import { NextResponse } from "next/server";
import {
  addPostToCampaign,
  removePostFromCampaign,
} from "@/services/campaign.service";

/**
 * POST /api/campaigns/[campaignId]/posts
 * Thêm bài viết vào chiến dịch
 * Body: { userId, postId, position? }
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ campaignId: string }> }
) {
  try {
    const { campaignId } = await params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "Thiếu thông tin người dùng" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { postId, position } = body;

    if (!postId) {
      return NextResponse.json(
        { error: "Thiếu thông tin bài viết" },
        { status: 400 }
      );
    }

    const result = await addPostToCampaign(campaignId, userId, {
      postId,
      position: position ?? 0,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ campaignPost: result.campaignPost, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/campaigns/[campaignId]/posts
 * Xóa bài viết khỏi chiến dịch
 * Body: { userId, postId }
 */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ campaignId: string }> }
) {
  try {
    const { campaignId } = await params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "Thiếu thông tin người dùng" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { postId } = body;

    if (!postId) {
      return NextResponse.json(
        { error: "Thiếu thông tin bài viết" },
        { status: 400 }
      );
    }

    const result = await removePostFromCampaign(campaignId, postId, userId);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}