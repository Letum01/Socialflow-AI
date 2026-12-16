import { createClientServer } from "@/lib/supabase/server";
import { createCategorySchema, updateCategorySchema, CreateCategoryInput, UpdateCategoryInput } from "@/validators/category.schema";

/**
 * Tạo danh mục mới (Server Action)
 */
export async function createCategory(data: CreateCategoryInput, userId: string) {
  const validated = createCategorySchema.parse(data);
  const supabase = await createClientServer();

  // Kiểm tra workspace_id từ validated (cần thêm vào schema)
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không tìm thấy workspace của người dùng" };
  }

  const { data: category, error } = await supabase
    .from("categories")
    .insert({
      ...validated,
      workspace_id: member.workspace_id,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { category, error: null };
}

/**
 * Lấy danh sách danh mục của workspace (Server Component)
 */
export async function getCategories(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  // Kiểm tra quyền truy cập workspace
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
    .from("categories")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { categories: data || [], error: null };
}

/**
 * Cập nhật danh mục (Server Action)
 */
export async function updateCategory(categoryId: string, userId: string, data: UpdateCategoryInput) {
  const validated = updateCategorySchema.parse(data);
  const supabase = await createClientServer();

  // Kiểm tra quyền admin/owner qua categories
  const { data: category } = await supabase
    .from("categories")
    .select("workspace_id")
    .eq("id", categoryId)
    .single();

  if (!category) {
    return { error: "Không tìm thấy danh mục" };
  }

  const { data: memberCheck, error: checkError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", category.workspace_id)
    .eq("user_id", userId)
    .single();

  if (checkError || !memberCheck || !["owner", "admin"].includes(memberCheck.role)) {
    return { error: "Chỉ owner hoặc admin mới được cập nhật danh mục" };
  }

  const { data: updated, error } = await supabase
    .from("categories")
    .update(validated)
    .eq("id", categoryId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { category: updated, error: null };
}

/**
 * Xóa danh mục (Server Action)
 */
export async function deleteCategory(categoryId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: category } = await supabase
    .from("categories")
    .select("workspace_id")
    .eq("id", categoryId)
    .single();

  if (!category) {
    return { error: "Không tìm thấy danh mục" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", category.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa danh mục" };
  }

  const { error } = await supabase.from("categories").delete().eq("id", categoryId);
  if (error) return { error: error.message };

  return { success: true };
}