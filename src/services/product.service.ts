import { createClientServer } from "@/lib/supabase/server";
import { createProductSchema, updateProductSchema, CreateProductInput, UpdateProductInput } from "@/validators/product.schema";

/**
 * Tạo sản phẩm mới (Server Action)
 */
export async function createProduct(data: CreateProductInput, userId: string) {
  const validated = createProductSchema.parse(data);
  const supabase = await createClientServer();

  // Lấy workspace_id từ user
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không tìm thấy workspace của người dùng" };
  }

  // Kiểm tra quyền (editor trở lên)
  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Không có quyền tạo sản phẩm" };
  }

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      ...validated,
      workspace_id: member.workspace_id,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { product, error: null };
}

/**
 * Lấy danh sách sản phẩm của workspace (Server Component)
 */
export async function getProducts(workspaceId: string, userId: string) {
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
    .from("products")
    .select("*, category: categories(*)")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { products: data || [], error: null };
}

/**
 * Lấy chi tiết sản phẩm (Server Component)
 */
export async function getProduct(productId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: product, error } = await supabase
    .from("products")
    .select("*, category: categories(*), variants: product_variants(*), media: product_media(*, media_asset: media_assets(*))")
    .eq("id", productId)
    .single();

  if (error) return { error: error.message };

  // Kiểm tra quyền truy cập workspace
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", product.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập sản phẩm này" };
  }

  return { product, error: null };
}

/**
 * Cập nhật sản phẩm (Server Action)
 */
export async function updateProduct(productId: string, userId: string, data: UpdateProductInput) {
  const validated = updateProductSchema.parse(data);
  const supabase = await createClientServer();

  const { data: product } = await supabase
    .from("products")
    .select("workspace_id")
    .eq("id", productId)
    .single();

  if (!product) {
    return { error: "Không tìm thấy sản phẩm" };
  }

  // Kiểm tra quyền
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", product.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập sản phẩm này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được cập nhật sản phẩm" };
  }

  const { data: updated, error } = await supabase
    .from("products")
    .update(validated)
    .eq("id", productId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { product: updated, error: null };
}

/**
 * Xóa sản phẩm (Server Action)
 */
export async function deleteProduct(productId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: product } = await supabase
    .from("products")
    .select("workspace_id")
    .eq("id", productId)
    .single();

  if (!product) {
    return { error: "Không tìm thấy sản phẩm" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", product.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa sản phẩm" };
  }

  const { error } = await supabase.from("products").delete().eq("id", productId);
  if (error) return { error: error.message };

  return { success: true };
}