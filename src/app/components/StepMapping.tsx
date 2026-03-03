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
  // Auto-guess: try to match headers to fields by name similarity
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
    <div className="bg-white rounded-xl border p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold">Map Columns</h2>
          <p className="text-sm text-gray-500">
            {filename} &mdash; {rowCount} rows detected
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div className="grid grid-cols-[1fr,auto,1fr] gap-3 items-center text-xs font-medium text-gray-400 uppercase px-1">
          <span>Spreadsheet Column</span>
          <span></span>
          <span>Maps To</span>
        </div>

        {headers.map((header) => (
          <div
            key={header}
            className="grid grid-cols-[1fr,auto,1fr] gap-3 items-center bg-gray-50 rounded-lg px-4 py-3"
          >
            <span className="font-mono text-sm truncate">{header}</span>
            <span className="text-gray-300">&rarr;</span>
            <select
              value={mapping[header] || ""}
              onChange={(e) =>
                setMapping((prev) => ({ ...prev, [header]: e.target.value }))
              }
              className="border rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="">-- Skip --</option>
              {TARGET_FIELDS.map((f) => (
                <option
                  key={f.key}
                  value={f.key}
                  disabled={usedTargets.has(f.key) && mapping[header] !== f.key}
                >
                  {f.label} {f.required ? "*" : ""}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded mb-4">{error}</p>
      )}

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="px-5 py-2.5 rounded-lg border text-gray-600 hover:bg-gray-50 text-sm"
        >
          Back
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
        >
          {loading ? "Validating..." : "Validate & Preview"}
        </button>
      </div>
    </div>
  );
}
