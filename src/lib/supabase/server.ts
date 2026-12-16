import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables",
  );
}

/**
 * Tạo Supabase client cho Server Component.
 * Dùng cookies từ next/headers để quản lý session.
 */
export async function createClientServer() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl!, supabaseAnonKey!, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set(name, "", { ...options, maxAge: 0 });
        } catch {}
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set(name, value, { ...options });
        } catch {}
      },
    },
  });
}

/**
 * Tạo Supabase client với Service Role Key (chỉ dùng server-side).
 * Có quyền vượt qua RLS, chỉ dùng cho admin/internal operations.
 * KHÔNG được dùng ở client-side.
 */
export function createClientServiceRole() {
  if (!supabaseServiceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable");
  }
  return createClient(supabaseUrl!, supabaseServiceRoleKey as string);
}