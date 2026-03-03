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
      <div className="bg-white rounded-xl border p-8 text-center">
        <div className="text-5xl mb-4 text-green-500">&#10003;</div>
        <h2 className="text-xl font-bold mb-2">Import Complete</h2>
        <p className="text-gray-600 mb-1">
          <strong>{result.committed}</strong> records committed successfully
        </p>
        {result.overwritten > 0 && (
          <p className="text-gray-500 text-sm mb-4">
            {result.overwritten} existing records were replaced for the selected period
          </p>
        )}
        <button
          onClick={onDone}
          className="mt-6 px-6 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium"
        >
          Start New Import
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border p-6 max-w-lg">
      <h2 className="text-lg font-semibold mb-1">Confirm Import</h2>
      <p className="text-sm text-gray-500 mb-6">
        Review before committing. This will overwrite existing data in the selected period.
      </p>

      {/* Summary */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Rows to commit</span>
          <span className="font-semibold text-green-700">{stats.valid}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Rows skipped (errors)</span>
          <span className="text-red-600">{stats.errors}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Rows skipped (duplicates)</span>
          <span className="text-yellow-600">{stats.duplicates}</span>
        </div>
      </div>

      {/* Period selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Overwrite Period
        </label>
        <p className="text-xs text-gray-400 mb-3">
          Existing records in this date range will be replaced
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Start Date</label>
            <input
              type="date"
              value={periodStart}
              onChange={(e) => setPeriodStart(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">End Date</label>
            <input
              type="date"
              value={periodEnd}
              onChange={(e) => setPeriodEnd(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded mb-4">{error}</p>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleCommit}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
        >
          {loading ? "Committing..." : `Commit ${stats.valid} Records`}
        </button>
      </div>
    </div>
  );
}
