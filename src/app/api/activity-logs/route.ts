import { NextResponse } from "next/server";
import { createClientServiceRole } from "@/lib/supabase/server";

/**
 * GET /api/activity-logs?workspaceId=...
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");

    if (!workspaceId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspaceId", logs: [] },
        { status: 400 }
      );
    }

    const supabase = createClientServiceRole();
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ error: error.message, logs: [] }, { status: 400 });
    }

    return NextResponse.json({ logs: data || [], error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định", logs: [] },
      { status: 500 }
    );
  }
}