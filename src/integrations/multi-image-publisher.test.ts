import { afterEach, expect, it, vi } from "vitest";
import { publishMultipleImages } from "./multi-image-publisher";
import { SocialAccount } from "@/types/database";
afterEach(() => vi.unstubAllGlobals());
const urls = ["https://example.com/1.jpg", "https://example.com/2.jpg", "https://example.com/3.jpg"];
it.each(["facebook", "instagram", "threads"] as const)("publishes three images as one %s post", async (platform) => {
  let nextId = 0;
  const fetchMock = vi.fn(async (_url: string, options: RequestInit) => ({ ok: true, json: async () => options.method === "GET" ? { status: "FINISHED", status_code: "FINISHED" } : { id: `id-${++nextId}` } }));
  vi.stubGlobal("fetch", fetchMock);
  const result = await publishMultipleImages({ platform, account_id: "account", access_token_encrypted: "token" } as SocialAccount, "Caption", urls);
  expect(result.success).toBe(true);
  const posts = fetchMock.mock.calls.filter(([, options]) => options.method === "POST");
  expect(posts).toHaveLength(platform === "facebook" ? 4 : 5);
  const final = posts.at(-1)!;
  if (platform === "facebook") {
    expect(final[0]).toContain("/account/feed");
    expect((final[1].body as URLSearchParams).get("message")).toBe("Caption");
    expect(JSON.parse((final[1].body as URLSearchParams).get("attached_media")!)).toHaveLength(3);
    expect((posts[0][1].body as URLSearchParams).get("published")).toBe("false");
  } else {
    const parent = posts[3][1].body as URLSearchParams;
    expect(parent.get("media_type")).toBe("CAROUSEL");
    expect(parent.get("children")).toBe("id-1,id-2,id-3");
    expect(parent.get(platform === "threads" ? "text" : "caption")).toBe("Caption");
    expect(final[0]).toContain(platform === "threads" ? "/threads_publish" : "/media_publish");
  }
});
it("does not publish a partial carousel when a child fails", async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: {} }) });
  vi.stubGlobal("fetch", fetchMock);
  await expect(publishMultipleImages({ platform: "instagram", account_id: "account" } as SocialAccount, "Caption", urls)).rejects.toThrow();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});