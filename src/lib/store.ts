/**
 * File-backed store using /tmp — works on both local dev and Vercel serverless.
 * For production, replace with MySQL / Redis.
 */

import fs from "fs";
import path from "path";

const STORE_DIR = path.join("/tmp", "excel-import-store");

export interface ImportJob {
  id: string;
  filename: string;
  headers: string[];
  rows: Record<string, string>[];
  mapping: Record<string, string> | null;
  mappedRows: MappedRow[] | null;
  status: "uploaded" | "mapped" | "preview_ready" | "committed";
  periodStart: string | null;
  periodEnd: string | null;
  stats: {
    total: number;
    valid: number;
    errors: number;
    duplicates: number;
  };
  committedAt: string | null;
}

export interface MappedRow {
  rowNumber: number;
  raw: Record<string, string>;
  mapped: Record<string, string>;
  status: "valid" | "error" | "duplicate";
  errors: string[];
}

export const TARGET_FIELDS = [
  { key: "record_key", label: "Record Key / ID", type: "string", required: true, uniqueKey: true },
  { key: "record_date", label: "Date", type: "date", required: true, uniqueKey: true },
  { key: "category", label: "Category", type: "string", required: false, uniqueKey: false },
  { key: "description", label: "Description", type: "string", required: false, uniqueKey: false },
  { key: "amount", label: "Amount ($)", type: "decimal", required: false, uniqueKey: false },
  { key: "quantity", label: "Quantity", type: "decimal", required: false, uniqueKey: false },
  { key: "unit", label: "Unit", type: "string", required: false, uniqueKey: false },
];

export interface CommittedRecord {
  record_key: string;
  record_date: string;
  category: string;
  description: string;
  amount: string;
  quantity: string;
  unit: string;
  importId: string;
}

function ensureDir() {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
}

function jobPath(id: string): string {
  return path.join(STORE_DIR, `job-${id}.json`);
}

const COMMITTED_PATH = path.join(STORE_DIR, "committed.json");

export function getJob(id: string): ImportJob | undefined {
  try {
    const data = fs.readFileSync(jobPath(id), "utf-8");
    return JSON.parse(data) as ImportJob;
  } catch {
    return undefined;
  }
}

export function setJob(id: string, job: ImportJob): void {
  ensureDir();
  fs.writeFileSync(jobPath(id), JSON.stringify(job));
}

export function getCommittedRecords(): CommittedRecord[] {
  try {
    const data = fs.readFileSync(COMMITTED_PATH, "utf-8");
    return JSON.parse(data) as CommittedRecord[];
  } catch {
    return [];
  }
}

export function addCommittedRecords(records: CommittedRecord[]): void {
  ensureDir();
  const existing = getCommittedRecords();
  existing.push(...records);
  fs.writeFileSync(COMMITTED_PATH, JSON.stringify(existing));
}

export function deleteRecordsInPeriod(start: string, end: string): number {
  const existing = getCommittedRecords();
  const filtered = existing.filter((r) => r.record_date < start || r.record_date > end);
  const removed = existing.length - filtered.length;
  ensureDir();
  fs.writeFileSync(COMMITTED_PATH, JSON.stringify(filtered));
  return removed;
}
