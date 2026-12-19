import { NextResponse } from "next/server";
import { z } from "zod";
import { createClientServiceRole } from "@/lib/supabase/server";
import { requireWorkspaceEditor } from "@/lib/workspace-access";

const schema = z.object({ scheduledAt: z.iso.datetime() });
const MIN_SCHEDULE_AHEAD_MS = 5 * 60 * 1000;

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!z.uuid().safeParse(id).success || !parsed.success) return NextResponse.json({ error: "Dữ liệu lịch không hợp lệ." }, { status: 400 });
  const due = new Date(parsed.data.scheduledAt);
  if (due.getTime() < Date.now() + MIN_SCHEDULE_AHEAD_MS) return NextResponse.json({ error: "Hãy chọn thời điểm ít nhất 5 phút trong tương lai." }, { status: 400 });
  const db = createClientServiceRole();
  const { data: post, error: postError } = await db.from("posts").select("id,workspace_id,status,scheduled_at").eq("id", id).single();
  if (postError || !post) return NextResponse.json({ error: "Không tìm thấy bài." }, { status: 404 });
  const access = await requireWorkspaceEditor(post.workspace_id);
  if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });

  if (post.status !== "draft") {
    return NextResponse.json({ error: `Không thể lên lịch: bài hiện đang ở trạng thái '${post.status}', cần trạng thái 'draft'.` }, { status: 409 });
  }

  const { data: targets, error: targetsError } = await db.from("post_targets").select("id,platform,publish_status").eq("post_id", id);
  if (targetsError) return NextResponse.json({ error: `Không kiểm tra được đích đăng: ${targetsError.message}` }, { status: 500 });
  if (!targets?.length) return NextResponse.json({ error: "Không thể lên lịch: bài chưa có tài khoản đích đăng." }, { status: 409 });
  const invalidTarget = targets.find((target) => target.publish_status !== "pending");
  if (invalidTarget) return NextResponse.json({ error: `Không thể lên lịch: đích ${invalidTarget.platform} đang ở trạng thái '${invalidTarget.publish_status}', cần 'pending'.` }, { status: 409 });

  const { data: existingSchedule, error: scheduleLookupError } = await db.from("image_post_schedule").select("status,due_at").eq("post_id", id).maybeSingle();
  if (scheduleLookupError && !scheduleLookupError.message.toLowerCase().includes("does not exist")) {
    return NextResponse.json({ error: `Không kiểm tra được lịch: ${scheduleLookupError.message}` }, { status: 500 });
  }
  if (existingSchedule && ["pending", "processing", "completed"].includes(existingSchedule.status)) {
    return NextResponse.json({ error: `Bài đã có lịch ở trạng thái '${existingSchedule.status}' vào ${existingSchedule.due_at}. Hãy hủy lịch cũ hoặc tạo bản nháp mới.` }, { status: 409 });
  }

  const { error } = await db.rpc("schedule_image_post", { p_post_id: id, p_due_at: due.toISOString() });
  if (error) {
    return NextResponse.json({ error: `Supabase không thể lên lịch: ${error.message}` }, { status: 409 });
  }
  return NextResponse.json({ scheduledAt: due.toISOString() });
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  const db = createClientServiceRole();
  const { data: post } = await db.from("posts").select("workspace_id").eq("id", id).single();
  if (!post) return NextResponse.json({ error: "Không tìm thấy bài." }, { status: 404 });
  const access = await requireWorkspaceEditor(post.workspace_id);
  if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
  const { error } = await db.rpc("cancel_image_post_schedule", { p_post_id: id });
  return error ? NextResponse.json({ error: "Lịch đang được xử lý hoặc đã hoàn tất, không thể hủy." }, { status: 409 }) : NextResponse.json({ cancelled: true });
}