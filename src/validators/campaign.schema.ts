import { z } from "zod";

export const createCampaignSchema = z.object({
  workspaceId: z.string().uuid("Workspace không hợp lệ"),
  name: z.string().min(1, "Tên chiến dịch không được để trống").max(200, "Tên quá dài"),
  description: z.string().max(1000, "Mô tả quá dài").optional().nullable(),
  goal: z.string().max(500, "Mục tiêu quá dài").optional().nullable(),
  status: z.enum(["draft", "planning", "active", "paused", "completed", "cancelled"]).optional(),
  startDate: z.string().datetime("Ngày bắt đầu không hợp lệ").optional().nullable(),
  endDate: z.string().datetime("Ngày kết thúc không hợp lệ").optional().nullable(),
  budgetAmount: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : Number(val)),
    z.number().min(0, "Ngân sách không được âm").optional().nullable()
  ),
  budgetCurrency: z.string().min(1).max(10, "Mã tiền tệ quá dài").optional().default("VND"),
});

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;

export const updateCampaignSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  goal: z.string().max(500).optional().nullable(),
  status: z.enum(["draft", "planning", "active", "paused", "completed", "cancelled"]).optional(),
  startDate: z.string().datetime("Ngày bắt đầu không hợp lệ").optional().nullable(),
  endDate: z.string().datetime("Ngày kết thúc không hợp lệ").optional().nullable(),
  budgetAmount: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : Number(val)),
    z.number().min(0).optional().nullable()
  ),
  budgetCurrency: z.string().min(1).max(10).optional(),
});

export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;

export const addPostToCampaignSchema = z.object({
  postId: z.string().uuid("ID bài viết không hợp lệ"),
  position: z.number().int().nonnegative("Vị trí phải là số không âm").optional().default(0),
});

export type AddPostToCampaignInput = z.infer<typeof addPostToCampaignSchema>;