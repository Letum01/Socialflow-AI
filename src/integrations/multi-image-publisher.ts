import { SocialAccount } from "@/types/database";
import { decodeAccessToken } from "@/integrations/threads/threads.client";

// Shared application limit, deliberately conservative across providers.
export async function publishMultipleImages(account: SocialAccount, caption: string, urls: string[]) {
  if (urls.length < 2 || urls.length > 10) throw new Error("Chọn từ 2 đến 10 ảnh.");
  const base = account.platform === "threads" ? "https://graph.threads.com/v1.0" : "https://graph.facebook.com/v27.0";
  const decodedToken = decodeAccessToken(account.access_token_encrypted);
  const headers = { Authorization: `Bearer ${decodedToken}` };
  async function request(path: string, body?: Record<string, string>) {
    const response = await fetch(`${base}/${path}`, {
      method: body ? "POST" : "GET", headers,
      ...(body ? { body: new URLSearchParams(body) } : {}),
      signal: AbortSignal.timeout(30000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error) {
      const apiError = data.error?.message || data.error?.error_user_msg || data.error?.error_subcode;
      throw new Error(`Nền tảng từ chối xử lý ảnh (HTTP ${response.status})${apiError ? `: ${apiError}` : ". Kiểm tra quyền, định dạng ảnh và token."}`);
    }
    return data;
  }
  async function create(path: string, body: Record<string, string>): Promise<string> {
    const data = await request(path, body);
    if (!data.id) throw new Error("Nền tảng không trả về ID media.");
    return String(data.id);
  }
  async function ready(id: string) {
    const field = account.platform === "threads" ? "status" : "status_code";
    for (let attempt = 0; attempt < 5; attempt++) {
      const data = await request(`${id}?fields=${field}`);
      if (data[field] === "FINISHED") return;
      if (data[field] !== "IN_PROGRESS") throw new Error("Container ảnh không sẵn sàng để đăng.");
      if (attempt < 4) await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    throw new Error("Ảnh vẫn đang được nền tảng xử lý. Chưa gửi lệnh xuất bản.");
  }
  const ids: string[] = [];
  if (account.platform === "facebook") {
    for (const url of urls) ids.push(await create(`${account.account_id}/photos`, { url, published: "false" }));
    const id = await create(`${account.account_id}/feed`, { message: caption, attached_media: JSON.stringify(ids.map((id) => ({ media_fbid: id }))) });
    return { success: true, remotePostId: id };
  }
  const threads = account.platform === "threads";
  const endpoint = `${account.account_id}/${threads ? "threads" : "media"}`;
  for (const url of urls) {
    const id = await create(endpoint, { image_url: url, is_carousel_item: "true", ...(threads ? { media_type: "IMAGE" } : {}) });
    await ready(id);
    ids.push(id);
  }
  const parent = await create(endpoint, { media_type: "CAROUSEL", children: ids.join(","), [threads ? "text" : "caption"]: caption });
  await ready(parent);
  const id = await create(`${account.account_id}/${threads ? "threads_publish" : "media_publish"}`, { creation_id: parent });
  return { success: true, remotePostId: id };
}