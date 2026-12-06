"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Sparkles, X } from "lucide-react";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";
import { useStudioStore } from "@/store/useStudioStore";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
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

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#09090B]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="focus:outline-none">
          <HeavenClipLogo size={28} />
        </Link>

        {/* Desktop Nav — Only Real HeavenClip Options */}
        <nav className="hidden md:flex items-center gap-1">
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
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.05]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center gap-3">
          {user.signedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              <span>{user.credits} cr</span>
              <span className="text-zinc-500">·</span>
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-3 py-1.5 text-sm font-medium text-zinc-300 transition hover:text-white"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/editor"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#09090B] transition hover:bg-zinc-200"
          >
            <span>Start editing</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex md:hidden items-center justify-center rounded-xl p-2 text-zinc-300 hover:bg-white/10 hover:text-white"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#0C0C10] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.06]"
              >
                {item.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-white/10" />
            <div className="flex items-center gap-2 pt-1">
              <Link
                href={user.signedIn ? "/dashboard" : "/login"}
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full border border-white/15 py-2.5 text-center text-sm font-medium text-white"
              >
                {user.signedIn ? `Dashboard (${user.credits} cr)` : "Sign in"}
              </Link>
              <Link
                href="/editor"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full bg-white py-2.5 text-center text-sm font-semibold text-[#09090B]"
              >
                Start editing
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
