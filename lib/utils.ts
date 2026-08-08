import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getGradeLabel(grade: number): string {
  if (grade <= 8) return `Grade ${grade}`;
  if (grade === 9) return "Grade 9 (Freshman)";
  if (grade === 10) return "Grade 10 (Sophomore)";
  if (grade === 11) return "Grade 11 (Junior)";
  if (grade === 12) return "Grade 12 (Senior)";
  return `Grade ${grade}`;
}

export function getGradeLabelAm(grade: number): string {
  const labels: Record<number, string> = {
    9: "9ኛ ክፍል",
    10: "10ኛ ክፍል",
    11: "11ኛ ክፍል",
    12: "12ኛ ክፍል",
  };
  return labels[grade] || `የ${grade} ክፍል`;
}
