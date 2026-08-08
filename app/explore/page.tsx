"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, BookOpen, GraduationCap, ChevronRight, Clock, BarChart3 } from "lucide-react";
import Link from "next/link";
import { mockBooks, getAllGrades, getAllSubjects } from "@/lib/data";
import { Book } from "@/types";
import { getGradeLabel, getGradeLabelAm } from "@/lib/utils";

const grades = getAllGrades();
const subjects = getAllSubjects();

export default function ExplorePage() {
  const [selectedGrade, setSelectedGrade] = useState<number | "all">("all");
  const [selectedSubject, setSelectedSubject] = useState<string | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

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
    <div className="min-h-screen bg-slate-50">
      <div className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl md:text-5xl font-bold mb-3">Explore Textbooks</h1>
            <p className="text-slate-400 text-lg mb-2">All Ethiopian Ministry of Education books for Grades 9-12</p>
            <p className="text-ethiopia-yellow font-amharic">ለ9-12 ክፍል የሚሆኑ ሁሉንም የትምህርት መጽሐፍት</p>
          </motion.div>
        </div>
      </div>

      <div className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type="text" placeholder="Search books, subjects..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-ethiopia-green focus:ring-2 focus:ring-ethiopia-green/20 outline-none transition-all" />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <button onClick={() => setSelectedGrade("all")}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${selectedGrade === "all" ? "bg-ethiopia-green text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>All Grades</button>
              {grades.map((grade) => (
                <button key={grade} onClick={() => setSelectedGrade(grade)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${selectedGrade === grade ? "bg-ethiopia-green text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>Grade {grade}</button>
              ))}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button onClick={() => setSelectedSubject("all")}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${selectedSubject === "all" ? "bg-ethiopia-blue text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>All Subjects</button>
              {subjects.map((subject) => (
                <button key={subject} onClick={() => setSelectedSubject(subject)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${selectedSubject === subject ? "bg-ethiopia-blue text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{subject}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {Object.keys(booksByGrade).length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
              <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-xl text-slate-500">No books found</p>
              <p className="text-slate-400">Try adjusting your filters</p>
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
                    <BookCard key={book.id} book={book} index={i} />
                  ))}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function BookCard({ book, index }: { book: Book; index: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <Link href={`/book/${book.id}`}>
        <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-ethiopia-green/30 transition-all duration-300">
          <div className="relative h-48 overflow-hidden bg-slate-100">
            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110" style={{ backgroundImage: `url(${book.coverImage})` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3">
              <span className="inline-block px-2.5 py-1 rounded-md bg-ethiopia-green/90 text-white text-xs font-medium">{book.subject}</span>
            </div>
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/90 text-slate-700 text-xs font-medium">
                <Clock className="w-3 h-3" />{book.totalPages} pages
              </span>
            </div>
          </div>
          <div className="p-5">
            <h3 className="font-bold text-slate-900 mb-1 group-hover:text-ethiopia-green transition-colors">{book.title}</h3>
            <p className="text-sm text-ethiopia-red font-amharic mb-3">{book.titleAm}</p>
            <p className="text-sm text-slate-500 line-clamp-2 mb-4">{book.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <BarChart3 className="w-4 h-4 text-slate-400" />
                <span className="text-xs text-slate-500">{book.chapters.length} chapters</span>
              </div>
              <div className="flex items-center gap-1 text-ethiopia-blue">
                <span className="text-sm font-medium">Read</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
