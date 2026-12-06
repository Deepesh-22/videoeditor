"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";

export function ObsidianFooter() {
  const router = useRouter();

  return (
    <footer className="mx-auto mt-20 w-full max-w-[1440px] px-3 pb-4 sm:px-6">
      <div className="relative overflow-hidden rounded-[28px] bg-[#050506] px-6 pb-8 pt-12 text-white sm:px-12 sm:pt-16">
        {/* Top Editorial Grid — Exact Premotio Footer Architecture */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="max-w-xs text-3xl font-medium tracking-[-0.04em] leading-[1.06] text-white sm:text-4xl">
              Motion ready
              <br />
              before you are
            </h2>
            <a
              href="mailto:contact@heavenclip.com"
              className="mt-5 inline-block border-b border-white/35 pb-0.5 text-sm text-white/85 transition hover:border-white hover:text-white"
            >
              contact@heavenclip.com
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-white/45">Product</p>
              <ul className="mt-3 space-y-2 text-sm text-white/85">
                <li>
                  <Link href="/editor" className="hover:text-white transition">
                    AI Video Studio
                  </Link>
                </li>
                <li>
                  <Link href="/launch-video" className="hover:text-white transition">
                    Launch Video (URL)
                  </Link>
                </li>
                <li>
                  <Link href="/clipper" className="hover:text-white transition">
                    AI Clipper
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white transition">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/tutorial" className="hover:text-white transition">
                    Tutorial
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-white transition">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/book-a-demo" className="hover:text-white transition">
                    Book a Demo
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-white/45">Socials</p>
              <ul className="mt-3 space-y-2 text-sm text-white/85">
                <li>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white transition"
                  >
                    X / Twitter <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white transition"
                  >
                    Instagram <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white transition"
                  >
                    LinkedIn <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-white/45">Legal</p>
              <ul className="mt-3 space-y-2 text-sm text-white/85">
                <li>
                  <Link href="/terms" className="hover:text-white transition">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white transition">
                    Account & Credits
                  </Link>
                </li>
                <li>
                  <Link href="/book-a-demo" className="hover:text-white transition">
                    Enterprise SLA
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Monumental Premotio-Style White Squircle Mark + Edge-to-Edge Wordmark */}
        <div className="mt-14 flex flex-col items-start gap-6 sm:mt-20 sm:flex-row sm:items-center sm:gap-8">
          <button
            type="button"
            onClick={() => router.push("/editor")}
            title="Open HeavenClip Studio"
            className="group focus:outline-none"
          >
            <HeavenClipMark
              size={148}
              inverted
              className="h-24 w-24 sm:h-36 sm:w-36 md:h-44 md:w-44 transition-transform duration-500 ease-expo-out group-hover:scale-[1.04]"
            />
          </button>

          <div className="w-full overflow-hidden">
            <span className="block select-none text-[clamp(3.3rem,11.5vw,10.8rem)] font-bold leading-[0.86] tracking-[-0.055em] text-white">
              heavenclip
            </span>
          </div>
        </div>

        {/* Bottom Bar with Premotio's "Click / Keep scrolling to open studio ↓" */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
          <span>© 2026 HeavenClip. All rights reserved.</span>

          <button
            type="button"
            onClick={() => router.push("/editor")}
            className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 text-white/85 transition hover:border-white/35 hover:bg-white/10 hover:text-white"
          >
            <span>Open HeavenClip Studio now</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>

          <span>One prompt · Polished motion</span>
        </div>
      </div>
    </footer>
  );
}
