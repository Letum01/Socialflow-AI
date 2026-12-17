// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";
import { createClientServiceRole } from "@/lib/supabase/server";
import { requireWorkspaceEditor } from "@/lib/workspace-access";

vi.mock("@/lib/supabase/server", () => ({ createClientServiceRole: vi.fn() }));
vi.mock("@/lib/workspace-access", () => ({ requireWorkspaceEditor: vi.fn() }));

const id = "550e8400-e29b-41d4-a716-446655440000";

function request() {
  return POST(new Request("https://example.com", { method: "POST" }), { params: Promise.resolve({ id }) });
}

beforeEach(() => vi.resetAllMocks());

it("rejects an invalid post id", async () => {
  const response = await POST(new Request("https://example.com", { method: "POST" }), { params: Promise.resolve({ id: "bad-id" }) });
  expect(response.status).toBe(400);
});

it("rejects posts that are not waiting for action", async () => {
  const db = { from: () => ({ select: () => ({ eq: () => ({ single: async () => ({ data: { id, workspace_id: id, status: "published" }, error: null }) }) }) }) } as unknown as ReturnType<typeof createClientServiceRole>;
  vi.mocked(createClientServiceRole).mockReturnValue(db);
  vi.mocked(requireWorkspaceEditor).mockResolvedValue({ db, user: { id } } as Awaited<ReturnType<typeof requireWorkspaceEditor>>);

  const response = await request();
  expect(response.status).toBe(409);
});

it("requeues a needs_action post through the database function", async () => {
  const rpc = vi.fn().mockResolvedValue({ error: null });
  const db = {
    from: () => ({ select: () => ({ eq: () => ({ single: async () => ({ data: { id, workspace_id: id, status: "needs_action" }, error: null }) }) }) }),
    rpc,
  } as unknown as ReturnType<typeof createClientServiceRole>;
  vi.mocked(createClientServiceRole).mockReturnValue(db);
  vi.mocked(requireWorkspaceEditor).mockResolvedValue({ db, user: { id } } as Awaited<ReturnType<typeof requireWorkspaceEditor>>);

  const response = await request();
  expect(response.status).toBe(200);
  expect(rpc).toHaveBeenCalledWith("retry_image_post_schedule", { p_post_id: id });
  expect((await response.json()).queued).toBe(true);
});