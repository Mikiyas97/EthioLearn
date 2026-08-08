import { NextResponse } from "next/server";
import { generateResponse } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { message, context } = await req.json();
    const response = await generateResponse(message, context);
    return NextResponse.json({ response });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 });
  }
}
