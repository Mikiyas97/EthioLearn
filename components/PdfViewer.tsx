"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MousePointer, Hand, Highlighter, FileText, Bookmark,
  Download, Printer, MoreVertical, Grid, ChevronLeft, ChevronRight,
  Maximize2, Minimize2, Plus, Minus, X, PanelLeft, LayoutGrid, BookOpen,
  ZoomIn, ZoomOut, RotateCcw, Sliders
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSidebarTab, setActiveSidebarTab] = useState<"thumbnails" | "chapters" | "bookmarks">("thumbnails");
  const [thumbnailSize, setThumbnailSize] = useState(120);
  const [bookmarkedPages, setBookmarkedPages] = useState<number[]>([]);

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
    if (!sidebarOpen || activeSidebarTab !== "thumbnails" || !currentPage) return;
    const thumbnailEl = document.getElementById(`pdf-thumbnail-${currentPage}`);
    if (thumbnailEl) {
      thumbnailEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage, sidebarOpen, activeSidebarTab]);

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

        {/* Center Interactive Page Navigation & Annotation Tools */}
        <div className="flex items-center gap-3">
          {/* Page Navigation Controls Group */}
          <div className="flex items-center gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200/90 shadow-inner">
            <button
              onClick={() => scrollToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white/70 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-1 px-1 text-xs font-bold text-slate-700">
              <input
                type="number"
                value={currentPage}
                onChange={(e) => scrollToPage(Number(e.target.value))}
                className="w-10 text-center bg-white text-slate-800 font-bold rounded-md px-1 py-0.5 border border-slate-300 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
              />
              <span className="text-slate-400">/</span>
              <span className="text-slate-700">{numPages || book.totalPages}</span>
            </div>

            <button
              onClick={() => scrollToPage(currentPage + 1)}
              disabled={currentPage >= (numPages || book.totalPages)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white/70 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <div className="h-3.5 w-px bg-slate-300/80 mx-0.5" />

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white/70 transition-all"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="h-5 w-px bg-slate-200" />

          {/* Annotation Tools */}
          <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/90 shadow-inner">
            <button
              onClick={() => setActivePdfTool("select")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activePdfTool === "select"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
              }`}
            >
              <MousePointer className="w-3.5 h-3.5" />
              <span>Select</span>
            </button>
            <button
              onClick={() => setActivePdfTool("highlight")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activePdfTool === "highlight"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" />
              <span>Highlight</span>
            </button>
          </div>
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
        </div>
      </div>

      {/* 2. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* COMPACT TWO-TIER LEFT SIDEBAR */}
        <div className="h-full flex shrink-0 z-10 border-r border-slate-200 bg-white select-none">
          {/* TIER 1: ICON RAIL (FAR LEFT NARROW COLUMN) */}
          <div className="w-12 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-3 gap-3 shrink-0 z-20">
            {/* Collapse/Expand Sidebar Toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`p-2 rounded-lg transition-colors ${
                sidebarOpen ? "text-slate-200 hover:bg-slate-800" : "text-slate-400 hover:bg-slate-800"
              }`}
              title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
            >
              <PanelLeft className="w-5 h-5" />
            </button>

            <div className="w-6 h-px bg-slate-800" />

            {/* Tab Navigation Buttons */}
            <div className="flex flex-col gap-2 w-full items-center">
              <button
                onClick={() => {
                  if (activeSidebarTab === "thumbnails" && sidebarOpen) {
                    setSidebarOpen(false);
                  } else {
                    setActiveSidebarTab("thumbnails");
                    setSidebarOpen(true);
                  }
                }}
                className={`p-2.5 rounded-xl transition-all relative ${
                  activeSidebarTab === "thumbnails" && sidebarOpen
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
                title="Page Thumbnails"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (activeSidebarTab === "chapters" && sidebarOpen) {
                    setSidebarOpen(false);
                  } else {
                    setActiveSidebarTab("chapters");
                    setSidebarOpen(true);
                  }
                }}
                className={`p-2.5 rounded-xl transition-all relative ${
                  activeSidebarTab === "chapters" && sidebarOpen
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
                title="Chapters / TOC"
              >
                <BookOpen className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (activeSidebarTab === "bookmarks" && sidebarOpen) {
                    setSidebarOpen(false);
                  } else {
                    setActiveSidebarTab("bookmarks");
                    setSidebarOpen(true);
                  }
                }}
                className={`p-2.5 rounded-xl transition-all relative ${
                  activeSidebarTab === "bookmarks" && sidebarOpen
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
                title="Bookmarks"
              >
                <Bookmark className="w-4 h-4" />
                {bookmarkedPages.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-slate-900" />
                )}
              </button>
            </div>
          </div>

          {/* TIER 2: CONTENT PANEL */}
          <AnimatePresence initial={false}>
            {sidebarOpen && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: Math.max(220, thumbnailSize + 48), opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white flex flex-col shrink-0 overflow-hidden h-full"
              >
                {/* A. THUMBNAILS TAB */}
                {activeSidebarTab === "thumbnails" && (
                  <div className="flex flex-col h-full overflow-hidden">
                    {/* Header */}
                    <div className="px-3 py-2 border-b border-slate-200 flex items-center justify-between bg-slate-50/90 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Thumbnail</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-mono">
                          {numPages || book.totalPages}
                        </span>
                      </div>
                      <button
                        onClick={() => setSidebarOpen(false)}
                        className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                        title="Close Panel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Small Toolbar with Zoom Slider & Utility Icons */}
                    <div className="px-3 py-1.5 border-b border-slate-200 bg-white flex items-center justify-between gap-2 shrink-0">
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <ZoomOut className="w-3 h-3 text-slate-400 shrink-0" />
                        <input
                          type="range"
                          min="90"
                          max="170"
                          value={thumbnailSize}
                          onChange={(e) => setThumbnailSize(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                          title="Thumbnail Zoom Slider"
                        />
                        <ZoomIn className="w-3 h-3 text-slate-400 shrink-0" />
                      </div>

                      <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 pl-2">
                        <button
                          onClick={() => setThumbnailSize(120)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                          title="Reset thumbnail size"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Scrollable Thumbnails List */}
                    <div className="flex-1 overflow-y-auto p-2.5 space-y-3 scrollbar-thin">
                      {Array.from({ length: Math.min(40, numPages || book.totalPages) }, (_, i) => i + 1).map((pgNum) => {
                        const isCurrent = pgNum === currentPage;
                        const isBookmarked = bookmarkedPages.includes(pgNum);
                        return (
                          <div
                            key={pgNum}
                            id={`pdf-thumbnail-${pgNum}`}
                            onClick={() => scrollToPage(pgNum)}
                            className={`cursor-pointer group flex flex-col items-center gap-1.5 p-2 rounded-md transition-all ${
                              isCurrent
                                ? "bg-slate-200 border border-slate-400 shadow-xs ring-1 ring-slate-400/50"
                                : "bg-slate-50/50 hover:bg-slate-100 border border-slate-200/70"
                            }`}
                          >
                            <div
                              className="bg-white rounded-sm overflow-hidden relative shadow-sm border border-slate-200 flex items-center justify-center transition-all"
                              style={{ width: `${thumbnailSize}px` }}
                            >
                              <Document
                                file={fullPdfUrl}
                                loading={<div className="w-full h-28 bg-slate-100 animate-pulse" />}
                                error={null}
                                className="flex justify-center items-center"
                              >
                                <Page
                                  pageNumber={pgNum}
                                  width={thumbnailSize}
                                  renderTextLayer={false}
                                  renderAnnotationLayer={false}
                                />
                              </Document>
                              {isBookmarked && (
                                <div className="absolute top-0 right-1 bg-amber-500 text-white px-1 py-0.5 rounded-b text-[9px] shadow-xs">
                                  <Bookmark className="w-2.5 h-2.5 fill-white" />
                                </div>
                              )}
                            </div>
                            <span
                              className={`text-[11px] font-bold ${
                                isCurrent ? "text-slate-900" : "text-slate-500 group-hover:text-slate-800"
                              }`}
                            >
                              {pgNum}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* B. CHAPTERS TAB */}
                {activeSidebarTab === "chapters" && (
                  <div className="flex flex-col h-full overflow-hidden">
                    <div className="px-3 py-2 border-b border-slate-200 flex items-center justify-between bg-slate-50/90 shrink-0">
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Chapters</span>
                      <button
                        onClick={() => setSidebarOpen(false)}
                        className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2.5 space-y-2 scrollbar-thin">
                      {book.chapters.map((ch) => (
                        <button
                          key={ch.id}
                          onClick={() => scrollToPage(ch.pageStart)}
                          className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-xs flex flex-col gap-1"
                        >
                          <div className="flex items-center justify-between font-bold text-slate-800">
                            <span className="truncate max-w-[150px]">Ch. {ch.number}: {ch.title}</span>
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded shrink-0">
                              p.{ch.pageStart}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 font-amharic truncate">{ch.titleAm}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* C. BOOKMARKS TAB */}
                {activeSidebarTab === "bookmarks" && (
                  <div className="flex flex-col h-full overflow-hidden">
                    <div className="px-3 py-2 border-b border-slate-200 flex items-center justify-between bg-slate-50/90 shrink-0">
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Bookmarks</span>
                      <button
                        onClick={() => setSidebarOpen(false)}
                        className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-2.5 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                      <span className="text-xs text-slate-600 font-medium">Page {currentPage}</span>
                      <button
                        onClick={() => {
                          if (bookmarkedPages.includes(currentPage)) {
                            setBookmarkedPages(bookmarkedPages.filter((p) => p !== currentPage));
                          } else {
                            setBookmarkedPages([...bookmarkedPages, currentPage]);
                          }
                        }}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-all flex items-center gap-1 ${
                          bookmarkedPages.includes(currentPage)
                            ? "bg-amber-500 text-white shadow-xs"
                            : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                        }`}
                      >
                        <Bookmark className="w-3 h-3" />
                        <span>{bookmarkedPages.includes(currentPage) ? "Bookmarked" : "Bookmark Page"}</span>
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2.5 space-y-2 scrollbar-thin">
                      {bookmarkedPages.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 text-xs">
                          <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-30" />
                          <p>No bookmarked pages yet.</p>
                          <p className="text-[11px] text-slate-400 mt-1">Click "Bookmark Page" above to save pages.</p>
                        </div>
                      ) : (
                        bookmarkedPages.sort((a, b) => a - b).map((pgNum) => (
                          <div
                            key={pgNum}
                            onClick={() => scrollToPage(pgNum)}
                            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center justify-between text-xs font-semibold text-slate-800"
                          >
                            <span>Page {pgNum}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setBookmarkedPages(bookmarkedPages.filter((p) => p !== pgNum));
                              }}
                              className="p-1 text-slate-400 hover:text-red-500 rounded"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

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
                        className="pdf-page-wrapper flex flex-col items-center py-2 px-4 min-w-max"
                      >
                        <div className="shadow-2xl rounded-xl bg-white border border-slate-300/80 overflow-hidden ring-1 ring-slate-950/5">
                          <Page
                            pageNumber={pgNum}
                            scale={zoomLevel / 100}
                            renderTextLayer={true}
                            renderAnnotationLayer={false}
                          />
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
        </main>
      </div>
    </div>
  );
}
