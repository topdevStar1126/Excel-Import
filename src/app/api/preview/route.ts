import { NextRequest, NextResponse } from "next/server";
import { getJob, TARGET_FIELDS } from "@/lib/store";

export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("jobId");
  const page = parseInt(req.nextUrl.searchParams.get("page") || "1", 10);
  const pageSize = 50;

  if (!jobId) {
    return NextResponse.json({ error: "jobId required" }, { status: 400 });
  }

  const job = getJob(jobId);
  if (!job || !job.mappedRows) {
    return NextResponse.json({ error: "Import job not found or not yet mapped" }, { status: 404 });
  }

  const start = (page - 1) * pageSize;
  const rows = job.mappedRows.slice(start, start + pageSize);

  return NextResponse.json({
    jobId: job.id,
    filename: job.filename,
    stats: job.stats,
    periodStart: job.periodStart,
    periodEnd: job.periodEnd,
    fields: TARGET_FIELDS,
    page,
    pageSize,
    totalPages: Math.ceil(job.mappedRows.length / pageSize),
    rows,
  });
}
