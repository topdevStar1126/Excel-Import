import { NextRequest, NextResponse } from "next/server";
import {
  getJob,
  setJob,
  addCommittedRecords,
  deleteRecordsInPeriod,
  type CommittedRecord,
} from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { jobId, periodStart, periodEnd } = body as {
      jobId: string;
      periodStart?: string;
      periodEnd?: string;
    };

    const job = getJob(jobId);
    if (!job || job.status !== "preview_ready" || !job.mappedRows) {
      return NextResponse.json(
        { error: "Job not found or not ready for commit" },
        { status: 400 }
      );
    }

    const validRows = job.mappedRows.filter((r) => r.status === "valid");
    if (validRows.length === 0) {
      return NextResponse.json({ error: "No valid rows to commit" }, { status: 400 });
    }

    // Overwrite: delete existing records in the period
    const start = periodStart || job.periodStart || "";
    const end = periodEnd || job.periodEnd || "";
    let overwritten = 0;
    if (start && end) {
      overwritten = deleteRecordsInPeriod(start, end);
    }

    // Insert valid rows
    const records: CommittedRecord[] = validRows.map((r) => ({
      record_key: r.mapped.record_key || "",
      record_date: r.mapped.record_date || "",
      category: r.mapped.category || "",
      description: r.mapped.description || "",
      amount: r.mapped.amount || "",
      quantity: r.mapped.quantity || "",
      unit: r.mapped.unit || "",
      importId: job.id,
    }));

    addCommittedRecords(records);

    const updatedJob = {
      ...job,
      status: "committed" as const,
      committedAt: new Date().toISOString(),
      periodStart: start,
      periodEnd: end,
    };
    setJob(jobId, updatedJob);

    return NextResponse.json({
      committed: records.length,
      overwritten,
      periodStart: start,
      periodEnd: end,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Commit failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
