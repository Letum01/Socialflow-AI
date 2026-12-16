import { expect, it } from "vitest";
import { imagePostSchema } from "./image-post.schema";
const id = "550e8400-e29b-41d4-a716-446655440000";
it("accepts text, one image and a destination", () => {
  expect(imagePostSchema.parse({ workspaceId: id, content: " Caption ", mediaId: id, accountIds: [id] }).content).toBe("Caption");
});
it("rejects missing content, images and duplicate destinations", () => {
  for (const changes of [{ content: " " }, { mediaId: "" }, { accountIds: [] }, { accountIds: [id, id] }]) {
    expect(imagePostSchema.safeParse({ workspaceId: id, content: "Caption", mediaId: id, accountIds: [id], ...changes }).success).toBe(false);
  }
});
it("accepts three ordered images and rejects duplicates or over ten", () => {
  const ids = Array.from({ length: 11 }, (_, i) => `550e8400-e29b-41d4-a716-${String(i).padStart(12, "0")}`);
  const data = { workspaceId: id, content: "Caption", accountIds: [id] };
  expect(imagePostSchema.parse({ ...data, mediaIds: ids.slice(0, 3) }).mediaIds).toEqual(ids.slice(0, 3));
  expect(imagePostSchema.safeParse({ ...data, mediaIds: ids }).success).toBe(false);
  expect(imagePostSchema.safeParse({ ...data, mediaIds: [id, id] }).success).toBe(false);
});