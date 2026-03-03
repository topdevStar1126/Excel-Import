"use client";

import { useState } from "react";
import StepUpload from "./components/StepUpload";
import StepMapping from "./components/StepMapping";
import StepPreview from "./components/StepPreview";
import StepCommit from "./components/StepCommit";

const STEPS = [
  { label: "Upload", icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" },
  { label: "Map", icon: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" },
  { label: "Preview", icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" },
  { label: "Commit", icon: "M5 13l4 4L19 7" },
];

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
    <div>
      {/* Step indicator */}
      <div className="flex items-center justify-center mb-8 sm:mb-12">
        <div className="flex items-center gap-0 sm:gap-0">
          {STEPS.map((s, i) => (
            <div key={s.label} className="flex items-center">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`
                    w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300
                    ${i === step
                      ? "bg-primary-600 text-white shadow-lg shadow-primary-200 scale-110"
                      : i < step
                      ? "bg-green-500 text-white"
                      : "bg-gray-100 text-gray-400"
                    }
                  `}
                >
                  {i < step ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={s.icon} />
                    </svg>
                  )}
                </div>
                <span className={`text-[10px] sm:text-xs font-medium ${
                  i === step ? "text-primary-700" : i < step ? "text-green-600" : "text-gray-400"
                }`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-10 sm:w-20 lg:w-28 h-0.5 mx-1 sm:mx-2 mb-5 rounded-full transition-colors duration-300 ${
                  i < step ? "bg-green-400" : "bg-gray-200"
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="animate-fade-in" key={step}>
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
    </div>
  );
}
