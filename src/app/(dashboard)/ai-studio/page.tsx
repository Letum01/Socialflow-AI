"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function AIStudioPage() {
  const [brief, setBrief] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  async function generate() {
    setBusy(true);
    try {
      const response = await fetch("/api/ai/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brief }) });
      const data = await response.json();
      setResult(data.content || data.text || data.error || "Chưa có kết quả.");
    } finally { setBusy(false); }
  }

  return <section className="space-y-4"><h1 className="text-2xl font-bold">AI Content Studio</h1><Textarea value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="Mô tả sản phẩm và mục tiêu bài viết..." rows={6} /><Button onClick={generate} disabled={busy || !brief.trim()}>{busy ? "Đang tạo..." : "Tạo nội dung"}</Button>{result && <div className="whitespace-pre-wrap rounded border p-4">{result}</div>}</section>;
}
