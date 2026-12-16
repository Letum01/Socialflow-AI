import { NextResponse } from "next/server";
import { createClientServer } from "@/lib/supabase/server";
import { SocialAccount } from "@/types/database";

/**
 * POST /api/facebook/publish
 * Đăng bài viết lên Facebook Page
 * Body: { postId, socialAccountId, caption, imageUrl?, userId }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { postId, socialAccountId, caption, imageUrl, userId } = body;

    if (!postId || !socialAccountId || !caption || !userId) {
      return NextResponse.json({ error: "Thiếu thông tin bắt buộc" }, { status: 400 });
    }

    const supabase = await createClientServer();

    const { data: account, error: accountError } = await supabase
      .from("social_accounts")
      .select("*")
      .eq("id", socialAccountId)
      .single();

    if (accountError || !account) {
      return NextResponse.json({ error: "Không tìm thấy tài khoản Facebook" }, { status: 404 });
    }

    const { data: member, error: memberError } = await supabase
      .from("workspace_members")
      .select("role")
      .eq("workspace_id", account.workspace_id)
      .eq("user_id", userId)
      .single();

    if (memberError || !member) {
      return NextResponse.json({ error: "Không có quyền truy cập" }, { status: 403 });
    }

    if (!["owner", "admin", "editor"].includes(member.role)) {
      return NextResponse.json({ error: "Chỉ owner, admin hoặc editor mới được đăng bài" }, { status: 403 });
    }

    const { createFacebookPublisher } = await import("@/integrations/facebook/facebook.adapter");
    const publisher = createFacebookPublisher(account as SocialAccount);

    const validation = await publisher.validateContent(caption);
    if (!validation.isValid) {
      return NextResponse.json({ error: validation.errors.join(", ") }, { status: 400 });
    }

    let publishResult;
    if (imageUrl) {
      publishResult = await publisher.publishContentWithMedia(caption, imageUrl);
    } else {
      publishResult = await publisher.publishContent(caption);
    }

    if (!publishResult.success) {
      return NextResponse.json({ error: publishResult.error }, { status: 500 });
    }

    const { error: updateError } = await supabase
      .from("post_targets")
      .update({
        publish_status: "published",
        remote_post_id: publishResult.remotePostId,
        published_time: new Date().toISOString(),
      })
      .eq("post_id", postId)
      .eq("social_account_id", socialAccountId);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      remotePostId: publishResult.remotePostId,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}