import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 pt-12 sm:px-6 sm:pt-16">
        <article className="space-y-6 rounded-[28px] border border-black/[0.08] bg-white p-8 text-sm leading-relaxed text-[#111111]/75 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] sm:p-11">
          <div>
            <p className="font-mono text-xs text-[#111111]/45">
              Last Updated: November 2026
            </p>
            <h1 className="mt-2 text-3xl font-medium tracking-[-0.04em] text-[#111111]">
              Privacy <span className="font-normal">(Policy)</span>
            </h1>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#111111]">
              1. Overview
            </h2>
            <p>
              HeavenClip provides an AI video editing and motion graphics
              platform that turns raw short-form footage and website links into
              finished videos with captions, motion graphics, AI visuals, and
              HD/4K exports.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#111111]">
              2. Information We Process
            </h2>
            <p>
              We process account sign-in details, uploaded video files,
              transcripts, editing instructions, and payment details processed
              securely through payment providers including Razorpay.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#111111]">
              3. Your Content &amp; Ownership
            </h2>
            <p>
              You retain full ownership of your uploaded footage and exported
              videos. Uploaded files are processed solely to generate your video
              edits.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#111111]">
              4. Privacy Rights (DPDP Act 2023 &amp; GDPR)
            </h2>
            <p>
              To request access, correction, or deletion of your account data,
              contact us anytime at{" "}
              <a
                href="mailto:contact@heavenclip.com"
                className="font-medium text-[#111111] underline underline-offset-4 hover:opacity-70"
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
