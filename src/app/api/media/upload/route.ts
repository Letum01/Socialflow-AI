import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceAdmin } from "@/lib/admin-auth";
import { IMAGE_TYPES, MAX_IMAGE_SIZE, matchesImageSignature, validateImage } from "@/lib/media-upload";

const BUCKET = "product-images";

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const origin = req.headers.get("origin");
    if (origin && origin !== url.origin) {
      return NextResponse.json({ error: "Nguồn yêu cầu không hợp lệ." }, { status: 403 });
    }
    if (Number(req.headers.get("content-length")) > MAX_IMAGE_SIZE + 64 * 1024) {
      return NextResponse.json({ error: "Mỗi ảnh không được vượt quá 4 MB." }, { status: 413 });
    }
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    const workspaceId = form?.get("workspaceId");
    const folder = String(form?.get("folder") || "products").trim();
    if (!(file instanceof File) || !z.uuid().safeParse(workspaceId).success || !/^[a-zA-Z0-9_-]{1,64}$/.test(folder)) {
      return NextResponse.json({ error: "Chọn ảnh và workspace hợp lệ. Thư mục chỉ gồm chữ không dấu, số, dấu - hoặc _." }, { status: 400 });
    }
    const validationError = validateImage(file);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

    const auth = await requireWorkspaceAdmin(String(workspaceId));
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const supabase = auth.db;

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!matchesImageSignature(bytes, file.type)) {
      return NextResponse.json({ error: "Nội dung file không khớp định dạng ảnh." }, { status: 400 });
    }
    const { data: bucket, error: bucketError } = await supabase.storage.getBucket(BUCKET);
    if (bucketError) {
      if (String(bucketError.statusCode) !== "404") throw new Error(bucketError.message);
      const { error } = await supabase.storage.createBucket(BUCKET, {
        public: true, fileSizeLimit: MAX_IMAGE_SIZE, allowedMimeTypes: IMAGE_TYPES,
      });
      if (error && String(error.statusCode) !== "409") throw new Error(error.message);
      const { data: created, error: checkError } = await supabase.storage.getBucket(BUCKET);
      if (checkError || !created?.public) throw new Error("Bucket product-images phải được cấu hình Public để dùng URL ảnh.");
    } else if (!bucket?.public) {
      return NextResponse.json({ error: "Bucket product-images đang riêng tư. Hãy dùng bucket công khai cho ảnh sản phẩm; không đổi quyền nếu bucket có ảnh nhạy cảm." }, { status: 409 });
    }

    const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
    const name = `${crypto.randomUUID()}.${extension}`;
    const path = `${workspaceId}/${folder}/${name}`;
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: file.type, upsert: false });
    if (uploadError) throw new Error(uploadError.message);
    const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(path);
    const { data: media, error: saveError } = await supabase.from("media_assets").insert({
      workspace_id: workspaceId, file_name: name, original_name: file.name,
      file_path: path, file_url: publicUrl, file_type: "image", mime_type: file.type,
      file_size: file.size, folder, tags: [],
    }).select().single();
    if (saveError) {
      const { error: cleanupError } = await supabase.storage.from(BUCKET).remove([path]);
      return NextResponse.json({ error: cleanupError
        ? "Không lưu được thư viện. File đã tải lên Storage nhưng chưa xóa được; vui lòng kiểm tra Storage."
        : "Không lưu được thư viện. File vừa tải đã được hoàn tác." }, { status: 500 });
    }
    return NextResponse.json({ media, error: null }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Không thể tải ảnh lên." }, { status: 500 });
  }
}