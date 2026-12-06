import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PreloaderIntro } from "@/components/marketing/PreloaderIntro";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { HeroOrbitalStage } from "@/components/marketing/HeroOrbitalStage";
import { MotionCategoriesShowcase } from "@/components/marketing/MotionCategoriesShowcase";
import { FourStepEditorShowcase } from "@/components/marketing/FourStepEditorShowcase";
import { DistortAndGradePlayground } from "@/components/marketing/DistortAndGradePlayground";
import { AgentMcpShowcase } from "@/components/marketing/AgentMcpShowcase";
import { LaunchVideoSection } from "@/components/marketing/LaunchVideoSection";
import { FormatAndDeviceMatrix } from "@/components/marketing/FormatAndDeviceMatrix";
import { OdometerPricingSection } from "@/components/marketing/OdometerPricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <PreloaderIntro />
      <FloatingNavbar />

      <main>
        {/* 1. Premotio Split Mix-Blend Hero + Orbital Reels + One-Prompt Composer */}
        <HeroOrbitalStage />

        {/* 2. Handcrafted Motion & AI Preset Categories */}
        <MotionCategoriesShowcase />

        {/* 3. 4-Step Non-Destructive Editor + Before/After Raw Comparison */}
        <FourStepEditorShowcase />

        {/* 4. Interactive Optical Shaders (Off | Flare | Prism | Bend) & Color LUTs */}
        <DistortAndGradePlayground />

        {/* 5. Conversational Chat-to-Edit + Claude / ChatGPT / Cursor MCP Console */}
        <AgentMcpShowcase />

        {/* 6. URL-to-Launch-Video Interactive Showcase */}
        <LaunchVideoSection />

        {/* 7. Cross-Device Sync + Aspect Ratio / 4K / 60fps Format Matrix */}
        <FormatAndDeviceMatrix />

        {/* 8. Rolling Odometer Pricing + Guest Zero-Signup Mode */}
        <OdometerPricingSection />

        {/* 9. Frequently Asked Questions */}
        <FaqSection />

        {/* 10. Final Closing Premotio Callout */}
        <section className="mx-auto mt-28 max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-[clamp(2.2rem,5vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.048em] text-[#0D0D0F]">
            Put your clip in. See where it (moves)
          </h2>
          <p className="mt-3 text-sm font-medium text-[#52525B] sm:text-base">
            No signup. No setup. Nothing to configure first.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/editor"
              className="group inline-flex items-center gap-2 rounded-full bg-[#0D0D0F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
            >
              <span>Start creating</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/launch-video"
              className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-6 py-3 text-sm font-semibold text-[#0D0D0F] transition hover:bg-black/5"
            >
              <span>Paste URL for Launch Video</span>
            </Link>
          </div>
        </section>
      </main>

      <ObsidianFooter />
    </div>
  );
}
