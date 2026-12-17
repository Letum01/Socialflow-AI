"use client";
import { useCallback,useEffect,useMemo,useState } from "react";
import { CalendarDays,ChevronLeft,ChevronRight,Clock3,RefreshCw,X } from "lucide-react";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Post={id:string;content:string|null;status:string;scheduled_at:string;post_targets?:{platform:string;publish_status:string;error_message:string|null}[]};
const labels:Record<string,string>={scheduled:"Đã lên lịch",publishing:"Đang đăng",published:"Đã đăng",needs_action:"Cần xử lý",cancelled:"Đã hủy"};
const tz="Asia/Ho_Chi_Minh",key=(d:Date)=>new Intl.DateTimeFormat("en-CA",{timeZone:tz}).format(d),time=(s:string)=>new Intl.DateTimeFormat("vi-VN",{timeZone:tz,hour:"2-digit",minute:"2-digit"}).format(new Date(s));
export default function CalendarPage(){
 const {workspaceId}=useWorkspace(); const [posts,setPosts]=useState<Post[]>([]),[month,setMonth]=useState(new Date(2026,0,1)),[selected,setSelected]=useState(""),[loading,setLoading]=useState(false),[message,setMessage]=useState("");
 const load=useCallback(async()=>{if(!workspaceId)return;setLoading(true);try{const r=await fetch(`/api/scheduler?workspaceId=${workspaceId}`),d=await r.json();if(!r.ok)throw new Error(d.error);setPosts(d.posts||[])}catch(e){setMessage(e instanceof Error?e.message:"Không tải được lịch.")}finally{setLoading(false)}},[workspaceId]);
 useEffect(()=>{ const timer=window.setTimeout(()=>{ const today=new Date(); setMonth(today); setSelected(key(today)); void load(); },0); return()=>window.clearTimeout(timer); },[load]);
 const byDay=useMemo(() => {
  const grouped: Record<string, Post[]> = {};
  posts.forEach((post) => {
   const day = key(new Date(post.scheduled_at));
   if (!grouped[day]) grouped[day] = [];
   grouped[day].push(post);
  });
  return grouped;
 }, [posts]);
 const monthKey=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,"0")}`;
 const days=useMemo(()=>{const first=new Date(month.getFullYear(),month.getMonth(),1),n=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();return[...Array((first.getDay()+6)%7).fill(null),...Array.from({length:n},(_,i)=>`${monthKey}-${String(i+1).padStart(2,"0")}`)]},[month,monthKey]);
 const selectedPosts=byDay[selected]||[]; const title=new Intl.DateTimeFormat("vi-VN",{month:"long",year:"numeric"}).format(month);
 async function cancel(id:string){if(!confirm("Hủy lịch đăng bài này?"))return;const r=await fetch(`/api/image-posts/${id}/schedule`,{method:"DELETE"}),d=await r.json();setMessage(r.ok?"Đã hủy lịch.":d.error||"Không thể hủy lịch.");if(r.ok)await load()}
  async function retry(id:string){if(!confirm("Thử lại các đích đăng bị lỗi? Các đích đã đăng thành công sẽ được giữ nguyên."))return;setLoading(true);try{const r=await fetch(`/api/image-posts/${id}/retry`,{method:"POST"}),d=await r.json();setMessage(r.ok?d.message||"Đã đưa bài vào hàng đợi lại.":d.error||"Không thể thử lại bài.");if(r.ok)await load()}catch{setMessage("Không thể kết nối máy chủ để thử lại bài.")}finally{setLoading(false)}}
 return <div className="space-y-6"><div className="flex flex-wrap justify-between gap-4"><div><h1 className="text-2xl font-bold">Lịch đăng bài</h1><p className="text-muted-foreground">Chọn ngày để xem bài và khung giờ. Trang này chỉ quản lý lịch, không có khung soạn bài.</p></div><Button variant="outline" onClick={load} disabled={loading||!workspaceId}><RefreshCw className={`mr-2 h-4 w-4 ${loading?"animate-spin":""}`}/>Làm mới</Button></div>{message&&<p className="rounded border bg-amber-500/10 p-3 text-sm">{message}</p>}<div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]"><Card><CardHeader><div className="flex items-center justify-between"><CardTitle className="flex items-center gap-2 text-base"><CalendarDays className="h-4 w-4"/>{title}</CardTitle><div className="flex gap-1"><Button size="icon" variant="outline" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}><ChevronLeft className="h-4 w-4"/></Button><Button size="sm" variant="outline" onClick={()=>{const d=new Date();setMonth(d);setSelected(key(d))}}>Hôm nay</Button><Button size="icon" variant="outline" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}><ChevronRight className="h-4 w-4"/></Button></div></div></CardHeader><CardContent><div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">{["T2","T3","T4","T5","T6","T7","CN"].map(x=><div key={x} className="py-2 font-semibold">{x}</div>)}{days.map((day,i)=>day?<button key={day} onClick={()=>setSelected(day)} className={`min-h-20 rounded border p-2 text-left ${selected===day?"border-primary bg-primary/10":""}`}><b>{Number(day.slice(-2))}</b>{(byDay[day]||[]).slice(0,2).map(p=><span key={p.id} className="mt-1 block truncate rounded bg-primary/10 px-1 text-[10px]">{time(p.scheduled_at)} · {p.post_targets?.[0]?.platform||"bài"}</span>)}{(byDay[day]?.length||0)>2&&<span className="text-[10px]">+{byDay[day].length-2} bài</span>}</button>:<div key={`empty-${i}`} className="min-h-20"/> )}</div></CardContent></Card>

      <Card><CardHeader><CardTitle className="text-base">Bài trong ngày</CardTitle><p className="text-sm text-muted-foreground">{selected}</p></CardHeader><CardContent className="space-y-3">{!selectedPosts.length&&<p className="py-8 text-center text-sm text-muted-foreground">Chưa có bài lên lịch.</p>}{selectedPosts.map(p=><div key={p.id} className="space-y-2 rounded border p-3"><div className="flex justify-between"><span className="flex items-center gap-2 text-sm font-semibold"><Clock3 className="h-4 w-4"/>{time(p.scheduled_at)}</span><Badge variant={p.status==="needs_action"?"warning":p.status==="published"?"success":"default"}>{labels[p.status]||p.status}</Badge></div><p className="line-clamp-4 whitespace-pre-wrap text-sm">{p.content||"(Không có nội dung)"}</p><div className="flex flex-wrap gap-1">{(p.post_targets||[]).map((t,i)=><Badge key={`${t.platform}-${i}`} variant="outline">{t.platform}: {labels[t.publish_status]||t.publish_status}</Badge>)}</div>{p.status==="scheduled"&&<Button size="sm" variant="outline" onClick={()=>cancel(p.id)}><X className="mr-1 h-3 w-3"/>Hủy lịch</Button>}{p.status==="needs_action"&&<Button size="sm" variant="outline" onClick={()=>retry(p.id)} disabled={loading}><RefreshCw className="mr-1 h-3 w-3"/>Thử lại bài lỗi</Button>}</div>)}</CardContent></Card></div></div>;
}
