/**
 * Environment variable validation cho production.
 * Kiểm tra tất cả env variables bắt buộc khi ứng dụng khởi động.
 */

const requiredEnvVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "ENCRYPTION_KEY",
] as const;

const optionalEnvVars = [
  "META_APP_ID",
  "META_APP_SECRET",
  "META_REDIRECT_URI",
  "GEMINI_API_KEY",
  "NEXT_PUBLIC_APP_URL",
  "NEXT_PUBLIC_APP_NAME",
] as const;

export function validateEnv() {
  const missing: string[] = [];

  for (const varName of requiredEnvVars) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  if (missing.length > 0) {
    const error = new Error(
      `Missing required environment variables: ${missing.join(", ")}. `
        + "Please check your .env file or deployment environment variables."
    );
    // Ném lỗi rõ ràng để dễ dàng debug khi deploy
    throw error;
  }

  // Cảnh báo cho các biến tùy chọn (không ném lỗi)
  const missingOptional: string[] = [];
  for (const varName of optionalEnvVars) {
    if (!process.env[varName]) {
      missingOptional.push(varName);
    }
  }

  if (missingOptional.length > 0) {
    console.warn(
      `[env] Optional environment variables not set: ${missingOptional.join(", ")}. `
        + "Some features may not work correctly."
    );
  }

  return {
    required: missing,
    optional: missingOptional,
    isValid: missing.length === 0,
  };
}

export type EnvConfig = {
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
  encryptionKey: string;
  metaAppId?: string;
  metaAppSecret?: string;
  metaRedirectUri?: string;
  geminiApiKey?: string;
  appUrl: string;
  appName: string;
  isProduction: boolean;
};

export function getEnvConfig(): EnvConfig {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
    encryptionKey: process.env.ENCRYPTION_KEY!,
    metaAppId: process.env.META_APP_ID,
    metaAppSecret: process.env.META_APP_SECRET,
    metaRedirectUri: process.env.META_REDIRECT_URI,
    geminiApiKey: process.env.GEMINI_API_KEY,
    appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    appName: process.env.NEXT_PUBLIC_APP_NAME || "SocialFlowAI",
    isProduction: process.env.NODE_ENV === "production",
  };
}