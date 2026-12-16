import { NextResponse } from "next/server";
import { z } from "zod";
import { createClientServiceRole } from "@/lib/supabase/server";
import { requireWorkspaceEditor } from "@/lib/workspace-access";
import { publishImagePost } from "@/services/image-post-publish.service";

export async function POST(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "ID bài viết không hợp lệ." }, { status: 400 });
  const db = createClientServiceRole();
  const { data: post } = await db.from("posts").select("id,workspace_id").eq("id", id).single();
  if (!post) return NextResponse.json({ error: "Không tìm thấy bài." }, { status: 404 });
  const access = await requireWorkspaceEditor(post.workspace_id);
  if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
  const { data: claimed, error: claimError } = await db.from("posts").update({ status: "publishing" }).eq("id", id).eq("status", "draft").select("id").maybeSingle();
  if (claimError || !claimed) return NextResponse.json({ error: "Bài không còn là bản nháp hoặc đã được xử lý. Không gửi lại." }, { status: 409 });
  try { return NextResponse.json(await publishImagePost(id)); }
  catch {
    await db.from("posts").update({ status: "needs_action" }).eq("id", id);
    return NextResponse.json({ error: "Chưa xác định kết quả đăng. Kiểm tra tài khoản trước khi thử lại." }, { status: 500 });
  }
}