"use client";

import { useEffect } from "react";
import { useForm, FormProvider, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Save } from "lucide-react";
import { createProductSchema, CreateProductInput } from "@/validators/product.schema";

const productFormSchema = z.object({
  sku: z.string().min(1, "SKU không được để trống"),
  name: z.string().min(1, "Tên sản phẩm không được để trống"),
  brand: z.string().optional(),
  description: z.string().optional(),
  cost_price: z.number().optional(),
  price: z.number().optional(),
  sale_price: z.number().optional(),
  stock_quantity: z.number().int().nonnegative().optional(),
  status: z.enum(["active", "inactive", "draft", "archived"]).optional(),
  selling_type: z.enum(["retail", "wholesale", "both"]).optional(),
  source: z.string().optional(),
  warranty_policy: z.string().optional(),
  tags: z.array(z.string()).optional(),
  category_id: z.string().uuid().optional().nullable(),
});

interface ProductFormProps {
  onSubmit: (data: z.infer<typeof productFormSchema>) => Promise<void>;
  onBack?: () => void;
  initialData?: Partial<z.infer<typeof productFormSchema>>;
  isLoading?: boolean;
  mode: "create" | "edit";
}

export function ProductForm({
  onSubmit,
  onBack,
  initialData,
  isLoading = false,
  mode = "create",
}: ProductFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof productFormSchema>>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      sku: initialData?.sku || "",
      name: initialData?.name || "",
      brand: initialData?.brand || "",
      description: initialData?.description || "",
      cost_price: initialData?.cost_price ?? undefined,
      price: initialData?.price ?? undefined,
      sale_price: initialData?.sale_price ?? undefined,
      stock_quantity: initialData?.stock_quantity ?? undefined,
      status: initialData?.status || "active",
      selling_type: initialData?.selling_type || "retail",
      source: initialData?.source || "",
      warranty_policy: initialData?.warranty_policy || "",
      tags: initialData?.tags || [],
      category_id: initialData?.category_id ?? null,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        sku: initialData.sku || "",
        name: initialData.name || "",
        brand: initialData.brand || "",
        description: initialData.description || "",
        cost_price: initialData.cost_price ?? undefined,
        price: initialData.price ?? undefined,
        sale_price: initialData.sale_price ?? undefined,
        stock_quantity: initialData.stock_quantity ?? undefined,
        status: initialData.status || "active",
        selling_type: initialData.selling_type || "retail",
        source: initialData.source || "",
        warranty_policy: initialData.warranty_policy || "",
        tags: initialData.tags || [],
        category_id: initialData.category_id ?? null,
      });
    }
  }, [initialData, form]);

  async function handleSubmit(data: z.infer<typeof productFormSchema>) {
    try {
      await onSubmit(data);
      toast({
        title: "Thành công",
        description: `Sản phẩm đã được ${mode === "create" ? "tạo" : "cập nhật"} thành công.`,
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
              {mode === "create" ? "Tạo sản phẩm mới" : "Chỉnh sửa sản phẩm"}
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
              {mode === "create" ? "Tạo sản phẩm" : "Lưu thay đổi"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>SKU</Label>
            <Controller
              name="sku"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="VD: SP-001" />
              )}
            />
            {form.formState.errors.sku && (
              <p className="text-sm text-destructive">{form.formState.errors.sku.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Tên sản phẩm</Label>
            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="Nhập tên sản phẩm" />
              )}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Thương hiệu</Label>
            <Controller
              name="brand"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="VD: Crocs" />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Danh mục</Label>
            <Controller
              name="category_id"
              control={form.control}
              render={({ field }) => (
                <select {...field} value={String(field.value || "")} onChange={(e) => field.onChange(e.target.value)}>
                  <option value="">Không có</option>
                </select>
              )}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <Label>Mô tả</Label>
            <Controller
              name="description"
              control={form.control}
              render={({ field }) => (
                <Textarea {...field} placeholder="Mô tả chi tiết sản phẩm" rows={3} />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Giá nhập</Label>
            <Controller
              name="cost_price"
              control={form.control}
              render={({ field }) => (
                <Input type="number" {...field} placeholder="0" />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Giá bán</Label>
            <Controller
              name="price"
              control={form.control}
              render={({ field }) => (
                <Input type="number" {...field} placeholder="0" />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Giá khuyến mãi</Label>
            <Controller
              name="sale_price"
              control={form.control}
              render={({ field }) => (
                <Input type="number" {...field} placeholder="0 (trống nếu không khuyến mãi)" />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Tồn kho</Label>
            <Controller
              name="stock_quantity"
              control={form.control}
              render={({ field }) => (
                <Input type="number" {...field} placeholder="0" />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Trạng thái</Label>
            <Controller
              name="status"
              control={form.control}
              render={({ field }) => (
                <select {...field} value={String(field.value || "active")} onChange={(e) => field.onChange(e.target.value)}>
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Không hoạt động</option>
                  <option value="draft">Bản nháp</option>
                  <option value="archived">Đã lưu trữ</option>
                </select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Hình thức bán</Label>
            <Controller
              name="selling_type"
              control={form.control}
              render={({ field }) => (
                <select {...field} value={String(field.value || "retail")} onChange={(e) => field.onChange(e.target.value)}>
                  <option value="retail">Lẻ</option>
                  <option value="wholesale">Sỉ</option>
                  <option value="both">Cả hai</option>
                </select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Nguồn hàng</Label>
            <Controller
              name="source"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="Nguồn cung cấp sản phẩm" />
              )}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <Label>Chính sách bảo hành</Label>
            <Controller
              name="warranty_policy"
              control={form.control}
              render={({ field }) => (
                <Textarea {...field} placeholder="Chính sách bảo hành sản phẩm" rows={3} />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Tag (cách biệt bằng dấu phẩy)</Label>
            <Controller
              name="tags"
              control={form.control}
              render={({ field }) => (
                <Input {...field} placeholder="tag1, tag2, tag3" />
              )}
            />
          </div>
        </div>
      </form>
    </FormProvider>
  );
}