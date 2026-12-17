import { NextResponse } from "next/server";
import { createClientServiceRole } from "@/lib/supabase/server";

export async function GET() {
  const envStatus = {
    NEXT_PUBLIC_SUPABASE_URL: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    ENCRYPTION_KEY: Boolean(process.env.ENCRYPTION_KEY),
    GEMINI_API_KEY: Boolean(process.env.GEMINI_API_KEY),
    SCHEDULER_SECRET: Boolean(process.env.SCHEDULER_SECRET || process.env.CRON_SECRET),
    META_APP_ID:
      Boolean(process.env.META_APP_ID) &&
      !process.env.META_APP_ID?.startsWith("your_"),
    META_APP_SECRET:
      Boolean(process.env.META_APP_SECRET) &&
      !process.env.META_APP_SECRET?.startsWith("your_"),
  };

  let dbConnected = false;
  let migrationsReady = false;
  let dbError: string | null = null;
  const tableStatus: Record<string, boolean> = {};

  try {
    const supabase = createClientServiceRole();
    const tables = [
      "profiles",
      "workspaces",
      "workspace_members",
      "categories",
      "products",
      "media_assets",
      "social_accounts",
      "posts",
      "post_targets",
      "generated_content",
      "campaigns",
      "post_analytics",
      "notifications",
      "activity_logs",
      "image_post_schedule",
    ];

    for (const table of tables) {
      const keyColumn = table === "image_post_schedule" ? "post_id" : "id";
      const { error } = await supabase.from(table).select(keyColumn).limit(1);
      tableStatus[table] = !error;
      if (error && !dbError) {
        dbError = error.message;
      }
    }

    dbConnected = true;
    migrationsReady = Object.values(tableStatus).every(Boolean);
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Không thể kết nối Supabase";
  }

  return NextResponse.json({
    status: "ok",
    env: envStatus,
    database: {
      connected: dbConnected,
      migrationsReady,
      error: dbError,
      tables: tableStatus,
    },
  });
}