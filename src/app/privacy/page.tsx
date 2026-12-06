import React from "react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
        <article className="rounded-[30px] border border-black/[0.06] bg-white p-8 shadow-sm sm:p-12 space-y-6 text-sm leading-relaxed text-[#3F3F46]">
          <div>
            <span className="font-mono text-xs uppercase text-[#6E6E73]">
              Last Updated: October 2026
            </span>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0D0D0F] sm:text-4xl">
              Privacy Policy
            </h1>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#0D0D0F]">
              1. Overview & Scope
            </h2>
            <p>
              HeavenClip provides an AI-powered video editing and motion graphics
              platform that transforms raw short-form footage and website URLs
              through automated cuts, captions, motion graphics, AI visuals,
              optical shaders, and high-resolution rendering.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#0D0D0F]">
              2. Information We Process
            </h2>
            <p>
              We process account credentials (email or Google OAuth), uploaded
              videos, extracted transcripts, Chat-to-Edit instructions,
              ProjectSpec revision snapshots, and subscription billing metadata
              handled securely through payment providers including Razorpay.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#0D0D0F]">
              3. User Content Ownership & AI Training
            </h2>
            <p>
              You retain full ownership of the raw footage you upload and the
              edited videos you export. Private uploaded videos are processed
              solely to deliver your requested edits and are never used to train
              general-purpose foundation models without explicit authorization.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#0D0D0F]">
              4. DPDP Act 2023 (India) & GDPR Rights
            </h2>
            <p>
              You may request access, correction, export, or permanent deletion
              of your personal data and cloud projects at any time by emailing{" "}
              <a
                href="mailto:contact@heavenclip.com"
                className="font-semibold text-[#0D0D0F] underline"
              >
                contact@heavenclip.com
              </a>
              .
            </p>
          </section>
        </article>
      </main>

      <ObsidianFooter />
    </div>
  );
}
