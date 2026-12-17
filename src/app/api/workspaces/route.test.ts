// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { POST } from "./route";
import { createClientServiceRole } from "@/lib/supabase/server";

vi.mock("@/lib/supabase/server", () => ({ createClientServiceRole: vi.fn() }));

describe("POST /api/workspaces validation", () => {
  it.each([
    JSON.stringify({ name: "Shop", slug: "giày dép" }),
    JSON.stringify({ name: "   ", slug: "shop" }),
    JSON.stringify({ name: "Shop", slug: "shop", ownerId: "invalid" }),
    "null",
    "{invalid",
  ])("returns 400 without accessing the database for %s", async (body) => {
    const response = await POST(new Request("http://localhost/api/workspaces", { method: "POST", body }));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBeTruthy();
    expect(createClientServiceRole).not.toHaveBeenCalled();
  });
});

it("explains missing owner setup without inserting a workspace", async () => {
  const from = vi.fn().mockReturnValue({ select: () => ({ limit: async () => ({ data: [], error: null }) }) });
  vi.mocked(createClientServiceRole).mockReturnValue({
    from,
    auth: { admin: { listUsers: async () => ({ data: { users: [] }, error: null }) } },
  } as unknown as ReturnType<typeof createClientServiceRole>);
  const response = await POST(new Request("http://localhost/api/workspaces", {
    method: "POST", body: JSON.stringify({ name: "Shop", slug: "shop" }),
  }));
  expect(response.status).toBe(409);
  expect((await response.json()).code).toBe("WORKSPACE_OWNER_REQUIRED");
  expect(from).toHaveBeenCalledTimes(1);
  expect(from).toHaveBeenCalledWith("profiles");
});