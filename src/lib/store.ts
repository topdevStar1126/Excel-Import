/**
 * Simple in-memory store for demo purposes.
 * In production this would be MySQL / Redis / etc.
 */

export interface ImportJob {
  id: string;
  filename: string;
  headers: string[];          // Column headers from the file
  rows: Record<string, string>[]; // Raw parsed rows
  mapping: Record<string, string> | null; // sourceCol -> targetField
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

// Target fields that spreadsheet columns can be mapped to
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

// In-memory stores
const jobs = new Map<string, ImportJob>();
const committedRecords: CommittedRecord[] = [];

export function getJob(id: string): ImportJob | undefined {
  return jobs.get(id);
}

export function setJob(id: string, job: ImportJob): void {
  jobs.set(id, job);
}

export function getCommittedRecords(): CommittedRecord[] {
  return committedRecords;
}

export function addCommittedRecords(records: CommittedRecord[]): void {
  committedRecords.push(...records);
}

export function deleteRecordsInPeriod(start: string, end: string): number {
  let removed = 0;
  for (let i = committedRecords.length - 1; i >= 0; i--) {
    const d = committedRecords[i].record_date;
    if (d >= start && d <= end) {
      committedRecords.splice(i, 1);
      removed++;
    }
  }
  return removed;
}
