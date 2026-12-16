"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspace } from "@/components/providers/workspace-provider";

type Account = { id: string; platform: string; display_name: string | null; username: string };
type Media = { id: string; file_url: string; original_name: string };

export function ImagePostComposer() {
  const { workspaceId } = useWorkspace();
  return <Composer key={workspaceId} workspaceId={workspaceId} />;
}

function Composer({ workspaceId }: { workspaceId: string }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [media, setMedia] = useState<Media[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [mediaIds, setMediaIds] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [postId, setPostId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [scheduled, setScheduled] = useState(false);
  const [results, setResults] = useState<Array<{ targetId: string; platform: string; status: string; remotePostId?: string; error?: string }>>([]);
  useEffect(() => {
    if (!workspaceId) return;
    const controller = new AbortController();
    fetch(`/api/image-posts?workspaceId=${workspaceId}`, { signal: controller.signal }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được dữ liệu.");
      setAccounts(data.accounts); setMedia(data.media);
    }).catch((error) => { if (!controller.signal.aborted) setMessage(error.message); });
    return () => controller.abort();
  }, [workspaceId]);
  const images = mediaIds.map((id) => media.find((item) => item.id === id)).filter((item): item is Media => Boolean(item));

  async function save() {
    setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/image-posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workspaceId, content, mediaIds, accountIds: selected }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lưu được bài.");
      setPostId(data.postId); setMessage("Đã lưu bản nháp. Kiểm tra nội dung rồi nhấn Đăng ngay.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Lỗi kết nối."); }
    finally { setBusy(false); }
  }
  async function publish() {
    if (!window.confirm(`Đăng một bài gồm caption và ${mediaIds.length} ảnh lên mỗi tài khoản trong ${selected.length} tài khoản đã chọn ngay bây giờ?`)) return;
    setBusy(true); setMessage("");
    try {
      const res = await fetch(`/api/image-posts/${postId}/publish`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Không đăng được bài (HTTP ${res.status}).`);
      setResults(data.results || []);
      const failed = (data.results || []).filter((result: { status: string }) => result.status !== "published");
      const detail = failed.map((result: { platform: string; error?: string }) => `${result.platform}: ${result.error || "Không rõ lỗi."}`).join("\n");
      setMessage(detail || data.warning || "Đã đăng thành công. Xem kết quả từng kênh bên dưới.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không thể kết nối máy chủ khi đăng bài.");
    }
    finally { setBusy(false); }
  }
  async function schedule() {
    const due = new Date(scheduledAt);
    if (Number.isNaN(due.getTime()) || due.getTime() < Date.now() + 10 * 60 * 1000) {
      setMessage("Chọn thời điểm ít nhất 10 phút trong tương lai.");
      return;
    }
    if (!window.confirm(`Lên lịch đăng bài này lúc ${due.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} (giờ Việt Nam)?`)) return;
    setBusy(true); setMessage("");
    try {
      const res = await fetch(`/api/image-posts/${postId}/schedule`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scheduledAt: due.toISOString() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lên lịch được.");
      setScheduled(true); setMessage("Đã lên lịch. Worker sẽ xử lý trong lượt chạy sau thời điểm này.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Lỗi kết nối."); }
    finally { setBusy(false); }
  }
  return <section className="space-y-4 rounded-lg border p-4">
    <h2 className="text-xl font-semibold">Bài viết chữ + nhiều ảnh</h2>
    <p className="text-sm text-muted-foreground">Cần đăng nhập và có quyền biên tập workspace. Instagram dùng ảnh JPG; Threads tối đa 500 ký tự. Có thể đăng ngay hoặc lên lịch tối thiểu 10 phút tới, theo giờ Việt Nam.</p>
    <div className="flex gap-4 text-sm underline"><Link href="/auth/login">Đăng nhập</Link><Link href="/media">Tải ảnh vào thư viện</Link><Link href="/social-accounts">Kết nối tài khoản</Link></div>
    {!workspaceId && <p>Hãy tạo và chọn workspace trước.</p>}
    <fieldset disabled={busy || !!postId} className="space-y-4">
      <label className="block">Nội dung / Caption<Textarea aria-label="Nội dung bài ảnh" value={content} onChange={(e) => setContent(e.target.value)} rows={5} maxLength={2200} /></label>
      <p className="text-sm">{content.length} ký tự</p>
      <h3 className="font-medium">Tài khoản nhận bài</h3>
      {!accounts.length && <p className="text-sm">Chưa có tài khoản khả dụng hoặc chưa đăng nhập.</p>}
      {accounts.map((account) => <label key={account.id} className="flex items-center gap-2"><input type="checkbox" checked={selected.includes(account.id)} onChange={(e) => setSelected(e.target.checked ? [...selected, account.id] : selected.filter((id) => id !== account.id))} />{account.platform} — {account.display_name || account.username}</label>)}
      <h3 className="font-medium">Chọn ảnh ({mediaIds.length}/10)</h3>
      <p className="text-sm">Có thể chọn 3–10 ảnh cho một bài, vẫn hỗ trợ 1–2 ảnh. Thứ tự chọn là thứ tự đăng; bỏ chọn rồi chọn lại để đưa ảnh xuống cuối.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{media.map((item) => <label key={item.id} className={`rounded border p-2 ${mediaIds.includes(item.id) ? "border-primary" : ""}`}>
        <input type="checkbox" checked={mediaIds.includes(item.id)} disabled={!mediaIds.includes(item.id) && mediaIds.length >= 10} onChange={(e) => setMediaIds(e.target.checked ? [...mediaIds, item.id] : mediaIds.filter((id) => id !== item.id))} /> {mediaIds.includes(item.id) ? `${mediaIds.indexOf(item.id) + 1}. ` : ""}{item.original_name}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.file_url} alt={item.original_name} className="h-24 w-full object-contain" />
      </label>)}</div>
    </fieldset>
    <div className="rounded border p-4 space-y-3"><h3 className="font-medium">Xem trước</h3><p className="whitespace-pre-wrap break-words">{content || "Nội dung của bạn sẽ hiện ở đây."}</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{images.map((image, index) => <figure key={image.id}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.file_url} alt={image.original_name} className="h-48 w-full object-contain" />
        <figcaption className="text-xs">Ảnh {index + 1}</figcaption>
      </figure>)}</div>
    </div>
    {message && <p role="status" className="whitespace-pre-wrap">{message}</p>}
    {postId && <p className="text-xs break-all">Mã bản nháp: {postId}. Nội dung đã khóa để đăng đúng bản xem trước.</p>}
    {!postId ? <Button disabled={busy || !workspaceId || !content.trim() || !mediaIds.length || !selected.length} onClick={save}>{busy ? "Đang lưu..." : "Lưu bản nháp chữ + ảnh"}</Button> : <div className="space-y-3">
      <Button disabled={busy || results.length > 0 || scheduled} onClick={publish}>{busy ? "Đang đăng..." : "Đăng ngay lên tài khoản đã chọn"}</Button>
      <label className="block text-sm">Thời điểm đăng (giờ Việt Nam)<input type="datetime-local" className="mt-1 block rounded border px-2 py-1" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} disabled={busy || scheduled || results.length > 0} /></label>
      <Button variant="outline" disabled={busy || scheduled || results.length > 0 || !scheduledAt} onClick={schedule}>{scheduled ? "Đã lên lịch" : "Lên lịch đăng"}</Button>
    </div>}
    {results.map((result) => <div key={result.targetId} className="rounded border p-3"><strong>{result.platform}: {result.status === "published" ? "Đã đăng" : result.status === "publishing" ? "Đang xử lý" : "Cần kiểm tra"}</strong>{result.remotePostId && <p>Mã bài trên nền tảng: {result.remotePostId}</p>}{result.error && <p>{result.error}</p>}</div>)}
  </section>;
}