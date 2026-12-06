import Link from "next/link";
import { HeavenClipLogo } from "@/components/brand/HeavenClipMark";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] p-4 text-[#111111]">
      <div className="w-full max-w-md rounded-[28px] border border-black/[0.08] bg-white p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.12)]">
        <HeavenClipLogo size={28} variant="light" />
        <h1 className="mt-6 text-2xl font-medium tracking-[-0.035em]">Password <span className="font-normal">(reset)</span></h1>
        <p className="mt-3 text-sm leading-relaxed text-[#111111]/65">
          This prototype does not have account authentication or password reset emails. No reset link has been sent.
        </p>
        <Link href="/login" className="mt-6 inline-flex rounded-full bg-[#111111] px-5 py-3 text-sm font-medium text-white">Continue to the demo</Link>
      </div>
    </div>
  );
}
