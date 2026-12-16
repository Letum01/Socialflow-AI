"use client";

import { useEffect, useState } from "react";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { AccountList } from "@/components/modules/social-accounts/account-list";
import { ConnectForm } from "@/components/modules/social-accounts/connect-form";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import type { SocialAccount } from "@/types/database";

type ConnectionData = { accountId: string; username: string; displayName?: string; avatarUrl?: string; accessToken: string; tokenExpiresAt?: string };

export default function SocialAccountsPage() {
  const { workspaceId } = useWorkspace();
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [connecting, setConnecting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  async function load() { if (!workspaceId) return; const r = await fetch(`/api/social-accounts?workspaceId=${workspaceId}`); const d = await r.json(); setAccounts(d.accounts || []); }
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, [workspaceId]);
  async function connect(data: ConnectionData) { if (!workspaceId) throw new Error("Chưa chọn workspace"); setConnecting(true); try { const r = await fetch("/api/social-accounts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workspaceId, platform: "threads", ...data }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error || "Không thể kết nối"); toast({ title: "Đã kết nối tài khoản" }); setShowForm(false); await load(); } finally { setConnecting(false); } }
  async function disconnect(id: string) { if (!window.confirm("Ngắt kết nối tài khoản này?")) return; const r = await fetch(`/api/social-accounts/${id}`, { method: "DELETE" }); const d = await r.json(); if (!r.ok) toast({ title: "Lỗi", description: d.error }); else await load(); }
  async function check(id: string) { const r = await fetch(`/api/social-accounts/${id}`, { method: "POST" }); const d = await r.json(); toast({ title: d.connected ? "Tài khoản đang hoạt động" : "Kiểm tra thất bại", description: d.error }); await load(); }

  return <section className="space-y-6"><div><h1 className="text-2xl font-bold">Tài khoản mạng xã hội</h1><p className="text-muted-foreground">Kết nối Threads để đăng bài và kiểm tra token.</p></div>{showForm ? <Card><CardContent className="pt-6"><ConnectForm mode="create" isLoading={connecting} onBack={() => setShowForm(false)} onSubmit={connect} /></CardContent></Card> : <AccountList accounts={accounts} isLoading={!workspaceId} onConnect={() => setShowForm(true)} onDisconnect={disconnect} onCheckConnection={check} />}</section>;
}
