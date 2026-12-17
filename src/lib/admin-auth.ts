import { cookies } from "next/headers";
import { createClientServiceRole } from "@/lib/supabase/server";
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_TOKEN } from "@/lib/admin-session";

export { ADMIN_SESSION_COOKIE, ADMIN_SESSION_TOKEN } from "@/lib/admin-session";

export async function requireAdmin() {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (session !== ADMIN_SESSION_TOKEN) {
    return { error: "Vui lòng đăng nhập Admin.", status: 401 } as const;
  }
  return { db: createClientServiceRole() } as const;
}

export async function requireWorkspaceAdmin(workspaceId: string) {
  const access = await requireAdmin();
  if (access.error) return access;

  const { data: workspace, error } = await access.db
    .from("workspaces")
    .select("id, owner_id")
    .eq("id", workspaceId)
    .single();

  if (error || !workspace) {
    return { error: "Không tìm thấy workspace.", status: 404 } as const;
  }

  return { db: access.db, workspace, user: { id: workspace.owner_id } } as const;
}
