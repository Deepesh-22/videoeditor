"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe, LogOut, Sparkles, Wand2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StageRenderer } from "@/components/studio/StageRenderer";
import { useStudioStore } from "@/store/useStudioStore";

export default function DashboardPage() {
  const router = useRouter();
  const { user, projects, selectProjectById, upgradePlan, signOut } =
    useStudioStore();

  const creditPct = Math.min(
    100,
    Math.round((user.credits / Math.max(1, user.maxCredits)) * 100)
  );

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <section className="grid grid-cols-1 gap-6 rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="rounded-full border border-black/10 bg-[#F7F7F5] px-3 py-1 font-mono text-xs font-medium text-[#111111]">
              {user.plan} Plan
            </span>
            <h1 className="mt-3 text-2xl font-medium tracking-[-0.04em] text-[#111111] sm:text-3xl">
              Welcome, <span className="font-normal">({user.name})</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#111111]/60">
              Start a new AI video edit or create a branded launch video from
              your website link.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/editor"
                className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#27272A]"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>New AI Video Edit</span>
              </Link>
              <Link
                href="/launch-video"
                className="inline-flex items-center gap-2 rounded-full border border-black/12 bg-[#F7F7F5] px-4 py-2.5 text-xs font-medium text-[#111111] transition hover:bg-black/[0.06]"
              >
                <Globe className="h-3.5 w-3.5 text-[#D9232E]" />
                <span>New Launch Video</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[22px] border border-black/[0.07] bg-[#F7F7F5] p-5 lg:col-span-5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#111111]">
                <Sparkles className="h-3.5 w-3.5 text-[#D9232E]" />
                Monthly Credits
              </span>
              <span className="font-mono text-[#111111]/55">
                {user.credits} / {user.maxCredits} cr
              </span>
            </div>

            <div className="my-4 h-2 w-full overflow-hidden rounded-full bg-black/10">
              <div
                style={{ width: `${creditPct}%` }}
                className="h-full rounded-full bg-[#111111] transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {(["Starter", "Creator", "Studio"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => upgradePlan(tier)}
                    className="rounded-full border border-black/12 bg-white px-3 py-1 text-[11px] font-medium text-[#111111] transition hover:border-[#111111]"
                  >
                    {tier}
                  </button>
                ))}
              </div>

              {user.signedIn && (
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1 text-xs text-[#111111]/55 hover:text-[#D9232E]"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-medium tracking-[-0.035em] text-[#111111]">
              Recent Videos <span className="font-normal">({projects.length})</span>
            </h2>
            <span className="text-xs text-[#111111]/55">
              Select any video to open in the editor
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-col justify-between rounded-[28px] border border-black/[0.08] bg-white p-5 shadow-[0_16px_45px_-24px_rgba(0,0,0,0.08)]"
              >
                <div>
                  <div className="mx-auto mb-4 max-w-[185px] rounded-[22px] bg-[#050506] p-1.5">
                    <StageRenderer spec={proj} currentTimeSec={1.0} compact />
                  </div>
                  <h3 className="text-base font-medium tracking-[-0.02em] text-[#111111]">
                    {proj.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#111111]/55">
                    {proj.creatorName} · {proj.aspectRatio} · {proj.resolution}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    selectProjectById(proj.id);
                    router.push("/editor");
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111111] py-2.5 text-xs font-medium text-white transition hover:bg-[#27272A]"
                >
                  <span>Open in Editor</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
