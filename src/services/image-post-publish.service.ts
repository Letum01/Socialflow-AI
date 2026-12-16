import { createClientServiceRole } from "@/lib/supabase/server";
import { getPublisherForAccount } from "@/services/automation.service";
import { decodeAccessToken, getThreadsAccount } from "@/integrations/threads/threads.client";
import { SocialAccount } from "@/types/database";
import { publishMultipleImages } from "@/integrations/multi-image-publisher";

// Internal only: callers must authorize and atomically claim the post first.
export async function publishImagePost(id: string) {
  const db = createClientServiceRole();
  const { data: post } = await db.from("posts").select("id,workspace_id").eq("id", id).single();
  if (!post) throw new Error("Không tìm thấy bài.");
  const { data: targets, error } = await db.from("post_targets").select("*").eq("post_id", id);
  if (error || !targets?.length) throw new Error("Không tìm thấy đích đăng.");
  const results = [];
  for (const target of targets) {
    if (target.publish_status !== "pending") {
      results.push({ targetId: target.id, platform: target.platform, status: target.publish_status, remotePostId: target.remote_post_id, error: target.error_message });
      continue;
    }
    const { data: account } = await db.from("social_accounts").select("*").eq("id", target.social_account_id).eq("workspace_id", post.workspace_id).eq("is_active", true).single();
    const mediaIds: string[] = target.media_ids || [];
    const { data: media } = await db.from("media_assets").select("id,file_url,mime_type").in("id", mediaIds).eq("workspace_id", post.workspace_id).eq("file_type", "image");
    if (!account || account.platform !== target.platform || !media || mediaIds.length < 1 || mediaIds.length > 10 || new Set(mediaIds).size !== mediaIds.length || media.length !== mediaIds.length || media.some((image) => !image.file_url.startsWith("https://")) || (account.token_expires_at && new Date(account.token_expires_at).getTime() <= Date.now()) || (account.platform === "instagram" && media.some((image) => image.mime_type !== "image/jpeg")) || (account.platform === "threads" && media.some((image) => !["image/jpeg", "image/png"].includes(image.mime_type)))) {
      results.push({ targetId: target.id, platform: target.platform, status: "needs_action", error: "Kiểm tra ảnh JPG/HTTPS, tài khoản và hạn token trước khi đăng." });
      continue;
    }
    const { data: claimed } = await db.from("post_targets").update({ publish_status: "publishing" }).eq("id", target.id).eq("publish_status", "pending").select("id").maybeSingle();
    if (!claimed) {
      results.push({ targetId: target.id, platform: target.platform, status: "publishing", error: "Đích đăng đang được xử lý, không gửi lại." });
      continue;
    }
    let status = "needs_action";
    let remotePostId: string | undefined;
    let message = "Chưa xác định kết quả. Kiểm tra tài khoản mạng xã hội trước khi thử lại để tránh đăng trùng.";
    try {
      const decodedToken = decodeAccessToken(account.access_token_encrypted);
      if (account.platform === "threads") {
        const profile = await getThreadsAccount(decodedToken);
        if (String(profile.id) !== String(account.account_id)) {
          throw new Error(`Tài khoản đã lưu ID ${account.account_id}, nhưng token thuộc Threads User ID ${profile.id}. Hãy ngắt kết nối và kết nối lại bằng token này.`);
        }
      }
      const credentials = { ...account, access_token_encrypted: decodedToken } as SocialAccount;
      const urls = mediaIds.map((mediaId) => media.find((image) => image.id === mediaId)!.file_url);
      const result = urls.length > 1
        ? await publishMultipleImages(credentials, target.caption, urls)
        : await (await getPublisherForAccount(credentials)).publishContentWithMedia(target.caption, urls[0]);
      if (result.success && result.remotePostId) {
        status = "published";
        remotePostId = result.remotePostId;
        message = "";
      } else if (!result.success) {
        const resultError = "error" in result ? result.error : undefined;
        message = resultError ? `Nền tảng trả lỗi: ${resultError}` : "Nền tảng không trả về mã bài đăng.";
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Lỗi không xác định từ nền tảng.";
      message = `Nền tảng trả lỗi: ${detail}`;
    }
    const { error: saveError } = await db.from("post_targets").update({ publish_status: status, remote_post_id: remotePostId || null, error_message: message || null, published_time: status === "published" ? new Date().toISOString() : null }).eq("id", target.id);
    results.push({ targetId: target.id, platform: target.platform, status: saveError ? "needs_action" : status, remotePostId, error: saveError ? "Đã gửi yêu cầu nhưng không lưu được kết quả. Không đăng lại trước khi kiểm tra." : message });
  }
  const status = results.every((r) => r.status === "published") ? "published" : "needs_action";
  const { error: saveError } = await db.from("posts").update({ status, published_at: status === "published" ? new Date().toISOString() : null }).eq("id", id);
  return { results, warning: saveError ? "Không lưu được trạng thái tổng của bài." : null };
}
