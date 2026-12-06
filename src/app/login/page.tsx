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
    <div className="heaven-hero-glow flex min-h-screen items-center justify-center bg-[#09090B] p-4 text-[#FAFAFA]">
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#121216] p-8 shadow-2xl">
        <Link
          href="/"
          className="absolute right-5 top-5 rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Link>

        <HeavenClipLogo size={28} />

        <h1 className="mt-6 text-2xl font-bold text-white">
          Sign in to continue
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Welcome back. Sign in to start editing.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-2xl border border-white/12 bg-[#09090B] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-400">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-violet-400 hover:text-violet-300"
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
              className="mt-1.5 w-full rounded-2xl border border-white/12 bg-[#09090B] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition hover:bg-zinc-200"
          >
            Sign In
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
          <div className="h-px flex-1 bg-white/10" />
          <span>or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={() => {
            signInDemo("Creator", "google@heavenclip.com", "Creator");
            router.push("/editor");
          }}
          className="w-full rounded-full border border-white/12 bg-[#09090B] py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Don’t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-violet-400 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
