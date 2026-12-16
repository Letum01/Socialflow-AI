import { z } from "zod";

export const markNotificationReadSchema = z.object({
  notificationId: z.string().uuid("ID thông báo không hợp lệ"),
  isRead: z.boolean().default(true),
});

export type MarkNotificationReadInput = z.infer<typeof markNotificationReadSchema>;

export const createNotificationSchema = z.object({
  workspaceId: z.string().uuid("ID workspace không hợp lệ"),
  userId: z.string().uuid("ID người dùng không hợp lệ"),
  type: z.enum([
    "publish_success",
    "publish_failed",
    "approval_needed",
    "approval_done",
    "campaign_started",
    "campaign_ended",
    "system",
    "reminder",
  ]),
  title: z.string().min(1, "Tiêu đề không được để trống").max(200),
  message: z.string().min(1, "Nội dung không được để trống").max(1000),
  relatedPostId: z.string().uuid().optional().nullable(),
  relatedCampaignId: z.string().uuid().optional().nullable(),
  actionUrl: z.string().url("URL hành động không hợp lệ").optional().nullable(),
});

export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;