import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Video Editor & Motion Graphics | HeavenClip",
  description:
    "HeavenClip is an AI video editor that turns raw footage into polished vertical 9:16 videos with one prompt — auto captions in 90+ languages, hooks, motion graphics, AI visuals, and branded launch videos.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#09090B] font-sans text-[#FAFAFA] antialiased">
        {children}
      </body>
    </html>
  );
}
