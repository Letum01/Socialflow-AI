import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { validateEnv, getEnvConfig } from "./env";

const originalEnv = process.env;

beforeEach(() => {
  vi.resetModules();
  process.env = { ...originalEnv };
});

afterEach(() => {
  process.env = originalEnv;
});

describe("validateEnv", () => {
  it("should return valid when all required env vars are present", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    process.env.ENCRYPTION_KEY = "32-character-encryption-key!!";

    const result = validateEnv();
    expect(result.isValid).toBe(true);
    expect(result.required).toHaveLength(0);
  });

  it("should return invalid when required env vars are missing", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.ENCRYPTION_KEY;

    expect(() => validateEnv()).toThrow("Missing required environment variables");
  });
});

describe("getEnvConfig", () => {
  it("should return config with all values", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    process.env.ENCRYPTION_KEY = "32-character-encryption-key!!";
    process.env.NEXT_PUBLIC_APP_URL = "https://app.example.com";
    process.env.NEXT_PUBLIC_APP_NAME = "Test App";
    vi.stubEnv("NODE_ENV", "production");

    const config = getEnvConfig();
    expect(config.supabaseUrl).toBe("https://example.supabase.co");
    expect(config.supabaseAnonKey).toBe("anon-key");
    expect(config.supabaseServiceRoleKey).toBe("service-role-key");
    expect(config.encryptionKey).toBe("32-character-encryption-key!!");
    expect(config.appUrl).toBe("https://app.example.com");
    expect(config.appName).toBe("Test App");
    expect(config.isProduction).toBe(true);
    vi.unstubAllEnvs();
  });

  it("should use default values for optional config", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    process.env.ENCRYPTION_KEY = "32-character-encryption-key!!";
    vi.stubEnv("NODE_ENV", "development");

    const config = getEnvConfig();
    expect(config.appUrl).toBe("http://localhost:3000");
    expect(config.appName).toBe("SocialFlowAI");
    expect(config.isProduction).toBe(false);
    vi.unstubAllEnvs();
  });
});