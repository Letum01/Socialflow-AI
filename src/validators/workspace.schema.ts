import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(1, "Tên workspace không được để trống"),
  slug: z.string().trim().toLowerCase().min(1, "Slug không được để trống").regex(/^[a-z0-9-]+$/, "Slug chỉ chấp nhận chữ thường, số và dấu gạch ngang"),
  description: z.string().optional(),
  industry: z.string().optional(),
  target_customers: z.string().optional(),
  brand_voice: z.string().optional(),
});

export const updateWorkspaceSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Slug chỉ chấp nhận chữ thường, số và dấu gạch ngang").optional(),
  description: z.string().optional(),
  industry: z.string().optional(),
  target_customers: z.string().optional(),
  brand_voice: z.string().optional(),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;