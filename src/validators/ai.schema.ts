import { z } from "zod";

export const generateContentSchema = z.object({
  contentType: z.enum([
    "caption",
    "product_description",
    "ad_copy",
    "post_idea",
    "hashtags",
    "rewrite",
  ]),
  prompt: z.string().min(1, "Prompt không được để trống").max(4000, "Prompt quá dài"),
  tone: z
    .enum(["professional", "friendly", "energetic", "luxury", "casual", "persuasive"])
    .optional(),
  language: z.string().min(1, "Ngôn ngữ không được để trống").default("vi"),
  maxTokens: z.number().int().min(1).max(4000).optional(),
  temperature: z.number().min(0).max(2).optional(),
  productId: z.string().uuid("ID sản phẩm không hợp lệ").optional().nullable(),
  categoryId: z.string().uuid("ID danh mục không hợp lệ").optional().nullable(),
  mediaIds: z.array(z.string().uuid("ID media không hợp lệ")).optional().nullable(),
  context: z.record(z.string(), z.any()).optional().nullable(),
});

export type GenerateContentInput = z.infer<typeof generateContentSchema>;

export const batchGenerateContentSchema = z.object({
  contentType: z.enum([
    "caption",
    "product_description",
    "ad_copy",
    "post_idea",
    "hashtags",
    "rewrite",
  ]),
  items: z
    .array(
      z.object({
        prompt: z.string().min(1, "Prompt không được để trống").max(4000, "Prompt quá dài"),
        tone: z
          .enum([
            "professional",
            "friendly",
            "energetic",
            "luxury",
            "casual",
            "persuasive",
          ])
          .optional(),
        language: z.string().min(1, "Ngôn ngữ không được để trống").default("vi"),
        productId: z.string().uuid("ID sản phẩm không hợp lệ").optional().nullable(),
        categoryId: z.string().uuid("ID danh mục không hợp lệ").optional().nullable(),
        mediaIds: z.array(z.string().uuid("ID media không hợp lệ")).optional().nullable(),
      })
    )
    .min(1, "Phải có ít nhất 1 nội dung để tạo batch")
    .max(20, "Tối đa 20 nội dung trong một batch"),
});

export type BatchGenerateContentInput = z.infer<typeof batchGenerateContentSchema>;

export const createPromptTemplateSchema = z.object({
  name: z.string().min(1, "Tên mẫu câu không được để trống").max(200, "Tên quá dài"),
  contentType: z.enum([
    "caption",
    "product_description",
    "ad_copy",
    "post_idea",
    "hashtags",
    "rewrite",
  ]),
  template: z.string().min(1, "Nội dung mẫu câu không được để trống"),
  variables: z.array(z.string()).optional(),
  tone: z
    .enum(["professional", "friendly", "energetic", "luxury", "casual", "persuasive"])
    .optional()
    .nullable(),
  language: z.string().min(1, "Ngôn ngữ không được để trống").optional().nullable(),
  isDefault: z.boolean().optional().default(false),
});

export type CreatePromptTemplateInput = z.infer<typeof createPromptTemplateSchema>;

export const updatePromptTemplateSchema = createPromptTemplateSchema.partial();

export type UpdatePromptTemplateInput = z.infer<typeof updatePromptTemplateSchema>;
