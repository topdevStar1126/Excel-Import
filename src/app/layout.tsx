import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Excel Import MVP",
  description: "Upload, map, validate, and commit Excel/CSV data",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-slate-50 via-white to-blue-50/30 min-h-screen text-gray-900 antialiased">
        <div className="min-h-screen flex flex-col">
          {/* Header */}
          <header className="border-b border-gray-200/80 bg-white/70 backdrop-blur-xl sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center shadow-sm shadow-primary-200">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-semibold text-gray-900 leading-tight">Data Import</h1>
                <p className="text-[10px] sm:text-xs text-gray-400 leading-tight hidden sm:block">Excel & CSV Import Tool</p>
              </div>
            </div>
          </header>

          {/* Main */}
          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
