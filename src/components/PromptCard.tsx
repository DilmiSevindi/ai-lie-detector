"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles, Clock } from "lucide-react";

interface PromptCardProps {
  round: number;
  totalRounds: number;
  question: string;
  isSubmitting: boolean;
  onSubmit: (answer: string) => void;
}

export default function PromptCard({
  round,
  totalRounds,
  question,
  isSubmitting,
  onSubmit,
}: PromptCardProps) {
  const [answer, setAnswer] = useState("");
  const [timeLeft, setTimeLeft] = useState(35);

  useEffect(() => {
    if (isSubmitting) return;
    if (timeLeft <= 0) {
      onSubmit(answer.trim() || "honestly i plead the fifth on this one");
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isSubmitting, answer, onSubmit]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || isSubmitting) return;
    onSubmit(answer.trim());
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl"
    >
      {/* Top Bar: Round Badge & Countdown */}
      <div className="mb-6 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          Round {round} of {totalRounds}
        </span>

        <div
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-mono font-bold transition-colors ${
            timeLeft <= 10
              ? "bg-rose-500/20 text-rose-400 animate-pulse"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>{timeLeft}s</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <motion.div
          className={`h-full rounded-full ${
            timeLeft <= 10
              ? "bg-gradient-to-r from-rose-500 to-orange-500"
              : "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
          }`}
          initial={{ width: "100%" }}
          animate={{ width: `${(timeLeft / 35) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Prompt Question */}
      <h2 className="mb-6 text-xl sm:text-2xl font-bold leading-snug text-white">
        “{question}”
      </h2>

      {/* Input Form */}
      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            rows={3}
            maxLength={140}
            disabled={isSubmitting}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write a funny, human answer (or sound slightly robotic to trick others)..."
            className="w-full resize-none rounded-2xl border border-slate-700/80 bg-slate-950/80 p-4 text-base text-slate-100 placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60"
          />
          <span className="absolute bottom-3 right-3 text-xs font-mono text-slate-500">
            {answer.length}/140
          </span>
        </div>

        <button
          type="submit"
          disabled={!answer.trim() || isSubmitting}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              <span>Gemini AI is crafting a lie...</span>
            </>
          ) : (
            <>
              <span>Lock In Answer</span>
              <Send className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}