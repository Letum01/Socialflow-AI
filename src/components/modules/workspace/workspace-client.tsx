"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { useToast } from "@/components/ui/use-toast";
import { Plus, CheckCircle2 } from "lucide-react";
import { createWorkspaceSchema } from "@/validators/workspace.schema";

export function WorkspaceClient() {
  const { toast } = useToast();
  const { workspaces, workspaceId, dbReady, dbError, setActiveWorkspaceId, refreshWorkspaces } = useWorkspace();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [industry, setIndustry] = useState("Giày dép & Thời trang");
  const [brandVoice, setBrandVoice] = useState("Thân thiện, năng động, hiện đại");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (isCreating) return;
    setCreateError(null);
    const result = createWorkspaceSchema.safeParse({ name, slug, industry: industry.trim(), brand_voice: brandVoice.trim(), description: description.trim() });
    if (!result.success) {
      toast({ title: "Lỗi", description: result.error.issues.map((issue) => issue.message).join("; ") });
      return;
    }
    setIsCreating(true);
    try {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const data = await res.json();
      if (!res.ok || data.error || !data.workspace) {
        setCreateError(data.error || "Máy chủ trả về dữ liệu không hợp lệ");
        toast({ title: "Không thể tạo workspace", description: data.error || "Máy chủ trả về dữ liệu không hợp lệ" });
        return;
      }
      toast({ title: "Thành công", description: `Đã tạo workspace ${data.workspace.name}` });
      setName("");
      setSlug("");
      setSlugEdited(false);
      setDescription("");
      await refreshWorkspaces();
      if (data.workspace?.id) setActiveWorkspaceId(data.workspace.id);
    } catch {
      setCreateError("Không thể kết nối máy chủ. Vui lòng tải lại danh sách trước khi thử lại.");
      toast({ title: "Không thể tạo workspace", description: "Lỗi kết nối hoặc phản hồi máy chủ không hợp lệ. Vui lòng tải lại danh sách trước khi thử lại." });
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      {!dbReady && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive space-y-1">
          <p className="font-semibold">Cơ sở dữ liệu Supabase chưa sẵn sàng</p>
          <p>{dbError || "Hãy chạy các file migrations (001 → 012) trong Supabase SQL Editor."}</p>
        </div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Danh sách Workspace ({workspaces.length})</CardTitle></CardHeader>
        <CardContent>
          {workspaces.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có workspace nào.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workspaces.map((ws) => {
                const isActive = ws.id === workspaceId;
                return (
                  <div key={ws.id} className={`border rounded-lg p-4 flex items-start justify-between gap-4 ${isActive ? "border-primary bg-primary/5" : "border-border"}`}>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{ws.name}</h3>
                        {isActive && <Badge variant="success">Đang chọn</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">Slug: {ws.slug} • {ws.industry || "Chung"}</p>
                      {ws.description && <p className="text-sm text-muted-foreground">{ws.description}</p>}
                    </div>
                    {!isActive && (
                      <Button size="sm" variant="outline" onClick={() => setActiveWorkspaceId(ws.id)}>
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Chọn
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Tạo Workspace mới</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {createError && (
              <div role="alert" className="md:col-span-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                {createError}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="workspace-name">Tên cửa hàng / thương hiệu</Label>
              <Input id="workspace-name" value={name} onChange={(e) => {
                const val = e.target.value;
                setName(val);
                if (!slugEdited) setSlug(val.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
              }} placeholder="VD: Shop Giày Dép Crocs" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workspace-slug">Slug</Label>
              <Input id="workspace-slug" value={slug} onChange={(e) => { setSlugEdited(Boolean(e.target.value)); setSlug(e.target.value); }} placeholder="vd: shop-crocs" />
            </div>
            <div className="space-y-2"><Label>Ngành hàng</Label><Input value={industry} onChange={(e) => setIndustry(e.target.value)} /></div>
            <div className="space-y-2"><Label>Giọng văn thương hiệu</Label><Input value={brandVoice} onChange={(e) => setBrandVoice(e.target.value)} /></div>
            <div className="md:col-span-2 space-y-2"><Label>Mô tả</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} /></div>
            <div className="md:col-span-2 flex justify-end">
              <Button type="submit" disabled={isCreating || !dbReady}><Plus className="mr-2 h-4 w-4" />{isCreating ? "Đang tạo..." : "Tạo Workspace"}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}