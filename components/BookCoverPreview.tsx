"use client";

import { useState } from "react";
import { Book } from "@/types";
import { resolvePdfUrl, getGradeLabelAm } from "@/lib/utils";
import { BookOpen, FileText } from "lucide-react";

interface BookCoverPreviewProps {
  book: Book;
  className?: string;
  showOverlayBadges?: boolean;
}

// Subject specific color theme gradients for authentic Ethiopian Ministry of Education textbook look
const subjectGradients: Record<string, { bg: string; text: string; badge: string }> = {
  Mathematics: { bg: "from-blue-700 via-indigo-800 to-slate-900", text: "text-blue-200", badge: "bg-blue-500" },
  Physics: { bg: "from-purple-700 via-indigo-900 to-slate-900", text: "text-purple-200", badge: "bg-purple-500" },
  Chemistry: { bg: "from-teal-700 via-cyan-900 to-slate-900", text: "text-teal-200", badge: "bg-teal-500" },
  Biology: { bg: "from-emerald-700 via-green-900 to-slate-900", text: "text-emerald-200", badge: "bg-emerald-500" },
  English: { bg: "from-amber-600 via-orange-800 to-slate-900", text: "text-amber-200", badge: "bg-amber-500" },
  History: { bg: "from-red-800 via-rose-950 to-slate-900", text: "text-rose-200", badge: "bg-red-500" },
  Geography: { bg: "from-sky-700 via-blue-900 to-slate-900", text: "text-sky-200", badge: "bg-sky-500" },
  IT: { bg: "from-cyan-700 via-slate-800 to-slate-950", text: "text-cyan-200", badge: "bg-cyan-500" },
  Economics: { bg: "from-emerald-800 via-teal-950 to-slate-900", text: "text-emerald-200", badge: "bg-emerald-600" },
  Agriculture: { bg: "from-lime-700 via-green-900 to-slate-900", text: "text-lime-200", badge: "bg-lime-600" },
  HPE: { bg: "from-orange-700 via-red-900 to-slate-900", text: "text-orange-200", badge: "bg-orange-500" },
  Citizenship: { bg: "from-amber-700 via-red-900 to-slate-900", text: "text-amber-200", badge: "bg-amber-600" },
};

export function BookCoverPreview({ book, className = "h-52", showOverlayBadges = true }: BookCoverPreviewProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const fullPdfUrl = resolvePdfUrl(book.pdfUrl);

  const theme = subjectGradients[book.subject] || {
    bg: "from-slate-700 via-slate-800 to-slate-900",
    text: "text-slate-200",
    badge: "bg-ethiopia-green",
  };

  return (
    <div className={`relative w-full overflow-hidden bg-slate-900 ${className}`}>
      {/* 1. Actual Live PDF Page 1 Render */}
      {!hasError && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-white">
          <iframe
            src={`${fullPdfUrl}#page=1&toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
            className="w-[250%] h-[250%] absolute -top-2 -left-2 origin-top-left scale-[0.4] pointer-events-none border-0"
            title={`${book.title} PDF Cover`}
            onLoad={() => setIframeLoaded(true)}
            onError={() => setHasError(true)}
          />
        </div>
      )}

      {/* 2. Fallback Official Ethiopian Textbook Designed Cover (Appears while iframe loads or if PDF file isn't uploaded yet) */}
      {(!iframeLoaded || hasError) && (
        <div className={`absolute inset-0 z-0 bg-gradient-to-br ${theme.bg} p-4 flex flex-col justify-between select-none`}>
          {/* Header Seal */}
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-ethiopia-green" />
              <span className="w-2 h-2 rounded-full bg-ethiopia-yellow" />
              <span className="w-2 h-2 rounded-full bg-ethiopia-red" />
            </div>
            <span className="text-[10px] text-white/60 tracking-wider uppercase font-semibold">
              FDRE Ministry of Education
            </span>
          </div>

          {/* Center Book Title & Amharic */}
          <div className="my-auto text-center py-2 px-1">
            <div className="inline-block px-2.5 py-0.5 rounded text-[11px] font-bold bg-white/15 text-white mb-1.5 backdrop-blur-sm">
              Grade {book.grade} • {getGradeLabelAm(book.grade)}
            </div>
            <h4 className="text-white font-extrabold text-lg leading-tight drop-shadow-md">
              {book.subject}
            </h4>
            <p className="text-ethiopia-yellow font-amharic text-xs font-semibold mt-0.5">
              {book.subjectAm}
            </p>
          </div>

          {/* Footer Badge */}
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-white/70">
            <span>Student Textbook</span>
            <span className="font-mono">PDF Preview</span>
          </div>
        </div>
      )}

      {/* Top subtle overlay shadow for legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none z-10" />

      {/* 3. Overlay Badges */}
      {showOverlayBadges && (
        <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/90 text-white text-xs font-semibold backdrop-blur-md shadow">
            <FileText className="w-3.5 h-3.5 text-ethiopia-yellow" />
            <span>Grade {book.grade} {book.subject}</span>
          </span>

          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/60 text-white text-[11px] font-mono backdrop-blur-sm">
            <BookOpen className="w-3 h-3 text-ethiopia-green" /> PDF
          </span>
        </div>
      )}
    </div>
  );
}
