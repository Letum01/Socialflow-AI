"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { validateImage } from "@/lib/media-upload";

export function ImageUpload({ workspaceId, onUploaded }: { workspaceId: string; onUploaded: () => Promise<void> }) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  async function upload() {
    if (busy || !workspaceId || !files.length) return;
    setBusy(true);
    setMessage("");
    let uploaded = 0;
    const failed: File[] = [];
    const errors: string[] = [];
    try {
      for (const [index, file] of files.entries()) {
        setProgress(`Đang tải ảnh ${index + 1}/${files.length}...`);
        try {
          const form = new FormData();
          form.append("file", file);
          form.append("workspaceId", workspaceId);
          form.append("folder", "products");
          const res = await fetch("/api/media/upload", { method: "POST", body: form });
          const data = await res.json().catch(() => null);
          if (!res.ok || data?.error || !data?.media) throw new Error(data?.error || "Máy chủ trả về phản hồi không hợp lệ.");
          uploaded++;
        } catch (error) {
          failed.push(file);
          errors.push(`${file.name}: ${error instanceof Error ? error.message : "Lỗi kết nối."}`);
        }
      }
      setFiles(failed);
      if (inputRef.current) inputRef.current.value = "";
      setMessage(`Đã tải ${uploaded}/${files.length} ảnh.${errors.length ? `\n${errors.join("\n")}` : ""}`);
      if (uploaded) await onUploaded();
    } catch {
      setMessage("Ảnh đã tải nhưng chưa làm mới được danh sách. Vui lòng nhấn Làm mới.");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Tải ảnh từ máy tính</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">Chọn tối đa 20 ảnh JPG, PNG hoặc WebP; tối đa 4 MB/ảnh. Ảnh được tải lên Supabase và có URL công khai, không dùng cho ảnh riêng tư.</p>
        <Label htmlFor="local-images">Chọn ảnh trên máy</Label>
        <Input ref={inputRef} id="local-images" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || !workspaceId}
          onChange={(event) => {
            const selected = Array.from(event.target.files || []);
            const errors = selected.map((file) => { const error = validateImage(file); return error ? `${file.name}: ${error}` : null; }).filter(Boolean);
            if (selected.length > 20) errors.push("Mỗi lần chỉ chọn tối đa 20 ảnh.");
            setMessage(errors.join("\n"));
            setFiles(errors.length ? [] : selected);
            if (errors.length) event.target.value = "";
          }} />
        {!workspaceId && <p className="text-sm text-muted-foreground">Hãy tạo và chọn workspace trước khi tải ảnh.</p>}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {files.map((file, index) => (
            <div key={`${file.name}-${index}`} className="min-w-0 rounded border p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {previews[index] && <img src={previews[index]} alt={file.name} className="h-24 w-full object-contain" />}
              <p className="truncate text-xs" title={file.name}>{file.name}</p>
            </div>
          ))}
        </div>
        {message && <p role="status" className="whitespace-pre-wrap text-sm">{message}</p>}
        <Button type="button" disabled={busy || !workspaceId || !files.length} onClick={upload}>
          {busy ? progress : `Tải lên${files.length ? ` (${files.length} ảnh)` : ""}`}
        </Button>
      </CardContent>
    </Card>
  );
}