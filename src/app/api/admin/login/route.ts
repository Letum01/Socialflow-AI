import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_TOKEN } from "@/lib/admin-session";

function getAdminPassword() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD chưa được cấu hình trên server.");
  return password;
}

/**
 * Admin login endpoint
 * POST /api/admin/login
 * Body: { password: string }
 */
export async function GET(req: Request) {
  const session = req.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`))?.slice(ADMIN_SESSION_COOKIE.length + 1);
  return NextResponse.json({ authenticated: session === ADMIN_SESSION_TOKEN });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json({ error: "Vui lòng nhập mật khẩu" }, { status: 400 });
    }

    if (password !== getAdminPassword()) {
      return NextResponse.json({ error: "Mật khẩu không đúng" }, { status: 401 });
    }

    // Tạo response với cookie session
    const response = NextResponse.json(
      { success: true, message: "Đăng nhập admin thành công" },
      { status: 200 }
    );

    // Set cookie session (hạn 24 giờ)
    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: ADMIN_SESSION_TOKEN,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi server" },
      { status: 500 }
    );
  }
}

/**
 * Admin logout endpoint
 * PUT /api/admin/login
 */
export async function PUT(_req: Request) {
  const response = NextResponse.json(
    { success: true, message: "Đã đăng xuất" },
    { status: 200 }
  );

  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });

  return response;
}

