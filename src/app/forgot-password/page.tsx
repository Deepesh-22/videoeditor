"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] p-4">
      <div className="w-full max-w-md rounded-[30px] border border-black/[0.07] bg-white p-8 shadow-xl">
        <div className="flex items-center gap-2.5">
          <HeavenClipMark size={28} />
          <span className="text-lg font-semibold tracking-tight">heavenclip</span>
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-[#0D0D0F]">
          Reset your password
        </h1>
        <p className="mt-1 text-xs text-[#6E6E73]">
          Enter your email and we will send you a magic reset link.
        </p>

        {sent ? (
          <div className="mt-6 flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
            <Check className="h-4 w-4 shrink-0" />
            <span>Reset instructions sent to {email}.</span>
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
              placeholder="you@studio.com"
              className="w-full rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-2.5 text-sm focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#0D0D0F] py-3 text-sm font-semibold text-white transition hover:bg-black"
            >
              Send reset link
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-xs font-semibold text-[#0D0D0F] hover:underline"
          >
            ← Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
