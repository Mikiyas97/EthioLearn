import { create } from "zustand";
import { StudyProgress } from "@/types";

interface ProgressStore {
  progress: Record<string, StudyProgress>;
  updateProgress: (bookId: string, updates: Partial<StudyProgress>) => void;
  getStreak: () => number;
  getTotalStudyTime: () => number;
}

export const useProgress = create<ProgressStore>((set, get) => ({
  progress: {},
  updateProgress: (bookId, updates) =>
    set((state) => ({
      progress: {
        ...state.progress,
        [bookId]: {
          ...state.progress[bookId],
          bookId,
          chaptersCompleted: state.progress[bookId]?.chaptersCompleted || [],
          quizzesTaken: state.progress[bookId]?.quizzesTaken || 0,
          quizzesPassed: state.progress[bookId]?.quizzesPassed || 0,
          totalStudyTime: state.progress[bookId]?.totalStudyTime || 0,
          lastStudied: new Date(),
          streak: state.progress[bookId]?.streak || 1,
          ...updates,
        },
      },
    })),
  getStreak: () => {
    const values = Object.values(get().progress);
    return values.length > 0 ? Math.max(...values.map((v) => v.streak)) : 0;
  },
  getTotalStudyTime: () => {
    return Object.values(get().progress).reduce((sum, p) => sum + p.totalStudyTime, 0);
  },
}));
