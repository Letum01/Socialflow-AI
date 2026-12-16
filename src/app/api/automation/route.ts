import { NextResponse } from "next/server";
import {
  getPendingPublishJobs,
  claimPublishJob,
  processPublishJob,
  retryFailedJobs,
  checkRateLimit,
} from "@/services/automation.service";

/**
 * GET /api/automation/jobs
 * Lấy danh sách publish jobs đang chờ (dùng cho worker)
 * Query: ?limit=?
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "10");

    const result = await getPendingPublishJobs(limit);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ jobs: result.jobs, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/automation/jobs/[id]/claim
 * Claim một publish job
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { jobId, workerId } = body;

    if (!jobId || !workerId) {
      return NextResponse.json(
        { error: "Thiếu jobId hoặc workerId" },
        { status: 400 }
      );
    }

    const result = await claimPublishJob(jobId, workerId);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ job: result.job, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/automation/process
 * Xử lý một publish job (dùng cho worker)
 * Body: { job: {...} }
 */
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { job } = body;

    if (!job) {
      return NextResponse.json(
        { error: "Thiếu thông tin job" },
        { status: 400 }
      );
    }

    const result = await processPublishJob(job);

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/automation/retry
 * Chạy lại các job bị thất bại
 * Body: { workerId, limit? }
 */
export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { workerId, limit } = body;

    if (!workerId) {
      return NextResponse.json(
        { error: "Thiếu workerId" },
        { status: 400 }
      );
    }

    const result = await retryFailedJobs(workerId, limit || 10);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ results: result.results, error: null });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/automation/rate-limit
 * Kiểm tra rate limit
 * Query: ?workspaceId=...&windowMinutes=?&maxJobs=?
 */
export async function HEAD(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    const windowMinutes = parseInt(searchParams.get("windowMinutes") || "60");
    const maxJobs = parseInt(searchParams.get("maxJobs") || "100");

    if (!workspaceId) {
      return NextResponse.json(
        { error: "Thiếu thông tin workspace" },
        { status: 400 }
      );
    }

    const result = await checkRateLimit(workspaceId, windowMinutes, maxJobs);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi không xác định" },
      { status: 500 }
    );
  }
}