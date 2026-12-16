/**
 * Facebook API Client
 * Gọi Facebook Graph API theo tài liệu chính thức: developers.facebook.com/docs/graph-api
 */

const FACEBOOK_API_VERSION = "v19.0";
const FACEBOOK_API_BASE = `https://graph.facebook.com/${FACEBOOK_API_VERSION}`;

/**
 * Lấy danh sách Facebook Pages của user
 * GET /me/accounts?fields=id,name,access_token,profile_picture_url
 */
export async function getFacebookPages(accessToken: string) {
  const response = await fetch(
    `${FACEBOOK_API_BASE}/me/accounts?fields=id,name,access_token,profile_picture_url,category`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Facebook API error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Đăng bài viết văn bản lên Facebook Page
 * POST /{page-id}/feed?message=...
 */
export async function publishFacebookPost(
  pageAccessToken: string,
  pageId: string,
  message: string
) {
  const response = await fetch(
    `${FACEBOOK_API_BASE}/${pageId}/feed`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${pageAccessToken}`,
      },
      body: JSON.stringify({
        message,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Publish Facebook post error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Đăng bài kèm ảnh lên Facebook Page
 * POST /{page-id}/photos?url=...&caption=...
 */
export async function publishFacebookPhoto(
  pageAccessToken: string,
  pageId: string,
  imageUrl: string,
  caption?: string
) {
  const response = await fetch(
    `${FACEBOOK_API_BASE}/${pageId}/photos`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${pageAccessToken}`,
      },
      body: JSON.stringify({
        url: imageUrl,
        caption: caption || "",
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Publish Facebook photo error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Kiểm tra trạng thái bài viết
 * GET /{post-id}?fields=id,status_type,created_time
 */
export async function getFacebookPostStatus(
  pageAccessToken: string,
  postId: string
) {
  const response = await fetch(
    `${FACEBOOK_API_BASE}/${postId}?fields=id,status_type,created_time`,
    {
      headers: {
        Authorization: `Bearer ${pageAccessToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Get Facebook post status error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Làm mới long-lived access token
 * GET /oauth/access_token?grant_type=fb_exchange_token&fb_exchange_token=...
 */
export async function refreshFacebookAccessToken(
  appId: string,
  appSecret: string,
  shortLivedToken: string
) {
  const response = await fetch(
    `${FACEBOOK_API_BASE}/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${shortLivedToken}`,
    {
      method: "GET",
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Refresh Facebook token error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Lấy insights của bài viết
 * GET /{post-id}/insights?metric=post_engagement,post_impressions,post_reach
 */
export async function getFacebookPostInsights(
  pageAccessToken: string,
  postId: string
) {
  const response = await fetch(
    `${FACEBOOK_API_BASE}/${postId}/insights?metric=post_engagement,post_impressions,post_reach,post_reactions_like,post_reactions_love,post_comments,post_shares`,
    {
      headers: {
        Authorization: `Bearer ${pageAccessToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Get Facebook insights error: ${response.status} ${error}`);
  }

  return response.json();
}