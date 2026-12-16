"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Post } from "@/types/database";

type PostWithTargets = Post & {
  post_targets?: Array<{
    id: string;
    platform: string;
    publish_status: string;
    social_account: { username: string; platform: string } | null;
  }>;
};

interface PostListProps {
  posts: PostWithTargets[];
  onApprove: (id: string) => Promise<void>;
  onCancel: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit?: (id: string) => void;
  isLoading?: boolean;
}

const STATUS_LABELS: Record<string, string> = {
  draft: "Bản nháp",
  pending_approval: "Chờ duyệt",
  approved: "Đã duyệt",
  scheduled: "Lên lịch",
  publishing: "Đang đăng",
  published: "Đã đăng",
  failed: "Thất bại",
  retrying: "Đang thử lại",
  cancelled: "Đã hủy",
  needs_action: "Cần xử lý",
};

const STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info"
> = {
  draft: "secondary",
  pending_approval: "warning",
  approved: "success",
  scheduled: "default",
  publishing: "info",
  published: "success",
  failed: "destructive",
  retrying: "warning",
  cancelled: "destructive",
  needs_action: "warning",
};

export function PostList({
  posts,
  onApprove,
  onCancel,
  onDelete,
  onEdit,
  isLoading = false,
}: PostListProps) {
  const { toast } = useToast();
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleApprove(id: string) {
    try {
      await onApprove(id);
      toast({ title: "Thành công", description: "Bài viết đã được duyệt" });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Duyệt bài thất bại",
      });
    }
  }

  async function handleCancel(id: string) {
    if (!window.confirm("Bạn có chắc muốn hủy lịch đăng bài này?")) return;
    try {
      await onCancel(id);
      toast({ title: "Thành công", description: "Đã hủy lịch đăng bài" });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Hủy lịch đăng thất bại",
      });
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Bạn có chắc muốn xóa bài viết này?")) return;
    setDeleting(id);
    try {
      await onDelete(id);
      toast({ title: "Thành công", description: "Đã xóa bài viết" });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Xóa bài viết thất bại",
      });
    } finally {
      setDeleting(null);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <Clock className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">Chưa có bài viết nào.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Danh sách bài viết</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Tiêu đề / Nội dung</TableHead>
              <TableHead className="w-24">Trạng thái</TableHead>
              <TableHead className="w-32">Nền tảng mục tiêu</TableHead>
              <TableHead className="w-24">Ngày tạo</TableHead>
              <TableHead className="w-40">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell className="font-medium">
                  <div className="space-y-1">
                    {post.title ? (
                      <span className="text-sm">{post.title}</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">(Không có tiêu đề)</span>
                    )}
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {post.content || ""}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANTS[post.status] || "secondary"}>
                    {STATUS_LABELS[post.status] || post.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm space-y-1">
                    {(post.post_targets || []).map((t) => (
                      <span key={t.id} className="text-xs truncate max-w-[120px]">
                        {t.social_account?.platform} (@{t.social_account?.username})
                      </span>
                    ))}
                    {(post.post_targets || []).length === 0 && (
                      <span className="text-xs text-muted-foreground">Chưa có</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(post.created_at).toLocaleDateString("vi-VN")}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {post.status === "pending_approval" && (
                      <Button
                        size="sm"
                        onClick={() => handleApprove(post.id)}
                        disabled={deleting === post.id}
                      >
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Duyệt
                      </Button>
                    )}
                    {(post.status === "scheduled" || post.status === "approved") && (
                      <Button
                        size="sm"
                        onClick={() => handleCancel(post.id)}
                        disabled={deleting === post.id}
                      >
                        <AlertTriangle className="mr-1 h-3 w-3" /> Hủy
                      </Button>
                    )}
                    {onEdit && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(post.id)}
                        disabled={deleting === post.id}
                      >
                        <Edit2 className="mr-1 h-3 w-3" /> Sửa
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(post.id)}
                      disabled={deleting === post.id}
                    >
                      <Trash2 className="mr-1 h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
