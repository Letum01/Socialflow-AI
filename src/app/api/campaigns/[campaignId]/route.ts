import { NextResponse } from "next/server";
import {
  getCampaign,
  updateCampaign,
  deleteCampaign,
  toggleCampaignStatus,
} from "@/services/campaign.service";

/**
 * GET /api/campaigns/[campaignId]
 * Lấy chi tiết chiến dịch
 * Query: ?userId=...
 */
export async function GET(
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

    const result = await getCampaign(campaignId, userId);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }

    return NextResponse.json({ campaign: result.campaign, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/campaigns/[campaignId]
 * Cập nhật chiến dịch
 * Body: { userId, name?, description?, goal?, status?, startDate?, endDate?, budgetAmount?, budgetCurrency? }
 */
export async function PATCH(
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
    const { userId: _ignoredUserId, ...data } = body;
    void _ignoredUserId;

    const result = await updateCampaign(campaignId, userId, data);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ campaign: result.campaign, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/campaigns/[campaignId]
 * Xóa chiến dịch
 * Query: ?userId=...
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

    const result = await deleteCampaign(campaignId, userId);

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

/**
 * POST /api/campaigns/[campaignId]
 * Thao tác trên chiến dịch (toggle status)
 * Body: { userId, action: 'activate' | 'pause' }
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
    const { action } = body;

    if (action === "activate") {
      const result = await toggleCampaignStatus(campaignId, userId, "active");
      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ campaign: result.campaign, error: null });
    }

    if (action === "pause") {
      const result = await toggleCampaignStatus(campaignId, userId, "paused");
      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ campaign: result.campaign, error: null });
    }

    return NextResponse.json(
      { error: "Hành động không hợp lệ" },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}