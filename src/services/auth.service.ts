import { createClientServer } from "@/lib/supabase/server";
import { registerSchema, loginSchema, ResetPasswordInput, LoginInput, RegisterInput } from "@/validators/auth.schema";
import { redirect } from "next/navigation";

/**
 * Đăng ký tài khoản mới (Server Action)
 */
export async function register(data: RegisterInput) {
  // Validate input
  const validated = registerSchema.parse(data);

  const supabase = await createClientServer();

  const { error } = await supabase.auth.signUp({
    email: validated.email,
    password: validated.password,
    options: {
      data: {
        full_name: validated.full_name,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true, message: "Đăng ký thành công. Vui lòng kiểm tra email để xác thực." };
}

/**
 * Đăng nhập (Server Action)
 */
export async function login(data: LoginInput) {
  const validated = loginSchema.parse(data);

  const supabase = await createClientServer();

  const { error } = await supabase.auth.signInWithPassword({
    email: validated.email,
    password: validated.password,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

/**
 * Đăng xuất (Server Action)
 */
export async function logout() {
  const supabase = await createClientServer();
  await supabase.auth.signOut();
  redirect("/auth/login");
}

/**
 * Quên mật khẩu - gửi email reset (Server Action)
 */
export async function resetPassword(data: ResetPasswordInput) {
  const validated = registerSchema.pick({ email: true }).parse(data);

  const supabase = await createClientServer();
  const { error } = await supabase.auth.resetPasswordForEmail(validated.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true, message: "Email đặt lại mật khẩu đã được gửi." };
}

/**
 * Lấy thông tin user hiện tại (Server Component)
 */
export async function getCurrentUser() {
  const supabase = await createClientServer();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, error: error?.message };
  }

  return { user, error: null };
}

/**
 * Lấy session hiện tại (Server Component)
 */
export async function getSession() {
  const supabase = await createClientServer();
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error || !session) {
    return { session: null, error: error?.message };
  }

  return { session, error: null };
}