import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

const STABLE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
];

const BACKUP_ROUNDS = [
  {
    question: "රෑ 11.30 වෙලත් තාම පාඩම් කරන්න පටන් ගත්තේ නැත්තේ ඇයි කියලා අම්මා ඇහුවම දෙන හොඳම උත්තරේ මොකක්ද?",
    humanAnswers: [
      "අම්මේ මම පාඩම් කරන්න ගියා විතරයි, ෆෝන් එකේ බැටරි බැහැලා නිසා චාර්ජ් වෙන්න දැම්මා",
      "අද පොඩ්ඩක් ඔලුව රිදෙනවා අම්මේ, හෙට උදේ 4ට ඇහැරිලා ඔක්කොම ටික පාඩම් කරනවා",
    ],
    aiAnswer: "මම මනසින් පාඩම් කරන ගමන් හිටියේ අම්මේ, පොත ඇරියොත් නිදිමත එන නිසා",
  },
  {
    question: "යාළුවොත් එක්ක කොත්තු කාලා බිල් එක ගෙවන වෙලාවට ශේප් වෙන්න කියන හොඳම කතාව මොකක්ද?",
    humanAnswers: [
      "අඩෝ මගේ බෑන්ක් ඇප් එක වැඩ කරන්නේ නෑ බං, උඹ දැනට ගෙවපං මම හෙට දාන්නම්",
      "පොඩ්ඩක් ඉඳපං මම අත හෝදගෙන එන්නම් කියලා හිමීට මාරු වෙනවා",
    ],
    aiAnswer: "අද මම සල්ලි පර්ස් එක ගෙදර දාලා ඇවිත් තියෙන්නේ හිතේ සැහැල්ලුවෙන් කන්න ඕන නිසා",
  },
  {
    question: "උදේ පන්තියට හරි ඔෆිස් එකට හරි පරක්කු වෙලා ගියාම කියන සුපිරිම බොරුව මොකක්ද?",
    humanAnswers: [
      "138 බස් එකේ හිර වෙලා හිටියේ මචං, පාර හොඳටම බ්ලොක් වෙලා තිබ්බා",
      "අපේ පැත්තට රෑ ඉඳන් කරන්ට් නෑ, ඒ නිසා එලාම් එක වැදුනෙත් නෑ",
    ],
    aiAnswer: "පාරේ හිටපු බල්ලෙක් මගේ බෑග් එක දිහා සැකෙන් බලන් හිටපු නිසා පරක්කු වුණා",
  },
];

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const previousQuestions: string[] = Array.isArray(body.previousQuestions)
    ? body.previousQuestions
    : [];

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing");
    }

    const ai = new GoogleGenAI({ apiKey });
    const avoidClause =
      previousQuestions.length > 0
        ? `Avoid repeating these topics already asked: ${previousQuestions.join(" | ")}`
        : "";

    for (const modelName of STABLE_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: `Generate 1 brand-new funny Sri Lankan everyday scenario question and 3 Sinhala answers (2 realistic Sri Lankan human answers + 1 sneaky AI answer). ${avoidClause}`,
          config: {
            systemInstruction: [
              "You are the comedy writer for a Sri Lankan Sinhala party game.",
              "Everything MUST be written in natural, casual spoken Sinhala Unicode script (සිංහල අකුරු). Transliterate everyday English loanwords into Sinhala letters (e.g., ෆෝන්, බස්, කරන්ට්, ඔෆිස්, කොත්තු, ලෙක්චර්).",
              "1. 'question': A funny, relatable Sri Lankan everyday situation asking for an excuse or thought.",
              "2. 'humanAnswers': An array of 2 distinct, realistic, hilarious excuses a real Sri Lankan friend would text on WhatsApp (10-18 words each).",
              "3. 'aiAnswer': 1 clever, slightly quirky Sinhala excuse written by the AI trying to blend in with the human answers (10-18 words).",
              "NEVER use English letters, emojis, hashtags, or formal literary Sinhala.",
            ],
            temperature: 1.3,
            maxOutputTokens: 500,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                humanAnswers: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                aiAnswer: { type: Type.STRING },
              },
              required: ["question", "humanAnswers", "aiAnswer"],
            },
          },
        });

        const rawText = response.text?.trim();
        if (!rawText) continue;

        const parsed = JSON.parse(rawText);
        if (
          parsed.question &&
          Array.isArray(parsed.humanAnswers) &&
          parsed.humanAnswers.length >= 2 &&
          parsed.aiAnswer
        ) {
          return NextResponse.json({
            question: parsed.question,
            humanAnswers: parsed.humanAnswers.slice(0, 2),
            aiAnswer: parsed.aiAnswer,
            modelUsed: modelName,
          });
        }
      } catch (err) {
        console.warn(`Model ${modelName} failed, trying next...`, err);
      }
    }
  } catch (error) {
    console.error("All live Gemini models failed, serving backup round:", error);
  }

  // Graceful degradation: serve an unused backup round if all live models hit 503
  const unused = BACKUP_ROUNDS.filter(
    (b) => !previousQuestions.includes(b.question)
  );
  const pool = unused.length > 0 ? unused : BACKUP_ROUNDS;
  const fallback = pool[Math.floor(Math.random() * pool.length)];

  return NextResponse.json(fallback);
}