import { NextResponse } from "next/server";
import { createClientServiceRole } from "@/lib/supabase/server";
import { createProductSchema } from "@/validators/product.schema";

/**
 * GET /api/products
 * Lấy danh sách sản phẩm của workspace
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");

    if (!workspaceId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspaceId", products: [] },
        { status: 400 }
      );
    }

    const supabase = createClientServiceRole();
    const { data, error } = await supabase
      .from("products")
      .select("*, category:categories(*)")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message, products: [] }, { status: 400 });
    }

    return NextResponse.json({ products: data || [], error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định", products: [] },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products
 * Tạo sản phẩm mới
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, ...rest } = body;

    if (!workspaceId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspaceId" },
        { status: 400 }
      );
    }

    const validated = createProductSchema.parse(rest);
    const supabase = createClientServiceRole();

    const { data: product, error } = await supabase
      .from("products")
      .insert({
        ...validated,
        category_id: validated.category_id || null,
        workspace_id: workspaceId,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ product, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products?id=...
 * Xóa sản phẩm
 */
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Thiếu ID sản phẩm" }, { status: 400 });
    }

    const supabase = createClientServiceRole();
    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}