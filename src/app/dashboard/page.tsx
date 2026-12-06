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
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <section className="grid grid-cols-1 gap-6 rounded-3xl border border-white/10 bg-[#121216] p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
              {user.plan} Plan
            </span>
            <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
              Welcome, {user.name}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Start a new AI video edit or create a branded launch video from
              your website link.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/editor"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-zinc-200"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>New AI Video Edit</span>
              </Link>
              <Link
                href="/launch-video"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <Globe className="h-3.5 w-3.5 text-violet-400" />
                <span>New Launch Video</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#09090B] p-5 lg:col-span-5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                Monthly Credits
              </span>
              <span className="font-mono text-zinc-400">
                {user.credits} / {user.maxCredits} cr
              </span>
            </div>

            <div className="my-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                style={{ width: `${creditPct}%` }}
                className="h-full rounded-full bg-violet-500 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {(["Starter", "Creator", "Studio"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => upgradePlan(tier)}
                    className="rounded-full border border-white/12 bg-[#14141A] px-3 py-1 text-[11px] font-semibold text-zinc-200 transition hover:border-violet-500 hover:text-white"
                  >
                    {tier}
                  </button>
                ))}
              </div>

              {user.signedIn && (
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-red-400"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">
              Recent Videos ({projects.length})
            </h2>
            <span className="text-xs text-zinc-400">
              Select any video to open in the editor
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#121216] p-5"
              >
                <div>
                  <div className="mx-auto mb-4 max-w-[185px]">
                    <StageRenderer spec={proj} currentTimeSec={1.0} compact />
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {proj.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {proj.creatorName} · {proj.aspectRatio} · {proj.resolution}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    selectProjectById(proj.id);
                    router.push("/editor");
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-zinc-200"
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
