import { NextResponse } from "next/server";
import { createClientServiceRole } from "@/lib/supabase/server";

/**
 * GET /api/media
 * Lấy danh sách media assets của workspace
 * Query: ?workspaceId=...
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");

    if (!workspaceId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspaceId", media: [] },
        { status: 400 }
      );
    }

    const supabase = createClientServiceRole();
    const { data, error } = await supabase
      .from("media_assets")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message, media: [] }, { status: 400 });
    }

    return NextResponse.json({ media: data || [], error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định", media: [] },
      { status: 500 }
    );
  }
}

/**
 * POST /api/media
 * Lưu media asset mới (hỗ trợ URL trực tiếp hoặc thông tin từ Supabase Storage)
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      workspaceId,
      fileName,
      originalName,
      filePath,
      fileUrl,
      fileType = "image",
      mimeType = "image/jpeg",
      fileSize = 0,
      folder = "general",
      tags = [],
    } = body;

    if (!workspaceId || !fileUrl) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspaceId hoặc fileUrl" },
        { status: 400 }
      );
    }

    const supabase = createClientServiceRole();
    const name = fileName || `media_${Date.now()}`;

    const { data: media, error } = await supabase
      .from("media_assets")
      .insert({
        workspace_id: workspaceId,
        file_name: name,
        original_name: originalName || name,
        file_path: filePath || `${folder}/${name}`,
        file_url: fileUrl,
        file_type: fileType,
        mime_type: mimeType,
        file_size: Number(fileSize) || 0,
        folder,
        tags: Array.isArray(tags) ? tags : [],
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ media, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/media?id=...
 * Xóa media asset
 */
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Thiếu ID media" }, { status: 400 });
    }

    const supabase = createClientServiceRole();
    const { data: media } = await supabase
      .from("media_assets")
      .select("file_path, file_type")
      .eq("id", id)
      .single();

    if (media?.file_path) {
      const bucket = media.file_type === "image" ? "product-images" : "product-videos";
      await supabase.storage.from(bucket).remove([media.file_path]).catch(() => {});
    }

    const { error } = await supabase.from("media_assets").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}