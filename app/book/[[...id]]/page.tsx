"use client";

import { useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, BookOpen, FileText, HelpCircle, Layers, Play,
  ChevronLeft, ChevronRight, Send, Sparkles, X, RotateCcw,
  CheckCircle2, XCircle, Lightbulb, Menu, Maximize2, Minimize2,
  Brain, Zap, BarChart3, Flame, Award, Volume2, Copy,
  ThumbsUp, ThumbsDown, Search,
} from "lucide-react";
import Link from "next/link";
import { getBookById, mockFlashcards } from "@/lib/data";
import { resolvePdfUrl } from "@/lib/utils";
import { ChatMessage, Chapter, Quiz, Flashcard } from "@/types";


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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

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

  return (
    <div className="h-screen flex flex-col bg-slate-100">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/explore" className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors">
            <ChevronLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </Link>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <h1 className="font-bold text-slate-900">{book.title}</h1>
            <p className="text-xs text-ethiopia-red font-amharic">{book.titleAm}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100">
            <BarChart3 className="w-4 h-4 text-ethiopia-green" />
            <span className="text-sm font-medium text-slate-700">Page {currentPage} of {book.totalPages}</span>
          </div>
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-orange-50 border border-orange-100">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-medium text-orange-700">5 day streak</span>
          </div>
          <button onClick={() => setIsFullscreen(!isFullscreen)} className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors">
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* PDF Viewer Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-4xl mx-auto">
              <PDFViewer book={book} currentPage={currentPage} setCurrentPage={setCurrentPage} selectedChapter={selectedChapter} />
            </div>
          </div>

          {/* Bottom Navigation */}
          <div className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
            <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage <= 1}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft className="w-4 h-4" />Previous
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">Page</span>
              <input type="number" value={currentPage}
                onChange={(e) => setCurrentPage(Math.max(1, Math.min(book.totalPages, Number(e.target.value))))}
                className="w-16 text-center px-2 py-1 rounded border border-slate-200 text-sm" />
              <span className="text-sm text-slate-400">of {book.totalPages}</span>
            </div>
            <button onClick={() => setCurrentPage(Math.min(book.totalPages, currentPage + 1))} disabled={currentPage >= book.totalPages}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              Next<ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dedicated AI Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 420, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="shrink-0 border-l border-slate-200 bg-white flex flex-col overflow-hidden"
            >
              {/* Sidebar Header */}
              <div className="bg-slate-900 text-white p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ethiopia-green to-ethiopia-blue flex items-center justify-center">
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold">AI Study Assistant</h3>
                    <p className="text-xs text-slate-400 font-amharic">የAI የትምህርት ረዳት</p>
                  </div>
                </div>

                {/* Tool Tabs */}
                <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
                  {tools.map((tool) => (
                    <button key={tool.id} onClick={() => setActiveTool(tool.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                        activeTool === tool.id ? "bg-ethiopia-yellow text-slate-900" : "bg-white/10 text-slate-300 hover:bg-white/20"
                      }`}>
                      <tool.icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{tool.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tool Content */}
              <div className="flex-1 overflow-hidden">
                <AnimatePresence mode="wait">
                  {activeTool === "chat" && <ChatTool key="chat" book={book} selectedChapter={selectedChapter} />}
                  {activeTool === "summary" && <SummaryTool key="summary" book={book} selectedChapter={selectedChapter} />}
                  {activeTool === "quiz" && <QuizTool key="quiz" book={book} selectedChapter={selectedChapter} />}
                  {activeTool === "flashcards" && <FlashcardsTool key="flashcards" book={book} selectedChapter={selectedChapter} />}
                  {activeTool === "videos" && <VideosTool key="videos" book={book} selectedChapter={selectedChapter} />}
                </AnimatePresence>
              </div>

              {/* Chapter Quick Nav */}
              <div className="border-t border-slate-200 p-4 bg-slate-50">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Chapters / ምዕራፎች</h4>
                <div className="space-y-1 max-h-40 overflow-y-auto scrollbar-thin">
                  {book.chapters.map((chapter) => (
                    <button key={chapter.id}
                      onClick={() => { setSelectedChapter(chapter); setCurrentPage(chapter.pageStart); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                        selectedChapter?.id === chapter.id ? "bg-ethiopia-blue text-white" : "hover:bg-slate-200 text-slate-700"
                      }`}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium truncate">{chapter.number}. {chapter.title}</span>
                        <span className="text-xs opacity-70">p.{chapter.pageStart}</span>
                      </div>
                      <p className={`text-xs ${selectedChapter?.id === chapter.id ? "text-white/70" : "text-slate-500"} font-amharic truncate`}>{chapter.titleAm}</p>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ============ PDF VIEWER COMPONENT ============ */
function PDFViewer({ book, currentPage, setCurrentPage, selectedChapter }: any) {
  const [viewMode, setViewMode] = useState<"pdf" | "text">("pdf");
  const fullPdfUrl = resolvePdfUrl(book.pdfUrl);

  const pageContent = selectedChapter
    ? `Chapter ${selectedChapter.number}: ${selectedChapter.title}\n\nReading ${book.title} (Page ${currentPage}).\n\nThe sidebar AI is fully functional and ready to answer any questions or explain topics from this chapter.`
    : `Page ${currentPage} of ${book.title}\n\nSelect a chapter from the sidebar to jump to specific content, or navigate using the controls below.`;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-ethiopia-green" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-800">{book.title}</span>
              {selectedChapter && (
                <span className="text-xs px-2 py-0.5 rounded bg-ethiopia-green/10 text-ethiopia-green font-semibold">
                  Ch {selectedChapter.number}: {selectedChapter.title}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-mono">{book.pdfUrl.replace('/books/', '')}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={fullPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold shadow-sm transition-all"
            title="Open raw PDF in new browser tab"
          >
            <span>Open PDF</span>
          </a>

          <div className="flex bg-slate-200 p-0.5 rounded-lg text-xs font-medium">
            <button
              onClick={() => setViewMode("pdf")}
              className={`px-3 py-1 rounded-md transition-all ${
                viewMode === "pdf" ? "bg-white text-slate-900 shadow-sm font-bold" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              PDF View
            </button>
            <button
              onClick={() => setViewMode("text")}
              className={`px-3 py-1 rounded-md transition-all ${
                viewMode === "text" ? "bg-white text-slate-900 shadow-sm font-bold" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Text Outline
            </button>
          </div>

          <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-md border border-slate-200">
            Page {currentPage} / {book.totalPages}
          </span>
        </div>
      </div>

      <div className="flex-1 min-h-[650px] relative bg-slate-900/5">
        {viewMode === "pdf" ? (
          <iframe
            src={`${fullPdfUrl}#page=${currentPage}&toolbar=1&navpanes=1`}
            className="w-full h-full min-h-[680px] border-0"
            title={book.title}
          />
        ) : (
          <div className="p-8 min-h-[600px] bg-white">
            {selectedChapter && (
              <div className="mb-6 pb-4 border-b border-slate-100">
                <h2 className="text-2xl font-bold text-slate-900">
                  Chapter {selectedChapter.number}: {selectedChapter.title}
                </h2>
                <p className="text-ethiopia-red font-amharic mt-1">{selectedChapter.titleAm}</p>
              </div>
            )}
            <div className="prose prose-slate max-w-none">
              <div className="whitespace-pre-wrap text-slate-700 leading-relaxed">{pageContent}</div>
              <div className="mt-8 space-y-4">
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="h-4 bg-slate-100 rounded w-[95%]" />
                <div className="h-4 bg-slate-100 rounded w-[90%]" />
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="h-4 bg-slate-100 rounded w-[85%]" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============ CHAT TOOL ============ */
function ChatTool({ book, selectedChapter }: any) {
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

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg: ChatMessage = { role: "user", text: input, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, context: `Book: ${book.title}, Chapter: ${selectedChapter?.title || "General"}` }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "model", text: data.response || "I'm here to help! Could you rephrase your question?", timestamp: new Date() }]);
    } catch {
      setMessages((prev) => [...prev, { role: "model", text: "Sorry, I encountered an error. Please try again.", timestamp: new Date() }]);
    } finally { setIsLoading(false); }
  };

  const quickQuestions = ["Explain this chapter simply", "What are the key formulas?", "Give me practice problems", "Explain in Amharic"];

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[90%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === "user" ? "bg-ethiopia-blue text-white rounded-br-sm" : "bg-slate-100 text-slate-800 rounded-bl-sm"
            }`}>
              <div className="whitespace-pre-wrap">{msg.text}</div>
              {msg.role === "model" && (
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-200/50">
                  <button className="p-1 hover:bg-slate-200 rounded transition-colors"><Copy className="w-3 h-3 text-slate-400" /></button>
                  <button className="p-1 hover:bg-slate-200 rounded transition-colors"><Volume2 className="w-3 h-3 text-slate-400" /></button>
                  <button className="p-1 hover:bg-slate-200 rounded transition-colors"><ThumbsUp className="w-3 h-3 text-slate-400" /></button>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {messages.length < 3 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-slate-500 mb-2">Quick questions:</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q, i) => (
              <button key={i} onClick={() => setInput(q)}
                className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-ethiopia-blue/10 hover:text-ethiopia-blue text-xs text-slate-600 transition-colors border border-slate-200">{q}</button>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-slate-200 bg-white">
        <div className="flex gap-2">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask anything about this book..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:border-ethiopia-blue focus:ring-2 focus:ring-ethiopia-blue/20 outline-none text-sm" />
          <button onClick={sendMessage} disabled={isLoading || !input.trim()}
            className="px-4 py-2.5 bg-ethiopia-blue hover:bg-ethiopia-blue/90 disabled:opacity-50 text-white rounded-xl transition-colors">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ SUMMARY TOOL ============ */
function SummaryTool({ book, selectedChapter }: any) {
  const [summary, setSummary] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const generateSummary = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapter: selectedChapter?.title || book.title, content: `Chapter content for ${selectedChapter?.title}` }),
      });
      const data = await res.json();
      setSummary(data.summary || "Summary generated successfully!");
    } catch { setSummary("Failed to generate summary. Please try again."); }
    finally { setIsLoading(false); }
  };

  return (
    <div className="h-full overflow-y-auto p-4 scrollbar-thin">
      <div className="mb-4">
        <button onClick={generateSummary} disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-ethiopia-green hover:bg-ethiopia-green/90 text-white rounded-xl font-medium transition-colors disabled:opacity-50">
          <Sparkles className="w-4 h-4" />{isLoading ? "Generating..." : "Generate Chapter Summary"}
        </button>
      </div>
      {summary && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-5 h-5 text-ethiopia-yellow" />
            <h4 className="font-semibold text-slate-900">AI Summary</h4>
          </div>
          <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{summary}</div>
        </motion.div>
      )}
      {!summary && !isLoading && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Click the button above to get an AI-generated summary of {selectedChapter ? `Chapter ${selectedChapter.number}` : "this book"}</p>
        </div>
      )}
    </div>
  );
}

/* ============ QUIZ TOOL ============ */
function QuizTool({ book, selectedChapter }: any) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const generateQuiz = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapter: selectedChapter?.title || book.title, content: "Generate quiz questions" }),
      });
      const data = await res.json();
      setQuizzes(data.quizzes || []);
      setCurrentQ(0); setScore(0); setShowResult(false); setSelectedAnswer(null);
    } catch {
      setQuizzes([
        { id: "q1", question: "What is the primary focus of this chapter?", options: ["Theory only", "Practice problems", "Both theory and application", "History"], correctAnswer: 2, explanation: "This chapter covers both theoretical concepts and practical applications.", chapterId: selectedChapter?.id || "" },
        { id: "q2", question: "Which formula is most important in this section?", options: ["E = mc²", "F = ma", "a² + b² = c²", "Depends on context"], correctAnswer: 3, explanation: "The important formula depends on the specific context of the problem.", chapterId: selectedChapter?.id || "" },
      ]);
    } finally { setIsLoading(false); }
  };

  const handleAnswer = (idx: number) => {
    if (showResult) return;
    setSelectedAnswer(idx);
    setShowResult(true);
    if (idx === quizzes[currentQ].correctAnswer) setScore((s) => s + 1);
  };

  const nextQuestion = () => {
    if (currentQ < quizzes.length - 1) { setCurrentQ((c) => c + 1); setSelectedAnswer(null); setShowResult(false); }
  };

  const resetQuiz = () => { setQuizzes([]); setCurrentQ(0); setScore(0); setShowResult(false); setSelectedAnswer(null); };

  if (quizzes.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6">
        <HelpCircle className="w-12 h-12 text-slate-300 mb-4" />
        <p className="text-slate-600 font-medium mb-1">Ready to test your knowledge?</p>
        <p className="text-sm text-slate-400 mb-6 text-center">AI will generate personalized quiz questions based on {selectedChapter ? `Chapter ${selectedChapter.number}` : "this book"}</p>
        <button onClick={generateQuiz} disabled={isLoading}
          className="flex items-center gap-2 px-6 py-3 bg-ethiopia-blue hover:bg-ethiopia-blue/90 text-white rounded-xl font-medium transition-colors disabled:opacity-50">
          <Zap className="w-4 h-4" />{isLoading ? "Generating..." : "Start Quiz"}
        </button>
      </div>
    );
  }

  const quiz = quizzes[currentQ];
  const isCorrect = selectedAnswer === quiz.correctAnswer;
  const isFinished = currentQ === quizzes.length - 1 && showResult;

  return (
    <div className="h-full overflow-y-auto p-4 scrollbar-thin">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-slate-500">Question {currentQ + 1} of {quizzes.length}</span>
        <span className="text-sm font-medium text-ethiopia-green">Score: {score}/{quizzes.length}</span>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full mb-6">
        <div className="h-full bg-ethiopia-green rounded-full transition-all" style={{ width: `${((currentQ + 1) / quizzes.length) * 100}%` }} />
      </div>

      {isFinished ? (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
          <Award className="w-16 h-16 text-ethiopia-yellow mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Quiz Complete!</h3>
          <p className="text-lg text-slate-600 mb-2">You scored {score} out of {quizzes.length}</p>
          <p className="text-ethiopia-red font-amharic mb-6">{score === quizzes.length ? "በጣም ጥሩ!" : "ቀጥል በማለት!"}</p>
          <button onClick={resetQuiz}
            className="flex items-center gap-2 px-6 py-3 bg-ethiopia-green text-white rounded-xl font-medium mx-auto hover:bg-ethiopia-green/90 transition-colors">
            <RotateCcw className="w-4 h-4" />Try Again
          </button>
        </motion.div>
      ) : (
        <>
          <h4 className="text-lg font-semibold text-slate-900 mb-4">{quiz.question}</h4>
          <div className="space-y-2 mb-4">
            {quiz.options.map((opt: string, i: number) => (
              <button key={i} onClick={() => handleAnswer(i)} disabled={showResult}
                className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                  showResult
                    ? i === quiz.correctAnswer ? "border-green-500 bg-green-50" : i === selectedAnswer ? "border-red-500 bg-red-50" : "border-slate-200"
                    : selectedAnswer === i ? "border-ethiopia-blue bg-ethiopia-blue/5" : "border-slate-200 hover:border-ethiopia-blue/50"
                }`}>
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600 shrink-0">{String.fromCharCode(65 + i)}</span>
                  <span className="text-sm">{opt}</span>
                  {showResult && i === quiz.correctAnswer && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto shrink-0" />}
                  {showResult && i === selectedAnswer && i !== quiz.correctAnswer && <XCircle className="w-5 h-5 text-red-500 ml-auto shrink-0" />}
                </div>
              </button>
            ))}
          </div>
          {showResult && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl mb-4 ${isCorrect ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}>
              <p className={`text-sm font-medium mb-1 ${isCorrect ? "text-green-800" : "text-red-800"}`}>{isCorrect ? "Correct!" : "Incorrect"}</p>
              <p className="text-sm text-slate-600">{quiz.explanation}</p>
            </motion.div>
          )}
          {showResult && !isFinished && (
            <button onClick={nextQuestion}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-ethiopia-blue text-white rounded-xl font-medium hover:bg-ethiopia-blue/90 transition-colors">
              Next Question<ChevronRight className="w-4 h-4" />
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* ============ FLASHCARDS TOOL ============ */
function FlashcardsTool({ book, selectedChapter }: any) {
  const [cards, setCards] = useState<Flashcard[]>(mockFlashcards);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [studying, setStudying] = useState(0);

  const currentCard = cards[currentIdx];

  const nextCard = () => { setFlipped(false); setCurrentIdx((i) => (i + 1) % cards.length); };
  const markKnown = () => { setKnown((k) => k + 1); nextCard(); };
  const markStudying = () => { setStudying((s) => s + 1); nextCard(); };

  if (!currentCard) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <p className="text-slate-500">No flashcards available for this chapter.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-slate-500">Card {currentIdx + 1} of {cards.length}</span>
        <div className="flex gap-3 text-xs">
          <span className="text-green-600 font-medium">Known: {known}</span>
          <span className="text-orange-600 font-medium">Studying: {studying}</span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center mb-4">
        <motion.div className="w-full max-w-sm aspect-[4/3] cursor-pointer" onClick={() => setFlipped(!flipped)} whileTap={{ scale: 0.98 }}>
          <motion.div className="w-full h-full relative" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.4 }} style={{ transformStyle: "preserve-3d" }}>
            <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-ethiopia-blue to-ethiopia-green text-white rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-xl" style={{ backfaceVisibility: "hidden" }}>
              <Layers className="w-8 h-8 mb-4 opacity-60" />
              <p className="text-lg font-medium">{currentCard.front}</p>
              <p className="text-xs mt-4 opacity-60">Tap to flip</p>
            </div>
            <div className="absolute inset-0 backface-hidden bg-white border-2 border-ethiopia-green rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-xl" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
              <Lightbulb className="w-8 h-8 text-ethiopia-yellow mb-4" />
              <p className="text-lg font-medium text-slate-800">{currentCard.back}</p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div className="flex gap-3">
        <button onClick={markStudying}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-xl font-medium transition-colors">
          <X className="w-4 h-4" />Still Learning
        </button>
        <button onClick={markKnown}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-xl font-medium transition-colors">
          <CheckCircle2 className="w-4 h-4" />Got It
        </button>
      </div>
    </div>
  );
}

/* ============ VIDEOS TOOL ============ */
function VideosTool({ book, selectedChapter }: any) {
  const videos = selectedChapter?.youtubeVideos || [];

  if (videos.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6">
        <Play className="w-12 h-12 text-slate-300 mb-4" />
        <p className="text-slate-600 font-medium mb-1">No videos for this chapter yet</p>
        <p className="text-sm text-slate-400 text-center">Recommended YouTube videos will appear here based on the chapter content</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 scrollbar-thin">
      <h4 className="font-semibold text-slate-900 mb-4">Recommended Videos for {selectedChapter?.title}</h4>
      <div className="space-y-4">
        {videos.map((video: any) => (
          <div key={video.id} className="group bg-slate-50 rounded-xl overflow-hidden border border-slate-200 hover:border-ethiopia-red/30 transition-all cursor-pointer">
            <div className="relative aspect-video bg-slate-200">
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${video.thumbnail})` }} />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 text-slate-900 ml-1" />
                </div>
              </div>
              <span className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/70 text-white text-xs">{video.duration}</span>
            </div>
            <div className="p-3">
              <h5 className="font-medium text-sm text-slate-900 line-clamp-2">{video.title}</h5>
              <p className="text-xs text-slate-500 mt-1">{video.channel}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
