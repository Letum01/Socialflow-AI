import { z } from "zod";

export const uploadMediaSchema = z.object({
  workspace_id: z.string().uuid("ID workspace không hợp lệ"),
  folder: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export type UploadMediaInput = z.infer<typeof uploadMediaSchema>;