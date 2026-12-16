import { NextResponse } from "next/server";
import { createClientServiceRole } from "@/lib/supabase/server";
import { requireWorkspaceAdmin } from "@/lib/admin-auth";
import { getThreadsAccount, decodeAccessToken } from "@/integrations/threads/threads.client";

/**
 * GET /api/social-accounts?workspaceId=...
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");

    if (!workspaceId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspaceId", accounts: [] },
        { status: 400 }
      );
    }

    const supabase = createClientServiceRole();
    const { data, error } = await supabase
      .from("social_accounts")
      .select("id,workspace_id,platform,account_id,username,display_name,avatar_url,profile_url,token_expires_at,scopes,is_active,created_at,updated_at")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message, accounts: [] }, { status: 400 });
    }

    return NextResponse.json({ accounts: data || [], error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định", accounts: [] },
      { status: 500 }
    );
  }
}

/**
 * POST /api/social-accounts
 * Kết nối tài khoản mạng xã hội (Threads / Facebook / Instagram)
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      workspaceId,
      platform = "threads",
      accountId,
      username,
      displayName,
      avatarUrl,
      accessToken,
      tokenExpiresAt,
      scopes,
    } = body;

    if (!workspaceId || !accountId || !username || !accessToken) {
      return NextResponse.json(
        { error: "Thiếu thông tin bắt buộc (workspaceId, accountId, username, accessToken)" },
        { status: 400 }
      );
    }

    const access = await requireWorkspaceAdmin(workspaceId);
    if (access.error) return NextResponse.json({ error: access.error }, { status: access.status });
    const supabase = access.db;
    let resolvedAccountId = String(accountId);
    let resolvedUsername = String(username);
    let resolvedDisplayName = displayName;
    let resolvedAvatarUrl = avatarUrl;

    if (platform === "threads") {
      try {
        const profile = await getThreadsAccount(decodeAccessToken(String(accessToken)));
        resolvedAccountId = String(profile.id);
        resolvedUsername = profile.username || resolvedUsername;
        resolvedDisplayName = profile.name || resolvedDisplayName;
        resolvedAvatarUrl = profile.threads_profile_picture_url || resolvedAvatarUrl;
      } catch (error) {
        return NextResponse.json({ error: `Token Threads không khớp hoặc không có quyền: ${error instanceof Error ? error.message : "Không thể xác minh token"}` }, { status: 400 });
      }
    }

    const encryptedToken = Buffer.from(String(accessToken)).toString("base64");

    const { data: account, error } = await supabase
      .from("social_accounts")
      .upsert(
        {
          workspace_id: workspaceId,
          platform,
          account_id: resolvedAccountId,
          username: resolvedUsername,
          display_name: resolvedDisplayName || null,
          avatar_url: resolvedAvatarUrl || null,
          access_token_encrypted: encryptedToken,
          token_expires_at: tokenExpiresAt || null,
          scopes: scopes || null,
          is_active: true,
        },
        { onConflict: "platform,account_id" }
      )
      .select("id,workspace_id,platform,account_id,username,display_name,avatar_url,profile_url,token_expires_at,scopes,is_active,created_at,updated_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, account, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}