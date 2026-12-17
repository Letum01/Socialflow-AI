import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { createClientServiceRole } from "@/lib/supabase/server";
import { publishImagePost } from "@/services/image-post-publish.service";

export const maxDuration = 60;

function normalizeSecret(value: string) {
  const normalized = value.replace(/[\r\n]/g, "").trim();
  if ((normalized.startsWith('"') && normalized.endsWith('"')) || (normalized.startsWith("'") && normalized.endsWith("'"))) {
    return normalized.slice(1, -1).trim();
  }
  return normalized;
}

async function processSchedule(req: Request) {
  // Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` automatically.
  // Keep SCHEDULER_SECRET as a local/backward-compatible fallback.
  const expected = normalizeSecret(process.env.CRON_SECRET || process.env.SCHEDULER_SECRET || "");
  const provided = normalizeSecret(req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "");
  const valid = expected.length >= 32 && provided.length === expected.length &&
    timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
  if (!valid) {
    const fingerprint = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 12);
    return NextResponse.json({
      error: "Không được phép. Kiểm tra CRON_SECRET/SCHEDULER_SECRET.",
      diagnostic: {
        expectedLength: expected.length,
        providedLength: provided.length,
        expectedFingerprint: fingerprint(expected),
        providedFingerprint: fingerprint(provided),
      },
    }, { status: 401 });
  }

  const db = createClientServiceRole();
  const processed: Array<{ postId: string; status: string; results?: unknown[]; error?: string }> = [];

  // Claim and process several due posts in one invocation so a busy queue does not
  // fall behind while Vercel Cron is running once per minute.
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const { data: jobs, error } = await db.rpc("claim_image_post_schedule");
    if (error) return NextResponse.json({ error: `Không lấy được lịch đến hạn: ${error.message}`, processed: processed.length }, { status: 500 });
    const job = Array.isArray(jobs) ? jobs[0] : null;
    if (!job) break;

    try {
      const result = await publishImagePost(job.post_id);
      const status = result.results.every((item: { status: string }) => item.status === "published") ? "completed" : "needs_action";
      await db.from("image_post_schedule").update({ status, finished_at: new Date().toISOString(), error_message: result.warning }).eq("post_id", job.post_id).eq("status", "processing");
      processed.push({ postId: job.post_id, status, results: result.results });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Kết quả đăng chưa xác định.";
      await db.from("image_post_schedule").update({ status: "needs_action", finished_at: new Date().toISOString(), error_message: message }).eq("post_id", job.post_id).eq("status", "processing");
      await db.from("posts").update({ status: "needs_action" }).eq("id", job.post_id).eq("status", "publishing");
      processed.push({ postId: job.post_id, status: "needs_action", error: message });
    }
  }

  return NextResponse.json({
    processed: processed.length,
    message: processed.length ? undefined : "Không có bài đến hạn.",
    jobs: processed,
  });
}

// Vercel Cron uses GET. POST remains available for local/manual workers.
export async function GET(req: Request) {
  return processSchedule(req);
}

export async function POST(req: Request) {
  return processSchedule(req);
}