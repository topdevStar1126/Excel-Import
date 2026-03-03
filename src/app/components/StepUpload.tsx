"use client";

import { useState, useRef } from "react";

interface Props {
  onDone: (data: { id: string; headers: string[]; filename: string; rowCount: number }) => void;
}

export default function StepUpload({ onDone }: Props) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError("");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }

      onDone(data);
    } catch {
      setError("Network error -- could not upload file");
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Upload your file</h2>
        <p className="text-sm sm:text-base text-gray-500">
          Start by uploading an Excel or CSV file to import
        </p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          relative overflow-hidden rounded-2xl border-2 border-dashed p-10 sm:p-16 text-center cursor-pointer
          transition-all duration-300 group
          ${dragging
            ? "border-primary-400 bg-primary-50 scale-[1.02] shadow-xl shadow-primary-100"
            : "border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50/30 hover:shadow-lg"
          }
        `}
      >
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50/0 via-transparent to-blue-50/0 group-hover:from-primary-50/50 group-hover:to-blue-50/50 transition-all duration-500" />

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={onSelect}
          className="hidden"
        />

        <div className="relative">
          {uploading ? (
            <div className="animate-slide-up">
              <div className="relative w-16 h-16 mx-auto mb-5">
                <div className="absolute inset-0 rounded-full bg-primary-100 animate-pulse-ring" />
                <div className="relative w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
                  <div className="w-8 h-8 border-[3px] border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              </div>
              <p className="text-primary-700 font-medium">Parsing your file...</p>
              <p className="text-sm text-gray-400 mt-1">This may take a moment for large files</p>
            </div>
          ) : (
            <>
              <div className={`
                w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5 rounded-2xl flex items-center justify-center
                transition-all duration-300
                ${dragging
                  ? "bg-primary-200 scale-110"
                  : "bg-gradient-to-br from-gray-100 to-gray-50 group-hover:from-primary-100 group-hover:to-primary-50 group-hover:scale-105"
                }
              `}>
                <svg className={`w-8 h-8 sm:w-10 sm:h-10 transition-colors duration-300 ${
                  dragging ? "text-primary-600" : "text-gray-400 group-hover:text-primary-500"
                }`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-base sm:text-lg font-semibold text-gray-700 mb-1">
                {dragging ? "Drop it here!" : "Drop your file here"}
              </p>
              <p className="text-sm text-gray-400 mb-5">or click to browse</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {[".xlsx", ".xls", ".csv"].map((ext) => (
                  <span key={ext} className="px-3 py-1 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
                    {ext}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl animate-fade-in">
          <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Hints */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z", title: "Auto-detect", desc: "Headers parsed automatically" },
          { icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2", title: "Validation", desc: "Errors caught before commit" },
          { icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z", title: "Safe commit", desc: "Review before writing data" },
        ].map((hint) => (
          <div key={hint.title} className="flex items-start gap-3 bg-white rounded-xl border border-gray-100 p-3 sm:p-4">
            <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d={hint.icon} />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">{hint.title}</p>
              <p className="text-xs text-gray-400">{hint.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
