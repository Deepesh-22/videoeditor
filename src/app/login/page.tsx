"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";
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
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] p-4">
      <div className="relative w-full max-w-md rounded-[30px] border border-black/[0.07] bg-white p-8 shadow-xl">
        <Link
          href="/"
          className="absolute right-5 top-5 rounded-full p-2 text-[#6E6E73] hover:bg-black/5 hover:text-[#0D0D0F]"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Link>

        <div className="flex items-center gap-2.5">
          <HeavenClipMark size={30} />
          <span className="text-lg font-semibold tracking-tight">heavenclip</span>
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-[#0D0D0F]">
          Sign in to continue
        </h1>
        <p className="mt-1 text-xs text-[#6E6E73]">
          Welcome back. Sign in to sync cloud projects & 4K render credits.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block font-mono text-xs text-[#6E6E73]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="mt-1 w-full rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-2.5 text-sm focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs text-[#6E6E73]">Password</label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#52525B] hover:text-[#0D0D0F]"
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
              className="mt-1 w-full rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-2.5 text-sm focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#0D0D0F] py-3 text-sm font-semibold text-white transition hover:bg-black"
          >
            Sign In
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[#86868B]">
          <div className="h-px flex-1 bg-black/10" />
          <span>or</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        <button
          type="button"
          onClick={() => {
            signInDemo("Creator Studio", "google@heavenclip.com", "Creator");
            router.push("/dashboard");
          }}
          className="w-full rounded-full border border-black/15 bg-[#F5F5F7] py-2.5 text-xs font-semibold text-[#0D0D0F] transition hover:bg-black/[0.06]"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-xs text-[#6E6E73]">
          Don’t have an account?{" "}
          <Link href="/signup" className="font-semibold text-[#0D0D0F] hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
