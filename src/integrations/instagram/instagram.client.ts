/**
 * Instagram API Client
 * Gọi Instagram Graph API theo tài liệu chính thức: developers.facebook.com/docs/instagram-api
 */

const INSTAGRAM_API_VERSION = "v19.0";
const INSTAGRAM_API_BASE = `https://graph.facebook.com/${INSTAGRAM_API_VERSION}`;

/**
 * Lấy danh sách Instagram Business Accounts của user
 * GET /me/accounts?fields=instagram_business_account
 */
export async function getInstagramAccounts(accessToken: string) {
  const response = await fetch(
    `${INSTAGRAM_API_BASE}/me/accounts?fields=instagram_business_account{id,username,profile_picture_url,biography,followers_count}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Instagram API error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Tạo media container cho ảnh (bước 1 của đăng ảnh lên Instagram)
 * POST /{ig-user-id}/media?image_url=...&caption=...
 */
export async function createInstagramMediaContainer(
  accessToken: string,
  instagramAccountId: string,
  imageUrl: string,
  caption?: string
) {
  const response = await fetch(
    `${INSTAGRAM_API_BASE}/${instagramAccountId}/media`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        image_url: imageUrl,
        caption: caption || "",
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Create Instagram media container error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Đăng bài kèm ảnh lên Instagram (bước 2: publish media container)
 * POST /{ig-user-id}/media_publish?creation_id=...
 */
export async function publishInstagramMediaContainer(
  accessToken: string,
  instagramAccountId: string,
  creationId: string
) {
  const response = await fetch(
    `${INSTAGRAM_API_BASE}/${instagramAccountId}/media_publish`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        creation_id: creationId,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Publish Instagram media container error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Kiểm tra trạng thái bài viết
 * GET /{creation-id}?fields=status_code,status
 */
export async function getInstagramPostStatus(
  accessToken: string,
  creationId: string
) {
  const response = await fetch(
    `${INSTAGRAM_API_BASE}/${creationId}?fields=status_code,status`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Get Instagram post status error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Lấy insights của bài viết Instagram
 * GET /{media-id}/insights?metric=engagement,impressions,reach,likes,comments,shares
 */
export async function getInstagramPostInsights(
  accessToken: string,
  mediaId: string
) {
  const response = await fetch(
    `${INSTAGRAM_API_BASE}/${mediaId}/insights?metric=engagement,impressions,reach,likes,comments,shares,saved`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Get Instagram insights error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Làm mới long-lived access token
 * GET /oauth/access_token?grant_type=ig_refresh_token&access_token=...
 */
export async function refreshInstagramAccessToken(accessToken: string) {
  const response = await fetch(
    `${INSTAGRAM_API_BASE}/oauth/access_token?grant_type=ig_refresh_token&access_token=${accessToken}`,
    {
      method: "GET",
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Refresh Instagram token error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Lấy thông tin chi tiết Instagram Business Account
 * GET /{ig-user-id}?fields=id,username,profile_picture_url,biography,followers_count
 */
export async function getInstagramAccountInfo(
  accessToken: string,
  instagramAccountId: string
) {
  const response = await fetch(
    `${INSTAGRAM_API_BASE}/${instagramAccountId}?fields=id,username,profile_picture_url,biography,followers_count`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Get Instagram account info error: ${response.status} ${error}`);
  }

  return response.json();
}