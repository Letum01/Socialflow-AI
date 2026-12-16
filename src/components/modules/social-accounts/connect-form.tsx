"use client";

import { useForm, FormProvider, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Save } from "lucide-react";
import { useEffect } from "react";

const connectFormSchema = z.object({
  accountId: z.string().min(1, "ID tài khoản không được để trống"),
  username: z.string().min(1, "Tên đăng nhập không được để trống"),
  displayName: z.string().optional(),
  avatarUrl: z.string().url("URL avatar không hợp lệ").optional(),
  accessToken: z.string().min(1, "Access Token không được để trống"),
  tokenExpiresAt: z.string().optional(),
});

interface ConnectFormProps {
  onSubmit: (data: z.infer<typeof connectFormSchema>) => Promise<void>;
  onBack?: () => void;
  initialData?: Partial<z.infer<typeof connectFormSchema>>;
  isLoading?: boolean;
  mode: "create" | "edit";
}

export function ConnectForm({
  onSubmit,
  onBack,
  initialData,
  isLoading = false,
  mode = "create",
}: ConnectFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof connectFormSchema>>({
    resolver: zodResolver(connectFormSchema),
    defaultValues: {
      accountId: initialData?.accountId || "",
      username: initialData?.username || "",
      displayName: initialData?.displayName || "",
      avatarUrl: initialData?.avatarUrl || "",
      accessToken: initialData?.accessToken || "",
      tokenExpiresAt: initialData?.tokenExpiresAt || "",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        accountId: initialData.accountId || "",
        username: initialData.username || "",
        displayName: initialData.displayName || "",
        avatarUrl: initialData.avatarUrl || "",
        accessToken: initialData.accessToken || "",
        tokenExpiresAt: initialData.tokenExpiresAt || "",
      });
    }
  }, [initialData, form]);

  async function handleSubmit(data: z.infer<typeof connectFormSchema>) {
    try {
      await onSubmit(data);
      toast({
        title: "Thành công",
        description: `Tài khoản đã được ${mode === "create" ? "kết nối" : "cập nhật"} thành công.`,
      });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Có lỗi xảy ra",
      });
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {mode === "create" ? "Kết nối tài khoản Threads" : "Chỉnh sửa tài khoản"}
            </h2>
          </div>
          <div className="flex gap-2">
            {onBack && (
              <Button variant="outline" onClick={onBack} disabled={isLoading} size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" /> Quay lại
              </Button>
            )}
            <Button type="submit" disabled={isLoading}>
              <Save className="mr-2 h-4 w-4" />
              {mode === "create" ? "Kết nối" : "Lưu thay đổi"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>ID tài khoản Threads <span className="text-destructive">*</span></Label>
            <Controller
              name="accountId"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="VD: 17841234567890123" />
              )}
            />
            {form.formState.errors.accountId && (
              <p className="text-sm text-destructive">{form.formState.errors.accountId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Tên đăng nhập <span className="text-destructive">*</span></Label>
            <Controller
              name="username"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="VD: username_threads" />
              )}
            />
            {form.formState.errors.username && (
              <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Tên hiển thị</Label>
            <Controller
              name="displayName"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="Tên hiển thị" />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>URL avatar</Label>
            <Controller
              name="avatarUrl"
              control={form.control}
              render={({ field }) => (
                <Input type="url" {...field} placeholder="https://..." />
              )}
            />
            {form.formState.errors.avatarUrl && (
              <p className="text-sm text-destructive">{form.formState.errors.avatarUrl.message}</p>
            )}
          </div>

          <div className="md:col-span-2 space-y-2">
            <Label>Access Token <span className="text-destructive">*</span></Label>
            <Controller
              name="accessToken"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="Nhập Access Token từ Meta Developer" />
              )}
            />
            {form.formState.errors.accessToken && (
              <p className="text-sm text-destructive">{form.formState.errors.accessToken.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Lấy Access Token từ Meta Developer Dashboard (Threads API).
            </p>
          </div>

          <div className="space-y-2">
            <Label>Hết hạn token (ISO format)</Label>
            <Controller
              name="tokenExpiresAt"
              control={form.control}
              render={({ field }) => (
                <Input type="datetime-local" {...field} />
              )}
            />
          </div>
        </div>
      </form>
    </FormProvider>
  );
}