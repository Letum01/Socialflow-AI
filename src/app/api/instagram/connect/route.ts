import { NextResponse } from "next/server";

/**
 * POST /api/instagram/connect
 * Kết nối tài khoản Instagram Business vào workspace
 * Body: { workspaceId, userId, instagramAccountId, username, accessToken, tokenExpiresAt?, scopes? }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, userId, instagramAccountId, username, accessToken, tokenExpiresAt, scopes } = body;

    if (!workspaceId || !userId || !instagramAccountId || !username || !accessToken) {
      return NextResponse.json({ error: "Thiếu thông tin bắt buộc" }, { status: 400 });
    }

    const { connectSocialAccount } = await import("@/services/social-account.service");

    const result = await connectSocialAccount({
      workspaceId,
      userId,
      platform: "instagram",
      accountId: instagramAccountId,
      username,
      displayName: username,
      accessToken,
      tokenExpiresAt,
      scopes,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, account: result.account });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}