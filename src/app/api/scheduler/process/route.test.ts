import { afterEach, expect, it, vi } from "vitest";
import { POST } from "./route";
import { createClientServiceRole } from "@/lib/supabase/server";
vi.mock("@/lib/supabase/server", () => ({ createClientServer: vi.fn(), createClientServiceRole: vi.fn() }));
vi.mock("@/services/image-post-publish.service", () => ({ publishImagePost: vi.fn() }));
afterEach(() => vi.resetAllMocks());

it("rejects missing secret", async () => {
  vi.stubEnv("SCHEDULER_SECRET", "");
  const response = await POST(new Request("https://example.com/api/scheduler/process", { method: "POST" }));
  expect(response.status).toBe(401);
});

it("rejects invalid secret", async () => {
  vi.stubEnv("SCHEDULER_SECRET", "this-is-a-very-long-and-secure-secret-key-32");
  const response = await POST(new Request("https://example.com/api/scheduler/process", { method: "POST", headers: { Authorization: "Bearer wrong" } }));
  expect(response.status).toBe(401);
});

it("accepts secrets copied with quotes or line breaks", async () => {
  const secret = "this-is-a-very-long-and-secure-secret-key-32";
  vi.stubEnv("SCHEDULER_SECRET", `\"${secret}\"\n`);
  vi.mocked(createClientServiceRole).mockReturnValue({ rpc: async () => ({ data: [], error: null }) } as unknown as Awaited<ReturnType<typeof createClientServiceRole>>);
  const response = await POST(new Request("https://example.com/api/scheduler/process", { method: "POST", headers: { Authorization: `Bearer '${secret}'\r\n` } }));
  expect(response.status).toBe(200);
  expect((await response.json()).processed).toBe(0);
});

it("processes a claimed job and returns success", async () => {
  vi.stubEnv("SCHEDULER_SECRET", "this-is-a-very-long-and-secure-secret-key-32");
  vi.mocked(createClientServiceRole).mockReturnValue({
    rpc: vi.fn()
      .mockResolvedValueOnce({ data: [{ post_id: "post-123", status: "pending", due_at: new Date().toISOString() }], error: null })
      .mockResolvedValue({ data: [], error: null }),
    from: () => ({ update: () => ({ eq: () => ({ eq: async () => ({ error: null }) }) }) }),
  } as unknown as Awaited<ReturnType<typeof createClientServiceRole>>);
  const { publishImagePost } = await import("@/services/image-post-publish.service");
  vi.mocked(publishImagePost).mockResolvedValue({ results: [{ targetId: "target-1", platform: "threads", status: "published", remotePostId: "123", error: null }], warning: null });
  const response = await POST(new Request("https://example.com/api/scheduler/process", { method: "POST", headers: { Authorization: "Bearer this-is-a-very-long-and-secure-secret-key-32" } }));
  expect(response.status).toBe(200);
  expect((await response.json()).processed).toBe(1);
});

it("returns zero when no jobs are due", async () => {
  vi.stubEnv("SCHEDULER_SECRET", "this-is-a-very-long-and-secure-secret-key-32");
  vi.mocked(createClientServiceRole).mockReturnValue({
    rpc: async () => ({ data: [], error: null }),
  } as unknown as Awaited<ReturnType<typeof createClientServiceRole>>);
  const response = await POST(new Request("https://example.com/api/scheduler/process", { method: "POST", headers: { Authorization: "Bearer this-is-a-very-long-and-secure-secret-key-32" } }));
  expect(response.status).toBe(200);
  expect((await response.json()).processed).toBe(0);
});