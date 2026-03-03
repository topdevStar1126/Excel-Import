"use client";

import { useState } from "react";

const TARGET_FIELDS = [
  { key: "record_key", label: "Record Key / ID", required: true },
  { key: "record_date", label: "Date", required: true },
  { key: "category", label: "Category", required: false },
  { key: "description", label: "Description", required: false },
  { key: "amount", label: "Amount ($)", required: false },
  { key: "quantity", label: "Quantity", required: false },
  { key: "unit", label: "Unit", required: false },
];

interface Props {
  jobId: string;
  headers: string[];
  filename: string;
  rowCount: number;
  onDone: (data: {
    mapping: Record<string, string>;
    stats: { total: number; valid: number; errors: number; duplicates: number };
    periodStart: string;
    periodEnd: string;
  }) => void;
  onBack: () => void;
}

export default function StepMapping({ jobId, headers, filename, rowCount, onDone, onBack }: Props) {
  const initialMapping: Record<string, string> = {};
  for (const h of headers) {
    const lower = h.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (const f of TARGET_FIELDS) {
      const fLower = f.label.toLowerCase().replace(/[^a-z0-9]/g, "");
      const fKey = f.key.replace(/_/g, "");
      if (lower.includes(fKey) || lower.includes(fLower) || fLower.includes(lower)) {
        initialMapping[h] = f.key;
        break;
      }
    }
  }

  const [mapping, setMapping] = useState<Record<string, string>>(initialMapping);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const usedTargets = new Set(Object.values(mapping).filter(Boolean));
  const mappedCount = Object.values(mapping).filter(Boolean).length;

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, mapping }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Mapping failed");
        return;
      }

      onDone({ mapping, ...data });
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Map Columns</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Match your spreadsheet columns to our data fields
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-xs sm:text-sm text-gray-600 truncate max-w-[150px] sm:max-w-none">{filename}</span>
            </div>
            <div className="bg-primary-50 text-primary-700 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap">
              {rowCount} rows
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
            <span>{mappedCount} of {headers.length} columns mapped</span>
            <span>{Math.round((mappedCount / headers.length) * 100)}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-500"
              style={{ width: `${(mappedCount / headers.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Mapping rows */}
      <div className="space-y-2 sm:space-y-3 mb-6">
        {/* Desktop header */}
        <div className="hidden sm:grid grid-cols-[1fr,40px,1fr] gap-3 items-center text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5">
          <span>Source Column</span>
          <span />
          <span>Target Field</span>
        </div>

        {headers.map((header, i) => {
          const isMapped = !!mapping[header];
          return (
            <div
              key={header}
              className={`
                bg-white rounded-xl border transition-all duration-200
                ${isMapped ? "border-green-200 shadow-sm" : "border-gray-100"}
              `}
              style={{ animationDelay: `${i * 30}ms` }}
            >
              {/* Mobile layout */}
              <div className="block sm:hidden p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isMapped ? "bg-green-400" : "bg-gray-300"}`} />
                  <span className="font-mono text-sm text-gray-700 truncate">{header}</span>
                </div>
                <select
                  value={mapping[header] || ""}
                  onChange={(e) =>
                    setMapping((prev) => ({ ...prev, [header]: e.target.value }))
                  }
                  className={`
                    w-full border rounded-lg px-3 py-2.5 text-sm transition-colors
                    focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none
                    ${isMapped ? "border-green-200 bg-green-50/50" : "border-gray-200 bg-gray-50"}
                  `}
                >
                  <option value="">-- Skip this column --</option>
                  {TARGET_FIELDS.map((f) => (
                    <option
                      key={f.key}
                      value={f.key}
                      disabled={usedTargets.has(f.key) && mapping[header] !== f.key}
                    >
                      {f.label} {f.required ? "(Required)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Desktop layout */}
              <div className="hidden sm:grid grid-cols-[1fr,40px,1fr] gap-3 items-center px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${isMapped ? "bg-green-400" : "bg-gray-300"}`} />
                  <span className="font-mono text-sm text-gray-700 truncate">{header}</span>
                </div>
                <div className="flex justify-center">
                  <svg className={`w-5 h-5 transition-colors ${isMapped ? "text-green-400" : "text-gray-300"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
                <select
                  value={mapping[header] || ""}
                  onChange={(e) =>
                    setMapping((prev) => ({ ...prev, [header]: e.target.value }))
                  }
                  className={`
                    border rounded-lg px-3 py-2.5 text-sm transition-colors cursor-pointer
                    focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none
                    ${isMapped ? "border-green-200 bg-green-50/50" : "border-gray-200 bg-gray-50"}
                  `}
                >
                  <option value="">-- Skip this column --</option>
                  {TARGET_FIELDS.map((f) => (
                    <option
                      key={f.key}
                      value={f.key}
                      disabled={usedTargets.has(f.key) && mapping[header] !== f.key}
                    >
                      {f.label} {f.required ? "(Required)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl mb-4 animate-fade-in">
          <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 sticky bottom-4 sm:static bg-white/80 backdrop-blur-lg sm:bg-transparent sm:backdrop-blur-none p-3 sm:p-0 rounded-xl sm:rounded-none border sm:border-0 border-gray-200">
        <button
          onClick={onBack}
          className="order-2 sm:order-1 px-5 py-3 sm:py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="order-1 sm:order-2 px-6 py-3 sm:py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 disabled:opacity-50 text-sm font-semibold shadow-sm shadow-primary-200 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Validating...
            </>
          ) : (
            <>
              Validate & Preview
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
