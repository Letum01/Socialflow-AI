import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ImageUpload } from "./image-upload";

beforeEach(() => {
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:preview"), revokeObjectURL: vi.fn() }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("uploads a selected image and refreshes the library", async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ media: { id: "image" } }) });
  vi.stubGlobal("fetch", fetchMock);
  const refresh = vi.fn().mockResolvedValue(undefined);
  render(<ImageUpload workspaceId="workspace" onUploaded={refresh} />);
  const user = userEvent.setup();
  await user.upload(screen.getByLabelText("Chọn ảnh trên máy"), new File(["image"], "photo.png", { type: "image/png" }));
  await user.click(screen.getByRole("button", { name: "Tải lên (1 ảnh)" }));
  expect(await screen.findByText("Đã tải 1/1 ảnh.")).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledWith("/api/media/upload", expect.objectContaining({ method: "POST", body: expect.any(FormData) }));
  expect(refresh).toHaveBeenCalledOnce();
});

it("retains failed files for retry and shows the server error", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: "Storage unavailable" }) }));
  render(<ImageUpload workspaceId="workspace" onUploaded={vi.fn()} />);
  const user = userEvent.setup();
  await user.upload(screen.getByLabelText("Chọn ảnh trên máy"), new File(["image"], "photo.png", { type: "image/png" }));
  await user.click(screen.getByRole("button", { name: "Tải lên (1 ảnh)" }));
  expect(await screen.findByText(/Storage unavailable/)).toBeTruthy();
  expect((screen.getByRole("button", { name: "Tải lên (1 ảnh)" }) as HTMLButtonElement).disabled).toBe(false);
});