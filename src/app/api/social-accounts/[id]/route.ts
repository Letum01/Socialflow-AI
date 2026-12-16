import { NextResponse } from "next/server";
import { createClientServiceRole } from "@/lib/supabase/server";
import { SocialAccount } from "@/types/database";

/**
 * DELETE /api/social-accounts/[id]
 * Ngắt kết nối tài khoản mạng xã hội
 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createClientServiceRole();

    const { error } = await supabase.from("social_accounts").delete().eq("id", id);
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

/**
 * POST /api/social-accounts/[id]
 * Kiểm tra trạng thái kết nối tài khoản mạng xã hội
 */
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createClientServiceRole();

    const { data: account, error } = await supabase
      .from("social_accounts")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !account) {
      return NextResponse.json({ error: "Không tìm thấy tài khoản" }, { status: 404 });
    }

    const social = account as SocialAccount;
    if (social.platform === "threads") {
      const { createThreadsPublisher } = await import("@/integrations/threads/threads.adapter");
      const result = await createThreadsPublisher(social).checkConnection();
      return NextResponse.json(result);
    }

    if (social.platform === "facebook") {
      const { createFacebookPublisher } = await import("@/integrations/facebook/facebook.adapter");
      const result = await createFacebookPublisher(social).checkConnection();
      return NextResponse.json(result);
    }

    if (social.platform === "instagram") {
      const { createInstagramPublisher } = await import("@/integrations/instagram/instagram.adapter");
      const result = await createInstagramPublisher(social).checkConnection();
      return NextResponse.json(result);
    }

    return NextResponse.json({ isConnected: false, error: "Nền tảng chưa hỗ trợ" });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}