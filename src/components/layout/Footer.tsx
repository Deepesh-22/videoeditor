import React from "react";
import Link from "next/link";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/[0.08] bg-[#070709]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-block">
              <HeavenClipLogo size={28} />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              AI video editor and motion graphics platform. Turn raw clips into
              polished short-form videos and branded launch videos with one
              prompt.
            </p>
            <a
              href="mailto:contact@heavenclip.com"
              className="mt-4 inline-block text-sm font-medium text-violet-400 hover:text-violet-300"
            >
              contact@heavenclip.com
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Product
              </p>
              <ul className="mt-3.5 space-y-2.5 text-sm text-zinc-300">
                <li>
                  <Link href="/editor" className="hover:text-white transition">
                    AI Video Editor
                  </Link>
                </li>
                <li>
                  <Link
                    href="/launch-video"
                    className="hover:text-white transition"
                  >
                    Launch Video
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
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Resources
              </p>
              <ul className="mt-3.5 space-y-2.5 text-sm text-zinc-300">
                <li>
                  <Link href="/blog" className="hover:text-white transition">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition">
                    Contact
                  </Link>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/heavenclip_/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition"
                  >
                    Instagram (@heavenclip_)
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Legal
              </p>
              <ul className="mt-3.5 space-y-2.5 text-sm text-zinc-300">
                <li>
                  <Link href="/privacy" className="hover:text-white transition">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.07] pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <span>© 2026 HeavenClip. All rights reserved.</span>
          <span>90+ languages · 9:16 Reels, TikTok & Shorts · Up to 4K</span>
        </div>
      </div>
    </footer>
  );
}
