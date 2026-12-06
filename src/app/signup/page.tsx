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
  const [password, setPassword] = useState("");

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    signInDemo(name || "Creator", email || "creator@heavenclip.com", "Starter");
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
          Create your account
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Start editing short-form videos and launch videos with AI.
        </p>

        <form onSubmit={handleSignup} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Full name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1.5 w-full rounded-2xl border border-white/12 bg-[#09090B] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
            />
          </div>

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
            <label className="block text-xs font-medium text-zinc-400">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="mt-1.5 w-full rounded-2xl border border-white/12 bg-[#09090B] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition hover:bg-zinc-200"
          >
            Sign up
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
            signInDemo("Creator", "google@heavenclip.com", "Starter");
            router.push("/editor");
          }}
          className="w-full rounded-full border border-white/12 bg-[#09090B] py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
        >
          Continue with Google
        </button>

        <p className="mt-4 text-center text-[11px] text-zinc-500">
          By signing up you agree to our{" "}
          <Link href="/terms" className="underline hover:text-zinc-300">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-zinc-300">
            Privacy Policy
          </Link>
          .
        </p>

        <p className="mt-5 text-center text-xs text-zinc-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-violet-400 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
