import { NextResponse } from "next/server";
import { createPost, getPosts } from "@/services/post.service";
import { createPostSchema } from "@/validators/post.schema";

/**
 * GET /api/posts
 * Lấy danh sách bài viết của workspace
 * Query: ?workspaceId=...&userId=...
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    const userId = searchParams.get("userId");

    if (!workspaceId || !userId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspace hoặc người dùng" },
        { status: 400 }
      );
    }

    const result = await getPosts(workspaceId, userId);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }

    return NextResponse.json({ posts: result.posts, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/posts
 * Tạo bài viết mới cùng targets
 * Body: { workspaceId, userId, title?, content, status?, scheduledAt?, targets: [...] }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, userId, ...data } = body;

    if (!workspaceId || !userId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspace hoặc người dùng" },
        { status: 400 }
      );
    }

    const validated = createPostSchema.parse(data);

    const result = await createPost({
      workspaceId,
      userId,
      title: validated.title ?? undefined,
      content: validated.content,
      status: validated.status,
      scheduledAt: validated.scheduledAt ?? undefined,
      targets: validated.targets.map((t) => ({
        socialAccountId: t.socialAccountId,
        platform: t.platform,
        caption: t.caption,
        mediaIds: t.mediaIds ?? undefined,
        scheduledTime: t.scheduledTime ?? undefined,
      })),
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ post: result.post, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}
