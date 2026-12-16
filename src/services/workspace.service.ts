import { createClientServer } from "@/lib/supabase/server";
import { createWorkspaceSchema, updateWorkspaceSchema, CreateWorkspaceInput, UpdateWorkspaceInput } from "@/validators/workspace.schema";

export async function createWorkspace(data: CreateWorkspaceInput, userId: string) {
  const validated = createWorkspaceSchema.parse(data);
  const supabase = await createClientServer();

  const { data: workspace, error } = await supabase
    .from("workspaces")
    .insert({ ...validated, owner_id: userId })
    .select()
    .single();

  if (error) return { error: error.message };

  const { error: memberError } = await supabase
    .from("workspace_members")
    .insert({ workspace_id: workspace.id, user_id: userId, role: "owner" });

  if (memberError) return { error: memberError.message };

  return { workspace, error: null };
}

export async function getUserWorkspaces(userId: string) {
  const supabase = await createClientServer();

  const { data, error } = await supabase
    .from("workspace_members")
    .select("*, workspace: workspaces (*)")
    .eq("user_id", userId);

  if (error) return { error: error.message };

  return { workspaces: data?.map((wm) => wm.workspace) || [], error: null };
}

export async function getWorkspace(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  const { data, error } = await supabase
    .from("workspace_members")
    .select("*, workspace: workspaces (*)")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (error) return { error: error.message };

  return { workspace: data?.workspace, member: data, error: null };
}

export async function updateWorkspace(workspaceId: string, userId: string, data: UpdateWorkspaceInput) {
  const validated = updateWorkspaceSchema.parse(data);
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) return { error: "Không có quyền truy cập workspace này" };

  if (!["owner", "admin"].includes(member.role)) {
    return { error: "Chỉ owner hoặc admin mới được cập nhật workspace" };
  }

  const { data: workspace, error } = await supabase
    .from("workspaces")
    .update(validated)
    .eq("id", workspaceId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { workspace, error: null };
}

export async function deleteWorkspace(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa workspace" };
  }

  const { error } = await supabase.from("workspaces").delete().eq("id", workspaceId);
  if (error) return { error: error.message };

  return { success: true };
}

export async function addWorkspaceMember(workspaceId: string, userId: string, newUserId: string, role: "owner" | "admin" | "editor" | "viewer" = "viewer") {
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) return { error: "Không có quyền truy cập workspace này" };

  if (!["owner", "admin"].includes(member.role)) {
    return { error: "Chỉ owner hoặc admin mới được thêm thành viên" };
  }

  const { data, error } = await supabase
    .from("workspace_members")
    .insert({ workspace_id: workspaceId, user_id: newUserId, role })
    .select()
    .single();

  if (error) return { error: error.message };

  return { member: data, error: null };
}

export async function removeWorkspaceMember(workspaceId: string, currentUserId: string, targetUserId: string) {
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", currentUserId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa thành viên" };
  }

  if (targetUserId === currentUserId) {
    return { error: "Không thể xóa chính mình khỏi workspace" };
  }

  const { error } = await supabase
    .from("workspace_members")
    .delete()
    .eq("workspace_id", workspaceId)
    .eq("user_id", targetUserId);

  if (error) return { error: error.message };

  return { success: true };
}

export async function getWorkspaceMembers(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: memberCheck, error: checkError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (checkError || !memberCheck) return { error: "Không có quyền truy cập workspace này" };

  const { data, error } = await supabase
    .from("workspace_members")
    .select("*, user: profiles (*)")
    .eq("workspace_id", workspaceId);

  if (error) return { error: error.message };

  return { members: data || [], error: null };
}

export async function switchWorkspace(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  const { data, error } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { error: "Không tìm thấy workspace hoặc không có quyền truy cập" };

  return { success: true, workspaceId };
}