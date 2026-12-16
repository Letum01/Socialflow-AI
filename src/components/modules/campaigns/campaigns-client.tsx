"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { useToast } from "@/components/ui/use-toast";
import { Campaign } from "@/types/database";
import { Plus, Play, Pause, RefreshCw } from "lucide-react";

export function CampaignsClient() {
  const { toast } = useToast();
  const { workspaceId, userId, dbReady } = useWorkspace();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loadCampaigns = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/campaigns?workspaceId=${workspaceId}`);
      const data = await res.json();
      if (!data.error) setCampaigns(data.campaigns || []);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadCampaigns(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCampaigns]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!workspaceId) {
      toast({ title: "Thiếu Workspace", description: "Hãy tạo workspace trước." });
      return;
    }
    if (!name.trim()) {
      toast({ title: "Lỗi", description: "Tên chiến dịch không được để trống" });
      return;
    }
    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceId, name: name.trim(), goal: goal.trim(), description: description.trim() }),
    });
    const data = await res.json();
    if (data.error) {
      toast({ title: "Lỗi", description: data.error });
      return;
    }
    toast({ title: "Thành công", description: "Đã tạo chiến dịch mới" });
    setName("");
    setGoal("");
    setDescription("");
    await loadCampaigns();
  }

  async function handleToggle(id: string, action: "activate" | "pause") {
    const res = await fetch(`/api/campaigns/${id}?userId=${userId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (data.error) {
      toast({ title: "Lỗi", description: data.error });
      return;
    }
    await loadCampaigns();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={loadCampaigns} disabled={isLoading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} /> Làm mới
        </Button>
      </div>

      {(!dbReady || !workspaceId) && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          Chưa có Workspace hoạt động. Hãy tạo Workspace tại <a href="/workspace" className="underline font-medium">Không gian làm việc</a>.
        </div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Tạo chiến dịch mới</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Tên chiến dịch</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Khuyến mãi cuối năm" /></div>
            <div className="space-y-2"><Label>Mục tiêu</Label><Input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="VD: Tăng 20% đơn hàng" /></div>
            <div className="md:col-span-2 space-y-2"><Label>Mô tả</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} /></div>
            <div className="md:col-span-2 flex justify-end"><Button type="submit" disabled={!workspaceId}><Plus className="mr-2 h-4 w-4" /> Tạo chiến dịch</Button></div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Danh sách chiến dịch ({campaigns.length})</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Tên</TableHead><TableHead>Mục tiêu</TableHead><TableHead>Trạng thái</TableHead><TableHead>Hành động</TableHead></TableRow></TableHeader>
            <TableBody>
              {campaigns.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Chưa có chiến dịch nào.</TableCell></TableRow>
              ) : campaigns.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground">{c.goal || "-"}</TableCell>
                  <TableCell><Badge variant={c.status === "active" ? "success" : "secondary"}>{c.status}</Badge></TableCell>
                  <TableCell>
                    {c.status === "active" ? (
                      <Button size="sm" variant="outline" onClick={() => handleToggle(c.id, "pause")}><Pause className="mr-1 h-3 w-3" /> Tạm dừng</Button>
                    ) : (
                      <Button size="sm" onClick={() => handleToggle(c.id, "activate")}><Play className="mr-1 h-3 w-3" /> Kích hoạt</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}