import { NextResponse } from "next/server";

/**
 * POST /api/facebook/connect
 * Kết nối tài khoản Facebook Page vào workspace
 * Body: { workspaceId, userId, pageId, pageName, accessToken, tokenExpiresAt?, scopes? }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, userId, pageId, pageName, accessToken, tokenExpiresAt, scopes } = body;

    if (!workspaceId || !userId || !pageId || !pageName || !accessToken) {
      return NextResponse.json({ error: "Thiếu thông tin bắt buộc" }, { status: 400 });
    }

    const { connectSocialAccount } = await import("@/services/social-account.service");

    const result = await connectSocialAccount({
      workspaceId,
      userId,
      platform: "facebook",
      accountId: pageId,
      username: pageName,
      displayName: pageName,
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