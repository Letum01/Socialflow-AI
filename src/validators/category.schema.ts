import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1, "Tên danh mục không được để trống"),
  slug: z.string().min(1, "Slug không được để trống").regex(/^[a-z0-9-]+$/, "Slug chỉ chấp nhận chữ thường, số và dấu gạch ngang"),
  description: z.string().optional(),
  parent_id: z.string().uuid("ID cha không hợp lệ").optional().nullable(),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Slug chỉ chấp nhận chữ thường, số và dấu gạch ngang").optional(),
  description: z.string().optional(),
  parent_id: z.string().uuid("ID cha không hợp lệ").optional().nullable(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;