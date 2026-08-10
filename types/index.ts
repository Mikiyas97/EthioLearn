export interface Book {
  id: string;
  title: string;
  titleAm: string;
  grade: number;
  subject: string;
  subjectAm: string;
  coverImage: string;
  pdfUrl: string;
  totalPages: number;
  chapters: Chapter[];
  description: string;
  category: string;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  titleAm: string;
  pageStart: number;
  pageEnd: number;
  summary?: string;
  youtubeVideos: Video[];
}

export interface Video {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  channel: string;
}

export interface Quiz {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  chapterId: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  chapterId: string;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  timestamp: Date;
}

export interface StudyProgress {
  bookId: string;
  chaptersCompleted: string[];
  quizzesTaken: number;
  quizzesPassed: number;
  totalStudyTime: number;
  lastStudied: Date;
  streak: number;
}

export interface HighlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface PdfHighlight {
  id: string;
  bookId: string;
  pageNumber: number;
  text: string;
  color: string;
  colorName: "yellow" | "green" | "blue" | "pink";
  rects: HighlightRect[];
  createdAt: string;
}

