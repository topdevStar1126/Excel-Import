import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { setJob, type ImportJob } from "@/lib/store";

// Allow up to 10MB uploads on Vercel
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const name = file.name.toLowerCase();
    if (!name.endsWith(".xlsx") && !name.endsWith(".xls") && !name.endsWith(".csv")) {
      return NextResponse.json({ error: "Only .xlsx, .xls, .csv files allowed" }, { status: 400 });
    }

    // Parse with SheetJS
    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {
      defval: "",
      raw: false,
    });

    if (jsonData.length === 0) {
      return NextResponse.json({ error: "File is empty or has no data rows" }, { status: 400 });
    }

    const headers = Object.keys(jsonData[0]);
    const id = crypto.randomUUID().slice(0, 8);

    const job: ImportJob = {
      id,
      filename: file.name,
      headers,
      rows: jsonData,
      mapping: null,
      mappedRows: null,
      status: "uploaded",
      periodStart: null,
      periodEnd: null,
      stats: { total: jsonData.length, valid: 0, errors: 0, duplicates: 0 },
      committedAt: null,
    };

    setJob(id, job);

    return NextResponse.json({
      id,
      filename: file.name,
      headers,
      rowCount: jsonData.length,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
