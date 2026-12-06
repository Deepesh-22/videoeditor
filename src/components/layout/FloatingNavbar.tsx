"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Menu, X, Sparkles } from "lucide-react";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#presets", label: "Library" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/launch-video", label: "Launch Video" },
  { href: "/clipper", label: "AI Clipper" },
  { href: "/#agent-mcp", label: "Agent / MCP" },
  { href: "/pricing", label: "Pricing" },
  { href: "/tutorial", label: "Tutorial" },
];

export function FloatingNavbar() {
  const pathname = usePathname();
  const { user } = useStudioStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-3 z-50 mx-auto w-full max-w-[1400px] px-3 sm:px-6">
      <div className="flex items-center justify-between rounded-full border border-black/[0.07] bg-white/85 px-3.5 py-2 shadow-[0_8px_30px_rgba(13,13,15,0.05)] backdrop-blur-xl">
        {/* Left: Squircle Mark + Tight Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 pl-1 focus:outline-none"
        >
          <HeavenClipMark
            size={28}
            className="transition-transform duration-300 ease-expo-out group-hover:scale-105 group-hover:-rotate-3"
          />
          <span className="text-[17px] font-semibold tracking-[-0.04em] text-[#0D0D0F]">
            heavenclip
          </span>
        </Link>

        {/* Center: Clean Editorial Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === pathname ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-200",
                  active
                    ? "bg-black/[0.06] text-[#0D0D0F]"
                    : "text-[#52525B] hover:text-[#0D0D0F] hover:bg-black/[0.035]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Sign in / Credits + Carbon Pill CTA */}
        <div className="hidden sm:flex items-center gap-3">
          {user.signedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#0D0D0F] hover:bg-black/[0.06] transition"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-600" />
              <span>{user.credits} cr</span>
              <span className="text-black/40">·</span>
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-2.5 py-1.5 text-[13.5px] font-medium text-[#3F3F46] hover:text-[#0D0D0F] transition"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/editor"
            className="group inline-flex items-center gap-2 rounded-full bg-[#141416] px-4 py-2 text-[13.5px] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#000000] active:scale-[0.98]"
          >
            <span>Open studio</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex sm:hidden items-center justify-center rounded-full p-2 text-[#0D0D0F] hover:bg-black/5"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="mt-2 rounded-3xl border border-black/10 bg-white/95 p-4 shadow-xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#18181B] hover:bg-black/5"
                >
                  {item.label}
                </Link>
              ))}
              <div className="my-2 h-px bg-black/10" />
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={user.signedIn ? "/dashboard" : "/login"}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-[#0D0D0F]"
                >
                  {user.signedIn ? `Dashboard (${user.credits} cr)` : "Sign in"}
                </Link>
                <Link
                  href="/editor"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0F] px-4 py-2 text-sm font-medium text-white"
                >
                  Open studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
