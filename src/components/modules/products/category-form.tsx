"use client";

import { useForm, FormProvider, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { createCategorySchema, CreateCategoryInput } from "@/validators/category.schema";
import { ArrowLeft, Save } from "lucide-react";
import { useEffect } from "react";

interface CategoryFormProps {
  onSubmit: (data: CreateCategoryInput) => Promise<void>;
  onBack?: () => void;
  initialData?: Partial<CreateCategoryInput>;
  isLoading?: boolean;
  mode: "create" | "edit";
}

export function CategoryForm({
  onSubmit,
  onBack,
  initialData,
  isLoading = false,
  mode = "create",
}: CategoryFormProps) {
  const { toast } = useToast();
  const form = useForm<CreateCategoryInput>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: initialData?.name || "",
      slug: initialData?.slug || "",
      description: initialData?.description || "",
      parent_id: initialData?.parent_id || null,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name || "",
        slug: initialData.slug || "",
        description: initialData.description || "",
        parent_id: initialData.parent_id || null,
      });
    }
  }, [initialData, form]);

  async function handleSubmit(data: CreateCategoryInput) {
    try {
      await onSubmit(data);
      toast({
        title: "Thành công",
        description: `Danh mục đã được ${mode === "create" ? "tạo" : "cập nhật"} thành công.`,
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
              {mode === "create" ? "Tạo danh mục mới" : "Chỉnh sửa danh mục"}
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
              {mode === "create" ? "Tạo danh mục" : "Lưu thay đổi"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>Tên danh mục</Label>
            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="Nhập tên danh mục" />
              )}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Slug</Label>
            <Controller
              name="slug"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="danh-muc-san-pham" />
              )}
            />
            {form.formState.errors.slug && (
              <p className="text-sm text-destructive">{form.formState.errors.slug.message}</p>
            )}
          </div>

          <div className="md:col-span-2 space-y-2">
            <Label>Mô tả</Label>
            <Controller
              name="description"
              control={form.control}
              render={({ field }) => (
                <Textarea {...field} placeholder="Mô tả về danh mục sản phẩm" rows={3} />
              )}
            />
          </div>
        </div>
      </form>
    </FormProvider>
  );
}