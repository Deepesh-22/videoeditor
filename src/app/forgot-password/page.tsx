"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] p-4 text-[#111111]">
      <div className="w-full max-w-md rounded-[28px] border border-black/[0.08] bg-white p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.12)]">
        <HeavenClipLogo size={28} variant="light" />

        <h1 className="mt-6 text-2xl font-medium tracking-[-0.035em] text-[#111111]">
          Reset your <span className="font-normal">(password)</span>
        </h1>
        <p className="mt-1 text-xs text-[#111111]/55">
          Enter your email address and we will send you a password reset link.
        </p>

        {sent ? (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-black/10 bg-[#F7F7F5] p-4 text-xs font-medium text-[#111111]">
            <Check className="h-4 w-4 shrink-0 text-[#111111]" />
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
              className="w-full rounded-2xl border border-black/12 bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#111111]/35 focus:border-[#111111] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#111111] py-3 text-sm font-medium text-white transition hover:bg-[#27272A]"
            >
              Send reset link
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-xs font-medium text-[#111111] underline underline-offset-4 hover:opacity-70"
          >
            ← Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
