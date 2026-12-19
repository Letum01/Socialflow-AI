// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";
import { createClientServiceRole } from "@/lib/supabase/server";
import { requireWorkspaceEditor } from "@/lib/workspace-access";

vi.mock("@/lib/supabase/server", () => ({ createClientServiceRole: vi.fn() }));
vi.mock("@/lib/workspace-access", () => ({ requireWorkspaceEditor: vi.fn() }));

const id = "550e8400-e29b-41d4-a716-446655440000";
const now = new Date("2026-12-19T03:00:00.000Z");

function request(scheduledAt: string) {
  return POST(
    new Request("https://example.com", { method: "POST", body: JSON.stringify({ scheduledAt }) }),
    { params: Promise.resolve({ id }) },
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  vi.resetAllMocks();
});

afterEach(() => vi.useRealTimers());

it("rejects schedules less than five minutes ahead", async () => {
  const response = await request(new Date(now.getTime() + 4 * 60 * 1000).toISOString());

  expect(response.status).toBe(400);
  expect((await response.json()).error).toContain("ít nhất 5 phút");
  expect(createClientServiceRole).not.toHaveBeenCalled();
});

it("queues a schedule at least five minutes ahead", async () => {
  const rpc = vi.fn().mockResolvedValue({ error: null });
  const db = {
    from: (table: string) => {
      const rows = table === "posts"
        ? { id, workspace_id: id, status: "draft", scheduled_at: null }
        : table === "post_targets"
          ? [{ id: "target-1", platform: "threads", publish_status: "pending" }]
          : null;
      const query = {
        data: rows,
        error: null,
        select: () => query,
        eq: () => query,
        maybeSingle: async () => ({ data: rows, error: null }),
        single: async () => ({ data: rows, error: null }),
        then: (resolve: (value: unknown) => unknown) => Promise.resolve({ data: rows, error: null }).then(resolve),
      };
      return query;
    },
    rpc,
  } as unknown as ReturnType<typeof createClientServiceRole>;

  vi.mocked(createClientServiceRole).mockReturnValue(db);
  vi.mocked(requireWorkspaceEditor).mockResolvedValue({ db, user: { id } } as Awaited<ReturnType<typeof requireWorkspaceEditor>>);

  const scheduledAt = new Date(now.getTime() + 5 * 60 * 1000 + 1000).toISOString();
  const response = await request(scheduledAt);

  expect(response.status).toBe(200);
  expect(rpc).toHaveBeenCalledWith("schedule_image_post", { p_post_id: id, p_due_at: scheduledAt });
  expect((await response.json()).scheduledAt).toBe(scheduledAt);
});
