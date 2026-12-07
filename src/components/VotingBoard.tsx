"use client";

import { motion } from "framer-motion";
import { Bot, Fingerprint, CheckCircle2 } from "lucide-react";
import { PlayerResponse } from "@/types/game";

interface VotingBoardProps {
  question: string;
  responses: PlayerResponse[];
  onVote: (responseId: string) => void;
}

const SUSPECT_LABELS = ["Suspect A", "Suspect B", "Suspect C", "Suspect D"];

export default function VotingBoard({
  question,
  responses,
  onVote,
}: VotingBoardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl space-y-6"
    >
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 text-center shadow-xl backdrop-blur-xl">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-pink-300">
          <Bot className="h-3.5 w-3.5" />
          Interrogation Phase
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-white">“{question}”</h2>
        <p className="mt-1 text-sm text-slate-400">
          Spot the impostor. Click the response written by <span className="font-semibold text-pink-400">Gemini AI</span>.
        </p>
      </div>

      {/* Suspect Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {responses.map((item, idx) => {
          const isOwnAnswer = item.authorType === "human";

          return (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.08 }}
              disabled={isOwnAnswer}
              onClick={() => onVote(item.id)}
              className={`group relative flex flex-col justify-between rounded-3xl border p-6 text-left transition-all ${
                isOwnAnswer
                  ? "cursor-default border-indigo-500/40 bg-indigo-950/20"
                  : "border-slate-800 bg-slate-900/90 hover:-translate-y-1 hover:border-pink-500/60 hover:bg-slate-800/90 hover:shadow-xl hover:shadow-pink-500/10"
              }`}
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-slate-400 group-hover:text-pink-300">
                    <Fingerprint className="h-4 w-4 text-indigo-400 group-hover:text-pink-400" />
                    {SUSPECT_LABELS[idx] || `Suspect ${idx + 1}`}
                  </span>

                  {isOwnAnswer && (
                    <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
                      Your Answer
                    </span>
                  )}
                </div>

                <p className="text-base sm:text-lg font-medium leading-relaxed text-slate-100">
                  “{item.text}”
                </p>
              </div>

              {!isOwnAnswer && (
                <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors group-hover:text-pink-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Accuse as AI</span>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}