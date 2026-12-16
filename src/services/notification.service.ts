import { createClientServer } from "@/lib/supabase/server";
import { Notification } from "@/types/database";
import { createNotificationSchema, markNotificationReadSchema, type CreateNotificationInput, type MarkNotificationReadInput } from "@/validators/notification.schema";

/**
 * Tạo thông báo mới (Server Action)
 */
export async function createNotification(data: CreateNotificationInput) {
  const validated = createNotificationSchema.parse(data);
  const supabase = await createClientServer();

  // Kiểm tra quyền truy cập workspace
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", validated.workspaceId)
    .eq("user_id", validated.userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  const { data: notification, error } = await supabase
    .from("notifications")
    .insert({
      workspace_id: validated.workspaceId,
      user_id: validated.userId,
      type: validated.type,
      title: validated.title,
      message: validated.message,
      is_read: false,
      related_post_id: validated.relatedPostId || null,
      related_campaign_id: validated.relatedCampaignId || null,
      action_url: validated.actionUrl || null,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { notification, error: null };
}

/**
 * Lấy danh sách thông báo của người dùng
 */
export async function getNotifications(userId: string, workspaceId?: string, limit = 50) {
  const supabase = await createClientServer();

  let queryBuilder = supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (workspaceId) {
    queryBuilder = queryBuilder.eq("workspace_id", workspaceId);
  }

  const { data, error } = await queryBuilder;

  if (error) return { error: error.message };

  return { notifications: (data || []) as Notification[], error: null };
}

/**
 * Đánh dấu thông báo đã đọc/chưa đọc
 */
export async function markNotificationRead(data: MarkNotificationReadInput, userId: string) {
  const validated = markNotificationReadSchema.parse(data);
  const supabase = await createClientServer();

  // Kiểm tra quyền sở hữu thông báo
  const { data: notification } = await supabase
    .from("notifications")
    .select("user_id")
    .eq("id", validated.notificationId)
    .single();

  if (!notification) {
    return { error: "Không tìm thấy thông báo" };
  }

  if (notification.user_id !== userId) {
    return { error: "Không có quyền cập nhật thông báo này" };
  }

  const { data: updated, error } = await supabase
    .from("notifications")
    .update({ is_read: validated.isRead })
    .eq("id", validated.notificationId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { notification: updated, error: null };
}

/**
 * Đánh dấu tất cả thông báo đã đọc
 */
export async function markAllNotificationsRead(userId: string, workspaceId?: string) {
  const supabase = await createClientServer();

  let queryBuilder = supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", userId)
    .eq("is_read", false);

  if (workspaceId) {
    queryBuilder = queryBuilder.eq("workspace_id", workspaceId);
  }

  const { error } = await queryBuilder;
  if (error) return { error: error.message };

  return { success: true };
}

/**
 * Xóa thông báo
 */
export async function deleteNotification(notificationId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: notification } = await supabase
    .from("notifications")
    .select("user_id")
    .eq("id", notificationId)
    .single();

  if (!notification) {
    return { error: "Không tìm thấy thông báo" };
  }

  if (notification.user_id !== userId) {
    return { error: "Không có quyền xóa thông báo này" };
  }

  const { error } = await supabase.from("notifications").delete().eq("id", notificationId);
  if (error) return { error: error.message };

  return { success: true };
}

/**
 * Đếm thông báo chưa đọc
 */
export async function countUnreadNotifications(userId: string, workspaceId?: string) {
  const supabase = await createClientServer();

  let queryBuilder = supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("is_read", false);

  if (workspaceId) {
    queryBuilder = queryBuilder.eq("workspace_id", workspaceId);
  }

  const { count, error } = await queryBuilder;
  if (error) return { error: error.message };

  return { count: count || 0, error: null };
}