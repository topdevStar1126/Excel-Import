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

  const filterCounts = {
    all: stats.total,
    valid: stats.valid,
    error: stats.errors,
    duplicate: stats.duplicates,
  };

  return (
    <div>
      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard label="Total Rows" value={stats.total} icon="M4 6h16M4 10h16M4 14h16M4 18h16" color="slate" />
        <StatCard label="Valid" value={stats.valid} icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" color="green" />
        <StatCard label="Errors" value={stats.errors} icon="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" color="red" />
        <StatCard label="Duplicates" value={stats.duplicates} icon="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" color="amber" />
      </div>

      {/* Filter + Period bar */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-gray-100">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "valid", "error", "duplicate"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`
                  px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all
                  ${filter === f
                    ? "bg-primary-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }
                `}
              >
                {f} ({filterCounts[f]})
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{period.start} to {period.end}</span>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-[3px] border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-400">Loading preview...</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="py-3 px-4 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider w-14">Row</th>
                    <th className="py-3 px-4 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider w-24">Status</th>
                    {data?.fields.map((f) => (
                      <th key={f.key} className="py-3 px-4 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                        {f.label}
                      </th>
                    ))}
                    <th className="py-3 px-4 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Issues</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr
                      key={row.rowNumber}
                      className={`border-b border-gray-50 transition-colors ${
                        row.status === "error"
                          ? "bg-red-50/50"
                          : row.status === "duplicate"
                          ? "bg-amber-50/50"
                          : "hover:bg-gray-50/50"
                      }`}
                    >
                      <td className="py-2.5 px-4 text-gray-400 tabular-nums">{row.rowNumber}</td>
                      <td className="py-2.5 px-4">
                        <StatusBadge status={row.status} />
                      </td>
                      {data?.fields.map((f) => (
                        <td key={f.key} className="py-2.5 px-4 max-w-[180px] truncate text-gray-700">
                          {row.mapped[f.key] || <span className="text-gray-300">--</span>}
                        </td>
                      ))}
                      <td className="py-2.5 px-4 text-red-500 text-xs max-w-[250px]">
                        {row.errors.length > 0 && (
                          <span className="flex items-start gap-1">
                            <svg className="w-3.5 h-3.5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01" />
                            </svg>
                            {row.errors.join("; ")}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={99} className="py-12 text-center text-gray-400">
                        <svg className="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        No rows match this filter
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-gray-100">
              {filtered.map((row) => (
                <div
                  key={row.rowNumber}
                  className={`p-4 ${
                    row.status === "error" ? "bg-red-50/50" : row.status === "duplicate" ? "bg-amber-50/50" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400">Row {row.rowNumber}</span>
                    <StatusBadge status={row.status} />
                  </div>
                  <div className="space-y-1.5">
                    {data?.fields.map((f) => (
                      row.mapped[f.key] ? (
                        <div key={f.key} className="flex justify-between text-sm">
                          <span className="text-gray-400 text-xs">{f.label}</span>
                          <span className="text-gray-700 font-medium text-xs">{row.mapped[f.key]}</span>
                        </div>
                      ) : null
                    ))}
                  </div>
                  {row.errors.length > 0 && (
                    <p className="mt-2 text-red-500 text-xs bg-red-50 rounded-lg px-2 py-1">
                      {row.errors.join("; ")}
                    </p>
                  )}
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="py-12 text-center text-gray-400 text-sm">
                  No rows match this filter
                </div>
              )}
            </div>
          </>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 p-4 border-t border-gray-100">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm text-gray-500 px-3">
              {page} / {data.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              disabled={page === data.totalPages}
              className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 mt-6 sticky bottom-4 sm:static bg-white/80 backdrop-blur-lg sm:bg-transparent sm:backdrop-blur-none p-3 sm:p-0 rounded-xl sm:rounded-none border sm:border-0 border-gray-200">
        <button
          onClick={onBack}
          className="order-2 sm:order-1 px-5 py-3 sm:py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors"
        >
          Re-map Columns
        </button>
        <button
          onClick={onConfirm}
          disabled={stats.valid === 0}
          className="order-1 sm:order-2 px-6 py-3 sm:py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 disabled:opacity-50 disabled:from-gray-400 disabled:to-gray-400 text-sm font-semibold shadow-sm shadow-primary-200 transition-all flex items-center justify-center gap-2"
        >
          Proceed to Commit ({stats.valid} rows)
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: string; color: string }) {
  const colorMap: Record<string, { bg: string; icon: string; text: string; value: string }> = {
    slate: { bg: "bg-gray-50", icon: "text-gray-400", text: "text-gray-500", value: "text-gray-900" },
    green: { bg: "bg-green-50", icon: "text-green-500", text: "text-green-600", value: "text-green-700" },
    red: { bg: "bg-red-50", icon: "text-red-400", text: "text-red-500", value: "text-red-600" },
    amber: { bg: "bg-amber-50", icon: "text-amber-400", text: "text-amber-600", value: "text-amber-600" },
  };
  const c = colorMap[color];

  return (
    <div className={`${c.bg} rounded-xl p-3 sm:p-4 border border-transparent`}>
      <div className="flex items-center gap-2 mb-1">
        <svg className={`w-4 h-4 ${c.icon}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
        </svg>
        <span className={`text-[11px] sm:text-xs font-medium ${c.text}`}>{label}</span>
      </div>
      <div className={`text-2xl sm:text-3xl font-bold ${c.value} tabular-nums`}>{value}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    valid: "bg-green-100 text-green-700 border-green-200",
    error: "bg-red-100 text-red-700 border-red-200",
    duplicate: "bg-amber-100 text-amber-700 border-amber-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${styles[status] || ""}`}>
      {status === "valid" && (
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
      {status}
    </span>
  );
}
