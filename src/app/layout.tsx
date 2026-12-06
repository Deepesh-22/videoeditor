import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "heavenclip — raw footage into polished motion",
  description:
    "Turn raw clips into polished 9:16 Reels, TikToks, Shorts & Launch Videos from one simple prompt. Auto captions in 90+ languages, motion graphics, AI visuals & 4K export.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-[#F5F5F7] text-[#0D0D0F]">
        {children}
      </body>
    </html>
  );
}
