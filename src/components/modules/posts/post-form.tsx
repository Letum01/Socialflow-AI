"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Save, Clock } from "lucide-react";
import { type CreatePostInput } from "@/validators/post.schema";

interface PostFormProps {
  onSubmit: (data: CreatePostInput) => Promise<void>;
  onBack?: () => void;
  initialData?: Partial<CreatePostInput>;
  isLoading?: boolean;
  mode: "create" | "edit";
}

export function PostForm({
  onSubmit,
  onBack,
  initialData,
  isLoading = false,
  mode = "create",
}: PostFormProps) {
  const { toast } = useToast();
  const [targets, setTargets] = useState<Array<{
    socialAccountId: string;
    platform: "facebook" | "instagram" | "threads";
    caption: string;
    mediaIds: string[];
    scheduledTime: string;
  }>>(initialData ? [
    {
      socialAccountId: initialData.targets?.[0]?.socialAccountId || "",
      platform: initialData.targets?.[0]?.platform || "threads",
      caption: initialData.targets?.[0]?.caption || "",
      mediaIds: initialData.targets?.[0]?.mediaIds || [],
      scheduledTime: initialData.targets?.[0]?.scheduledTime || "",
    }
  ] : [
    {
      socialAccountId: "",
      platform: "threads",
      caption: "",
      mediaIds: [],
      scheduledTime: "",
    }
  ]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const status = formData.get("status") as CreatePostInput["status"];
    const scheduledAt = formData.get("scheduledAt") as string || undefined;

    const data: CreatePostInput = {
      title: title || undefined,
      content,
      status,
      scheduledAt,
      targets: targets.map((t) => ({
        socialAccountId: t.socialAccountId,
        platform: t.platform,
        caption: t.caption,
        mediaIds: t.mediaIds.length > 0 ? t.mediaIds : undefined,
        scheduledTime: t.scheduledTime || undefined,
      })),
    };

    try {
      await onSubmit(data);
      toast({
        title: "Thành công",
        description: `Bài viết đã được ${mode === "create" ? "tạo" : "cập nhật"} thành công.`,
      });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Có lỗi xảy ra",
      });
    }
  }

  function addTarget() {
    setTargets([...targets, {
      socialAccountId: "",
      platform: "threads",
      caption: "",
      mediaIds: [],
      scheduledTime: "",
    }]);
  }

  function removeTarget(index: number) {
    if (targets.length > 1) {
      setTargets(targets.filter((_, i) => i !== index));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {mode === "create" ? "Tạo bài viết mới" : "Chỉnh sửa bài viết"}
          </h2>
          <p className="text-muted-foreground text-sm">
            Soạn thảo nội dung và chọn nền tảng để đăng bài.
          </p>
        </div>
        <div className="flex gap-2">
          {onBack && (
            <Button variant="outline" onClick={onBack} disabled={isLoading} size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" /> Quay lại
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            <Save className="mr-2 h-4 w-4" />
            {mode === "create" ? "Tạo bài viết" : "Lưu thay đổi"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label>Tiêu đề</Label>
          <Input
            name="title"
            defaultValue={initialData?.title || ""}
            placeholder="Nhập tiêu đề bài viết (tùy chọn)"
          />
        </div>

        <div className="space-y-2">
          <Label>Trạng thái</Label>
          <Select
            name="status"
            defaultValue={initialData?.status || "draft"}
          >
            <option value="draft">Bản nháp</option>
            <option value="pending_approval">Chờ duyệt</option>
            <option value="approved">Đã duyệt</option>
            <option value="scheduled">Lên lịch</option>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Nội dung</Label>
          <Textarea
            name="content"
            defaultValue={initialData?.content || ""}
            rows={6}
            placeholder="Nhập nội dung bài viết..."
          />
        </div>

        <div className="space-y-2">
          <Label>Lên lịch đăng (tùy chọn)</Label>
          <Input
            name="scheduledAt"
            type="datetime-local"
            defaultValue={initialData?.scheduledAt || ""}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Nền tảng mục tiêu</h3>
          <Button
            type="button"
            size="sm"
            onClick={addTarget}
            disabled={isLoading}
          >
            <Clock className="mr-2 h-3 w-3" /> Thêm nền tảng
          </Button>
        </div>

        {targets.map((target, index) => (
          <Card key={index} className="border border-input p-4">
            <div className="flex items-end gap-3 mb-3">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => removeTarget(index)}
                disabled={targets.length <= 1 || isLoading}
                className="h-8 w-8 p-0"
              >
                ✕
              </Button>
              <div className="flex-1">
                <Label htmlFor={`target-${index}-platform`} className="text-xs font-medium text-muted-foreground">
                  Nền tảng
                </Label>
                <Select
                  id={`target-${index}-platform`}
                  value={target.platform}
                  onChange={(e) => {
                    const newTargets = [...targets];
                    newTargets[index].platform = e.target.value as "facebook" | "instagram" | "threads";
                    setTargets(newTargets);
                  }}
                >
                  <option value="threads">Threads</option>
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
              <div className="space-y-2">
                <Label>Tài khoản</Label>
                <Input
                  id={`target-${index}-account`}
                  defaultValue={target.socialAccountId}
                  onChange={(e) => {
                    const newTargets = [...targets];
                    newTargets[index].socialAccountId = e.target.value;
                    setTargets(newTargets);
                  }}
                  placeholder="ID tài khoản mạng xã hội"
                />
              </div>
              <div className="space-y-2">
                <Label>Caption</Label>
                <Textarea
                  id={`target-${index}-caption`}
                  defaultValue={target.caption}
                  rows={2}
                  onChange={(e) => {
                    const newTargets = [...targets];
                    newTargets[index].caption = e.target.value;
                    setTargets(newTargets);
                  }}
                  placeholder="Caption riêng cho nền tảng này..."
                />
              </div>
              <div className="space-y-2">
                <Label>Thời gian đăng</Label>
                <Input
                  id={`target-${index}-time`}
                  type="datetime-local"
                  defaultValue={target.scheduledTime}
                  onChange={(e) => {
                    const newTargets = [...targets];
                    newTargets[index].scheduledTime = e.target.value;
                    setTargets(newTargets);
                  }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </form>
  );
}
