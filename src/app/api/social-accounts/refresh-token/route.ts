import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceAdmin } from "@/lib/admin-auth";
import { decodeAccessToken, refreshAccessToken } from "@/integrations/threads/threads.client";
import { createClientServiceRole } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const parsed = z.object({ accountId: z.uuid() }).safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "accountId không hợp lệ." }, { status: 400 });

    const lookupDb = createClientServiceRole();
    const { data: account, error } = await lookupDb.from("social_accounts").select("*").eq("id", parsed.data.accountId).single();
    if (error || !account) return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });

    const access = await requireWorkspaceAdmin(account.workspace_id);
    if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
    if (account.platform !== "threads") return NextResponse.json({ error: "Chỉ hỗ trợ refresh token Threads." }, { status: 400 });

    const refreshed = await refreshAccessToken(decodeAccessToken(account.access_token_encrypted));
    if (!refreshed.access_token) return NextResponse.json({ error: "Threads không trả về token mới." }, { status: 502 });

    const expiresAt = refreshed.expires_in ? new Date(Date.now() + Number(refreshed.expires_in) * 1000).toISOString() : account.token_expires_at;
    const { error: updateError } = await access.db.from("social_accounts").update({
      access_token_encrypted: Buffer.from(refreshed.access_token).toString("base64"),
      token_expires_at: expiresAt,
      updated_at: new Date().toISOString(),
      is_active: true,
    }).eq("id", account.id);

    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });
    return NextResponse.json({ success: true, expiresAt, message: "Token Threads đã được làm mới." });
  } catch (error) {
    return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Không thể refresh token." }, { status: 400 });
  }
}
