"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="heaven-hero-glow flex min-h-screen items-center justify-center bg-[#09090B] p-4 text-[#FAFAFA]">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121216] p-8 shadow-2xl">
        <HeavenClipLogo size={28} />

        <h1 className="mt-6 text-2xl font-bold text-white">
          Reset your password
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Enter your email address and we will send you a password reset link.
        </p>

        {sent ? (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-4 text-xs font-medium text-emerald-300">
            <Check className="h-4 w-4 shrink-0" />
            <span>Reset link sent to {email}.</span>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email) setSent(true);
            }}
            className="mt-6 space-y-4"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-white/12 bg-[#09090B] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition hover:bg-zinc-200"
            >
              Send reset link
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-xs font-semibold text-violet-400 hover:underline"
          >
            ← Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
