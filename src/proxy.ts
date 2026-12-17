import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Routes công khai (không cần login)
  const publicRoutes = ["/", "/api/admin/login"];
  
  // Nếu là route công khai, cho phép truy cập
  if (publicRoutes.includes(pathname)) {
    const response = NextResponse.next();
    addSecurityHeaders(response);
    return response;
  }

  // Scheduler authenticates itself with CRON_SECRET in the route handler.
  // Let the Authorization header reach that handler instead of requiring an admin cookie.
  const isSchedulerRequest = pathname === "/api/scheduler/process" && /^Bearer\s+\S+/i.test(request.headers.get("authorization") || "");
  if (isSchedulerRequest) {
    const response = NextResponse.next();
    addSecurityHeaders(response);
    return response;
  }

  // Kiểm tra session cookie
  const adminSession = request.cookies.get("admin_session")?.value;
  
  // Nếu không có session
  if (!adminSession) {
    // Nếu là API request, trả về 401
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    // Nếu là page request, redirect đến homepage (login)
    const response = NextResponse.redirect(new URL("/", request.url));
    addSecurityHeaders(response);
    return response;
  }

  const response = NextResponse.next();
  addSecurityHeaders(response);
  return response;
}

function addSecurityHeaders(response: NextResponse) {
  // Security headers
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://vercel.live",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    `connect-src 'self' https: wss:${process.env.NODE_ENV === "development" ? " ws://localhost:3000" : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  response.headers.set("X-DNS-Prefetch-Control", "on");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Content-Security-Policy", csp);

  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }

  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()"
  );
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|.*\\..*|api/admin/login).*)", "/api/:path*"],
};
