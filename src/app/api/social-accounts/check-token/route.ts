import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceAdmin } from "@/lib/admin-auth";
import { decodeAccessToken, getThreadsAccount } from "@/integrations/threads/threads.client";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = z.object({ accountId: z.uuid() }).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "accountId không hợp lệ." }, { status: 400 });
    }

    const { createClientServiceRole } = await import("@/lib/supabase/server");
    const lookupDb = createClientServiceRole();
    const { data: account, error } = await lookupDb.from("social_accounts").select("*").eq("id", parsed.data.accountId).single();
    if (error || !account) return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });

    const access = await requireWorkspaceAdmin(account.workspace_id);
    if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
    const db = access.db;
    if (account.platform !== "threads") {
      return NextResponse.json({ isValid: false, isExpired: false, message: "Kiểm tra token hiện chỉ hỗ trợ Threads." });
    }

    const profile = await getThreadsAccount(decodeAccessToken(account.access_token_encrypted));
    const idMatches = String(profile.id) === String(account.account_id);
    if (!idMatches) {
      const { error: syncError } = await db.from("social_accounts").update({
        account_id: String(profile.id),
        username: profile.username || account.username,
        display_name: profile.name || account.display_name,
        avatar_url: profile.threads_profile_picture_url || account.avatar_url,
        updated_at: new Date().toISOString(),
      }).eq("id", account.id);
      if (syncError) throw new Error(`Token hợp lệ nhưng không đồng bộ được Threads User ID: ${syncError.message}`);
    }
    const result = { isConnected: true, syncedAccountId: String(profile.id) };
    const expiresAt = account.token_expires_at ? new Date(account.token_expires_at) : null;
    const isExpired = Boolean(expiresAt && expiresAt.getTime() <= Date.now());

    return NextResponse.json({
      isValid: result.isConnected && !isExpired,
      isExpired,
      expiresAt: expiresAt?.toISOString() || null,
      daysUntilExpire: expiresAt ? Math.ceil((expiresAt.getTime() - Date.now()) / 86400000) : null,
      message: isExpired ? "Token đã hết hạn." : result.isConnected ? "Token còn hiệu lực và Threads User ID đã được đồng bộ." : "Token không hoạt động.",
    });
  } catch (error) {
    return NextResponse.json({ isValid: false, isExpired: false, message: error instanceof Error ? error.message : "Không thể kiểm tra token." }, { status: 500 });
  }
}
