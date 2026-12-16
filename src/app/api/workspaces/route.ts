import { NextResponse } from "next/server";
import { z } from "zod";
import { createClientServiceRole } from "@/lib/supabase/server";
import { createWorkspaceSchema } from "@/validators/workspace.schema";

/**
 * GET /api/workspaces
 * Lấy danh sách workspaces (hoặc theo userId nếu truyền)
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const supabase = createClientServiceRole();

    let query = supabase
      .from("workspaces")
      .select("*")
      .order("created_at", { ascending: false });

    if (userId) {
      query = query.eq("owner_id", userId);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message, workspaces: [] }, { status: 400 });
    }

    return NextResponse.json({ workspaces: data || [], error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định", workspaces: [] },
      { status: 500 }
    );
  }
}

/**
 * POST /api/workspaces
 * Tạo workspace mới
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const result = createWorkspaceSchema.extend({ ownerId: z.uuid().optional() }).safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join("; ") },
        { status: 400 }
      );
    }
    const { ownerId, ...validated } = result.data;
    const supabase = createClientServiceRole();

    let resolvedOwnerId = ownerId as string | undefined;

    if (!resolvedOwnerId) {
      // Tìm profile đầu tiên nếu chưa có ownerId
      const { data: profiles, error: profileError } = await supabase.from("profiles").select("id").limit(1);
      if (profileError) throw new Error(profileError.message);
      if (profiles && profiles.length > 0) {
        resolvedOwnerId = profiles[0].id;
      } else {
        // Kiểm tra auth.users để tạo profile mặc định
        const { data: usersData, error: usersError } = await supabase.auth.admin.listUsers();
        if (usersError) throw new Error(usersError.message);
        if (usersData?.users && usersData.users.length > 0) {
          const firstUser = usersData.users[0];
          resolvedOwnerId = firstUser.id;
          const { error: profileCreateError } = await supabase.from("profiles").upsert({
            id: firstUser.id,
            email: firstUser.email ?? "admin@socialflow.local",
            full_name: (firstUser.user_metadata?.full_name as string) ?? "Admin",
            role: "owner",
          });
          if (profileCreateError) throw new Error(profileCreateError.message);
        }
      }
    }

    if (!resolvedOwnerId) {
      return NextResponse.json(
        {
          code: "WORKSPACE_OWNER_REQUIRED",
          error:
            "Chưa có người dùng (auth.users / profiles) trong Supabase. Hãy tạo 1 user trong Supabase Authentication > Users trước.",
        },
        { status: 409 }
      );
    }

    const { data: workspace, error } = await supabase
      .from("workspaces")
      .insert({ ...validated, owner_id: resolvedOwnerId })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.code === "23505" ? "Slug này đã được sử dụng. Vui lòng chọn slug khác." : error.message },
        { status: error.code === "23505" ? 409 : 400 }
      );
    }

    const { error: memberError } = await supabase.from("workspace_members").upsert({
      workspace_id: workspace.id,
      user_id: resolvedOwnerId,
      role: "owner",
    }, { onConflict: "workspace_id,user_id" });

    if (memberError) {
      const { error: rollbackError } = await supabase.from("workspaces").delete().eq("id", workspace.id);
      return NextResponse.json(
        { error: rollbackError
          ? "Workspace đã tạo nhưng chưa thêm được chủ sở hữu. Vui lòng kiểm tra dữ liệu trước khi thử lại."
          : `Không thể thêm chủ sở hữu workspace: ${memberError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ workspace, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}