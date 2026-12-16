import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { Toaster } from "./toaster";
import { useToast } from "./use-toast";

afterEach(cleanup);

it("renders notifications sent from a different component", async () => {
  function Sender() {
    const { toast } = useToast();
    return <button onClick={() => toast({ title: "Không thể tạo workspace", description: "Cần tạo người dùng Supabase trước." })}>Notify</button>;
  }
  render(<><Sender /><Toaster /></>);
  await userEvent.setup().click(screen.getByRole("button", { name: "Notify" }));
  expect(screen.getByText("Không thể tạo workspace")).toBeTruthy();
  expect(screen.getByText("Cần tạo người dùng Supabase trước.")).toBeTruthy();
});