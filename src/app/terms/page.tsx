import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function TermsPage() {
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
              Terms of <span className="font-normal">(Service)</span>
            </h1>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#111111]">
              1. HeavenClip Services
            </h2>
            <p>
              HeavenClip provides AI-powered short-form video editing, 90+
              language auto captions, motion graphics, AI visuals, and
              URL-to-Launch-Video creation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#111111]">
              2. Content Ownership
            </h2>
            <p>
              You retain all rights to your uploaded videos, brand assets, and
              exported edits. You confirm that you hold permission to edit any
              media or website links you submit.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#111111]">
              3. Plans, Credits &amp; Payments
            </h2>
            <p>
              Subscription plans (Starter, Creator, Studio) and one-time $5
              Launch Videos are billed as shown at checkout through third-party
              payment processors including Razorpay. Questions can be sent to{" "}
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
