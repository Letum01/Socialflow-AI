import { NextResponse } from "next/server";
import { z } from "zod";
import { createClientServiceRole } from "@/lib/supabase/server";
import { requireWorkspaceEditor } from "@/lib/workspace-access";

export async function POST(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "ID bài viết không hợp lệ." }, { status: 400 });

  const db = createClientServiceRole();
  const { data: post, error: postError } = await db.from("posts").select("id,workspace_id,status").eq("id", id).single();
  if (postError || !post) return NextResponse.json({ error: "Không tìm thấy bài." }, { status: 404 });

  const access = await requireWorkspaceEditor(post.workspace_id);
  if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
  if (post.status !== "needs_action") return NextResponse.json({ error: `Chỉ có thể thử lại bài ở trạng thái 'needs_action' (hiện tại: '${post.status}').` }, { status: 409 });

  const { error } = await db.rpc("retry_image_post_schedule", { p_post_id: id });
  if (error) return NextResponse.json({ error: `Không thể đưa bài vào hàng đợi lại: ${error.message}` }, { status: 409 });
  return NextResponse.json({ queued: true, message: "Đã đưa các đích lỗi vào hàng đợi. GitHub Actions sẽ xử lý ở lượt chạy kế tiếp." });
}