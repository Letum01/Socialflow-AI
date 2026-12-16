// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";
import { createClientServer, createClientServiceRole } from "@/lib/supabase/server";

vi.mock("@/lib/supabase/server", () => ({ createClientServer: vi.fn(), createClientServiceRole: vi.fn() }));
beforeEach(() => vi.resetAllMocks());

function request() {
  const form = new FormData();
  form.append("workspaceId", "550e8400-e29b-41d4-a716-446655440000");
  form.append("file", new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "photo.png", { type: "image/png" }));
  return new Request("https://example.com/api/media/upload", { method: "POST", body: form });
}

it("requires authentication outside local development", async () => {
  vi.mocked(createClientServer).mockResolvedValue({ auth: { getUser: async () => ({ data: { user: null } }) } } as unknown as Awaited<ReturnType<typeof createClientServer>>);
  expect((await POST(request())).status).toBe(401);
  expect(createClientServiceRole).not.toHaveBeenCalled();
});

it.each([false, true])("uploads and rolls back on database failure=%s", async (saveFails) => {
  vi.mocked(createClientServer).mockResolvedValue({ auth: { getUser: async () => ({ data: { user: { id: "user" } } }) } } as unknown as Awaited<ReturnType<typeof createClientServer>>);
  const remove = vi.fn().mockResolvedValue({ error: null });
  const upload = vi.fn().mockResolvedValue({ error: null });
  const storage = { upload, remove, getPublicUrl: () => ({ data: { publicUrl: "https://example.com/photo.png" } }) };
  const memberQuery = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: async () => ({ data: { role: "editor" }, error: null }) };
  const insert = vi.fn(() => ({ select: () => ({ single: async () => ({ data: saveFails ? null : { id: "media" }, error: saveFails ? { message: "database error" } : null }) }) }));
  vi.mocked(createClientServiceRole).mockReturnValue({
    from: (table: string) => table === "workspace_members" ? memberQuery : { insert },
    storage: { getBucket: async () => ({ data: { public: true }, error: null }), from: () => storage },
  } as unknown as ReturnType<typeof createClientServiceRole>);
  expect((await POST(request())).status).toBe(saveFails ? 500 : 201);
  expect(upload).toHaveBeenCalledOnce();
  expect(remove).toHaveBeenCalledTimes(saveFails ? 1 : 0);
  expect(insert).toHaveBeenCalledWith(expect.objectContaining({ original_name: "photo.png", file_size: 8 }));
});