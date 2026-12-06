"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Film,
  Globe,
  LogOut,
  Scissors,
  Sparkles,
  Wand2,
} from "lucide-react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";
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
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
        {/* Top Account & Credit Ledger Card */}
        <section className="grid grid-cols-1 gap-6 rounded-[30px] border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="rounded-full bg-[#F5F5F7] px-3 py-1 font-mono text-xs font-semibold text-[#0D0D0F]">
              {user.plan} Workspace
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#0D0D0F]">
              Welcome, {user.name}
            </h1>
            <p className="mt-1 text-sm text-[#52525B]">
              Start a One-Prompt video edit, paste a URL for a Launch Video, or
              clip a long podcast into viral Shorts.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/editor"
                className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0F] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>New One-Prompt Edit</span>
              </Link>
              <Link
                href="/launch-video"
                className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#F5F5F7] px-4 py-2.5 text-xs font-semibold text-[#0D0D0F] hover:bg-black/[0.07]"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>URL → Launch Video</span>
              </Link>
              <Link
                href="/clipper"
                className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#F5F5F7] px-4 py-2.5 text-xs font-semibold text-[#0D0D0F] hover:bg-black/[0.07]"
              >
                <Scissors className="h-3.5 w-3.5" />
                <span>AI Clipper</span>
              </Link>
            </div>
          </div>

          {/* Credit Meter */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#F5F5F7] p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0D0D0F]">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                Credit Balance
              </span>
              <span className="font-mono text-xs text-[#6E6E73]">
                {user.credits} / {user.maxCredits} cr
              </span>
            </div>

            <div className="my-4 h-2 w-full overflow-hidden rounded-full bg-black/10">
              <div
                style={{ width: `${creditPct}%` }}
                className="h-full rounded-full bg-[#0D0D0F] transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {(["Starter", "Creator", "Studio"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => upgradePlan(tier)}
                    className="rounded-full border border-black/15 bg-white px-3 py-1 text-[11px] font-semibold text-[#0D0D0F] hover:bg-[#0D0D0F] hover:text-white transition"
                  >
                    Switch {tier}
                  </button>
                ))}
              </div>

              {user.signedIn && (
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1 text-xs text-[#6E6E73] hover:text-red-600"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Project Library Grid */}
        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight text-[#0D0D0F]">
              Your Projects ({projects.length})
            </h2>
            <span className="font-mono text-xs text-[#6E6E73]">
              Click any project to resume in Studio
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-col justify-between rounded-[26px] border border-black/[0.07] bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#6E6E73]">
                    <span className="inline-flex items-center gap-1">
                      <Film className="h-3 w-3" /> {proj.mode.replace("_", " ")}
                    </span>
                    <span>
                      {proj.aspectRatio} · {proj.resolution}
                    </span>
                  </div>

                  <div className="mx-auto my-4 max-w-[200px]">
                    <StageRenderer spec={proj} currentTimeSec={1.0} compact />
                  </div>

                  <h3 className="text-base font-semibold tracking-tight text-[#0D0D0F]">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-[#6E6E73]">
                    {proj.creatorName} · {proj.durationSec}s ·{" "}
                    {proj.captions.language}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    selectProjectById(proj.id);
                    router.push("/editor");
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0D0D0F] py-2.5 text-xs font-semibold text-white transition hover:bg-black"
                >
                  <span>Open in Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ObsidianFooter />
    </div>
  );
}
