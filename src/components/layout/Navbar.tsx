"use client";

import React, { useEffect, useState } from "react";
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
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) {
      setScrolledPastHero(true);
      return;
    }
    const handleScroll = () => {
      const threshold =
        typeof window !== "undefined" ? window.innerHeight * 0.78 : 580;
      setScrolledPastHero(window.scrollY > threshold);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const useLightPill = isHome && !scrolledPastHero;

  return (
    <header
      className={cn(
        "z-50 w-full px-3 pt-3 sm:px-6 sm:pt-4 transition-all duration-300",
        isHome ? "fixed top-0 left-0 right-0" : "sticky top-0 pb-2 bg-[#09090B]/70 backdrop-blur-md"
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-14 max-w-[1320px] items-center justify-between rounded-full border px-3.5 sm:px-5 transition-all duration-300 backdrop-blur-xl",
          useLightPill
            ? "border-black/[0.07] bg-white/85 text-[#111111] shadow-[0_4px_24px_rgba(0,0,0,0.04)]"
            : "border-white/[0.09] bg-[#121216]/90 text-white shadow-[0_10px_32px_rgba(0,0,0,0.45)]"
        )}
      >
        <Link href="/" className="focus:outline-none">
          <HeavenClipLogo
            size={28}
            variant={useLightPill ? "light" : "dark"}
          />
        </Link>

        {/* Center Nav — Only Real HeavenClip Options */}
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
                  "rounded-full px-3.5 py-1.5 text-[13.5px] font-medium tracking-[-0.01em] transition-colors",
                  useLightPill
                    ? active
                      ? "bg-black/[0.06] text-[#111111]"
                      : "text-zinc-600 hover:text-[#111111] hover:bg-black/[0.04]"
                    : active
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
        <div className="hidden sm:flex items-center gap-2.5">
          {user.signedIn ? (
            <Link
              href="/dashboard"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                useLightPill
                  ? "border-black/10 bg-black/[0.04] text-[#111111] hover:bg-black/[0.08]"
                  : "border-white/10 bg-white/[0.05] text-zinc-200 hover:bg-white/10"
              )}
            >
              <Sparkles
                className={cn(
                  "h-3.5 w-3.5",
                  useLightPill ? "text-violet-600" : "text-violet-400"
                )}
              />
              <span>{user.credits} cr</span>
              <span className="opacity-40">·</span>
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className={cn(
                "px-3 py-1.5 text-[13.5px] font-medium transition",
                useLightPill
                  ? "text-zinc-700 hover:text-[#111111]"
                  : "text-zinc-300 hover:text-white"
              )}
            >
              Sign in
            </Link>
          )}

          <Link
            href="/editor"
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-medium tracking-[-0.01em] transition",
              useLightPill
                ? "bg-[#111111] text-white hover:bg-zinc-800"
                : "bg-white text-[#09090B] hover:bg-zinc-200"
            )}
          >
            <span>Start editing</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className={cn(
            "inline-flex md:hidden items-center justify-center rounded-full p-2 transition",
            useLightPill
              ? "border border-black/10 text-[#111111] hover:bg-black/5"
              : "text-zinc-300 hover:bg-white/10 hover:text-white"
          )}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className={cn(
            "mx-auto mt-2 max-w-[1320px] rounded-3xl border p-4 shadow-2xl md:hidden backdrop-blur-xl",
            useLightPill
              ? "border-black/10 bg-white/95 text-[#111111]"
              : "border-white/10 bg-[#121216]/95 text-white"
          )}
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-2xl px-3.5 py-2.5 text-sm font-medium",
                  useLightPill
                    ? "text-zinc-800 hover:bg-black/[0.05]"
                    : "text-zinc-200 hover:bg-white/[0.06]"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div
              className={cn(
                "my-2 h-px",
                useLightPill ? "bg-black/10" : "bg-white/10"
              )}
            />
            <div className="flex items-center gap-2 pt-1">
              <Link
                href={user.signedIn ? "/dashboard" : "/login"}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex-1 rounded-full border py-2.5 text-center text-sm font-medium",
                  useLightPill
                    ? "border-black/15 text-[#111111]"
                    : "border-white/15 text-white"
                )}
              >
                {user.signedIn ? `Dashboard (${user.credits} cr)` : "Sign in"}
              </Link>
              <Link
                href="/editor"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex-1 rounded-full py-2.5 text-center text-sm font-semibold",
                  useLightPill
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#09090B]"
                )}
              >
                Start editing →
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
