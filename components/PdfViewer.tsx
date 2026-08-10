"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MousePointer, Hand, Highlighter, FileText, Bookmark,
  Download, Printer, MoreVertical, Grid, ChevronLeft, ChevronRight,
  Maximize2, Minimize2, Plus, Minus, X
} from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { Virtuoso, VirtuosoHandle } from "react-virtuoso";
import { Book } from "@/types";

if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
}

interface PdfViewerProps {
  fullPdfUrl: string;
  book: Book;
  currentPage: number;
  setCurrentPage: (pg: number) => void;
  numPages: number | null;
  setNumPages: (num: number | null) => void;
}

export default function PdfViewer({
  fullPdfUrl,
  book,
  currentPage,
  setCurrentPage,
  numPages,
  setNumPages,
}: PdfViewerProps) {
  const [pagesPanelOpen, setPagesPanelOpen] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [activePdfTool, setActivePdfTool] = useState<"select" | "hand" | "highlight" | "note" | "bookmark">("select");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const mainContainerRef = useRef<HTMLDivElement>(null);
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const isManualScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToPage = (pgNum: number) => {
    const pageNum = Math.max(1, Math.min(numPages || book?.totalPages || 1, pgNum));
    setCurrentPage(pageNum);
    virtuosoRef.current?.scrollToIndex({
      index: pageNum - 1,
      align: "start",
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const container = mainContainerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 10 : -10;
        setZoomLevel((prev) => Math.min(300, Math.max(50, prev + delta)));
      }
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheel);
    };
  }, []);

  useEffect(() => {
    if (currentPage && virtuosoRef.current && !isManualScrollingRef.current) {
      virtuosoRef.current.scrollToIndex({
        index: Math.max(0, currentPage - 1),
        align: "start",
        behavior: "smooth",
      });
    }
  }, [currentPage]);

  // Auto-scroll left thumbnail sidebar so the active page thumbnail aligns at the top
  useEffect(() => {
    if (!pagesPanelOpen || !currentPage) return;
    const thumbnailEl = document.getElementById(`pdf-thumbnail-${currentPage}`);
    if (thumbnailEl) {
      thumbnailEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage, pagesPanelOpen]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
      {/* 1. SUB-HEADER / TOOLBAR (PDF Controls Bar) */}
      <div className="bg-white border-b border-slate-200 px-6 py-2 flex items-center justify-between shrink-0 z-20 overflow-x-auto scrollbar-none">
        {/* Left Filename Badge */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-red-500 text-white flex items-center justify-center font-bold text-[10px] shadow-sm">
            PDF
          </div>
          <span className="text-sm font-bold text-slate-800 tracking-tight">
            {book.pdfUrl.replace("/books/", "")}
          </span>
        </div>

        {/* Center Interactive Annotation & Pan Tools */}
        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80 shadow-inner">
          <button
            onClick={() => setActivePdfTool("select")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activePdfTool === "select"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <MousePointer className="w-3.5 h-3.5" />
            <span>Select</span>
          </button>
          <button
            onClick={() => setActivePdfTool("hand")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activePdfTool === "hand"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span>Hand</span>
          </button>
          <button
            onClick={() => setActivePdfTool("highlight")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activePdfTool === "highlight"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
            <span>Highlight</span>
          </button>
          <button
            onClick={() => setActivePdfTool("note")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activePdfTool === "note"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Note</span>
          </button>
          <button
            onClick={() => setActivePdfTool("bookmark")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activePdfTool === "bookmark"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Bookmark</span>
          </button>
        </div>

        {/* Right Zoom & Export Tools */}
        <div className="flex items-center gap-3 text-slate-600">
          <div
            className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200"
            title="Zoom controls (Ctrl + Mouse Wheel)"
          >
            <button
              onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
              className="p-1 hover:bg-white rounded transition-colors text-slate-700"
              title="Zoom Out"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold text-slate-700 w-12 text-center">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel(Math.min(300, zoomLevel + 10))}
              className="p-1 hover:bg-white rounded transition-colors text-slate-700"
              title="Zoom In"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-200" />

          <a
            href={fullPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
            title="Download PDF"
          >
            <Download className="w-4 h-4" />
          </a>
          <button
            onClick={() => window.print()}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
            title="Print Document"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* LEFT PAGES THUMBNAIL PANEL */}
        <AnimatePresence>
          {pagesPanelOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 220, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-hidden z-10"
            >
              <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Pages</span>
                <button
                  onClick={() => setPagesPanelOpen(false)}
                  className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Vertical List of Page Thumbnail Cards */}
              <div className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-thin">
                {Array.from({ length: Math.min(30, numPages || book.totalPages) }, (_, i) => i + 1).map((pgNum) => {
                  const isCurrent = pgNum === currentPage;
                  return (
                    <div
                      key={pgNum}
                      id={`pdf-thumbnail-${pgNum}`}
                      onClick={() => scrollToPage(pgNum)}
                      className={`cursor-pointer group flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                        isCurrent
                          ? "bg-indigo-50/80 ring-2 ring-indigo-500 shadow-md"
                          : "hover:bg-slate-50 border border-slate-100"
                      }`}
                    >
                      <div className="w-full h-36 bg-slate-50 rounded-lg overflow-hidden relative shadow-inner border border-slate-200 flex items-center justify-center">
                        <Document
                          file={fullPdfUrl}
                          loading={<div className="w-full h-full bg-slate-100 animate-pulse" />}
                          error={null}
                          className="flex justify-center items-center"
                        >
                          <Page
                            pageNumber={pgNum}
                            width={140}
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                          />
                        </Document>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          isCurrent ? "text-indigo-700" : "text-slate-500 group-hover:text-slate-900"
                        }`}
                      >
                        {pgNum}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CENTRAL DOCUMENT CANVAS VIEWER (Continuous Virtualized Scrollable Container) */}
        <main ref={mainContainerRef} className="flex-1 overflow-hidden bg-slate-200/60 relative flex flex-col items-center shadow-inner">
          <div className="w-full h-full relative">
            <Document
              file={fullPdfUrl}
              onLoadSuccess={({ numPages }) => setNumPages(numPages)}
              loading={
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="text-sm font-semibold">Loading document pages...</p>
                </div>
              }
              error={
                <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8 text-center">
                  <p className="font-semibold text-red-500 mb-1">Failed to load PDF document</p>
                  <p className="text-xs text-slate-400">Please check the PDF file URL or try again later.</p>
                </div>
              }
              className="w-full h-full flex justify-center"
            >
              {(numPages || book.totalPages) > 0 && (
                <Virtuoso
                  ref={virtuosoRef}
                  style={{ height: "100%", width: "100%" }}
                  totalCount={numPages || book.totalPages}
                  increaseViewportBy={{ top: 400, bottom: 400 }}
                  rangeChanged={({ startIndex }) => {
                    isManualScrollingRef.current = true;
                    setCurrentPage(startIndex + 1);
                    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
                    scrollTimeoutRef.current = setTimeout(() => {
                      isManualScrollingRef.current = false;
                    }, 200);
                  }}
                  itemContent={(index) => {
                    const pgNum = index + 1;
                    return (
                      <div
                        key={pgNum}
                        id={`pdf-page-${pgNum}`}
                        data-page-number={pgNum}
                        className="pdf-page-wrapper flex flex-col items-center py-2 px-4"
                      >
                        <div
                          className="transition-transform duration-200 ease-out"
                          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "top center" }}
                        >
                          <div className="shadow-2xl rounded-xl bg-white border border-slate-300/80 overflow-hidden ring-1 ring-slate-950/5">
                            <Page
                              pageNumber={pgNum}
                              renderTextLayer={true}
                              renderAnnotationLayer={false}
                            />
                          </div>
                        </div>
                        <div className="mt-1.5 px-3 py-1 rounded-full bg-slate-800/70 text-white text-[11px] font-mono opacity-60 hover:opacity-100 transition-opacity backdrop-blur-sm shadow-sm">
                          Page {pgNum} of {numPages || book.totalPages}
                        </div>
                      </div>
                    );
                  }}
                />
              )}
            </Document>
          </div>

          {/* 3. FLOATING BOTTOM NAVIGATION BAR */}
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
            <div className="bg-slate-900/95 text-white backdrop-blur-md px-5 py-2.5 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-4">
              <button
                onClick={() => setPagesPanelOpen(!pagesPanelOpen)}
                className={`p-1.5 rounded-lg transition-colors ${
                  pagesPanelOpen ? "bg-indigo-600 text-white" : "hover:bg-white/10 text-slate-300"
                }`}
                title="Toggle Pages Thumbnail Bar"
              >
                <Grid className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-white/20" />

              <button
                onClick={() => scrollToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-1.5 text-sm font-semibold">
                <input
                  type="number"
                  value={currentPage}
                  onChange={(e) => scrollToPage(Number(e.target.value))}
                  className="w-12 text-center bg-white/10 text-white font-bold rounded-lg px-1 py-0.5 border border-white/20 text-xs outline-none focus:border-indigo-400"
                />
                <span className="text-white/60">/</span>
                <span className="text-white/90">{numPages || book.totalPages}</span>
              </div>

              <button
                onClick={() => scrollToPage(currentPage + 1)}
                disabled={currentPage >= (numPages || book.totalPages)}
                className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="h-4 w-px bg-white/20" />

              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 transition-colors"
                title="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
