"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Sparkles, X } from "lucide-react";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/launch-video", label: "Launch Video" },
  { href: "/pricing", label: "Pricing" },
  { href: "/tutorial", label: "Tutorial" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user } = useStudioStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";

  return (
    <header
      className={cn(
        "z-50 w-full px-3 pt-3 sm:px-6 sm:pt-4 transition-all duration-300",
        isHome
          ? "fixed top-0 left-0 right-0"
          : "sticky top-0 pb-2 bg-[#F7F7F5]/80 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between rounded-full border border-black/[0.08] bg-white/88 px-3.5 text-[#111111] shadow-[0_8px_30px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:px-5">
        <Link href="/" className="focus:outline-none">
          <HeavenClipLogo size={28} variant="light" />
        </Link>

        {/* Center Nav — Only Real HeavenClip Options */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[13.5px] font-medium tracking-[-0.01em] transition-colors",
                  active
                    ? "bg-[#111111] text-white"
                    : "text-[#111111]/65 hover:text-[#111111] hover:bg-black/[0.04]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center gap-2.5">
          {user.signedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#111111] transition hover:bg-black/[0.08]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#111111]" />
              <span>{user.credits} cr</span>
              <span className="opacity-35">·</span>
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-3 py-1.5 text-[13.5px] font-medium text-[#111111]/70 transition hover:text-[#111111]"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/editor"
            className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-[13.5px] font-medium tracking-[-0.01em] text-white transition hover:bg-[#27272A]"
          >
            <span>Start editing</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex lg:hidden items-center justify-center rounded-full border border-black/10 p-2 text-[#111111] transition hover:bg-black/5"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-[1320px] rounded-3xl border border-black/[0.08] bg-white/95 p-4 text-[#111111] shadow-[0_20px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-2xl px-4 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-[#111111] text-white"
                      : "text-[#111111]/75 hover:bg-black/[0.04] hover:text-[#111111]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/[0.08] pt-3">
            {user.signedIn ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-black/10 bg-black/[0.04] px-4 py-2 text-xs font-medium text-[#111111]"
              >
                {user.credits} cr · Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 text-sm font-medium text-[#111111]/75"
              >
                Sign in
              </Link>
            )}
            <Link
              href="/editor"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white"
            >
              <span>Start editing</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
