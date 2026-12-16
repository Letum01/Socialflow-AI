import { createBrowserClient, isBrowser } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables",
  );
}

/**
 * Tạo Supabase client cho Client Component (trình duyệt).
 * Sử dụng localStorage để lưu session.
 */
export function createClientBrowser() {
  if (!isBrowser()) {
    throw new Error("createClientBrowser chỉ được gọi ở client-side");
  }
  return createBrowserClient(supabaseUrl!, supabaseAnonKey!);
}