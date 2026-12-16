// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { GET, POST } from "./route";
import { requireWorkspaceEditor } from "@/lib/workspace-access";
vi.mock("@/lib/workspace-access", () => ({ requireWorkspaceEditor: vi.fn() }));
const id = "550e8400-e29b-41d4-a716-446655440000";
beforeEach(() => vi.resetAllMocks());
it("rejects invalid payload before accessing data", async () => {
  expect((await POST(new Request("https://example.com/api/image-posts", { method: "POST", body: "{}" }))).status).toBe(400);
  expect(requireWorkspaceEditor).not.toHaveBeenCalled();
});
it("requires membership for composing and saving", async () => {
  vi.mocked(requireWorkspaceEditor).mockResolvedValue({ error: "Vui lòng đăng nhập Admin.", status: 401 });
  expect((await GET(new Request(`https://example.com/api/image-posts?workspaceId=${id}`))).status).toBe(401);
  expect((await POST(new Request("https://example.com/api/image-posts", { method: "POST", body: JSON.stringify({ workspaceId: id, content: "Caption", mediaId: id, accountIds: [id] }) }))).status).toBe(401);
});