import { requireWorkspaceAdmin } from "@/lib/admin-auth";

// Compatibility name: all current routes use the single Admin session.
// Keep this boundary so a future RBAC implementation changes one file only.
export async function requireWorkspaceEditor(workspaceId: string) {
  return requireWorkspaceAdmin(workspaceId);
}