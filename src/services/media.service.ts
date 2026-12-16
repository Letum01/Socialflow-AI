import { createClientServer } from "@/lib/supabase/server";
import { createClientServiceRole } from "@/lib/supabase/server";
import { uploadMediaSchema, UploadMediaInput } from "@/validators/media.schema";
import { MediaAsset } from "@/types/database";

/**
 * Lấy danh sách media của workspace (Server Component)
 */
export async function getMediaAssets(workspaceId: string, userId: string) {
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
    .from("media_assets")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { media: data || [], error: null };
}

/**
 * Lấy URL upload từ Supabase Storage (Server Action)
 * Trả về signed URL để client upload trực tiếp lên Storage
 */
export async function getUploadUrl(workspaceId: string, userId: string, fileName: string, fileType: "image" | "video", folder?: string) {
  const supabase = await createClientServer();

  // Kiểm tra quyền
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  const filePath = `${folder || "general"}/${Date.now()}_${fileName}`;
  const bucket = fileType === "image" ? "product-images" : "product-videos";

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(filePath);

  if (error) return { error: error.message };

  return { uploadUrl: data.signedUrl, filePath, bucket, error: null };
}

/**
 * Lưu thông tin media vào database sau khi upload (Server Action)
 */
export async function createMediaAsset(data: UploadMediaInput & {
  fileName: string;
  originalName: string;
  filePath: string;
  fileUrl: string;
  fileType: "image" | "video";
  mimeType: string;
  fileSize: number;
}) {
  const validated = uploadMediaSchema.parse(data);
  const supabase = await createClientServer();

  const { data: media, error } = await supabase
    .from("media_assets")
    .insert({
      workspace_id: validated.workspace_id,
      file_name: data.fileName,
      original_name: data.originalName,
      file_path: data.filePath,
      file_url: data.fileUrl,
      file_type: data.fileType,
      mime_type: data.mimeType,
      file_size: data.fileSize,
      folder: validated.folder,
      tags: validated.tags,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { media: media as MediaAsset, error: null };
}

/**
 * Xóa media (Server Action)
 */
export async function deleteMediaAsset(mediaId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: media } = await supabase
    .from("media_assets")
    .select("workspace_id, file_path, file_type")
    .eq("id", mediaId)
    .single();

  if (!media) {
    return { error: "Không tìm thấy media" };
  }

  // Kiểm tra quyền
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", media.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa media" };
  }

  // Xóa file khỏi Storage
  const bucket = media.file_type === "image" ? "product-images" : "product-videos";
  const serviceRoleSupabase = createClientServiceRole();
  await serviceRoleSupabase.storage.from(bucket).remove([media.file_path]);

  // Xóa record trong database
  const { error } = await supabase.from("media_assets").delete().eq("id", mediaId);
  if (error) return { error: error.message };

  return { success: true };
}