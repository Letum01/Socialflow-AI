import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceEditor } from "@/lib/workspace-access";
import { imagePostSchema } from "@/validators/image-post.schema";

export async function GET(req: Request) {
  try {
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!z.uuid().safeParse(workspaceId).success) {
      return NextResponse.json({ error: "Workspace không hợp lệ." }, { status: 400 });
    }
    
    const access = await requireWorkspaceEditor(workspaceId!);
    if (access.error) {
      console.error(`[GET /api/image-posts] Access denied:`, access.error);
      return NextResponse.json({ error: access.error }, { status: access.status });
    }
    
    const [accounts, media] = await Promise.all([
      access.db.from("social_accounts").select("id,platform,display_name,username,token_expires_at").eq("workspace_id", workspaceId).eq("is_active", true),
      access.db.from("media_assets").select("id,original_name,file_url,mime_type").eq("workspace_id", workspaceId).eq("file_type", "image").order("created_at", { ascending: false }),
    ]);
    
    if (accounts.error || media.error) {
      console.error(`[GET /api/image-posts] DB error:`, { accounts: accounts.error, media: media.error });
      return NextResponse.json({ error: "Không tải được tài khoản hoặc thư viện ảnh." }, { status: 500 });
    }
    
    return NextResponse.json({ accounts: accounts.data, media: media.data });
  } catch (error) {
    console.error(`[GET /api/image-posts] Server error:`, error);
    return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Request body không hợp lệ." }, { status: 400 });
    }

    const parsed = imagePostSchema.safeParse(body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
      console.error(`[POST /api/image-posts] Validation error:`, errors);
      return NextResponse.json({ error: `Lỗi dữ liệu: ${errors}` }, { status: 400 });
    }

    const { workspaceId, content, accountIds } = parsed.data;
    const mediaIds = parsed.data.mediaIds ?? [parsed.data.mediaId!];

    const access = await requireWorkspaceEditor(workspaceId);
    if (access.error) {
      console.error(`[POST /api/image-posts] Access denied:`, access.error);
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const { db, user } = access;
    const [accountsRes, mediaRes] = await Promise.all([
      db.from("social_accounts").select("id,platform,token_expires_at").eq("workspace_id", workspaceId).eq("is_active", true).in("id", accountIds),
      db.from("media_assets").select("id,file_url,mime_type").eq("workspace_id", workspaceId).eq("file_type", "image").in("id", mediaIds),
    ]);

    if (accountsRes.error) {
      console.error(`[POST /api/image-posts] Accounts error:`, accountsRes.error);
      return NextResponse.json({ error: "Lỗi tải tài khoản." }, { status: 500 });
    }
    if (mediaRes.error) {
      console.error(`[POST /api/image-posts] Media error:`, mediaRes.error);
      return NextResponse.json({ error: "Lỗi tải ảnh." }, { status: 500 });
    }

    const accounts = accountsRes.data || [];
    const media = mediaRes.data || [];

    if (accounts.length !== accountIds.length) {
      return NextResponse.json({ error: `Chỉ tìm thấy ${accounts.length}/${accountIds.length} tài khoản.` }, { status: 400 });
    }
    if (media.length !== mediaIds.length) {
      return NextResponse.json({ error: `Chỉ tìm thấy ${media.length}/${mediaIds.length} ảnh.` }, { status: 400 });
    }

    const badUrls = media.filter((m) => !m.file_url.startsWith("https://"));
    if (badUrls.length) {
      return NextResponse.json({ error: "Tất cả ảnh phải có URL HTTPS." }, { status: 400 });
    }

    const expiredTokens = accounts.filter((a) => a.token_expires_at && new Date(a.token_expires_at) <= new Date());
    if (expiredTokens.length) {
      return NextResponse.json({ error: "Có tài khoản hết hạn token. Vui lòng làm mới token." }, { status: 400 });
    }

    if (accounts.some((a) => a.platform === "threads") && content.length > 500) {
      return NextResponse.json({ error: "Threads tối đa 500 ký tự." }, { status: 400 });
    }
    if (accounts.some((a) => a.platform === "instagram") && media.some((m) => m.mime_type !== "image/jpeg")) {
      return NextResponse.json({ error: "Instagram cần ảnh JPG." }, { status: 400 });
    }
    if (accounts.some((a) => a.platform === "threads") && media.some((m) => !["image/jpeg", "image/png"].includes(m.mime_type))) {
      return NextResponse.json({ error: "Threads cần ảnh JPG/PNG." }, { status: 400 });
    }

    const { data: post, error } = await db.from("posts").insert({ workspace_id: workspaceId, user_id: user.id, content, status: "draft" }).select("id").single();
    if (error) {
      console.error(`[POST /api/image-posts] Insert post error:`, error);
      return NextResponse.json({ error: "Không lưu bản nháp." }, { status: 500 });
    }

    const { error: targetError } = await db.from("post_targets").insert(
      accounts.map((a) => ({ post_id: post.id, social_account_id: a.id, platform: a.platform, caption: content, media_ids: mediaIds, publish_status: "pending" }))
    );
    if (targetError) {
      await db.from("posts").delete().eq("id", post.id);
      console.error(`[POST /api/image-posts] Insert targets error:`, targetError);
      return NextResponse.json({ error: "Không lưu tài khoản nhận bài." }, { status: 500 });
    }

    return NextResponse.json({ postId: post.id }, { status: 201 });
  } catch (error) {
    console.error(`[POST /api/image-posts] Error:`, error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Lỗi server" }, { status: 500 });
  }
}
