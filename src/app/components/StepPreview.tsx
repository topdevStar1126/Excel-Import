"use client";

import { useEffect, useState } from "react";

interface MappedRow {
  rowNumber: number;
  mapped: Record<string, string>;
  status: "valid" | "error" | "duplicate";
  errors: string[];
}

interface PreviewData {
  rows: MappedRow[];
  page: number;
  totalPages: number;
  fields: { key: string; label: string }[];
}

interface Props {
  jobId: string;
  stats: { total: number; valid: number; errors: number; duplicates: number };
  period: { start: string; end: string };
  onConfirm: () => void;
  onBack: () => void;
}

export default function StepPreview({ jobId, stats, period, onConfirm, onBack }: Props) {
  const [data, setData] = useState<PreviewData | null>(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<"all" | "valid" | "error" | "duplicate">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/preview?jobId=${jobId}&page=${page}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [jobId, page]);

  const filtered = data?.rows.filter((r) => filter === "all" || r.status === filter) || [];

  return (
    <div className="bg-white rounded-xl border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Data Preview</h2>
        <div className="text-sm text-gray-500">
          Period: {period.start} to {period.end}
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <StatBox label="Total Rows" value={stats.total} color="gray" />
        <StatBox label="Valid" value={stats.valid} color="green" />
        <StatBox label="Errors" value={stats.errors} color="red" />
        <StatBox label="Duplicates" value={stats.duplicates} color="yellow" />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {(["all", "valid", "error", "duplicate"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ${
              filter === f ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-12 text-center text-gray-400">Loading...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3 text-gray-400 font-medium">Row</th>
                <th className="py-2 pr-3 text-gray-400 font-medium">Status</th>
                {data?.fields.map((f) => (
                  <th key={f.key} className="py-2 pr-3 text-gray-400 font-medium whitespace-nowrap">
                    {f.label}
                  </th>
                ))}
                <th className="py-2 text-gray-400 font-medium">Issues</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.rowNumber}
                  className={`border-b ${
                    row.status === "error"
                      ? "bg-red-50"
                      : row.status === "duplicate"
                      ? "bg-yellow-50"
                      : ""
                  }`}
                >
                  <td className="py-2 pr-3 text-gray-400">{row.rowNumber}</td>
                  <td className="py-2 pr-3">
                    <StatusBadge status={row.status} />
                  </td>
                  {data?.fields.map((f) => (
                    <td key={f.key} className="py-2 pr-3 max-w-[200px] truncate">
                      {row.mapped[f.key] || "—"}
                    </td>
                  ))}
                  <td className="py-2 text-red-600 text-xs">
                    {row.errors.join("; ")}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={99} className="py-8 text-center text-gray-400">
                    No rows match this filter
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1 rounded border text-sm disabled:opacity-30"
          >
            Prev
          </button>
          <span className="text-sm text-gray-500">
            Page {page} of {data.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            disabled={page === data.totalPages}
            className="px-3 py-1 rounded border text-sm disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 mt-6 pt-4 border-t">
        <button
          onClick={onBack}
          className="px-5 py-2.5 rounded-lg border text-gray-600 hover:bg-gray-50 text-sm"
        >
          Re-map Columns
        </button>
        <button
          onClick={onConfirm}
          disabled={stats.valid === 0}
          className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
        >
          Proceed to Commit ({stats.valid} rows)
        </button>
      </div>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    gray: "bg-gray-50 text-gray-700",
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
    yellow: "bg-yellow-50 text-yellow-700",
  };
  return (
    <div className={`rounded-lg p-3 ${colors[color]}`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs opacity-70">{label}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    valid: "bg-green-100 text-green-700",
    error: "bg-red-100 text-red-700",
    duplicate: "bg-yellow-100 text-yellow-700",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || ""}`}>
      {status}
    </span>
  );
}
