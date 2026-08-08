import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateResponse(prompt: string, context?: string): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const systemPrompt = `You are an expert Ethiopian educational AI tutor. You help students understand their curriculum based on Ethiopian Ministry of Education textbooks.
Respond in a friendly, encouraging tone. Use both English and Amharic where appropriate.
If the student asks in Amharic, respond primarily in Amharic with English translations for key terms.

Context: ${context || "General Ethiopian curriculum support"}

Student question: ${prompt}`;
  const result = await model.generateContent(systemPrompt);
  return result.response.text();
}

export async function generateQuiz(chapterContent: string, numQuestions: number = 5): Promise<any[]> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `Generate ${numQuestions} multiple choice quiz questions based on this Ethiopian textbook chapter content:

${chapterContent}

Return ONLY a JSON array in this exact format (no markdown, no explanation):
[
  {
    "question": "question text",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": 0,
    "explanation": "why this is correct"
  }
]`;
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleanJson = text.replace(/```json?/g, "").replace(/```/g, "").trim();
  return JSON.parse(cleanJson);
}

export async function generateSummary(chapterContent: string): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `Summarize this Ethiopian textbook chapter in a student-friendly way. Include:
1. Key concepts (bullet points)
2. Important definitions
3. Study tips
4. Common exam questions to watch for

Content: ${chapterContent}

Provide the summary in both English and Amharic.`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function generateFlashcards(chapterContent: string, numCards: number = 10): Promise<any[]> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `Create ${numCards} flashcards for studying this Ethiopian textbook chapter.
Return ONLY a JSON array in this exact format:
[
  {
    "front": "term or question",
    "back": "definition or answer"
  }
]

Content: ${chapterContent}`;
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleanJson = text.replace(/```json?/g, "").replace(/```/g, "").trim();
  return JSON.parse(cleanJson);
}
