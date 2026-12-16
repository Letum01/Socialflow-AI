import { createClientServer } from "@/lib/supabase/server";
import { Post, PostTarget } from "@/types/database";

/**
 * Tạo bài viết mới (Server Action)
 */
export async function createPost(data: {
  workspaceId: string;
  userId: string;
  title?: string;
  content?: string;
  status?: Post["status"];
  scheduledAt?: string;
  targets: Array<{
    socialAccountId: string;
    platform: PostTarget["platform"];
    caption: string;
    mediaIds?: string[];
    scheduledTime?: string;
  }>;
}) {
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", data.workspaceId)
    .eq("user_id", data.userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được tạo bài viết" };
  }

  const { data: post, error: postError } = await supabase
    .from("posts")
    .insert({
      workspace_id: data.workspaceId,
      user_id: data.userId,
      title: data.title || null,
      content: data.content || null,
      status: data.status || "draft",
      scheduled_at: data.scheduledAt || null,
    })
    .select()
    .single();

  if (postError) return { error: postError.message };

  const targetsToInsert = data.targets.map((target) => ({
    post_id: post.id,
    social_account_id: target.socialAccountId,
    platform: target.platform,
    caption: target.caption,
    media_ids: target.mediaIds || null,
    scheduled_time: target.scheduledTime || null,
    publish_status: "pending",
  }));

  const { error: targetsError } = await supabase
    .from("post_targets")
    .insert(targetsToInsert);

  if (targetsError) return { error: targetsError.message };

  return { post, error: null };
}

/**
 * Lấy danh sách bài viết của workspace (Server Component)
 */
export async function getPosts(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  const { data, error } = await supabase
    .from("posts")
    .select("*, post_targets(*, social_account: social_accounts(*))")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { posts: data || [], error: null };
}

/**
 * Lấy chi tiết bài viết (Server Component)
 */
export async function getPost(postId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: post, error } = await supabase
    .from("posts")
    .select("*, post_targets(*, social_account: social_accounts(*))")
    .eq("id", postId)
    .single();

  if (error) return { error: error.message };

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", post.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập bài viết này" };
  }

  return { post, error: null };
}

/**
 * Cập nhật bài viết (Server Action)
 */
export async function updatePost(
  postId: string,
  userId: string,
  data: {
    title?: string;
    content?: string;
    status?: Post["status"];
    scheduledAt?: string;
  }
) {
  const supabase = await createClientServer();

  const { data: post } = await supabase
    .from("posts")
    .select("workspace_id, status")
    .eq("id", postId)
    .single();

  if (!post) {
    return { error: "Không tìm thấy bài viết" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", post.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập bài viết này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được cập nhật bài viết" };
  }

  const { data: updated, error } = await supabase
    .from("posts")
    .update({
      title: data.title,
      content: data.content,
      status: data.status,
      scheduled_at: data.scheduledAt,
    })
    .eq("id", postId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { post: updated, error: null };
}

/**
 * Xóa bài viết (Server Action)
 */
export async function deletePost(postId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: post } = await supabase
    .from("posts")
    .select("workspace_id")
    .eq("id", postId)
    .single();

  if (!post) {
    return { error: "Không tìm thấy bài viết" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", post.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa bài viết" };
  }

  const { error } = await supabase.from("posts").delete().eq("id", postId);
  if (error) return { error: error.message };

  return { success: true };
}

/**
 * Duyệt bài viết (Server Action)
 */
export async function approvePost(postId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: post } = await supabase
    .from("posts")
    .select("workspace_id, status")
    .eq("id", postId)
    .single();

  if (!post) {
    return { error: "Không tìm thấy bài viết" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", post.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập" };
  }

  if (!["owner", "admin"].includes(member.role)) {
    return { error: "Chỉ owner hoặc admin mới được duyệt bài viết" };
  }

  const { data: updated, error } = await supabase
    .from("posts")
    .update({ status: "approved" })
    .eq("id", postId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { post: updated, error: null };
}

/**
 * Hủy lịch đăng bài (Server Action)
 */
export async function cancelScheduledPost(postId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: post } = await supabase
    .from("posts")
    .select("workspace_id, status")
    .eq("id", postId)
    .single();

  if (!post) {
    return { error: "Không tìm thấy bài viết" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", post.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Không có quyền hủy lịch đăng" };
  }

  const { data: updated, error } = await supabase
    .from("posts")
    .update({ status: "cancelled" })
    .eq("id", postId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { post: updated, error: null };
}