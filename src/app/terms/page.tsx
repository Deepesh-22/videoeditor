import React from "react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";

export default function TermsPage() {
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
              Terms of Service
            </h1>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#0D0D0F]">
              1. Services Provided
            </h2>
            <p>
              HeavenClip provides One-Prompt and Chat-to-Edit video editing,
              90+ language synchronized captions, programmatic motion graphics,
              AI B-roll visuals, URL-to-Launch-Video generation, and AI Clipper
              short-form extraction.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#0D0D0F]">
              2. Content Ownership & Rights
            </h2>
            <p>
              You retain all ownership rights in your uploaded media, brand
              assets, and exported videos. You confirm that you hold the
              necessary rights or permissions for any media or URLs you submit.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#0D0D0F]">
              3. Plans, Credits & Payments
            </h2>
            <p>
              Paid plans (Starter, Creator, Studio) and standalone $5 Launch
              Video passes are billed as displayed at checkout via third-party
              payment processors including Razorpay. Subscriptions can be
              cancelled anytime from your Dashboard or by contacting{" "}
              <a
                href="mailto:support@heavenclip.com"
                className="font-semibold text-[#0D0D0F] underline"
              >
                support@heavenclip.com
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
