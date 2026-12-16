import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().min(1, "Tiêu đề không được để trống").max(200, "Tiêu đề quá dài").optional().nullable(),
  content: z.string().min(1, "Nội dung không được để trống").max(10000, "Nội dung quá dài"),
  status: z.enum([
    "draft",
    "pending_approval",
    "approved",
    "scheduled",
    "publishing",
    "published",
    "failed",
    "retrying",
    "cancelled",
    "needs_action",
  ]).optional(),
  scheduledAt: z.string().datetime("Thời gian lên lịch không hợp lệ").optional().nullable(),
  targets: z
    .array(
      z.object({
        socialAccountId: z.string().uuid("ID tài khoản mạng xã hội không hợp lệ"),
        platform: z.enum(["facebook", "instagram", "threads"]),
        caption: z.string().min(1, "Caption không được để trống").max(2200, "Caption quá dài"),
        mediaIds: z.array(z.string().uuid("ID media không hợp lệ")).optional().nullable(),
        scheduledTime: z.string().datetime("Thời gian đăng không hợp lệ").optional().nullable(),
      })
    )
    .min(1, "Phải chọn ít nhất 1 nền tảng để đăng"),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

export const updatePostSchema = z.object({
  title: z.string().min(1).max(200).optional().nullable(),
  content: z.string().min(1).max(10000).optional(),
  status: z.enum([
    "draft",
    "pending_approval",
    "approved",
    "scheduled",
    "publishing",
    "published",
    "failed",
    "retrying",
    "cancelled",
    "needs_action",
  ]).optional(),
  scheduledAt: z.string().datetime("Thời gian lên lịch không hợp lệ").optional().nullable(),
});

export type UpdatePostInput = z.infer<typeof updatePostSchema>;
