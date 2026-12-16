import { createClientServer } from "@/lib/supabase/server";
import type { Campaign, CampaignPost } from "@/types/database";

export type { Campaign, CampaignPost };
import {
  createCampaignSchema,
  updateCampaignSchema,
  addPostToCampaignSchema,
  type CreateCampaignInput,
  type UpdateCampaignInput,
  type AddPostToCampaignInput,
} from "@/validators/campaign.schema";

/**
 * Tạo chiến dịch mới (Server Action)
 */
export async function createCampaign(data: CreateCampaignInput, userId: string) {
  const validated = createCampaignSchema.parse(data);
  const supabase = await createClientServer();

  const workspaceId = validated.workspaceId;
  if (!workspaceId) {
    return { error: "Thiếu thông tin workspace" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được tạo chiến dịch" };
  }

  const { data: campaign, error } = await supabase
    .from("campaigns")
    .insert({
      workspace_id: workspaceId,
      user_id: userId,
      name: validated.name,
      description: validated.description || null,
      goal: validated.goal || null,
      status: validated.status || "draft",
      start_date: validated.startDate || null,
      end_date: validated.endDate || null,
      budget_amount: validated.budgetAmount || null,
      budget_currency: validated.budgetCurrency || "VND",
      ai_planned: false,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { campaign, error: null };
}

/**
 * Lấy danh sách chiến dịch của workspace
 */
export async function getCampaigns(workspaceId: string, userId: string) {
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
    .from("campaigns")
    .select(`
      *,
      campaign_posts (
        *,
        post: posts (id, title, content, status, scheduled_at)
      )
    `)
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { campaigns: data || [], error: null };
}

/**
 * Lấy chi tiết chiến dịch
 */
export async function getCampaign(campaignId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: campaign, error } = await supabase
    .from("campaigns")
    .select(`
      *,
      campaign_posts (
        *,
        post: posts (id, title, content, status, scheduled_at, post_targets (*))
      )
    `)
    .eq("id", campaignId)
    .single();

  if (error) return { error: error.message };

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", campaign.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập chiến dịch này" };
  }

  return { campaign, error: null };
}

/**
 * Cập nhật chiến dịch (Server Action)
 */
export async function updateCampaign(
  campaignId: string,
  userId: string,
  data: UpdateCampaignInput
) {
  const validated = updateCampaignSchema.parse(data);
  const supabase = await createClientServer();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("workspace_id, status")
    .eq("id", campaignId)
    .single();

  if (!campaign) {
    return { error: "Không tìm thấy chiến dịch" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", campaign.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập chiến dịch này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được cập nhật chiến dịch" };
  }

  const updateData: Record<string, unknown> = {};
  if (validated.name !== undefined) updateData.name = validated.name;
  if (validated.description !== undefined) updateData.description = validated.description;
  if (validated.goal !== undefined) updateData.goal = validated.goal;
  if (validated.status !== undefined) updateData.status = validated.status;
  if (validated.startDate !== undefined) updateData.start_date = validated.startDate;
  if (validated.endDate !== undefined) updateData.end_date = validated.endDate;
  if (validated.budgetAmount !== undefined) updateData.budget_amount = validated.budgetAmount;
  if (validated.budgetCurrency !== undefined) updateData.budget_currency = validated.budgetCurrency;

  const { data: updated, error } = await supabase
    .from("campaigns")
    .update(updateData)
    .eq("id", campaignId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { campaign: updated, error: null };
}

/**
 * Xóa chiến dịch (Server Action)
 */
export async function deleteCampaign(campaignId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("workspace_id")
    .eq("id", campaignId)
    .single();

  if (!campaign) {
    return { error: "Không tìm thấy chiến dịch" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", campaign.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa chiến dịch" };
  }

  const { error } = await supabase.from("campaigns").delete().eq("id", campaignId);
  if (error) return { error: error.message };

  return { success: true };
}

/**
 * Thêm bài viết vào chiến dịch
 */
export async function addPostToCampaign(campaignId: string, userId: string, data: AddPostToCampaignInput) {
  const validated = addPostToCampaignSchema.parse(data);
  const supabase = await createClientServer();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("workspace_id, status")
    .eq("id", campaignId)
    .single();

  if (!campaign) {
    return { error: "Không tìm thấy chiến dịch" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", campaign.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập chiến dịch này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được quản lý chiến dịch" };
  }

  const { data: existing } = await supabase
    .from("campaign_posts")
    .select("position")
    .eq("campaign_id", campaignId)
    .order("position", { ascending: false })
    .limit(1);

  const position = validated.position ?? (existing?.[0]?.position ?? 0) + 1;

  const { data: campaignPost, error } = await supabase
    .from("campaign_posts")
    .insert({
      campaign_id: campaignId,
      post_id: validated.postId,
      position,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { campaignPost, error: null };
}

/**
 * Xóa bài viết khỏi chiến dịch
 */
export async function removePostFromCampaign(campaignId: string, postId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("workspace_id")
    .eq("id", campaignId)
    .single();

  if (!campaign) {
    return { error: "Không tìm thấy chiến dịch" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", campaign.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập chiến dịch này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được quản lý chiến dịch" };
  }

  const { error } = await supabase
    .from("campaign_posts")
    .delete()
    .eq("campaign_id", campaignId)
    .eq("post_id", postId);

  if (error) return { error: error.message };

  return { success: true };
}

/**
 * Kích hoạt/tạm dừng chiến dịch
 */
export async function toggleCampaignStatus(
  campaignId: string,
  userId: string,
  status: "active" | "paused"
) {
  return updateCampaign(campaignId, userId, { status });
}