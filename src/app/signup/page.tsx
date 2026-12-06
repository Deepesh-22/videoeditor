"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { HeavenClipMark } from "@/components/brand/HeavenClipMark";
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
          Create your account
        </h1>
        <p className="mt-1 text-xs text-[#6E6E73]">
          Start with 250 monthly credits & cloud ProjectSpec storage.
        </p>

        <form onSubmit={handleSignup} className="mt-6 space-y-4">
          <div>
            <label className="block font-mono text-xs text-[#6E6E73]">
              Full name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Elena Rostova"
              className="mt-1 w-full rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-2.5 text-sm focus:bg-white focus:outline-none"
            />
          </div>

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
            <label className="block font-mono text-xs text-[#6E6E73]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="mt-1 w-full rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-2.5 text-sm focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#0D0D0F] py-3 text-sm font-semibold text-white transition hover:bg-black"
          >
            Create Account
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] text-[#86868B]">
          By signing up you agree to our{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>

        <p className="mt-5 text-center text-xs text-[#6E6E73]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#0D0D0F] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
