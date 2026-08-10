"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, BookOpen, FileText, HelpCircle, Layers, Play,
  ChevronLeft, ChevronRight, X, Brain, ChevronDown, Send, Sparkles,
  CheckCircle2, XCircle
} from "lucide-react";
import Link from "next/link";
import { getBookById, mockFlashcards } from "@/lib/data";
import { resolvePdfUrl } from "@/lib/utils";
import { ChatMessage, Chapter, Quiz, Flashcard } from "@/types";

const PdfViewer = dynamic(() => import("@/components/PdfViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex flex-col items-center justify-center bg-slate-100/60 p-8 text-slate-500">
      <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-sm font-semibold">Loading PDF Viewer...</p>
    </div>
  ),
});

const tools = [
  { id: "chat", label: "AI Tutor", labelAm: "AI አስተማሪ", icon: MessageSquare },
  { id: "summary", label: "Summary", labelAm: "ማጠቃለያ", icon: FileText },
  { id: "quiz", label: "Quiz", labelAm: "ፈተና", icon: HelpCircle },
  { id: "flashcards", label: "Flashcards", labelAm: "ፍላሽ ካርዶች", icon: Layers },
  { id: "videos", label: "Videos", labelAm: "ቪዲዮዎች", icon: Play },
];

export default function BookPage() {
  const params = useParams();
  const bookId = params.id?.[0] || "";
  const book = getBookById(bookId);

  const [activeTool, setActiveTool] = useState("chat");
  const [sidebarOpen, setSidebarOpen] = useState(false); // AI Tutor sidebar
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [currentPage, setCurrentPage] = useState(1); // Default start page is Page 1
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string>("");
  const [chapterMenuOpen, setChapterMenuOpen] = useState(false);

  useEffect(() => {
    if (book && book.chapters.length > 0) {
      const activeCh = book.chapters.find((ch, idx) => {
        const nextCh = book.chapters[idx + 1];
        const endPg = ch.pageEnd || (nextCh ? nextCh.pageStart - 1 : book.totalPages);
        return currentPage >= ch.pageStart && currentPage <= endPg;
      });
      if (activeCh) {
        setSelectedChapter(activeCh);
      } else if (!selectedChapter) {
        setSelectedChapter(book.chapters[0]);
      }
    }
  }, [book, currentPage]);

  const handleAskAiTutor = (selectedText: string) => {
    setPendingPrompt(`Can you explain this excerpt from page ${currentPage}?\n\n"${selectedText}"`);
    setActiveTool("chat");
    setSidebarOpen(true);
  };

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-700">Book not found</h2>
          <Link href="/explore" className="text-ethiopia-blue hover:underline mt-2 inline-block">Back to Explore</Link>
        </div>
      </div>
    );
  }

  const progressPercent = Math.min(100, Math.round((currentPage / book.totalPages) * 100));
  const fullPdfUrl = resolvePdfUrl(book.pdfUrl);

  return (
    <div className="h-screen flex flex-row bg-white font-sans select-text overflow-hidden">
      {/* LEFT COLUMN: Top Header + Main PDF Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* 1. TOP HEADER (Breadcrumbs & Interactive Chapter Dropdown) */}
        <header className="bg-white border-b border-slate-200 px-6 py-2.5 flex items-center justify-between shrink-0 z-30 shadow-sm select-none">
          <div className="flex items-center gap-3 text-sm">
            <Link href="/explore" className="text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-1 font-medium">
              <ChevronLeft className="w-4 h-4" />
              <span>Explore</span>
            </Link>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-slate-800">{book.title}</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />

            {/* Interactive Chapter Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setChapterMenuOpen(!chapterMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 border border-slate-200/80 bg-slate-50/70 transition-all font-semibold text-slate-700 text-xs md:text-sm shadow-2xs group"
                title="Click to switch chapters"
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="truncate max-w-xs md:max-w-md">
                  {selectedChapter ? `Chapter ${selectedChapter.number}: ${selectedChapter.title}` : "Overview"}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${chapterMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {chapterMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setChapterMenuOpen(false)} />

                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 overflow-hidden"
                    >
                      <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <span>Select Chapter</span>
                        <span className="font-mono text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-bold">
                          {book.chapters.length} Chapters
                        </span>
                      </div>

                      <div className="max-h-64 overflow-y-auto p-1 space-y-1 scrollbar-thin">
                        {book.chapters.map((ch) => {
                          const isSelected = selectedChapter?.id === ch.id;
                          return (
                            <button
                              key={ch.id}
                              onClick={() => {
                                setSelectedChapter(ch);
                                setCurrentPage(ch.pageStart);
                                setChapterMenuOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between group ${
                                isSelected
                                  ? "bg-indigo-600 text-white font-bold shadow-sm"
                                  : "hover:bg-slate-100 text-slate-700"
                              }`}
                            >
                              <div className="flex flex-col min-w-0 pr-2">
                                <span className="truncate font-semibold">
                                  Ch. {ch.number}: {ch.title}
                                </span>
                                <span
                                  className={`text-[11px] font-amharic truncate ${
                                    isSelected ? "text-indigo-100" : "text-slate-400 group-hover:text-slate-600"
                                  }`}
                                >
                                  {ch.titleAm}
                                </span>
                              </div>
                              <span
                                className={`font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                                  isSelected ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                p.{ch.pageStart}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                sidebarOpen
                  ? "bg-slate-900 text-white"
                  : "bg-gradient-to-r from-ethiopia-green to-ethiopia-blue text-white hover:opacity-90"
              }`}
            >
              <Brain className="w-4 h-4" />
              <span>{sidebarOpen ? "Close AI Tutor" : "AI Study Tutor"}</span>
            </button>
          </div>
        </header>

        {/* 2. DYNAMIC CLIENT-SIDE PDF VIEWER */}
        <PdfViewer
          fullPdfUrl={fullPdfUrl}
          book={book}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          numPages={numPages}
          setNumPages={setNumPages}
          onAskAiTutor={handleAskAiTutor}
        />
      </div>

      {/* RIGHT COLUMN: AI STUDY ASSISTANT DRAWER (Full 100vh height) */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 420, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="h-full shrink-0 border-l border-slate-200 bg-white flex flex-col overflow-hidden z-20 shadow-2xl"
          >
            {/* Sidebar Header */}
            <div className="bg-slate-900 text-white p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ethiopia-green to-ethiopia-blue flex items-center justify-center">
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold">AI Study Assistant</h3>
                    <p className="text-xs text-slate-400 font-amharic">የAI የትምህርት ረዳት</p>
                  </div>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tool Tabs */}
              <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
                {tools.map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => setActiveTool(tool.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                      activeTool === tool.id
                        ? "bg-ethiopia-yellow text-slate-900 font-bold shadow-md"
                        : "bg-white/10 text-slate-300 hover:bg-white/20"
                    }`}
                  >
                    <tool.icon className="w-3.5 h-3.5" />
                    <span>{tool.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tool Content */}
            <div className="flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {activeTool === "chat" && (
                  <ChatTool
                    key="chat"
                    book={book}
                    selectedChapter={selectedChapter}
                    pendingPrompt={pendingPrompt}
                    setPendingPrompt={setPendingPrompt}
                  />
                )}
                {activeTool === "summary" && <SummaryTool key="summary" book={book} selectedChapter={selectedChapter} />}
                {activeTool === "quiz" && <QuizTool key="quiz" book={book} selectedChapter={selectedChapter} />}
                {activeTool === "flashcards" && <FlashcardsTool key="flashcards" book={book} selectedChapter={selectedChapter} />}
                {activeTool === "videos" && <VideosTool key="videos" book={book} selectedChapter={selectedChapter} />}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============ CHAT TOOL ============ */
function ChatTool({ book, selectedChapter, pendingPrompt, setPendingPrompt }: any) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: `Hello! I'm your AI tutor for ${book.title}. Ask me anything about the current chapter or any topic you're struggling with.\n\nሰላም! ለ${book.titleAm} የእርስዎ AI አስተማሪ ነኝ። ማንኛውንም ጥያቄ መጠየም ይችላሉ።`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pendingPrompt) {
      setInput(pendingPrompt);
      if (setPendingPrompt) setPendingPrompt("");
    }
  }, [pendingPrompt, setPendingPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg: ChatMessage = { role: "user", text: input, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.text })),
          bookTitle: book.title,
          chapterTitle: selectedChapter?.title || "General",
        }),
      });

      if (!response.ok) throw new Error("API error");
      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        { role: "model", text: data.reply || "Sorry, I couldn't process that.", timestamp: new Date() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: `Here is a summary for **${selectedChapter?.title || "this section"}**:\n\nKey concepts covered include definition of terms, formulas, and Ethiopian curriculum exam tips. Feel free to ask specific questions!`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "model" && (
              <div className="w-8 h-8 rounded-lg bg-ethiopia-green flex items-center justify-center shrink-0">
                <Brain className="w-4 h-4 text-white" />
              </div>
            )}
            <div
              className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-none"
                  : "bg-white text-slate-800 border border-slate-200 shadow-sm rounded-bl-none"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 items-center text-slate-400 text-xs italic">
            <div className="w-8 h-8 rounded-lg bg-ethiopia-green/20 flex items-center justify-center animate-pulse">
              <Brain className="w-4 h-4 text-ethiopia-green" />
            </div>
            <span>AI Tutor is thinking...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-white border-t border-slate-200">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Ask AI Tutor a question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-medium transition-colors flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ SUMMARY TOOL ============ */
function SummaryTool({ book, selectedChapter }: any) {
  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div>
        <span className="inline-block px-2.5 py-1 rounded-md bg-ethiopia-green/10 text-ethiopia-green text-xs font-bold mb-2">
          Chapter Overview
        </span>
        <h3 className="text-xl font-bold text-slate-900">
          {selectedChapter ? `Chapter ${selectedChapter.number}: ${selectedChapter.title}` : book.title}
        </h3>
        <p className="text-sm text-ethiopia-red font-amharic mt-1">{selectedChapter?.titleAm}</p>
      </div>

      <div className="prose prose-slate max-w-none text-sm space-y-4">
        <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
          <h4 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" /> Key Concepts Summary
          </h4>
          <p className="text-indigo-950 leading-relaxed">
            This chapter focuses on essential curriculum topics for Grade {book.grade} {book.subject}. Understanding these foundations is key for national exam success.
          </p>
        </div>

        <h4 className="font-bold text-slate-900">Core Learning Points</h4>
        <ul className="space-y-2 text-slate-600 list-disc pl-5">
          <li>Detailed explanations of fundamental scientific and academic definitions.</li>
          <li>Step-by-step example problems and analytical frameworks.</li>
          <li>Important historical and practical applications within Ethiopia.</li>
          <li>Summary formulas, rules, and vocabulary terms.</li>
        </ul>
      </div>
    </div>
  );
}

/* ============ QUIZ TOOL ============ */
function QuizTool({ book, selectedChapter }: any) {
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);

  const sampleQuizzes: Quiz[] = [
    {
      id: "q1",
      question: `Which of the following best describes the main subject matter of ${selectedChapter?.title || book.title}?`,
      options: [
        "Core foundational theories and principles",
        "Historical developments only",
        "Practical non-theoretical applications",
        "Random experimental statistics",
      ],
      correctAnswer: 0,
      explanation: "Foundational principles form the cornerstone of the Ethiopian national secondary curriculum.",
      chapterId: selectedChapter?.id || "c1",
    },
    {
      id: "q2",
      question: "Which approach is most effective for solving exam questions in this unit?",
      options: [
        "Memorizing formulas without understanding",
        "Applying systematic problem-solving steps",
        "Guessing based on options",
        "Skipping non-multiple choice sections",
      ],
      correctAnswer: 1,
      explanation: "Systematic application of concepts yields the highest accuracy in Ministry of Education exams.",
      chapterId: selectedChapter?.id || "c1",
    },
  ];

  const q = sampleQuizzes[currentQ];

  return (
    <div className="p-6 overflow-y-auto h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-slate-500 uppercase">
            Question {currentQ + 1} of {sampleQuizzes.length}
          </span>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
            Score: {score}
          </span>
        </div>

        <h4 className="font-bold text-slate-900 text-base mb-4 leading-snug">{q.question}</h4>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            let style = "bg-white border-slate-200 hover:border-indigo-300 text-slate-700";
            if (selectedOpt === idx) {
              style = idx === q.correctAnswer ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold" : "bg-red-50 border-red-400 text-red-900";
            }
            return (
              <button
                key={idx}
                onClick={() => {
                  if (selectedOpt !== null) return;
                  setSelectedOpt(idx);
                  setShowExplanation(true);
                  if (idx === q.correctAnswer) setScore(score + 10);
                }}
                className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all flex items-center justify-between ${style}`}
              >
                <span>{opt}</span>
                {selectedOpt === idx && (
                  idx === q.correctAnswer ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-slate-100 text-xs text-slate-700">
            <span className="font-bold text-slate-900 block mb-1">Explanation:</span>
            {q.explanation}
          </motion.div>
        )}
      </div>

      {showExplanation && (
        <button
          onClick={() => {
            if (currentQ < sampleQuizzes.length - 1) {
              setCurrentQ(currentQ + 1);
              setSelectedOpt(null);
              setShowExplanation(false);
            } else {
              alert(`Quiz complete! Total Score: ${score}`);
            }
          }}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm transition-colors mt-6"
        >
          {currentQ < sampleQuizzes.length - 1 ? "Next Question" : "Finish Quiz"}
        </button>
      )}
    </div>
  );
}

/* ============ FLASHCARDS TOOL ============ */
function FlashcardsTool({ book, selectedChapter }: any) {
  const cards = mockFlashcards;
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[cardIdx] || { front: "What is the key topic?", back: "The core concept covered in this chapter." };

  return (
    <div className="p-6 overflow-y-auto h-full flex flex-col justify-between items-center text-center">
      <div className="w-full">
        <span className="text-xs font-bold text-slate-400 uppercase">Flashcard {cardIdx + 1} of {cards.length}</span>
        <div
          onClick={() => setFlipped(!flipped)}
          className="mt-6 w-full min-h-[220px] bg-gradient-to-br from-indigo-500 to-purple-700 text-white p-8 rounded-2xl shadow-xl flex items-center justify-center cursor-pointer transition-transform hover:scale-[1.02]"
        >
          <div className="text-lg font-bold">
            {flipped ? card.back : card.front}
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-3">Tap card to flip answer</p>
      </div>

      <div className="flex gap-4 w-full">
        <button
          onClick={() => { setCardIdx(Math.max(0, cardIdx - 1)); setFlipped(false); }}
          disabled={cardIdx === 0}
          className="flex-1 py-2.5 bg-slate-200 hover:bg-slate-300 disabled:opacity-40 rounded-xl text-xs font-bold transition-colors"
        >
          Previous
        </button>
        <button
          onClick={() => { setCardIdx(Math.min(cards.length - 1, cardIdx + 1)); setFlipped(false); }}
          disabled={cardIdx === cards.length - 1}
          className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 rounded-xl text-xs font-bold transition-colors"
        >
          Next Card
        </button>
      </div>
    </div>
  );
}

/* ============ VIDEOS TOOL ============ */
function VideosTool({ book, selectedChapter }: any) {
  const vids = selectedChapter?.youtubeVideos || [];

  return (
    <div className="p-6 overflow-y-auto h-full space-y-4">
      <h4 className="font-bold text-slate-900 text-sm">Recommended Video Tutorials</h4>
      {vids.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <Play className="w-12 h-12 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No video lectures added yet for this chapter.</p>
        </div>
      ) : (
        vids.map((v: any) => (
          <div key={v.id} className="p-3 bg-slate-100 rounded-xl flex gap-3 items-center hover:bg-slate-200 transition-colors">
            <div className="w-20 h-14 bg-slate-800 rounded-lg shrink-0 flex items-center justify-center text-white">
              <Play className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-bold text-xs text-slate-900">{v.title}</h5>
              <p className="text-[11px] text-slate-500">{v.channel} • {v.duration}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
