// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";
import { createClientServer, createClientServiceRole } from "@/lib/supabase/server";
import { requireWorkspaceEditor } from "@/lib/workspace-access";
import { getPublisherForAccount } from "@/services/automation.service";
vi.mock("@/lib/supabase/server", () => ({ createClientServer: vi.fn(), createClientServiceRole: vi.fn() }));
vi.mock("@/lib/workspace-access", () => ({ requireWorkspaceEditor: vi.fn() }));
vi.mock("@/services/automation.service", () => ({ getPublisherForAccount: vi.fn() }));
const id = "550e8400-e29b-41d4-a716-446655440000";
beforeEach(() => vi.resetAllMocks());
it.each(["pending", "published"])("only sends pending targets: %s", async (status) => {
  const target = { id, social_account_id: id, platform: "facebook", media_ids: [id], caption: "Caption", publish_status: status, remote_post_id: status === "published" ? "remote" : null };
  function query(table: string) {
    let updating = false;
    const result = () => ({ data: table === "posts" ? { id, workspace_id: id } : table === "social_accounts" ? { id, platform: "facebook", access_token_encrypted: Buffer.from("token").toString("base64") } : table === "media_assets" ? [{ id, file_url: "https://example.com/photo.jpg", mime_type: "image/jpeg" }] : updating ? { id } : [target], error: null });
    const chain = { select: vi.fn(() => chain), in: vi.fn(() => chain), eq: vi.fn(() => chain), update: vi.fn(() => { updating = true; return chain; }), single: async () => result(), maybeSingle: async () => result(), then: (resolve: (value: unknown) => unknown) => Promise.resolve(result()).then(resolve) };
    return chain;
  }
  const db = { from: query } as unknown as ReturnType<typeof createClientServiceRole>;
  vi.mocked(createClientServiceRole).mockReturnValue(db);
  vi.mocked(createClientServer).mockResolvedValue({ auth: { getUser: async () => ({ data: { user: { id } } }) } } as unknown as Awaited<ReturnType<typeof createClientServer>>);
  vi.mocked(requireWorkspaceEditor).mockResolvedValue({ db, user: { id } } as Awaited<ReturnType<typeof requireWorkspaceEditor>>);
  const publish = vi.fn().mockResolvedValue({ success: true, remotePostId: "remote" });
  vi.mocked(getPublisherForAccount).mockResolvedValue({ publishContentWithMedia: publish } as unknown as Awaited<ReturnType<typeof getPublisherForAccount>>);
  const response = await POST(new Request("https://example.com", { method: "POST" }), { params: Promise.resolve({ id }) });
  expect(response.status).toBe(200);
  expect((await response.json()).results[0].status).toBe("published");
  expect(publish).toHaveBeenCalledTimes(status === "pending" ? 1 : 0);
  if (status === "pending") expect(publish).toHaveBeenCalledWith("Caption", "https://example.com/photo.jpg");
});