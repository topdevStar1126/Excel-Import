import { NextRequest, NextResponse } from "next/server";
import { getJob, setJob, TARGET_FIELDS } from "@/lib/store";
import { validateAndMap } from "@/lib/validate";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { jobId, mapping } = body as {
      jobId: string;
      mapping: Record<string, string>;
    };

    const job = getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: "Import job not found" }, { status: 404 });
    }

    // Check at least required fields are mapped
    const mappedTargets = new Set(Object.values(mapping).filter(Boolean));
    const missingRequired = TARGET_FIELDS
      .filter((f) => f.required && !mappedTargets.has(f.key))
      .map((f) => f.label);

    if (missingRequired.length > 0) {
      return NextResponse.json(
        { error: `Required fields not mapped: ${missingRequired.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate and map
    const mappedRows = validateAndMap(job.rows, mapping);

    const valid = mappedRows.filter((r) => r.status === "valid").length;
    const errors = mappedRows.filter((r) => r.status === "error").length;
    const duplicates = mappedRows.filter((r) => r.status === "duplicate").length;

    // Detect date range from mapped data
    const dates = mappedRows
      .filter((r) => r.status === "valid" && r.mapped.record_date)
      .map((r) => r.mapped.record_date)
      .sort();

    const updatedJob = {
      ...job,
      mapping,
      mappedRows,
      status: "preview_ready" as const,
      periodStart: dates[0] || null,
      periodEnd: dates[dates.length - 1] || null,
      stats: { total: mappedRows.length, valid, errors, duplicates },
    };

    setJob(jobId, updatedJob);

    return NextResponse.json({
      stats: updatedJob.stats,
      periodStart: updatedJob.periodStart,
      periodEnd: updatedJob.periodEnd,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Mapping failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
