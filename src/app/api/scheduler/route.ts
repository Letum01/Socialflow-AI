import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceEditor } from "@/lib/workspace-access";

export async function GET(req: Request) {
  const workspaceId = new URL(req.url).searchParams.get("workspaceId");
  if (!z.uuid().safeParse(workspaceId).success) return NextResponse.json({ error: "Workspace không hợp lệ." }, { status: 400 });
  const access = await requireWorkspaceEditor(workspaceId!);
  if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
  const { data, error } = await access.db.from("posts").select("id,content,status,scheduled_at,published_at,post_targets(platform,publish_status,remote_post_id,error_message)")
    .eq("workspace_id", workspaceId).not("scheduled_at", "is", null).order("scheduled_at");
  return error ? NextResponse.json({ error: "Không tải được lịch." }, { status: 500 }) : NextResponse.json({ posts: data });
}