import { z } from "zod";

export const createProductSchema = z.object({
  category_id: z.string().uuid("ID danh mục không hợp lệ").optional().nullable(),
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
  attributes: z.record(z.string(), z.any()).optional(),
  tags: z.array(z.string()).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;