// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

afterEach(() => vi.unstubAllEnvs());
it("allows the local HMR websocket in development", async () => {
  vi.stubEnv("NODE_ENV", "development");
  const response = await proxy(new NextRequest("http://localhost:3000/workspace"));
  expect(response.headers.get("Content-Security-Policy")).toContain("ws://localhost:3000");
});
it("does not allow insecure websockets in production", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const response = await proxy(new NextRequest("https://example.com/workspace"));
  expect(response.headers.get("Content-Security-Policy")).not.toContain("ws://");
});
it("allows the scheduler authorization header to reach the protected route", async () => {
  const response = await proxy(new NextRequest("https://example.com/api/scheduler/process", {
    headers: { Authorization: "Bearer scheduler-secret" },
  }));
  expect(response.status).toBe(200);
});