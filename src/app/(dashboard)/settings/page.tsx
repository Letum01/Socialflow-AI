"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, Database, RefreshCw, Server, ShieldCheck, Users } from "lucide-react";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type CheckState = { ok: boolean; title: string; detail: string };
type Account = { id: string; platform: string; username: string; token_expires_at: string | null; is_active: boolean };

function StatusBadge({ ok }: { ok: boolean }) { return <Badge variant={ok ? "success" : "destructive"}>{ok ? "Đã kết nối" : "Cần kiểm tra"}</Badge>; }

export default function SettingsPage() {
  const { workspaceId, activeWorkspace, dbError } = useWorkspace();
  const [loading, setLoading] = useState(false);
  const [checkedAt, setCheckedAt] = useState("");
  const [health, setHealth] = useState<CheckState | null>(null);
  const [workspace, setWorkspace] = useState<CheckState | null>(null);
  const [scheduler, setScheduler] = useState<CheckState | null>(null);
  const [accounts, setAccounts] = useState<Array<Account & { token?: CheckState }>>([]);

  const checkConnections = useCallback(async () => {
    setLoading(true);
    try {
      const healthResponse = await fetch("/api/health");
      const healthData = await healthResponse.json();
      const envOk = Object.values(healthData.env || {}).every(Boolean);
      const databaseOk = Boolean(healthData.database?.connected && healthData.database?.migrationsReady);
      setHealth({ ok: envOk && databaseOk, title: "Supabase và cấu hình hệ thống", detail: databaseOk ? "Database đã kết nối và các bảng chính đã sẵn sàng." : healthData.database?.error || "Thiếu cấu hình hoặc migration database." });
      setWorkspace({ ok: Boolean(workspaceId && activeWorkspace), title: "Workspace hiện tại", detail: activeWorkspace ? `${activeWorkspace.name} (${activeWorkspace.id})` : dbError || "Chưa có workspace được chọn." });
      setScheduler({ ok: Boolean(healthData.env?.SCHEDULER_SECRET || healthData.env?.CRON_SECRET), title: "Scheduler / Cron", detail: "Worker chạy qua /api/scheduler/process. Trên Vercel cần CRON_SECRET; local cần gọi worker thủ công." });
      if (!workspaceId) setAccounts([]);
      else {
        const accountData = await (await fetch(`/api/social-accounts?workspaceId=${workspaceId}`)).json();
        const checked = await Promise.all((accountData.accounts || []).map(async (account: Account) => {
          if (account.platform !== "threads") return { ...account, token: { ok: account.is_active, title: "Tài khoản hoạt động", detail: account.is_active ? "Tài khoản đang bật." : "Tài khoản đã tắt." } };
          const data = await (await fetch("/api/social-accounts/check-token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: account.id }) })).json();
          return { ...account, token: { ok: Boolean(data.isValid), title: "Threads token", detail: data.message || data.error || "Không xác định trạng thái token." } };
        }));
        setAccounts(checked);
      }
      setCheckedAt(new Date().toLocaleString("vi-VN"));
    } catch (error) { setHealth({ ok: false, title: "Kết nối máy chủ", detail: error instanceof Error ? error.message : "Không thể kiểm tra kết nối." }); }
    finally { setLoading(false); }
  }, [activeWorkspace, dbError, workspaceId]);

  useEffect(() => { const timer = window.setTimeout(() => { void checkConnections(); }, 0); return () => window.clearTimeout(timer); }, [checkConnections]);

  return <section className="space-y-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-bold">Cài đặt và kiểm tra kết nối</h1><p className="text-muted-foreground">Kiểm tra nhanh Supabase, workspace, scheduler và tài khoản mạng xã hội.</p></div><Button variant="outline" onClick={checkConnections} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Kiểm tra lại</Button></div>{checkedAt && <p className="text-xs text-muted-foreground">Lần kiểm tra gần nhất: {checkedAt}</p>}<div className="grid gap-4 md:grid-cols-3">{[health, workspace, scheduler].map((item, index) => item && <Card key={item.title}><CardHeader className="flex-row items-center justify-between space-y-0"><CardTitle className="flex items-center gap-2 text-base">{index === 0 ? <Database className="h-4 w-4" /> : index === 1 ? <Users className="h-4 w-4" /> : <Server className="h-4 w-4" />}{item.title}</CardTitle><StatusBadge ok={item.ok} /></CardHeader><CardContent><p className="text-sm text-muted-foreground">{item.detail}</p></CardContent></Card>)}</div><Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="h-4 w-4" /> Tài khoản mạng xã hội</CardTitle></CardHeader><CardContent className="space-y-3">{!accounts.length ? <p className="text-sm text-muted-foreground">Chưa có tài khoản trong workspace hiện tại.</p> : accounts.map((account) => <div key={account.id} className="flex flex-wrap items-center justify-between gap-3 rounded border p-3"><div><p className="font-medium">{account.platform} · @{account.username}</p><p className="text-xs text-muted-foreground">{account.token?.detail || "Chưa kiểm tra"}</p></div><div className="flex items-center gap-2">{account.token?.ok ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <CircleAlert className="h-4 w-4 text-amber-600" />}<StatusBadge ok={Boolean(account.token?.ok)} /></div></div>)}</CardContent></Card></section>;
}
