"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";
import { useStudioStore } from "@/store/useStudioStore";

export default function SignupPage() {
  const router = useRouter();
  const { signInDemo } = useStudioStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    signInDemo(name || "Creator", email || "creator@heavenclip.com", "Starter");
    router.push("/editor");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] p-4 text-[#111111]">
      <div className="relative w-full max-w-md rounded-[28px] border border-black/[0.08] bg-white p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.12)]">
        <Link
          href="/"
          className="absolute right-5 top-5 rounded-full p-2 text-[#111111]/45 transition hover:bg-black/5 hover:text-[#111111]"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Link>

        <HeavenClipLogo size={28} variant="light" />

        <h1 className="mt-6 text-2xl font-medium tracking-[-0.035em] text-[#111111]">
          Start the <span className="font-normal">(demo)</span>
        </h1>
        <p className="mt-1 text-xs text-[#111111]/55">
          Demo access only: this does not create an account or connect Google sign-in.
        </p>

        <form onSubmit={handleSignup} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#111111]/65">
              Full name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1.5 w-full rounded-2xl border border-black/12 bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#111111]/35 focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111111]/65">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-2xl border border-black/12 bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#111111]/35 focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#111111] py-3 text-sm font-medium text-white transition hover:bg-[#27272A]"
          >
            Continue to demo
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] text-[#111111]/45">
          See our{" "}
          <Link href="/terms" className="underline hover:text-[#111111]">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-[#111111]">
            Privacy Policy
          </Link>
          .
        </p>

        <p className="mt-4 text-center text-xs text-[#111111]/55">
          Returning to the demo?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#111111] underline underline-offset-4 hover:opacity-75"
          >
            Continue
          </Link>
        </p>
      </div>
    </div>
  );
}
