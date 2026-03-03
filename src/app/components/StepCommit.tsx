"use client";

import { useState } from "react";

interface Props {
  jobId: string;
  stats: { total: number; valid: number; errors: number; duplicates: number };
  period: { start: string; end: string };
  onDone: () => void;
}

export default function StepCommit({ jobId, stats, period, onDone }: Props) {
  const [periodStart, setPeriodStart] = useState(period.start);
  const [periodEnd, setPeriodEnd] = useState(period.end);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ committed: number; overwritten: number } | null>(null);
  const [error, setError] = useState("");

  const handleCommit = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, periodStart, periodEnd }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Commit failed");
        return;
      }

      setResult(data);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-lg mx-auto animate-slide-up">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 sm:p-12 text-center">
          {/* Success animation */}
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 bg-green-100 rounded-full animate-pulse-ring" />
            <div className="relative w-20 h-20 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-200">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                  style={{ strokeDasharray: 40, strokeDashoffset: 40 }}
                  className="animate-check"
                />
              </svg>
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Import Complete!</h2>
          <p className="text-gray-500 mb-6">
            <span className="text-green-600 font-bold text-lg">{result.committed}</span> records committed successfully
          </p>

          {result.overwritten > 0 && (
            <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-700 mb-6 inline-flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {result.overwritten} existing records replaced
            </div>
          )}

          <button
            onClick={onDone}
            className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 text-sm font-semibold shadow-sm shadow-primary-200 transition-all"
          >
            Start New Import
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-6 py-5 text-white">
          <h2 className="text-lg sm:text-xl font-bold">Confirm Import</h2>
          <p className="text-primary-100 text-sm mt-0.5">
            Review before committing data
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Summary */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Import Summary</h3>
            <div className="space-y-2.5">
              <SummaryRow label="Rows to commit" value={stats.valid} color="green" />
              <SummaryRow label="Rows skipped (errors)" value={stats.errors} color="red" />
              <SummaryRow label="Rows skipped (duplicates)" value={stats.duplicates} color="amber" />
              <div className="border-t border-gray-200 pt-2.5">
                <SummaryRow label="Total rows in file" value={stats.total} color="gray" bold />
              </div>
            </div>
          </div>

          {/* Period selector */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-sm font-semibold text-gray-700">Overwrite Period</h3>
            </div>
            <p className="text-xs text-gray-400 mb-3">
              Existing records in this date range will be replaced with the imported data
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Start</label>
                <input
                  type="date"
                  value={periodStart}
                  onChange={(e) => setPeriodStart(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">End</label>
                <input
                  type="date"
                  value={periodEnd}
                  onChange={(e) => setPeriodEnd(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex items-start gap-2.5">
            <svg className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-xs text-amber-700 leading-relaxed">
              This action will <strong>permanently overwrite</strong> any existing records within the selected date range.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl animate-fade-in">
              <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleCommit}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-green-600 to-green-500 text-white hover:from-green-700 hover:to-green-600 disabled:opacity-50 text-sm font-semibold shadow-sm shadow-green-200 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Committing...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Commit {stats.valid} Records
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, color, bold }: { label: string; value: number; color: string; bold?: boolean }) {
  const colorMap: Record<string, string> = {
    green: "text-green-600",
    red: "text-red-500",
    amber: "text-amber-600",
    gray: "text-gray-700",
  };

  return (
    <div className="flex items-center justify-between">
      <span className={`text-sm ${bold ? "font-medium text-gray-700" : "text-gray-500"}`}>{label}</span>
      <span className={`text-sm font-semibold tabular-nums ${colorMap[color]}`}>{value}</span>
    </div>
  );
}
