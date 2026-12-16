import { z } from "zod";

export const collectAnalyticsSchema = z.object({
  postTargetId: z.string().uuid("ID post target không hợp lệ"),
  platform: z.enum(["facebook", "instagram", "threads"]),
  remotePostId: z.string().optional().nullable(),
  impressions: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().int().nonnegative().default(0)
  ),
  reach: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().int().nonnegative().default(0)
  ),
  engagement: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().int().nonnegative().default(0)
  ),
  likes: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().int().nonnegative().default(0)
  ),
  comments: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().int().nonnegative().default(0)
  ),
  shares: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().int().nonnegative().default(0)
  ),
  saves: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().int().nonnegative().default(0)
  ),
  clicks: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().int().nonnegative().default(0)
  ),
});

export type CollectAnalyticsInput = z.infer<typeof collectAnalyticsSchema>;

export const analyticsQuerySchema = z.object({
  workspaceId: z.string().uuid("ID workspace không hợp lệ"),
  platform: z.enum(["facebook", "instagram", "threads"]).optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;