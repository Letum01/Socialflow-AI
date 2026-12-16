import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceAdmin } from "@/lib/admin-auth";

/**
 * GET /api/campaigns
 * Lấy danh sách chiến dịch của workspace
 * Query: ?workspaceId=...&userId=...
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    if (!workspaceId || !z.uuid().safeParse(workspaceId).success) {
      return NextResponse.json({ error: "workspaceId không hợp lệ" }, { status: 400 });
    }

    const access = await requireWorkspaceAdmin(workspaceId);
    if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
    const { data: campaigns, error } = await access.db
      .from("campaigns")
      .select("*, campaign_posts(*, post:posts(id,title,content,status,scheduled_at))")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ campaigns: campaigns || [], error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/campaigns
 * Tạo chiến dịch mới
 * Body: { workspaceId, userId, name, description?, goal?, status?, startDate?, endDate?, budgetAmount?, budgetCurrency? }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, ...data } = body;
    if (!workspaceId || !z.uuid().safeParse(workspaceId).success) {
      return NextResponse.json({ error: "workspaceId không hợp lệ" }, { status: 400 });
    }
    const access = await requireWorkspaceAdmin(workspaceId);
    if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
    const { data: campaign, error } = await access.db.from("campaigns").insert({
      workspace_id: workspaceId,
      user_id: access.user.id,
      name: data.name,
      description: data.description || null,
      goal: data.goal || null,
      status: data.status || "draft",
      start_date: data.startDate || null,
      end_date: data.endDate || null,
      budget_amount: data.budgetAmount || null,
      budget_currency: data.budgetCurrency || "VND",
      ai_planned: false,
    }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ campaign, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}