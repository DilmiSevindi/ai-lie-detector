"use client";

import { motion } from "framer-motion";
import { Bot, User, Cpu, Trophy, ArrowRight, Sparkles } from "lucide-react";
import { PlayerResponse } from "@/types/game";

interface ScoreboardRevealProps {
  responses: PlayerResponse[];
  selectedResponseId: string | null;
  roundPoints: number;
  totalScore: number;
  isLastRound: boolean;
  onNextRound: () => void;
}

export default function ScoreboardReveal({
  responses,
  selectedResponseId,
  roundPoints,
  totalScore,
  isLastRound,
  onNextRound,
}: ScoreboardRevealProps) {
  const votedItem = responses.find((r) => r.id === selectedResponseId);
  const caughtAI = votedItem?.authorType === "ai";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-3xl space-y-6"
    >
      {/* Verdict Banner */}
      <div
        className={`rounded-3xl border p-6 text-center shadow-2xl backdrop-blur-xl ${
          caughtAI
            ? "border-emerald-500/40 bg-emerald-950/30"
            : "border-rose-500/40 bg-rose-950/30"
        }`}
      >
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-slate-950/60 px-4 py-1 text-xs font-bold uppercase tracking-wider text-white">
          <Trophy className="h-3.5 w-3.5 text-amber-400" />
          +{roundPoints} PTS THIS ROUND • TOTAL: {totalScore}
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          {caughtAI
            ? "Busted! You Caught Gemini AI."
            : "Fooled! Gemini Blended Right In."}
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          {caughtAI
            ? "Sharp instincts—you spotted the machine behind the humor."
            : "The AI outsmarted you this round. Check the breakdown below."}
        </p>
      </div>

      {/* Revealed Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {responses.map((item, idx) => {
          const isAI = item.authorType === "ai";
          const isHuman = item.authorType === "human";
          const isYourPick = item.id === selectedResponseId;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`relative rounded-3xl border p-6 ${
                isAI
                  ? "border-pink-500 bg-gradient-to-br from-pink-950/50 to-slate-900 shadow-lg shadow-pink-500/15"
                  : isHuman
                  ? "border-indigo-500/50 bg-slate-900/90"
                  : "border-slate-800 bg-slate-900/70"
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    isAI
                      ? "bg-pink-500 text-white"
                      : isHuman
                      ? "bg-indigo-500/20 text-indigo-300"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {isAI ? (
                    <Bot className="h-3.5 w-3.5" />
                  ) : isHuman ? (
                    <User className="h-3.5 w-3.5" />
                  ) : (
                    <Cpu className="h-3.5 w-3.5" />
                  )}
                  {item.authorName}
                </span>

                <div className="flex items-center gap-1.5">
                  {isYourPick && (
                    <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      Your Vote
                    </span>
                  )}
                  {item.votes > 0 && (
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-mono text-slate-300">
                      {item.votes} {item.votes === 1 ? "vote" : "votes"}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-base font-medium leading-relaxed text-slate-100">
                “{item.text}”
              </p>

              {isHuman && item.votes > 0 && (
                <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  +{item.votes * 50} decoy bonus! Bots thought you were the AI.
                </p>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Next Round CTA */}
      <button
        onClick={onNextRound}
        className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-base font-bold text-slate-950 shadow-xl transition hover:bg-slate-100 active:scale-[0.99]"
      >
        <span>{isLastRound ? "See Final Detective Rank" : "Next Round"}</span>
        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      </button>
    </motion.div>
  );
}