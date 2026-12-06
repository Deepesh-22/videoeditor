import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
        <article className="space-y-6 rounded-3xl border border-white/10 bg-[#121216] p-8 text-sm leading-relaxed text-zinc-300 sm:p-11">
          <div>
            <p className="text-xs font-medium text-zinc-500">
              Last Updated: November 2026
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white">
              Privacy Policy
            </h1>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">1. Overview</h2>
            <p>
              HeavenClip provides an AI video editing and motion graphics
              platform that turns raw short-form footage and website links into
              finished videos with captions, motion graphics, AI visuals, and
              HD/4K exports.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">
              2. Information We Process
            </h2>
            <p>
              We process account sign-in details, uploaded video files,
              transcripts, editing instructions, and payment details processed
              securely through payment providers including Razorpay.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">
              3. Your Content & Ownership
            </h2>
            <p>
              You retain full ownership of your uploaded footage and exported
              videos. Uploaded files are processed solely to generate your video
              edits.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">
              4. Privacy Rights (DPDP Act 2023 & GDPR)
            </h2>
            <p>
              To request access, correction, or deletion of your account data,
              contact us anytime at{" "}
              <a
                href="mailto:contact@heavenclip.com"
                className="font-semibold text-violet-400 hover:underline"
              >
                contact@heavenclip.com
              </a>
              .
            </p>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
