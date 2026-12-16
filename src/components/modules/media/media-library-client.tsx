"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { MediaAsset } from "@/types/database";
import { Plus, Trash2, Video, RefreshCw } from "lucide-react";
import { ImageUpload } from "./image-upload";

export function MediaLibraryClient() {
  const { toast } = useToast();
  const { workspaceId, dbReady } = useWorkspace();
  const [mediaList, setMediaList] = useState<MediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileType, setFileType] = useState<"image" | "video">("image");
  const [folder, setFolder] = useState("products");

  const loadMedia = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/media?workspaceId=${workspaceId}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Không tải được thư viện.");
      setMediaList(data.media || []);
    } catch (error) {
      toast({ title: "Không tải được thư viện", description: error instanceof Error ? error.message : "Lỗi kết nối." });
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId, toast]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadMedia(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadMedia]);

  async function handleAddMedia(e: React.FormEvent) {
    e.preventDefault();
    if (!workspaceId) {
      toast({ title: "Chưa có Workspace", description: "Vui lòng tạo Workspace trước." });
      return;
    }
    if (!fileUrl.trim()) {
      toast({ title: "Lỗi", description: "Vui lòng nhập URL ảnh/video" });
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          fileUrl: fileUrl.trim(),
          fileName: fileName.trim() || `media_${Date.now()}`,
          originalName: fileName.trim() || `media_${Date.now()}`,
          fileType,
          folder,
        }),
      });
      const data = await res.json();
      if (data.error) {
        toast({ title: "Lỗi", description: data.error });
        return;
      }
      toast({ title: "Thành công", description: "Đã thêm media vào thư viện" });
      setFileUrl("");
      setFileName("");
      await loadMedia();
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Bạn có chắc muốn xóa tài nguyên media này?")) return;
    const res = await fetch(`/api/media?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.error) {
      toast({ title: "Lỗi", description: data.error });
      return;
    }
    toast({ title: "Đã xóa media" });
    await loadMedia();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={loadMedia} disabled={isLoading || !workspaceId}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Làm mới
        </Button>
      </div>

      {(!dbReady || !workspaceId) && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          Chưa có Workspace hoạt động. Hãy kiểm tra tại{" "}
          <a href="/workspace" className="underline font-medium">Không gian làm việc</a> hoặc{" "}
          <a href="/settings" className="underline font-medium">Cài đặt</a>.
        </div>
      )}

      <ImageUpload key={workspaceId} workspaceId={dbReady ? workspaceId : ""} onUploaded={loadMedia} />

      <Card>
        <CardHeader><CardTitle className="text-base">Thêm Media bằng URL</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleAddMedia} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-2 space-y-2">
              <Label>URL hình ảnh / video</Label>
              <Input type="url" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://example.com/image.jpg" />
            </div>
            <div className="space-y-2">
              <Label>Tên gợi nhớ</Label>
              <Input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="VD: Crocs Classic" />
            </div>
            <div className="space-y-2">
              <Label>Loại & Thư mục</Label>
              <div className="flex gap-2">
                <Select value={fileType} onChange={(e) => setFileType(e.target.value as "image" | "video")}>
                  <option value="image">Ảnh</option>
                  <option value="video">Video</option>
                </Select>
                <Input value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="Thư mục" />
              </div>
            </div>
            <div className="md:col-span-4 flex justify-end">
              <Button type="submit" disabled={isSaving || !workspaceId}>
                <Plus className="mr-2 h-4 w-4" />
                {isSaving ? "Đang lưu..." : "Thêm vào thư viện"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Danh sách Media ({mediaList.length})</CardTitle></CardHeader>
        <CardContent>
          {mediaList.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">Chưa có hình ảnh hoặc video nào trong thư viện.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {mediaList.map((item) => (
                <div key={item.id} className="border border-border rounded-lg overflow-hidden bg-card flex flex-col">
                  <div className="h-40 bg-muted flex items-center justify-center overflow-hidden">
                    {item.file_type === "image" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.file_url} alt={item.original_name} className="w-full h-full object-cover" />
                    ) : (
                      <Video className="h-10 w-10 text-muted-foreground" />
                    )}
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium truncate">{item.original_name}</p>
                      <p className="text-xs text-muted-foreground">{item.file_type} • {item.folder || "general"}</p>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-border">
                      <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline">Mở URL</a>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}