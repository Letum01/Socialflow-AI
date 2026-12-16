import { createClientServiceRole } from "@/lib/supabase/server";
import { requireWorkspaceAdmin } from "@/lib/admin-auth";
import { PostAnalytics } from "@/types/database";
import { collectAnalyticsSchema, analyticsQuerySchema, type CollectAnalyticsInput, type AnalyticsQueryInput } from "@/validators/analytics.schema";

/**
 * Thu thập số liệu analytics cho bài đăng (Server Action)
 */
export async function collectAnalytics(data: CollectAnalyticsInput) {
  const validated = collectAnalyticsSchema.parse(data);
  const supabase = createClientServiceRole();

  // Lấy workspace_id từ post_target
  const { data: postTarget, error: targetError } = await supabase
    .from("post_targets")
    .select(`
      *,
      post: posts (workspace_id)
    `)
    .eq("id", validated.postTargetId)
    .single();

  if (targetError || !postTarget) {
    return { error: "Không tìm thấy bài đăng mục tiêu" };
  }

  const workspaceId = postTarget.post.workspace_id;

  const access = await requireWorkspaceAdmin(workspaceId);
  if (access.error) return { error: access.error };

  // Upsert analytics (cập nhật nếu đã tồn tại cho post_target_id này)
  const { data: analytics, error } = await supabase
    .from("post_analytics")
    .upsert({
      workspace_id: workspaceId,
      post_target_id: validated.postTargetId,
      platform: validated.platform,
      remote_post_id: validated.remotePostId || null,
      impressions: validated.impressions,
      reach: validated.reach,
      engagement: validated.engagement,
      likes: validated.likes,
      comments: validated.comments,
      shares: validated.shares,
      saves: validated.saves,
      clicks: validated.clicks,
      collected_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { analytics, error: null };
}

/**
 * Lấy danh sách analytics của workspace
 */
export async function getAnalytics(query: AnalyticsQueryInput) {
  const validated = analyticsQuerySchema.parse(query);
  const access = await requireWorkspaceAdmin(validated.workspaceId);
  if (access.error) return { error: access.error };
  const supabase = access.db;

  let queryBuilder = supabase
    .from("post_analytics")
    .select(`
      *,
      post_target: post_targets (
        id,
        platform,
        caption,
        post: posts (id, title, content, status)
      )
    `)
    .eq("workspace_id", validated.workspaceId)
    .order("collected_at", { ascending: false });

  if (validated.platform) {
    queryBuilder = queryBuilder.eq("platform", validated.platform);
  }

  if (validated.startDate) {
    queryBuilder = queryBuilder.gte("collected_at", validated.startDate);
  }

  if (validated.endDate) {
    queryBuilder = queryBuilder.lte("collected_at", validated.endDate);
  }

  const { data, error } = await queryBuilder;

  if (error) return { error: error.message };

  return { analytics: (data || []) as PostAnalytics[], error: null };
}

/**
 * Lấy tổng hợp thống kê cho dashboard
 */
export async function getAnalyticsSummary(workspaceId: string) {
  const access = await requireWorkspaceAdmin(workspaceId);
  if (access.error) return { error: access.error };
  const supabase = access.db;

  const { data: analytics, error } = await supabase
    .from("post_analytics")
    .select("impressions, reach, engagement, likes, comments, shares, saves, clicks, platform")
    .eq("workspace_id", workspaceId);

  if (error) return { error: error.message };

  const summary = (analytics || []).reduce(
    (acc, item) => {
      acc.totalImpressions += item.impressions;
      acc.totalReach += item.reach;
      acc.totalEngagement += item.engagement;
      acc.totalLikes += item.likes;
      acc.totalComments += item.comments;
      acc.totalShares += item.shares;
      acc.totalSaves += item.saves;
      acc.totalClicks += item.clicks;
      acc.postCount += 1;
      return acc;
    },
    {
      totalImpressions: 0,
      totalReach: 0,
      totalEngagement: 0,
      totalLikes: 0,
      totalComments: 0,
      totalShares: 0,
      totalSaves: 0,
      totalClicks: 0,
      postCount: 0,
    }
  );

  return { summary, error: null };
}