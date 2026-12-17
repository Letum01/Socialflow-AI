// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST, PUT } from "./route";

const password = "test-password";

afterEach(() => vi.unstubAllEnvs());

describe("admin login API", () => {
  it("logs in with ADMIN_PASSWORD and sets an HttpOnly session cookie", async () => {
    vi.stubEnv("ADMIN_PASSWORD", password);

    const response = await POST(new Request("https://example.com/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password }),
      headers: { "content-type": "application/json" },
    }));

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("admin_session=admin_session_token");
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
  });

  it("rejects an incorrect password", async () => {
    vi.stubEnv("ADMIN_PASSWORD", password);

    const response = await POST(new Request("https://example.com/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: "wrong-password" }),
      headers: { "content-type": "application/json" },
    }));

    expect(response.status).toBe(401);
  });

  it("returns a configuration error instead of using a default production password", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "");

    const response = await POST(new Request("https://example.com/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password }),
      headers: { "content-type": "application/json" },
    }));

    expect(response.status).toBe(500);
    expect((await response.json()).error).toContain("ADMIN_PASSWORD");
  });

  it("recognizes the session cookie even when other cookies come first", async () => {
    const response = await GET(new Request("https://example.com/api/admin/login", {
      headers: { cookie: "other=value; admin_session=admin_session_token" },
    }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ authenticated: true });
  });

  it("clears the session cookie on logout", async () => {
    const response = await PUT(new Request("https://example.com/api/admin/login", { method: "PUT" }));

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("admin_session=");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});
