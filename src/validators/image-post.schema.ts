import { z } from "zod";

export const imagePostSchema = z.object({
  workspaceId: z.uuid(),
  content: z.string().trim().min(1, "Vui lòng nhập nội dung.").max(2200),
  mediaId: z.uuid("Ảnh không hợp lệ.").optional(),
  mediaIds: z.array(z.uuid()).min(1).max(10, "Tối đa 10 ảnh/bài.")
    .refine((ids) => new Set(ids).size === ids.length, "Ảnh bị trùng.").optional(),
  accountIds: z.array(z.uuid()).min(1, "Chọn ít nhất một tài khoản.").max(10)
    .refine((ids) => new Set(ids).size === ids.length, "Tài khoản bị trùng."),
}).refine((data) => Boolean(data.mediaIds?.length || data.mediaId), "Vui lòng chọn ảnh.")
  .refine((data) => !(data.mediaIds && data.mediaId), "Chỉ gửi một danh sách ảnh.");