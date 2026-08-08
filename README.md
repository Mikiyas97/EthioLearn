# 🇪🇹 EthioLearn - AI-Powered Ethiopian E-Learning Platform

Digitalizing Ethiopia's Education System with AI-powered learning for Grades 9-12.

## Features

- 📚 **Official Textbooks** - All Ethiopian Ministry of Education books for Grades 9-12
- 🤖 **AI Tutor** - Ask questions and get instant explanations in English & Amharic
- 📝 **Smart Quizzes** - AI-generated practice questions with instant feedback
- 🎯 **Flashcards** - Interactive study cards for memorization
- 📺 **YouTube Videos** - Recommended videos per chapter
- 📊 **Progress Tracking** - Study streaks, analytics, and achievements
- 🌐 **Bilingual** - Full English and Amharic support

## Tech Stack

- **Next.js 14** - React framework with App Router
- **Tailwind CSS** - Utility-first styling
- **Supabase** - Storage for PDFs and database
- **Gemini AI** - Google's generative AI for tutoring
- **Framer Motion** - Smooth animations
- **Zustand** - State management

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and fill in your credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_gemini_api_key
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
  ├── page.tsx              # Landing page
  ├── explore/page.tsx      # Book listing with filters
  ├── book/[[...id]]/       # PDF viewer with AI sidebar
  ├── api/                  # API routes for AI features
  └── layout.tsx            # Root layout
components/
  ├── navbar.tsx            # Navigation bar
lib/
  ├── data.ts               # Mock Ethiopian curriculum data
  ├── gemini.ts             # Gemini AI integration
  └── supabase.ts           # Supabase client
hooks/
  └── use-progress.ts       # Study progress store
types/
  └── index.ts              # TypeScript types
```

## Ethiopian Curriculum Data

The platform includes mock data for:
- Grades 9-12 textbooks
- Mathematics, Physics, Chemistry, Biology, English, Amharic, History, Geography, Civics, ICT
- Chapter summaries, quizzes, and flashcards

## License

MIT License - Built for Ethiopian students 🎓
