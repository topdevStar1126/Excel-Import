"use client";

import { useState } from "react";
import StepUpload from "./components/StepUpload";
import StepMapping from "./components/StepMapping";
import StepPreview from "./components/StepPreview";
import StepCommit from "./components/StepCommit";

const STEPS = ["Upload", "Map Columns", "Preview", "Commit"];

export default function Home() {
  const [step, setStep] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [filename, setFilename] = useState("");
  const [rowCount, setRowCount] = useState(0);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [stats, setStats] = useState({ total: 0, valid: 0, errors: 0, duplicates: 0 });
  const [period, setPeriod] = useState({ start: "", end: "" });

  const handleUploadDone = (data: {
    id: string;
    headers: string[];
    filename: string;
    rowCount: number;
  }) => {
    setJobId(data.id);
    setHeaders(data.headers);
    setFilename(data.filename);
    setRowCount(data.rowCount);
    setStep(1);
  };

  const handleMappingDone = (data: {
    mapping: Record<string, string>;
    stats: typeof stats;
    periodStart: string;
    periodEnd: string;
  }) => {
    setMapping(data.mapping);
    setStats(data.stats);
    setPeriod({ start: data.periodStart, end: data.periodEnd });
    setStep(2);
  };

  const handleReset = () => {
    setStep(0);
    setJobId(null);
    setHeaders([]);
    setFilename("");
    setRowCount(0);
    setMapping({});
    setStats({ total: 0, valid: 0, errors: 0, duplicates: 0 });
    setPeriod({ start: "", end: "" });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Excel / CSV Import</h1>
      <p className="text-gray-500 mb-8 text-sm">Upload, map, validate, and commit your data</p>

      {/* Step indicator */}
      <div className="flex items-center mb-10 gap-1">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                i === step
                  ? "bg-blue-600 text-white"
                  : i < step
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-400"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                {i < step ? "\u2713" : i + 1}
              </span>
              {label}
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-8 h-0.5 mx-1 ${i < step ? "bg-green-300" : "bg-gray-200"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      {step === 0 && <StepUpload onDone={handleUploadDone} />}
      {step === 1 && jobId && (
        <StepMapping
          jobId={jobId}
          headers={headers}
          filename={filename}
          rowCount={rowCount}
          onDone={handleMappingDone}
          onBack={() => setStep(0)}
        />
      )}
      {step === 2 && jobId && (
        <StepPreview
          jobId={jobId}
          stats={stats}
          period={period}
          onConfirm={() => setStep(3)}
          onBack={() => setStep(1)}
        />
      )}
      {step === 3 && jobId && (
        <StepCommit
          jobId={jobId}
          stats={stats}
          period={period}
          onDone={handleReset}
        />
      )}
    </div>
  );
}
