import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function TermsPage() {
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
              Terms of Service
            </h1>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">
              1. HeavenClip Services
            </h2>
            <p>
              HeavenClip provides AI-powered short-form video editing, 90+
              language auto captions, motion graphics, AI visuals, and
              URL-to-Launch-Video creation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">
              2. Content Ownership
            </h2>
            <p>
              You retain all rights to your uploaded videos, brand assets, and
              exported edits. You confirm that you hold permission to edit any
              media or website links you submit.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">
              3. Plans, Credits & Payments
            </h2>
            <p>
              Subscription plans (Starter, Creator, Studio) and one-time $5
              Launch Videos are billed as shown at checkout through third-party
              payment processors including Razorpay. Questions can be sent to{" "}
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
