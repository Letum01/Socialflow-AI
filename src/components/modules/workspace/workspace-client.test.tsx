import { render, screen, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WorkspaceClient } from "./workspace-client";

const { toast } = vi.hoisted(() => ({ toast: vi.fn() }));
vi.mock("@/components/ui/use-toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/components/providers/workspace-provider", () => ({
  useWorkspace: () => ({ workspaces: [], workspaceId: "", dbReady: true, dbError: null, setActiveWorkspaceId: vi.fn(), refreshWorkspaces: vi.fn() }),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe("Workspace form", () => {
  it("keeps generating the Vietnamese slug until manually edited", async () => {
    const user = userEvent.setup();
    render(<WorkspaceClient />);
    await user.type(screen.getByLabelText("Tên cửa hàng / thương hiệu"), "Đồ đẹp");
    expect((screen.getByLabelText("Slug") as HTMLInputElement).value).toBe("do-dep");
    await user.clear(screen.getByLabelText("Slug"));
    await user.type(screen.getByLabelText("Slug"), "custom");
    await user.type(screen.getByLabelText("Tên cửa hàng / thương hiệu"), " Shop");
    expect((screen.getByLabelText("Slug") as HTMLInputElement).value).toBe("custom");
  });

  it("reports network errors and re-enables the create button", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const user = userEvent.setup();
    render(<WorkspaceClient />);
    await user.type(screen.getByLabelText("Tên cửa hàng / thương hiệu"), "Shop");
    await user.click(screen.getByRole("button", { name: "Tạo Workspace" }));
    await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Không thể tạo workspace" })));
    expect((screen.getByRole("button", { name: "Tạo Workspace" }) as HTMLButtonElement).disabled).toBe(false);
  });
});