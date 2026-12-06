"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";
import { useStudioStore } from "@/store/useStudioStore";

export default function LoginPage() {
  const router = useRouter();
  const { signInDemo } = useStudioStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = email ? email.split("@")[0] : "Creator";
    signInDemo(displayName, email || "creator@heavenclip.com", "Creator");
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
          Sign in to <span className="font-normal">(continue)</span>
        </h1>
        <p className="mt-1 text-xs text-[#111111]/55">
          Welcome back. Sign in to start editing.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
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

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#111111]/65">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#111111] underline underline-offset-4 hover:opacity-70"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-2xl border border-black/12 bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#111111]/35 focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#111111] py-3 text-sm font-medium text-white transition hover:bg-[#27272A]"
          >
            Sign In
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[#111111]/40">
          <div className="h-px flex-1 bg-black/10" />
          <span>or</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        <button
          type="button"
          onClick={() => {
            signInDemo("Creator", "google@heavenclip.com", "Creator");
            router.push("/editor");
          }}
          className="w-full rounded-full border border-black/12 bg-[#F7F7F5] py-2.5 text-xs font-medium text-[#111111] transition hover:bg-black/[0.06]"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-xs text-[#111111]/55">
          Don’t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#111111] underline underline-offset-4 hover:opacity-75"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
