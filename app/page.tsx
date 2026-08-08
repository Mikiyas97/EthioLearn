"use client";

import { motion } from "framer-motion";
import { BookOpen, Brain, GraduationCap, Sparkles, TrendingUp, Users, ArrowRight, Play, Star, ChevronDown } from "lucide-react";
import Link from "next/link";

const features = [
  { icon: BookOpen, title: "Official Textbooks", titleAm: "የመንግስት መጽሐፍት", desc: "All Ethiopian Ministry of Education textbooks for Grades 9-12 in one place" },
  { icon: Brain, title: "AI Tutor", titleAm: "የAI አስተማሪ", desc: "Get instant explanations, summaries, and answers to your questions 24/7" },
  { icon: Sparkles, title: "Smart Quizzes", titleAm: "የሙከራ ፈተናዎች", desc: "AI-generated practice questions and mock exams with instant feedback" },
  { icon: TrendingUp, title: "Track Progress", titleAm: "እድገትን መከታተል", desc: "Monitor your study streaks, quiz scores, and learning analytics" },
  { icon: Users, title: "Bilingual Support", titleAm: "የሁለት ቋንቋ ድጋፍ", desc: "Learn in both English and Amharic with seamless language switching" },
  { icon: GraduationCap, title: "Exam Ready", titleAm: "ለፈተና ዝግጁ", desc: "Flashcards, revision tools, and recommended videos for every chapter" },
];

const stats = [
  { value: "50+", label: "Textbooks", labelAm: "መጽሐፍት" },
  { value: "10+", label: "Subjects", labelAm: "የትምህርት ክፍሎች" },
  { value: "4", label: "Grade Levels", labelAm: "የትምህርት ደረጃዎች" },
  { value: "∞", label: "AI Questions", labelAm: "የAI ጥያቄዎች" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-slate-900">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-ethiopia-green/20 via-transparent to-transparent" />
          <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-ethiopia-blue/20 via-transparent to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-ethiopia-yellow/5 rounded-full blur-3xl" />
          {[...Array(6)].map((_, i) => (
            <motion.div key={i} className="absolute w-2 h-2 bg-ethiopia-yellow/30 rounded-full"
              style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%` }}
              animate={{ y: [0, -30, 0], opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: "easeInOut" }} />
          ))}
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-ethiopia-yellow text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" />
            <span>🇪🇹 Ethiopia's First AI-Powered Learning Platform</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Learn Smarter with{" "}
            <span className="bg-gradient-to-r from-ethiopia-green via-ethiopia-yellow to-ethiopia-red bg-clip-text text-transparent">AI</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-slate-300 mb-4 max-w-3xl mx-auto">Digitalizing Ethiopia's Education System</motion.p>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto font-amharic">
            የኢትዮጵያ የትምህርት ስርዓትን ዲጂታል በማድረግ ላይ — ከሰው ሰራሽ አዕምሮ ጋር
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Link href="/explore"
              className="group flex items-center gap-3 px-8 py-4 bg-ethiopia-green hover:bg-ethiopia-green/90 text-white rounded-xl font-semibold text-lg transition-all shadow-lg shadow-ethiopia-green/25">
              <BookOpen className="w-5 h-5" />Explore Books
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="flex items-center gap-3 px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold text-lg transition-all border border-white/20">
              <Play className="w-5 h-5" />Watch Demo
            </button>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400">{stat.label}</div>
                <div className="text-xs text-slate-500 font-amharic">{stat.labelAm}</div>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <ChevronDown className="w-6 h-6 text-slate-500" />
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Everything You Need to Excel</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">A complete learning ecosystem designed specifically for Ethiopian students</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="group p-8 rounded-2xl bg-slate-50 hover:bg-white border border-slate-100 hover:border-ethiopia-green/30 transition-all hover:shadow-xl">
                <div className="w-14 h-14 rounded-xl bg-ethiopia-green/10 flex items-center justify-center mb-6 group-hover:bg-ethiopia-green group-hover:text-white transition-colors">
                  <feature.icon className="w-7 h-7 text-ethiopia-green group-hover:text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">{feature.title}</h3>
                <p className="text-sm text-ethiopia-red font-amharic mb-3">{feature.titleAm}</p>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-slate-400 text-lg">Three simple steps to smarter learning</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Choose Your Book", titleAm: "መጽሐፍ ይምረጡ", desc: "Browse all official Ethiopian textbooks by grade and subject" },
              { step: "02", title: "Read & Ask AI", titleAm: "ያንብቡ እና AIን ይጠይቁ", desc: "Read the PDF and ask the AI tutor anything you don't understand" },
              { step: "03", title: "Practice & Track", titleAm: "ይለማመዱ እና ይከታተሉ", desc: "Take quizzes, use flashcards, and watch your progress grow" },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }}
                className="relative">
                <div className="text-6xl font-bold text-white/5 absolute -top-4 -left-2">{item.step}</div>
                <div className="relative pt-8">
                  <div className="w-12 h-12 rounded-full bg-ethiopia-yellow text-slate-900 flex items-center justify-center font-bold text-lg mb-6">{item.step}</div>
                  <h3 className="text-xl font-bold mb-1">{item.title}</h3>
                  <p className="text-sm text-ethiopia-yellow font-amharic mb-3">{item.titleAm}</p>
                  <p className="text-slate-400">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-to-br from-ethiopia-green/5 via-ethiopia-yellow/5 to-ethiopia-red/5">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="p-12 rounded-3xl bg-white shadow-2xl border border-slate-100">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Ready to Transform Your Learning?</h2>
            <p className="text-lg text-slate-600 mb-2">Join thousands of Ethiopian students already using AI to study smarter.</p>
            <p className="text-ethiopia-red font-amharic mb-8">ከሺህዎች የሚቆጥሩ የኢትዮጵያ ተማሪዎች ጋር ይቀላቀሉ</p>
            <Link href="/explore"
              className="inline-flex items-center gap-3 px-8 py-4 bg-ethiopia-green hover:bg-ethiopia-green/90 text-white rounded-xl font-semibold text-lg transition-all shadow-lg">
              <Star className="w-5 h-5" />Start Learning Now<ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg ethiopia-gradient flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-lg">EthioLearn</div>
                <div className="text-xs font-amharic">ኢትዮሊርን</div>
              </div>
            </div>
            <div className="text-sm">© 2024 EthioLearn. Empowering Ethiopian Students with AI.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
