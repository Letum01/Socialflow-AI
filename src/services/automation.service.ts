import { createClientServiceRole } from "@/lib/supabase/server";
import { SocialAccount } from "@/types/database";

export interface PublishJob {
  id: string;
  post_target_id: string;
  status: string;
  retry_count: number;
  max_retries?: number | null;
  scheduled_time?: string | null;
  post_target?: {
    id: string;
    post_id: string;
    social_account_id: string;
    platform: SocialAccount["platform"];
    caption: string;
    media_ids?: string[] | null;
    scheduled_time?: string | null;
    post?: {
      id: string;
      title?: string | null;
      content: string;
      status: string;
      workspace_id: string;
      user_id: string;
    } | null;
  } | null;
  social_account?: SocialAccount | null;
}

/**
 * Kết quả xử lý publish job
 */
export interface PublishJobResult {
  success: boolean;
  postTargetId: string;
  remotePostId?: string;
  error?: string;
}

/**
 * Lấy danh sách publish jobs đang chờ (dùng cho worker)
 */
export async function getPendingPublishJobs(limit = 10) {
  const supabase = createClientServiceRole();

  const now = new Date().toISOString();

  const { data: jobs, error } = await supabase
    .from("publish_jobs")
    .select(`
      *,
      post_target: post_targets (
        id,
        post_id,
        social_account_id,
        platform,
        caption,
        media_ids,
        scheduled_time,
        post: posts (id, title, content, status, workspace_id, user_id)
      ),
      social_account: social_accounts (*)
    `)
    .eq("status", "pending")
    .lte("scheduled_time", now)
    .order("scheduled_time", { ascending: true })
    .limit(limit);

  if (error) return { error: error.message };

  return { jobs: (jobs || []) as unknown as PublishJob[], error: null };
}

/**
 * Claim một publish job (đánh dấu là đang xử lý)
 */
export async function claimPublishJob(jobId: string, workerId: string) {
  const supabase = createClientServiceRole();

  const { data: job, error } = await supabase
    .from("publish_jobs")
    .update({
      status: "claimed",
      claimed_at: new Date().toISOString(),
      claimed_by: workerId,
    })
    .eq("id", jobId)
    .eq("status", "pending")
    .select()
    .single();

  if (error) return { error: error.message };

  return { job, error: null };
}

/**
 * Cập nhật trạng thái publish job
 */
export async function updatePublishJobStatus(
  jobId: string,
  status: "processing" | "completed" | "failed" | "retrying" | "cancelled",
  data?: { remotePostId?: string; errorMessage?: string; incrementRetry?: boolean }
) {
  const supabase = createClientServiceRole();

  const updateData: Record<string, unknown> = { status };

  if (data?.incrementRetry) {
    const { data: current } = await supabase
      .from("publish_jobs")
      .select("retry_count, max_retries")
      .eq("id", jobId)
      .single();

    if (current) {
      const nextRetry = current.retry_count + 1;
      updateData.retry_count = nextRetry;
      if (nextRetry >= (current.max_retries || 3)) {
        updateData.status = "failed";
      } else {
        updateData.status = "retrying";
      }
    }
  }

  const { data: updated, error } = await supabase
    .from("publish_jobs")
    .update(updateData)
    .eq("id", jobId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { job: updated, error: null };
}

/**
 * Ghi lại publish attempt
 */
export async function recordPublishAttempt({
  publishJobId,
  attemptNumber,
  status,
  responseCode,
  responseBody,
  errorMessage,
}: {
  publishJobId: string;
  attemptNumber: number;
  status: "success" | "failed";
  responseCode?: number | null;
  responseBody?: string | null;
  errorMessage?: string | null;
}) {
  const supabase = createClientServiceRole();

  const { error } = await supabase.from("publish_attempts").insert({
    publish_job_id: publishJobId,
    attempt_number: attemptNumber,
    status,
    response_code: responseCode ?? null,
    response_body: responseBody ?? null,
    error_message: errorMessage ?? null,
  });

  if (error) return { error: error.message };

  return { success: true };
}

/**
 * Lấy publisher tương ứng cho social account (Adapter Pattern)
 */
export async function getPublisherForAccount(account: SocialAccount) {
  switch (account.platform) {
    case "threads": {
      const { createThreadsPublisher } = await import(
        "@/integrations/threads/threads.adapter"
      );
      return createThreadsPublisher(account);
    }
    case "facebook": {
      const { createFacebookPublisher } = await import(
        "@/integrations/facebook/facebook.adapter"
      );
      return createFacebookPublisher(account);
    }
    case "instagram": {
      const { createInstagramPublisher } = await import(
        "@/integrations/instagram/instagram.adapter"
      );
      return createInstagramPublisher(account);
    }
    default:
      throw new Error(`Nền tảng không được hỗ trợ: ${account.platform}`);
  }
}

/**
 * Xử lý một publish job (được gọi bởi worker)
 */
export async function processPublishJob(job: PublishJob): Promise<PublishJobResult> {
  const { post_target: postTarget, social_account: socialAccount } = job;

  if (!postTarget || !socialAccount) {
    return { success: false, postTargetId: job.post_target_id, error: "Thiếu thông tin post target hoặc social account" };
  }

  const publisher = await getPublisherForAccount(socialAccount as SocialAccount);

  try {
    const supabase = createClientServiceRole();
    await supabase
      .from("post_targets")
      .update({ publish_status: "publishing" })
      .eq("id", postTarget.id);

    let publishResult;
    const mediaUrls = postTarget.media_ids || [];

    if (mediaUrls.length > 0) {
      const mediaUrl = mediaUrls[0];
      publishResult = await publisher.publishContentWithMedia(postTarget.caption, String(mediaUrl));
    } else {
      publishResult = await publisher.publishContent(postTarget.caption);
    }

    await recordPublishAttempt({
      publishJobId: job.id,
      attemptNumber: (job.retry_count || 0) + 1,
      status: publishResult.success ? "success" : "failed",
      errorMessage: publishResult.error,
    });

    if (publishResult.success) {
      await supabase.from("post_targets").update({
        publish_status: "published",
        remote_post_id: publishResult.remotePostId,
        published_time: new Date().toISOString(),
      }).eq("id", postTarget.id);

      await supabase.from("publish_jobs").update({
        status: "completed",
      }).eq("id", job.id);

      return {
        success: true,
        postTargetId: postTarget.id,
        remotePostId: publishResult.remotePostId,
      };
    } else {
      await supabase.from("post_targets").update({
        publish_status: "failed",
        error_message: publishResult.error,
      }).eq("id", postTarget.id);

      await updatePublishJobStatus(job.id, "failed", { incrementRetry: true });

      return {
        success: false,
        postTargetId: postTarget.id,
        error: publishResult.error,
      };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Lỗi không xác định";

    await recordPublishAttempt({
      publishJobId: job.id,
      attemptNumber: (job.retry_count || 0) + 1,
      status: "failed",
      errorMessage,
    });

    try {
      await updatePublishJobStatus(job.id, "failed", { incrementRetry: true });
    } catch {}

    return {
      success: false,
      postTargetId: postTarget.id,
      error: errorMessage,
    };
  }
}

/**
 * Rate limiter đơn giản: kiểm tra số lượng job đã xử lý trong khoảng thời gian
 */
export async function checkRateLimit(workspaceId: string, windowMinutes = 60, maxJobs = 100) {
  const supabase = createClientServiceRole();

  const startTime = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();

  const { count, error } = await supabase
    .from("publish_jobs")
    .select("id", { count: "exact", head: true })
    .gte("created_at", startTime)
    .eq("status", "completed");

  if (error) return { error: error.message, allowed: false };

  const allowed = (count || 0) < maxJobs;
  return { allowed, remaining: Math.max(0, maxJobs - (count || 0)) };
}

/**
 * Chạy lại các job bị thất bại (retry)
 */
export async function retryFailedJobs(workerId: string, limit = 10) {
  const supabase = createClientServiceRole();

  const { data: jobs, error } = await supabase
    .from("publish_jobs")
    .select(`
      *,
      post_target: post_targets (*),
      social_account: social_accounts (*)
    `)
    .eq("status", "failed")
    .order("updated_at", { ascending: true })
    .limit(limit);

  if (error) return { error: error.message };

  const retryableJobs = ((jobs || []) as unknown as PublishJob[]).filter(
    (job: PublishJob) => job.retry_count < (job.max_retries || 3)
  );

  const results = [];
  for (const job of retryableJobs) {
    await claimPublishJob(job.id, workerId);
    const result = await processPublishJob(job);
    results.push(result);
  }

  return { results, error: null };
}