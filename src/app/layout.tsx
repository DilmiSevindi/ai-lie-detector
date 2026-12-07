import type { Metadata } from "next";
import { Noto_Sans_Sinhala, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const notoSinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala", "latin"],
  variable: "--font-sinhala",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "AI Lie Detector | සිංහල AI පරීක්ෂණය",
  description:
    "Gemini AI ලියපු සිංහල බොරුව හරියටම අඳුරගන්න පුළුවන්ද? Play Now!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="si" className="dark">
      <body
        className={`${notoSinhala.variable} ${jetbrainsMono.variable} min-h-screen bg-[#0c0a1d] text-amber-50 antialiased selection:bg-amber-400/30 selection:text-amber-200`}
        style={{ fontFamily: "var(--font-sinhala), sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}