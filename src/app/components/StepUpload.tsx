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
      setError("Network error — could not upload file");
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
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-xl p-16 text-center cursor-pointer transition-colors ${
        dragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400 bg-white"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={onSelect}
        className="hidden"
      />

      {uploading ? (
        <div>
          <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500">Parsing file...</p>
        </div>
      ) : (
        <>
          <div className="text-4xl mb-3 text-gray-300">&#128196;</div>
          <p className="text-lg font-medium mb-1">Drop your Excel or CSV file here</p>
          <p className="text-sm text-gray-400">or click to browse — .xlsx, .xls, .csv supported</p>
        </>
      )}

      {error && (
        <p className="mt-4 text-red-600 text-sm bg-red-50 inline-block px-4 py-2 rounded">{error}</p>
      )}
    </div>
  );
}
