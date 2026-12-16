/**
 * Threads API Client
 * Gọi Threads API chính thức (developers.facebook.com/docs/threads)
 */

const THREADS_API_VERSION = "v1.0";
const THREADS_API_BASE = `https://graph.threads.net/${THREADS_API_VERSION}`;

export function decodeAccessToken(encryptedOrRaw: string): string {
  if (!encryptedOrRaw) return "";
  // Nếu token đã ở dạng token thật (bắt đầu bằng THAA / EAA...) thì giữ nguyên
  if (/^(TH|EA)[A-Za-z0-9_-]{10,}/.test(encryptedOrRaw)) {
    return encryptedOrRaw;
  }
  try {
    const decoded = Buffer.from(encryptedOrRaw, "base64").toString("utf8");
    // Kiểm tra xem decoded có phải là ASCII hợp lệ không
    if (decoded && /^[\x20-\x7E]+$/.test(decoded)) {
      return decoded;
    }
  } catch {}
  return encryptedOrRaw;
}

/**
 * Lấy thông tin tài khoản Threads
 * GET /me?fields=id,username,name,threads_profile_picture_url,threads_biography
 */
export async function getThreadsAccount(accessToken: string) {
  const token = decodeAccessToken(accessToken);
  const response = await fetch(
    `${THREADS_API_BASE}/me?fields=id,username,name,threads_profile_picture_url,threads_biography`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Threads API error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Tạo media container cho ảnh (bước 1)
 * POST /{threads-user-id}/threads?media_type=IMAGE&image_url=...&text=...
 */
export async function createMediaContainer(
  accessToken: string,
  threadsUserId: string,
  imageUrl: string,
  caption?: string
) {
  const token = decodeAccessToken(accessToken);
  const params = new URLSearchParams({
    media_type: "IMAGE",
    image_url: imageUrl,
    text: caption || "",
  });

  const response = await fetch(
    `${THREADS_API_BASE}/${threadsUserId}/threads?${params.toString()}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Create media container error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Đăng bài viết văn bản lên Threads (2 bước theo chuẩn Threads API: tạo TEXT container -> publish)
 */
export async function publishTextPost(
  accessToken: string,
  threadsUserId: string,
  text: string
) {
  const token = decodeAccessToken(accessToken);
  const createParams = new URLSearchParams({
    media_type: "TEXT",
    text,
  });

  const createRes = await fetch(
    `${THREADS_API_BASE}/${threadsUserId}/threads?${createParams.toString()}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!createRes.ok) {
    const error = await createRes.text();
    throw new Error(`Create text container error: ${createRes.status} ${error}`);
  }

  const container = await createRes.json();
  return publishMediaContainer(token, threadsUserId, container.id);
}

/**
 * Đăng container lên Threads (bước 2)
 * POST /{threads-user-id}/threads_publish?creation_id=...
 */
export async function publishMediaContainer(
  accessToken: string,
  threadsUserId: string,
  creationId: string
) {
  const token = decodeAccessToken(accessToken);
  const params = new URLSearchParams({
    creation_id: creationId,
  });

  const response = await fetch(
    `${THREADS_API_BASE}/${threadsUserId}/threads_publish?${params.toString()}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Publish media container error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Kiểm tra trạng thái đăng bài
 * GET /{creation-id}?fields=status
 */
export async function getPublishStatus(accessToken: string, creationId: string) {
  const token = decodeAccessToken(accessToken);
  const response = await fetch(
    `${THREADS_API_BASE}/${creationId}?fields=status`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Get publish status error: ${response.status} ${error}`);
  }

  return response.json();
}

/**
 * Làm mới access token
 * GET /refresh_access_token?grant_type=th_refresh_token&access_token=...
 */
export async function refreshAccessToken(accessToken: string) {
  const token = decodeAccessToken(accessToken);
  const response = await fetch(
    `${THREADS_API_BASE}/refresh_access_token?grant_type=th_refresh_token&access_token=${encodeURIComponent(token)}`,
    {
      method: "GET",
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Refresh token error: ${response.status} ${error}`);
  }

  return response.json();
}