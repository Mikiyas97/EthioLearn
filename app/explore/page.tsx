"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, BookOpen, GraduationCap, ChevronRight, Clock, BarChart3, Eye, X, ExternalLink, Sparkles, FileText, ChevronDown, RotateCcw } from "lucide-react";
import Link from "next/link";
import { mockBooks, getAllGrades, getAllSubjects } from "@/lib/data";
import { Book } from "@/types";
import { getGradeLabel, getGradeLabelAm, resolvePdfUrl } from "@/lib/utils";
import { BookCoverPreview } from "@/components/BookCoverPreview";


const grades = getAllGrades();
const subjects = getAllSubjects();

export default function ExplorePage() {
  const [selectedGrade, setSelectedGrade] = useState<number | "all">("all");
  const [selectedSubject, setSelectedSubject] = useState<string | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewBook, setPreviewBook] = useState<Book | null>(null);

  const hasActiveFilters = selectedGrade !== "all" || selectedSubject !== "all" || searchQuery !== "";

  const resetFilters = () => {
    setSelectedGrade("all");
    setSelectedSubject("all");
    setSearchQuery("");
  };

  const filteredBooks = useMemo(() => {
    return mockBooks.filter((book) => {
      const matchGrade = selectedGrade === "all" || book.grade === selectedGrade;
      const matchSubject = selectedSubject === "all" || book.subject === selectedSubject;
      const matchSearch = searchQuery === "" ||
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.titleAm.includes(searchQuery);
      return matchGrade && matchSubject && matchSearch;
    });
  }, [selectedGrade, selectedSubject, searchQuery]);

  const booksByGrade = useMemo(() => {
    const grouped: Record<number, Book[]> = {};
    filteredBooks.forEach((book) => {
      if (!grouped[book.grade]) grouped[book.grade] = [];
      grouped[book.grade].push(book);
    });
    return grouped;
  }, [filteredBooks]);

  return (
    <div className="min-h-screen bg-slate-50 relative">
      <div className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl md:text-5xl font-bold mb-3">Explore Textbooks</h1>
            <p className="text-slate-400 text-lg mb-2">All Ethiopian Ministry of Education books for Grades 9-12 with live PDF preview</p>
            <p className="text-ethiopia-yellow font-amharic">ለ9-12 ክፍል የሚሆኑ ሁሉንም የትምህርት መጽሐፍት በነፃ ያንብቡ</p>
          </motion.div>
        </div>
      </div>

      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            
            {/* Search Input Box */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by title, subject, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200 focus:border-ethiopia-green focus:ring-2 focus:ring-ethiopia-green/20 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200/60 transition-colors"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Simpler Select Option Filters */}
            <div className="flex items-center gap-2.5">
              
              {/* Grade Dropdown Select */}
              <div className="relative min-w-[140px] flex-1 md:flex-initial">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <GraduationCap className="w-4 h-4 text-ethiopia-green" />
                </div>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value === "all" ? "all" : Number(e.target.value))}
                  className={`w-full appearance-none pl-9 pr-8 py-2.5 rounded-xl border text-sm font-medium transition-all outline-none cursor-pointer ${
                    selectedGrade !== "all"
                      ? "border-ethiopia-green bg-ethiopia-green/10 text-ethiopia-green font-semibold ring-2 ring-ethiopia-green/20"
                      : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 focus:border-ethiopia-green focus:bg-white"
                  }`}
                >
                  <option value="all">All Grades</option>
                  {grades.map((grade) => (
                    <option key={grade} value={grade}>
                      Grade {grade}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>

              {/* Subject Dropdown Select */}
              <div className="relative min-w-[150px] flex-1 md:flex-initial">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <BookOpen className="w-4 h-4 text-ethiopia-blue" />
                </div>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className={`w-full appearance-none pl-9 pr-8 py-2.5 rounded-xl border text-sm font-medium transition-all outline-none cursor-pointer ${
                    selectedSubject !== "all"
                      ? "border-ethiopia-blue bg-ethiopia-blue/10 text-ethiopia-blue font-semibold ring-2 ring-ethiopia-blue/20"
                      : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 focus:border-ethiopia-blue focus:bg-white"
                  }`}
                >
                  <option value="all">All Subjects</option>
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>

              {/* Reset / Clear Button */}
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 text-sm font-medium transition-all shrink-0"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}

            </div>
          </div>

          {/* Active Filter Badges & Results Bar */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 pt-2.5 mt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-400 font-medium mr-1">Active filters:</span>
              
              {selectedGrade !== "all" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ethiopia-green/10 text-ethiopia-green font-semibold border border-ethiopia-green/20">
                  Grade {selectedGrade}
                  <button onClick={() => setSelectedGrade("all")} className="hover:opacity-75">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedSubject !== "all" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ethiopia-blue/10 text-ethiopia-blue font-semibold border border-ethiopia-blue/20">
                  {selectedSubject}
                  <button onClick={() => setSelectedSubject("all")} className="hover:opacity-75">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium border border-slate-200">
                  &ldquo;{searchQuery}&rdquo;
                  <button onClick={() => setSearchQuery("")} className="hover:opacity-75">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <span className="ml-auto text-slate-400 font-medium">
                {filteredBooks.length} {filteredBooks.length === 1 ? "book" : "books"} found
              </span>
            </div>
          )}

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {Object.keys(booksByGrade).length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
              <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-xl font-semibold text-slate-700 mb-1">No books found</p>
              <p className="text-slate-400 text-sm mb-6">Try adjusting or clearing your search filters</p>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ethiopia-green hover:bg-ethiopia-green/90 text-white font-medium text-sm transition-all shadow-md"
                >
                  <RotateCcw className="w-4 h-4" /> Clear All Filters
                </button>
              )}
            </motion.div>
          ) : (
            Object.entries(booksByGrade).sort(([a], [b]) => Number(a) - Number(b)).map(([grade, books]) => (
              <motion.div key={grade} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  <GraduationCap className="w-6 h-6 text-ethiopia-green" />
                  <h2 className="text-2xl font-bold text-slate-900">{getGradeLabel(Number(grade))}</h2>
                  <span className="text-sm text-ethiopia-red font-amharic">{getGradeLabelAm(Number(grade))}</span>
                  <div className="flex-1 h-px bg-slate-200" />
                  <span className="text-sm text-slate-500">{books.length} books</span>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {books.map((book, i) => (
                    <BookCard key={book.id} book={book} index={i} onPreview={() => setPreviewBook(book)} />
                  ))}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* PDF PREVIEW MODAL */}
      <AnimatePresence>
        {previewBook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 md:p-6"
            onClick={() => setPreviewBook(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-5xl h-[85vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-ethiopia-green flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{previewBook.title}</h3>
                    <p className="text-xs text-ethiopia-yellow font-amharic">{previewBook.titleAm}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/book/${previewBook.id}`}
                    className="flex items-center gap-2 px-4 py-2 bg-ethiopia-green hover:bg-ethiopia-green/90 text-white rounded-lg text-sm font-semibold transition-all"
                  >
                    <Sparkles className="w-4 h-4" /> Open Full AI Study Room
                  </Link>
                  <button
                    onClick={() => setPreviewBook(null)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* PDF Preview Frame */}
              <div className="flex-1 bg-slate-100 relative">
                <iframe
                  src={`${resolvePdfUrl(previewBook.pdfUrl)}#toolbar=1&navpanes=0&page=1`}
                  className="w-full h-full border-0"
                  title={`Preview of ${previewBook.title}`}
                />
              </div>

              {/* Modal Footer */}
              <div className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between shrink-0 text-sm text-slate-600">
                <div className="flex items-center gap-4">
                  <span>Grade {previewBook.grade}</span>
                  <span>•</span>
                  <span>{previewBook.subject}</span>
                  <span>•</span>
                  <span>{previewBook.totalPages} Total Pages</span>
                </div>
                <a
                  href={resolvePdfUrl(previewBook.pdfUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-ethiopia-blue hover:underline font-medium"
                >
                  <ExternalLink className="w-4 h-4" /> Open PDF in New Tab
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BookCard({ book, index, onPreview }: { book: Book; index: number; onPreview: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}>
      <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-ethiopia-green/30 transition-all duration-300 flex flex-col h-full">
        <div className="relative h-56 overflow-hidden bg-slate-100 shrink-0">
          <BookCoverPreview book={book} className="h-full w-full" showOverlayBadges={false} />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
            <span className="inline-block px-2.5 py-1 rounded-md bg-ethiopia-green/95 text-white text-xs font-semibold shadow-sm">{book.subject}</span>
            <button
              onClick={onPreview}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 hover:bg-white text-slate-900 text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <Eye className="w-3.5 h-3.5 text-ethiopia-blue" /> PDF Preview
            </button>
          </div>

          <div className="absolute top-3 right-3 z-10">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/70 backdrop-blur-md text-white text-xs font-medium border border-white/10">
              <Clock className="w-3 h-3 text-ethiopia-yellow" />{book.totalPages} pages
            </span>
          </div>
        </div>

        <div className="p-5 flex flex-col flex-1">
          <h3 className="font-bold text-slate-900 mb-1 group-hover:text-ethiopia-green transition-colors">{book.title}</h3>
          <p className="text-sm text-ethiopia-red font-amharic mb-3">{book.titleAm}</p>
          <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">{book.description}</p>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-auto">
            <div className="flex items-center gap-1">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              <span className="text-xs text-slate-500">{book.chapters.length} chapters</span>
            </div>
            <Link
              href={`/book/${book.id}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-ethiopia-green text-white text-xs font-semibold transition-all group-hover:shadow-md"
            >
              <span>Study with AI</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
