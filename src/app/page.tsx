"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  ArrowRight,
  User,
  Flame,
  Eye,
} from "lucide-react";

interface CardOption {
  id: string;
  text: string;
  isAI: boolean;
  label: string;
}

const TOTAL_ROUNDS = 5;
const OPTION_BADGES = ["අ", "ආ", "ඇ"];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function HomePage() {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [askedQuestions, setAskedQuestions] = useState<string[]>([]);
  const [options, setOptions] = useState<CardOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const loadRound = useCallback(async (history: string[]) => {
    setLoading(true);
    setPickedId(null);

    try {
      const res = await fetch("/api/generate-lie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ previousQuestions: history }),
      });
      const data = await res.json();

      if (!res.ok || !data.question || !data.aiAnswer || !data.humanAnswers) {
        alert(`API Error: ${data.error || "Check your terminal console and .env.local"}`);
        setStarted(false);
        return;
      }

      setCurrentQuestion(data.question);
      setAskedQuestions((prev) => [...prev, data.question]);

      const cards: CardOption[] = shuffle([
        {
          id: "ai-card",
          text: data.aiAnswer,
          isAI: true,
          label: "Gemini AI (රොබෝ බොරුව)",
        },
        {
          id: "human-1",
          text: data.humanAnswers[0],
          isAI: false,
          label: "සැබෑ ශ්‍රී ලාංකිකයෙක්",
        },
        {
          id: "human-2",
          text: data.humanAnswers[1],
          isAI: false,
          label: "සැබෑ ශ්‍රී ලාංකිකයෙක්",
        },
      ]);

      setOptions(cards);
    } finally {
      setLoading(false);
    }
  }, []);

  const startGame = () => {
    setRound(1);
    setScore(0);
    setAskedQuestions([]);
    setFinished(false);
    setStarted(true);
    loadRound([]);
  };

  const handlePick = (option: CardOption) => {
    if (pickedId) return;
    setPickedId(option.id);
    if (option.isAI) {
      setScore((prev) => prev + 100);
    }
  };

  const handleNext = () => {
    if (round >= TOTAL_ROUNDS) {
      setFinished(true);
    } else {
      const nextRound = round + 1;
      setRound(nextRound);
      loadRound([...askedQuestions, currentQuestion]);
    }
  };

  const guessedRight = options.find((o) => o.id === pickedId)?.isAI;

  const getRankMessage = (pts: number) => {
    if (pts >= 400) return "සුපිරි! ඔයාව නම් කිසිම AI එකකට රවට්ටන්න බෑ! 👑";
    if (pts >= 200) return "නියමයි! තව පොඩ්ඩක් පුරුදු වුණාම AI බොරු නිකන්ම අල්ලන්න පුළුවන් 😎";
    return "අයියෝ! Gemini AI එක ඔයාව හොඳටම රැවැට්ටුවා නේද? 😂";
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-start sm:justify-center overflow-hidden bg-[#0c0a1d] px-4 py-6 sm:py-10 text-amber-50">
      {/* Vibrant Sri Lankan Festival Glows */}
      <div className="pointer-events-none absolute -top-28 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-amber-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 left-6 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/2 right-4 h-72 w-72 rounded-full bg-teal-500/15 blur-[110px]" />

      <div className="relative z-10 w-full max-w-xl">
        {/* Top Bar */}
        <div className="mb-6 flex items-center justify-between gap-2 rounded-2xl border border-amber-400/20 bg-[#171332]/80 px-3 py-2.5 sm:px-4 sm:py-3 shadow-lg backdrop-blur-md">
          <button
            onClick={() => setStarted(false)}
            className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-amber-300 whitespace-nowrap transition hover:text-amber-200"
          >
            <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-pink-600 text-slate-950 shadow">
              <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span>AI බොරු අල්ලන්නා</span>
          </button>

          {started && !finished && (
            <div className="flex items-center gap-1.5 sm:gap-3 text-xs sm:text-sm font-bold whitespace-nowrap">
              <span className="rounded-lg bg-white/5 px-2 py-1 text-amber-200/80">
                වටය {round}/{TOTAL_ROUNDS}
              </span>
              <span className="flex items-center gap-1 rounded-lg border border-amber-400/30 bg-gradient-to-r from-amber-500/20 to-pink-500/20 px-2.5 py-1 text-amber-300">
                <Flame className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-amber-400" />
                ලකුණු {score}
              </span>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {/* START SCREEN */}
          {!started && (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-3xl border-2 border-amber-400/30 bg-gradient-to-b from-[#1b163d] to-[#120f29] p-6 sm:p-8 text-center shadow-2xl"
            >
              <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-pink-400/40 bg-pink-500/15 px-4 py-1.5 text-xs font-bold text-pink-200">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>සිංහල විහිළු AI අභියෝගය</span>
              </div>

              <h1 className="bg-gradient-to-r from-amber-300 via-orange-300 to-pink-400 bg-clip-text text-2xl sm:text-4xl font-extrabold leading-normal text-transparent">
                Gemini AI ලියපු බොරුව අඳුරගන්න පුළුවන්ද?
              </h1>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-amber-100/80">
                හැම වටේකම අලුත්ම සිංහල ප්‍රශ්නයක් එක්ක උත්තර 3ක් එනවා. ඒ අස්සේ{" "}
                <span className="font-bold text-amber-300">Gemini AI</span> ලියපු බොරුව හරියටම තෝරන්න!
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-amber-400/20 bg-white/5 p-3.5">
                  <p className="font-bold text-amber-300">🎯 ලේසි සෙල්ලමක්</p>
                  <p className="mt-1 text-xs text-amber-100/70">ටයිප් කරන්න ඕන නෑ, ක්ලික් කරන්න විතරයි</p>
                </div>
                <div className="rounded-2xl border border-pink-400/20 bg-white/5 p-3.5">
                  <p className="font-bold text-pink-300">♾️ අලුත්ම ප්‍රශ්න</p>
                  <p className="mt-1 text-xs text-amber-100/70">AI එකෙන්ම හැම පාරම අලුත් ප්‍රශ්න හදනවා</p>
                </div>
              </div>

              <button
                onClick={startGame}
                className="group mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-pink-600 px-6 py-4 text-base sm:text-lg font-extrabold text-slate-950 shadow-xl shadow-orange-500/25 transition hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>සෙල්ලම පටන් ගමු!</span>
              </button>
            </motion.div>
          )}

          {/* ACTIVE ROUND */}
          {started && !finished && (
            <motion.div
              key={`round-${round}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              className="space-y-4 sm:space-y-5"
            >
              {loading ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-amber-400/20 bg-[#171332]/70 px-5 py-14 text-center text-amber-200">
                  <div className="mb-3 h-9 w-9 animate-spin rounded-full border-4 border-amber-400 border-t-pink-500" />
                  <p className="text-base font-bold leading-relaxed">
                    Gemini AI අලුත් සිංහල ප්‍රශ්නයක් හදන ගමන්...
                  </p>
                  <p className="mt-1 text-xs text-amber-200/60">පොඩ්ඩක් ඉන්න මචං!</p>
                </div>
              ) : (
                <>
                  {/* Question Card */}
                  <div className="rounded-3xl border-2 border-amber-400/25 bg-gradient-to-br from-[#1d1742] to-[#13102c] p-5 sm:p-6 shadow-xl">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                        ප්‍රශ්නය {round}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-pink-300">
                        <Eye className="h-3.5 w-3.5" />
                        AI උත්තරේ හොයන්න
                      </span>
                    </div>

                    <h2 className="mt-2 text-base sm:text-xl font-bold leading-relaxed text-white">
                      “{currentQuestion}”
                    </h2>
                  </div>

                  {/* 3 Answer Options */}
                  <div className="space-y-3 sm:space-y-3.5">
                    {options.map((opt, idx) => {
                      const isPicked = pickedId === opt.id;
                      const revealed = pickedId !== null;

                      let cardStyle =
                        "border-white/10 bg-[#171332]/90 hover:-translate-y-0.5 hover:border-amber-400/60 hover:bg-[#201a47] hover:shadow-lg hover:shadow-amber-500/10";
                      if (revealed) {
                        if (opt.isAI) {
                          cardStyle =
                            "border-emerald-400 bg-emerald-950/60 shadow-lg shadow-emerald-500/15";
                        } else if (isPicked) {
                          cardStyle = "border-rose-500 bg-rose-950/60";
                        } else {
                          cardStyle = "border-white/5 bg-[#171332]/40 opacity-60";
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          disabled={revealed}
                          onClick={() => handlePick(opt)}
                          className={`group w-full rounded-2xl border-2 p-4 sm:p-5 text-left transition-all ${cardStyle}`}
                        >
                          <div className="flex items-start gap-3 sm:gap-3.5">
                            <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-xs sm:text-sm font-extrabold text-amber-300 transition group-hover:bg-amber-400 group-hover:text-slate-950">
                              {OPTION_BADGES[idx] || idx + 1}
                            </span>

                            <div className="flex-1">
                              <p className="text-sm sm:text-lg font-medium leading-relaxed text-white">
                                “{opt.text}”
                              </p>

                              {revealed && (
                                <div className="mt-3 flex items-center gap-2 text-xs font-extrabold">
                                  {opt.isAI ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-emerald-300">
                                      <Bot className="h-4 w-4" />
                                      {opt.label}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-amber-100/80">
                                      <User className="h-4 w-4" />
                                      {opt.label}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Result Toast & Next Button */}
              {pickedId && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-3xl border-2 p-4 sm:p-5 text-center shadow-xl ${
                    guessedRight
                      ? "border-emerald-400/50 bg-emerald-950/40"
                      : "border-rose-400/50 bg-rose-950/40"
                  }`}
                >
                  <p className="text-base sm:text-lg font-extrabold text-white">
                    {guessedRight
                      ? "🎉 හරියටම හරි! ඔයා AI බොරුව ඇල්ලුවා (+ලකුණු 100)"
                      : "😅 වැරදුනා! Gemini AI ඔයාව රැවැට්ටුවා"}
                  </p>
                  <button
                    onClick={handleNext}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 px-5 py-3.5 text-sm sm:text-base font-extrabold text-slate-950 shadow-md transition hover:brightness-110"
                  >
                    <span>
                      {round >= TOTAL_ROUNDS ? "අවසන් ලකුණු බලන්න" : "ඊළඟ ප්‍රශ්නය"}
                    </span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* GAME OVER SCREEN */}
          {finished && (
            <motion.div
              key="finished"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl border-2 border-amber-400/30 bg-gradient-to-b from-[#1b163d] to-[#120f29] p-6 sm:p-8 text-center shadow-2xl"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
                <Trophy className="h-9 w-9" />
              </div>

              <h2 className="mt-4 text-2xl font-extrabold text-white">
                සෙල්ලම අවසන්!
              </h2>

              <div className="my-5 rounded-2xl border border-amber-400/20 bg-black/30 py-4">
                <p className="text-xs font-bold text-amber-200/70">ඔබේ මුළු ලකුණු</p>
                <p className="mt-1 bg-gradient-to-r from-amber-300 to-pink-400 bg-clip-text text-4xl sm:text-5xl font-black text-transparent">
                  {score} / {TOTAL_ROUNDS * 100}
                </p>
              </div>

              <p className="text-sm sm:text-base font-medium leading-relaxed text-amber-100/90">
                {getRankMessage(score)}
              </p>

              <button
                onClick={startGame}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-pink-600 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg transition hover:brightness-110"
              >
                <RotateCcw className="h-5 w-5" />
                <span>ආයෙත් සෙල්ලම් කරමු</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Developer Credit Footer */}
      <footer className="relative z-10 mt-8 sm:mt-10 flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-[#171332]/75 px-4 py-1.5 text-xs font-medium text-amber-100/75 shadow-lg backdrop-blur-md transition hover:border-amber-400/40 hover:text-amber-100">
          <span>නිර්මාණය:</span>
          <span className="bg-gradient-to-r from-amber-300 via-orange-300 to-pink-400 bg-clip-text font-extrabold tracking-wide text-transparent">
            K.H Dilmi Sevindi
          </span>
        </div>
      </footer>
    </main>
  );
}