import { NextResponse } from "next/server";
import { requireWorkspaceAdmin } from "@/lib/admin-auth";

/**
 * GET /api/categories
 * Lấy danh sách danh mục của workspace
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    if (!workspaceId) {
      return NextResponse.json({ error: "Thiếu workspaceId" }, { status: 400 });
    }

    const access = await requireWorkspaceAdmin(workspaceId);
    if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
    const { db: supabase } = access;

    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ categories: data || [], error: null });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Lỗi không xác định" }, { status: 500 });
  }
}

/**
 * POST /api/categories
 * Tạo danh mục mới
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, ...data } = body;

    if (!workspaceId) {
      return NextResponse.json({ error: "Thiếu workspaceId" }, { status: 400 });
    }

    const access = await requireWorkspaceAdmin(workspaceId);
    if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
    const { db: supabase } = access;

    const { data: category, error } = await supabase
      .from("categories")
      .insert({
        ...data,
        workspace_id: workspaceId,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ category, error: null });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Lỗi không xác định" }, { status: 500 });
  }
}