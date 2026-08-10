"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MousePointer, Hand, Highlighter, FileText, Bookmark,
  Download, Printer, MoreVertical, Grid, ChevronLeft, ChevronRight,
  Maximize2, Minimize2, Plus, Minus, X, PanelLeft, LayoutGrid, BookOpen,
  ZoomIn, ZoomOut, RotateCcw, Sliders, Copy, Brain, Trash2, Check, Sparkles
} from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { Virtuoso, VirtuosoHandle } from "react-virtuoso";
import { Book, PdfHighlight, HighlightRect } from "@/types";

if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
}

const HIGHLIGHT_COLORS = {
  yellow: { name: "Yellow", hex: "#fde047", bg: "rgba(253, 224, 71, 0.5)", border: "#eab308", dot: "bg-yellow-400" },
  green: { name: "Green", hex: "#86efac", bg: "rgba(134, 239, 172, 0.5)", border: "#22c55e", dot: "bg-green-400" },
  blue: { name: "Blue", hex: "#93c5fd", bg: "rgba(147, 197, 253, 0.5)", border: "#3b82f6", dot: "bg-blue-400" },
  pink: { name: "Pink", hex: "#f472b6", bg: "rgba(244, 114, 182, 0.5)", border: "#ec4899", dot: "bg-pink-400" },
} as const;

type ColorKey = keyof typeof HIGHLIGHT_COLORS;

interface PdfViewerProps {
  fullPdfUrl: string;
  book: Book;
  currentPage: number;
  setCurrentPage: (pg: number) => void;
  numPages: number | null;
  setNumPages: (num: number | null) => void;
  onAskAiTutor?: (selectedText: string) => void;
}

interface SelectionPopover {
  x: number;
  y: number;
  text: string;
  pageNumber: number;
  rects: HighlightRect[];
}

export default function PdfViewer({
  fullPdfUrl,
  book,
  currentPage,
  setCurrentPage,
  numPages,
  setNumPages,
  onAskAiTutor,
}: PdfViewerProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSidebarTab, setActiveSidebarTab] = useState<"thumbnails" | "chapters" | "bookmarks" | "highlights">("thumbnails");
  const [thumbnailSize, setThumbnailSize] = useState(120);
  const [bookmarkedPages, setBookmarkedPages] = useState<number[]>([]);

  const [zoomLevel, setZoomLevel] = useState(100);
  const [activePdfTool, setActivePdfTool] = useState<"select" | "hand" | "highlight" | "note" | "bookmark">("select");
  const [activeColor, setActiveColor] = useState<ColorKey>("yellow");
  const [highlights, setHighlights] = useState<PdfHighlight[]>([]);
  const [selectionPopover, setSelectionPopover] = useState<SelectionPopover | null>(null);
  const [selectedHighlight, setSelectedHighlight] = useState<PdfHighlight | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const mainContainerRef = useRef<HTMLDivElement>(null);
  const viewerWrapperRef = useRef<HTMLDivElement>(null);
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const isManualScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (viewerWrapperRef.current?.requestFullscreen) {
        viewerWrapperRef.current.requestFullscreen().catch(() => {});
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, []);

  // Load saved highlights from LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined" && book?.id) {
      const saved = localStorage.getItem(`ethio_highlights_${book.id}`);
      if (saved) {
        try {
          setHighlights(JSON.parse(saved));
        } catch (e) {
          console.error("Failed loading highlights from storage", e);
        }
      }
    }
  }, [book?.id]);

  // Save highlights to LocalStorage
  const updateHighlights = (newHighlights: PdfHighlight[]) => {
    setHighlights(newHighlights);
    if (typeof window !== "undefined" && book?.id) {
      localStorage.setItem(`ethio_highlights_${book.id}`, JSON.stringify(newHighlights));
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const scrollToPage = (pgNum: number) => {
    const pageNum = Math.max(1, Math.min(numPages || book?.totalPages || 1, pgNum));
    setCurrentPage(pageNum);
    virtuosoRef.current?.scrollToIndex({
      index: pageNum - 1,
      align: "start",
      behavior: "smooth",
    });
  };

  // Wheel Zoom Listener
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

  // Virtuoso Scroll Sync
  useEffect(() => {
    if (currentPage && virtuosoRef.current && !isManualScrollingRef.current) {
      virtuosoRef.current.scrollToIndex({
        index: Math.max(0, currentPage - 1),
        align: "start",
        behavior: "smooth",
      });
    }
  }, [currentPage]);

  // Active Chapter calculation based on current scroll page
  const activeChapter = book.chapters.find((ch, idx) => {
    const nextCh = book.chapters[idx + 1];
    const endPg = ch.pageEnd || (nextCh ? nextCh.pageStart - 1 : book.totalPages);
    return currentPage >= ch.pageStart && currentPage <= endPg;
  }) || book.chapters[0];

  // Auto-scroll thumbnail sidebar
  useEffect(() => {
    if (!sidebarOpen || activeSidebarTab !== "thumbnails" || !currentPage) return;
    const thumbnailEl = document.getElementById(`pdf-thumbnail-${currentPage}`);
    if (thumbnailEl) {
      thumbnailEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage, sidebarOpen, activeSidebarTab]);

  // Auto-scroll chapters sidebar to keep active chapter visible
  useEffect(() => {
    if (!sidebarOpen || activeSidebarTab !== "chapters" || !activeChapter?.id) return;
    const chEl = document.getElementById(`pdf-chapter-item-${activeChapter.id}`);
    if (chEl) {
      chEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeChapter?.id, sidebarOpen, activeSidebarTab]);

  // Text Selection Event Handler
  const handleMouseUp = () => {
    setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.toString().trim()) {
        return;
      }

      const text = selection.toString().trim();
      if (!text) return;

      const range = selection.getRangeAt(0);
      const anchorNode = selection.anchorNode;
      if (!anchorNode) return;

      const pageWrapper = (
        anchorNode.nodeType === Node.ELEMENT_NODE
          ? (anchorNode as Element)
          : anchorNode.parentElement
      )?.closest(".pdf-page-wrapper");

      if (!pageWrapper) return;

      const pageNumAttr = pageWrapper.getAttribute("data-page-number");
      if (!pageNumAttr) return;

      const pageNum = parseInt(pageNumAttr, 10);
      const pageCanvasContainer = pageWrapper.querySelector(".pdf-page-container");
      const targetRect = pageCanvasContainer
        ? pageCanvasContainer.getBoundingClientRect()
        : pageWrapper.getBoundingClientRect();

      const clientRects = Array.from(range.getClientRects());
      if (clientRects.length === 0 || targetRect.width === 0 || targetRect.height === 0) return;

      const rects: HighlightRect[] = clientRects
        .filter((r) => r.width > 0 && r.height > 0)
        .map((r) => ({
          top: Math.max(0, Math.min(100, ((r.top - targetRect.top) / targetRect.height) * 100)),
          left: Math.max(0, Math.min(100, ((r.left - targetRect.left) / targetRect.width) * 100)),
          width: Math.max(0, Math.min(100, (r.width / targetRect.width) * 100)),
          height: Math.max(0, Math.min(100, (r.height / targetRect.height) * 100)),
        }));

      if (rects.length === 0) return;

      const containerRect = mainContainerRef.current?.getBoundingClientRect();
      const rangeRect = range.getBoundingClientRect();

      const popoverX = containerRect
        ? rangeRect.left + rangeRect.width / 2 - containerRect.left
        : rangeRect.left + rangeRect.width / 2;
      const popoverY = containerRect
        ? rangeRect.top - containerRect.top - 45
        : rangeRect.top - 45;

      const popoverData: SelectionPopover = {
        x: Math.max(120, popoverX),
        y: Math.max(20, popoverY),
        text,
        pageNumber: pageNum,
        rects,
      };

      setSelectionPopover(popoverData);

      if (activePdfTool === "highlight") {
        addHighlight(popoverData, activeColor);
      }
    }, 10);
  };

  const addHighlight = (data: SelectionPopover, colorKey: ColorKey) => {
    const newHighlight: PdfHighlight = {
      id: `hl_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      bookId: book.id,
      pageNumber: data.pageNumber,
      text: data.text,
      color: HIGHLIGHT_COLORS[colorKey].hex,
      colorName: colorKey,
      rects: data.rects,
      createdAt: new Date().toISOString(),
    };

    const updated = [...highlights, newHighlight];
    updateHighlights(updated);
    setSelectionPopover(null);
    window.getSelection()?.removeAllRanges();
    showToast(`Highlighted text on page ${data.pageNumber}`);
  };

  const deleteHighlight = (id: string) => {
    const updated = highlights.filter((h) => h.id !== id);
    updateHighlights(updated);
    if (selectedHighlight?.id === id) setSelectedHighlight(null);
    showToast("Highlight deleted");
  };

  const changeHighlightColor = (id: string, colorKey: ColorKey) => {
    const updated = highlights.map((h) =>
      h.id === id ? { ...h, color: HIGHLIGHT_COLORS[colorKey].hex, colorName: colorKey } : h
    );
    updateHighlights(updated);
    if (selectedHighlight?.id === id) {
      setSelectedHighlight({
        ...selectedHighlight,
        color: HIGHLIGHT_COLORS[colorKey].hex,
        colorName: colorKey,
      });
    }
  };

  const copySelectedText = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast("Text copied to clipboard");
    setSelectionPopover(null);
    window.getSelection()?.removeAllRanges();
  };

  return (
    <div
      ref={viewerWrapperRef}
      className={`flex flex-col overflow-hidden min-w-0 relative ${
        isFullscreen
          ? "fixed inset-0 z-50 w-screen h-screen bg-slate-900"
          : "flex-1 h-full"
      }`}
    >
      {/* TOAST NOTIFICATION */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xl flex items-center gap-2 border border-slate-700"
          >
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. SUB-HEADER / TOOLBAR (PDF Controls Bar) */}
      <div className="bg-white border-b border-slate-200 px-6 py-2 flex items-center justify-between shrink-0 z-20 overflow-x-auto scrollbar-none select-none">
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
              onClick={toggleFullscreen}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white/70 transition-all"
              title={isFullscreen ? "Exit Fullscreen" : "Toggle Fullscreen"}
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
              title="Select Text Tool"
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
              title="Highlighter Tool (Auto-highlights selection)"
            >
              <Highlighter className="w-3.5 h-3.5" />
              <span>Highlight</span>
            </button>

            {/* Active Color Selector Dropdown/Palette */}
            <div className="flex items-center gap-1 px-1 border-l border-slate-300/70 ml-1 pl-2">
              {(Object.keys(HIGHLIGHT_COLORS) as ColorKey[]).map((cKey) => (
                <button
                  key={cKey}
                  onClick={() => {
                    setActiveColor(cKey);
                    setActivePdfTool("highlight");
                  }}
                  className={`w-4 h-4 rounded-full transition-transform hover:scale-125 ${
                    HIGHLIGHT_COLORS[cKey].dot
                  } ${activeColor === cKey ? "ring-2 ring-indigo-600 scale-110" : "opacity-80"}`}
                  title={`Use ${HIGHLIGHT_COLORS[cKey].name} Highlighter`}
                />
              ))}
            </div>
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

              <button
                onClick={() => {
                  if (activeSidebarTab === "highlights" && sidebarOpen) {
                    setSidebarOpen(false);
                  } else {
                    setActiveSidebarTab("highlights");
                    setSidebarOpen(true);
                  }
                }}
                className={`p-2.5 rounded-xl transition-all relative ${
                  activeSidebarTab === "highlights" && sidebarOpen
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
                title="Saved Highlights"
              >
                <Highlighter className="w-4 h-4" />
                {highlights.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-yellow-400 ring-2 ring-slate-900" />
                )}
              </button>
            </div>
          </div>

          {/* TIER 2: CONTENT PANEL */}
          <AnimatePresence initial={false}>
            {sidebarOpen && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: Math.max(240, thumbnailSize + 48), opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white flex flex-col shrink-0 overflow-hidden h-full"
              >
                {/* A. THUMBNAILS TAB */}
                {activeSidebarTab === "thumbnails" && (
                  <div className="flex flex-col h-full overflow-hidden">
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

                    <div className="flex-1 overflow-y-auto p-2.5 space-y-3 scrollbar-thin">
                      {Array.from({ length: Math.min(40, numPages || book.totalPages) }, (_, i) => i + 1).map((pgNum) => {
                        const isCurrent = pgNum === currentPage;
                        const isBookmarked = bookmarkedPages.includes(pgNum);
                        const pageHlCount = highlights.filter((h) => h.pageNumber === pgNum).length;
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
                              {pageHlCount > 0 && (
                                <div className="absolute bottom-1 left-1 bg-yellow-400 text-slate-900 font-bold px-1 rounded text-[9px] shadow-xs">
                                  {pageHlCount} hl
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
                      {book.chapters.map((ch) => {
                        const isActive = activeChapter?.id === ch.id;
                        return (
                          <button
                            key={ch.id}
                            id={`pdf-chapter-item-${ch.id}`}
                            onClick={() => scrollToPage(ch.pageStart)}
                            className={`w-full text-left p-2.5 rounded-xl transition-all text-xs flex flex-col gap-1 ${
                              isActive
                                ? "bg-indigo-600 text-white border border-indigo-600 shadow-md font-bold"
                                : "bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-800"
                            }`}
                          >
                            <div className="flex items-center justify-between font-bold">
                              <span className="truncate max-w-[150px]">Ch. {ch.number}: {ch.title}</span>
                              <span
                                className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                                  isActive ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                p.{ch.pageStart}
                              </span>
                            </div>
                            <span
                              className={`text-[11px] font-amharic truncate ${
                                isActive ? "text-indigo-100" : "text-slate-500"
                              }`}
                            >
                              {ch.titleAm}
                            </span>
                          </button>
                        );
                      })}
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

                {/* D. HIGHLIGHTS TAB */}
                {activeSidebarTab === "highlights" && (
                  <div className="flex flex-col h-full overflow-hidden">
                    <div className="px-3 py-2 border-b border-slate-200 flex items-center justify-between bg-slate-50/90 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Highlights</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-800 font-mono">
                          {highlights.length}
                        </span>
                      </div>
                      <button
                        onClick={() => setSidebarOpen(false)}
                        className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 scrollbar-thin">
                      {highlights.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-xs px-3">
                          <Highlighter className="w-8 h-8 mx-auto mb-2 opacity-30 text-yellow-600" />
                          <p className="font-semibold text-slate-600">No highlights saved yet</p>
                          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                            Select any text on a page to highlight, copy, or ask the AI Study Assistant.
                          </p>
                        </div>
                      ) : (
                        highlights
                          .sort((a, b) => a.pageNumber - b.pageNumber)
                          .map((hl) => {
                            const colorCfg = HIGHLIGHT_COLORS[hl.colorName as ColorKey] || HIGHLIGHT_COLORS.yellow;
                            return (
                              <div
                                key={hl.id}
                                onClick={() => scrollToPage(hl.pageNumber)}
                                className="group p-2.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-slate-50/80 cursor-pointer transition-all flex flex-col gap-1.5 shadow-2xs"
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className="w-2.5 h-2.5 rounded-full inline-block"
                                      style={{ backgroundColor: colorCfg.hex }}
                                    />
                                    <span className="font-bold text-slate-700 text-[11px]">
                                      Page {hl.pageNumber}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    {onAskAiTutor && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onAskAiTutor(hl.text);
                                        }}
                                        className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                        title="Ask AI Tutor about this excerpt"
                                      >
                                        <Brain className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteHighlight(hl.id);
                                      }}
                                      className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                      title="Delete Highlight"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <p className="text-xs text-slate-700 font-medium line-clamp-3 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                                  "{hl.text}"
                                </p>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* CENTRAL DOCUMENT CANVAS VIEWER */}
        <main
          ref={mainContainerRef}
          onMouseUp={handleMouseUp}
          className="flex-1 overflow-hidden bg-slate-200/60 relative flex flex-col items-center shadow-inner select-text"
        >
          {/* FLOATING TEXT SELECTION POPOVER */}
          <AnimatePresence>
            {selectionPopover && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                style={{
                  position: "absolute",
                  left: `${selectionPopover.x}px`,
                  top: `${selectionPopover.y}px`,
                  transform: "translateX(-50%)",
                }}
                className="z-50 bg-slate-900/95 text-white p-1.5 rounded-2xl shadow-2xl backdrop-blur-md border border-slate-700/80 flex items-center gap-1.5 select-none"
              >
                {/* Palette color selection */}
                <div className="flex items-center gap-1 px-1.5 py-1 border-r border-slate-700/80">
                  {(Object.keys(HIGHLIGHT_COLORS) as ColorKey[]).map((cKey) => (
                    <button
                      key={cKey}
                      onClick={() => addHighlight(selectionPopover, cKey)}
                      className={`w-5 h-5 rounded-full transition-transform hover:scale-125 ${HIGHLIGHT_COLORS[cKey].dot}`}
                      title={`Highlight ${HIGHLIGHT_COLORS[cKey].name}`}
                    />
                  ))}
                </div>

                {/* Highlight Button */}
                <button
                  onClick={() => addHighlight(selectionPopover, activeColor)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-slate-800 text-xs font-semibold transition-colors text-yellow-300"
                  title="Apply Highlight"
                >
                  <Highlighter className="w-3.5 h-3.5" />
                  <span>Highlight</span>
                </button>

                {/* Copy Text Button */}
                <button
                  onClick={() => copySelectedText(selectionPopover.text)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-slate-800 text-xs font-semibold transition-colors text-slate-200"
                  title="Copy Text"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>

                {/* Ask AI Tutor Button */}
                {onAskAiTutor && (
                  <button
                    onClick={() => {
                      onAskAiTutor(selectionPopover.text);
                      setSelectionPopover(null);
                      window.getSelection()?.removeAllRanges();
                    }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-ethiopia-green to-ethiopia-blue text-white text-xs font-bold transition-opacity hover:opacity-90 shadow-sm"
                    title="Ask AI Tutor about this text"
                  >
                    <Brain className="w-3.5 h-3.5" />
                    <span>Ask AI</span>
                  </button>
                )}

                {/* Close Button */}
                <button
                  onClick={() => {
                    setSelectionPopover(null);
                    window.getSelection()?.removeAllRanges();
                  }}
                  className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors ml-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SELECTED EXISTING HIGHLIGHT MANAGING MODAL */}
          <AnimatePresence>
            {selectedHighlight && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute top-16 right-6 z-50 bg-white border border-slate-200 p-4 rounded-2xl shadow-2xl w-80 select-none flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Highlighter className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-bold text-slate-800">
                      Highlight (Page {selectedHighlight.pageNumber})
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedHighlight(null)}
                    className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-700 font-medium italic bg-slate-50 p-2.5 rounded-xl border border-slate-100 line-clamp-4">
                  "{selectedHighlight.text}"
                </p>

                {/* Color Change Picker */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500">Color:</span>
                    {(Object.keys(HIGHLIGHT_COLORS) as ColorKey[]).map((cKey) => (
                      <button
                        key={cKey}
                        onClick={() => changeHighlightColor(selectedHighlight.id, cKey)}
                        className={`w-5 h-5 rounded-full transition-transform ${
                          HIGHLIGHT_COLORS[cKey].dot
                        } ${selectedHighlight.colorName === cKey ? "ring-2 ring-indigo-600 scale-110" : "opacity-70 hover:opacity-100"}`}
                        title={HIGHLIGHT_COLORS[cKey].name}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    {onAskAiTutor && (
                      <button
                        onClick={() => {
                          onAskAiTutor(selectedHighlight.text);
                          setSelectedHighlight(null);
                        }}
                        className="p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1 transition-colors"
                        title="Ask AI Tutor"
                      >
                        <Brain className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteHighlight(selectedHighlight.id)}
                      className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-1 transition-colors"
                      title="Delete Highlight"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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
                    const pageHighlights = highlights.filter((h) => h.pageNumber === pgNum);

                    return (
                      <div
                        key={pgNum}
                        id={`pdf-page-${pgNum}`}
                        data-page-number={pgNum}
                        className="pdf-page-wrapper flex flex-col items-center py-2 px-4 min-w-max relative"
                      >
                        <div className="pdf-page-container shadow-2xl rounded-xl bg-white border border-slate-300/80 overflow-hidden ring-1 ring-slate-950/5 relative select-text">
                          <Page
                            pageNumber={pgNum}
                            scale={zoomLevel / 100}
                            renderTextLayer={true}
                            renderAnnotationLayer={false}
                          />

                          {/* PERSISTENT HIGHLIGHT OVERLAYS */}
                          {pageHighlights.map((hl) => (
                            <div key={hl.id} className="absolute inset-0 pointer-events-none z-10">
                              {hl.rects.map((rect, rIdx) => {
                                const colorCfg =
                                  HIGHLIGHT_COLORS[hl.colorName as ColorKey] || HIGHLIGHT_COLORS.yellow;
                                return (
                                  <div
                                    key={rIdx}
                                    className="absolute cursor-pointer pointer-events-auto transition-opacity hover:opacity-85 rounded-xs"
                                    style={{
                                      top: `${rect.top}%`,
                                      left: `${rect.left}%`,
                                      width: `${rect.width}%`,
                                      height: `${rect.height}%`,
                                      backgroundColor: colorCfg.bg,
                                      borderBottom: `2px solid ${colorCfg.border}`,
                                      mixBlendMode: "multiply",
                                    }}
                                    title={`Highlight: "${hl.text.substring(0, 40)}..." (Click to manage)`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedHighlight(hl);
                                    }}
                                  />
                                );
                              })}
                            </div>
                          ))}
                        </div>
                        <div className="mt-1.5 px-3 py-1 rounded-full bg-slate-800/70 text-white text-[11px] font-mono opacity-60 hover:opacity-100 transition-opacity backdrop-blur-sm shadow-sm select-none">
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
