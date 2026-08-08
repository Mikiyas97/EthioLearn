import { NextResponse } from "next/server";
import { generateQuiz } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { chapter, content } = await req.json();
    const quizzes = await generateQuiz(content, 5);
    return NextResponse.json({ quizzes });
  } catch (error) {
    console.error("Quiz API error:", error);
    return NextResponse.json({ error: "Failed to generate quiz" }, { status: 500 });
  }
}
