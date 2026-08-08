import { NextResponse } from "next/server";
import { generateSummary } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { chapter, content } = await req.json();
    const summary = await generateSummary(content);
    return NextResponse.json({ summary });
  } catch (error) {
    console.error("Summarize API error:", error);
    return NextResponse.json({ error: "Failed to generate summary" }, { status: 500 });
  }
}
