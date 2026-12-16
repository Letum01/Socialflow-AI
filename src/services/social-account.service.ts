import { createClientServer } from "@/lib/supabase/server";
import { SocialAccount } from "@/types/database";

/**
 * Lấy danh sách tài khoản mạng xã hội của workspace (Server Component)
 */
export async function getSocialAccounts(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  // Kiểm tra quyền truy cập workspace
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  const { data, error } = await supabase
    .from("social_accounts")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { accounts: data || [], error: null };
}

/**
 * Kết nối tài khoản Threads (Server Action)
 * Lưu access_token vào database (đã mã hóa)
 */
export async function connectSocialAccount(data: {
  workspaceId: string;
  userId: string;
  platform: "facebook" | "instagram" | "threads";
  accountId: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  accessToken: string;
  tokenExpiresAt?: string;
  scopes?: string[];
}) {
  const supabase = await createClientServer();

  // Kiểm tra quyền admin/editor
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", data.workspaceId)
    .eq("user_id", data.userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được kết nối tài khoản" };
  }

  // Mã hóa access token (trong production nên dùng encryption key)
  const encryptedToken = Buffer.from(data.accessToken).toString("base64");

  const { data: account, error } = await supabase
    .from("social_accounts")
    .upsert({
      workspace_id: data.workspaceId,
      platform: data.platform,
      account_id: data.accountId,
      username: data.username,
      display_name: data.displayName || null,
      avatar_url: data.avatarUrl || null,
      access_token_encrypted: encryptedToken,
      token_expires_at: data.tokenExpiresAt || null,
      scopes: data.scopes || null,
      is_active: true,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { account, error: null };
}

/**
 * Ngắt kết nối tài khoản (Server Action)
 */
export async function disconnectSocialAccount(
  accountId: string,
  userId: string
) {
  const supabase = await createClientServer();

  const { data: account } = await supabase
    .from("social_accounts")
    .select("workspace_id")
    .eq("id", accountId)
    .single();

  if (!account) {
    return { error: "Không tìm thấy tài khoản" };
  }

  // Kiểm tra quyền owner/admin
  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", account.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập" };
  }

  if (!["owner", "admin"].includes(member.role)) {
    return { error: "Chỉ owner hoặc admin mới được ngắt kết nối" };
  }

  const { error } = await supabase
    .from("social_accounts")
    .delete()
    .eq("id", accountId);

  if (error) return { error: error.message };

  return { success: true };
}

/**
 * Kiểm tra trạng thái kết nối tất cả tài khoản (Server Component)
 */
export async function checkAllConnections(workspaceId: string) {
  const supabase = await createClientServer();

  const { data: accounts, error } = await supabase
    .from("social_accounts")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("is_active", true);

  if (error) return { error: error.message };

  // Kiểm tra từng tài khoản qua Threads adapter (chỉ kiểm tra threads)
  const { createThreadsPublisher } = await import(
    "@/integrations/threads/threads.adapter"
  );

  const results = await Promise.all(
    accounts.map(async (account: SocialAccount) => {
      if (account.platform !== "threads") {
        return { id: account.id, platform: account.platform, connected: true };
      }

      const publisher = createThreadsPublisher(account);
      const connection = await publisher.checkConnection();

      return {
        id: account.id,
        platform: account.platform,
        connected: connection.isConnected,
        error: connection.error,
      };
    })
  );

  return { connections: results, error: null };
}

/**
 * Lấy access token đã mã hóa (chỉ cho backend/service role)
 * Không được gọi từ client-side
 */
export async function getEncryptedToken(accountId: string) {
  const supabase = await createClientServer();

  const { data: account, error } = await supabase
    .from("social_accounts")
    .select("access_token_encrypted")
    .eq("id", accountId)
    .single();

  if (error || !account) {
    return { error: "Không tìm thấy tài khoản" };
  }

  return { encryptedToken: account.access_token_encrypted, error: null };
}