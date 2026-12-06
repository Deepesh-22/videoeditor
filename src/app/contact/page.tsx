"use client";

import React, { useState } from "react";
import { Mail, MessageSquare } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`HeavenClip enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`);
    setOpened(true);
    window.location.href = `mailto:contact@heavenclip.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 sm:pt-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="rounded-[28px] border border-black/[0.08] bg-white p-7 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] md:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/45">
              Contact us
            </p>
            <h1 className="mt-2 text-2xl font-medium leading-[1.06] tracking-[-0.04em] text-[#111111] sm:text-3xl">
              Need more info?
              <br />
              Get in <span className="font-normal">(touch)</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#111111]/60">
              A connected AI video editing platform designed to help creators
              turn raw footage into polished, scroll-stopping content.
            </p>

            <div className="mt-8 space-y-4 border-t border-black/[0.08] pt-6 text-sm">
              <div>
                <p className="text-xs text-[#111111]/45">Email us</p>
                <a
                  href="mailto:contact@heavenclip.com"
                  className="mt-0.5 block font-medium text-[#111111] underline underline-offset-4 hover:opacity-70"
                >
                  contact@heavenclip.com
                </a>
              </div>
              <div>
                <p className="text-xs text-[#111111]/45">Instagram</p>
                <a
                  href="https://www.instagram.com/heavenclip_/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-0.5 block font-medium text-[#111111] hover:opacity-70"
                >
                  @heavenclip_
                </a>
              </div>
              <div>
                <p className="text-xs text-[#111111]/45">Response time</p>
                <p className="mt-0.5 font-medium text-[#111111]">
                  Under 24 hours, every day
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-black/[0.08] bg-white p-7 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.08)] md:col-span-7">
            <>
              {opened && <p role="status" className="mb-4 rounded-2xl bg-[#F7F7F5] p-3 text-sm text-[#111111]/70">Your email app should open with a draft. Send it there; the website has not sent a message.</p>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-medium tracking-[-0.03em] text-[#111111]">
                    Send a message
                  </h2>
                  <p className="mt-1 text-xs text-[#111111]/55">
                    This opens a draft in your email app; send it there.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#111111]/65">
                    Full Name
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
                  <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-black/12 bg-[#F7F7F5] px-4 py-2.5 focus-within:border-[#111111] focus-within:bg-white">
                    <Mail className="h-4 w-4 text-[#111111]/45" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#111111]/35 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#111111]/65">
                    Message
                  </label>
                  <div className="mt-1.5 flex items-start gap-2 rounded-2xl border border-black/12 bg-[#F7F7F5] px-4 py-2.5 focus-within:border-[#111111] focus-within:bg-white">
                    <MessageSquare className="mt-1 h-4 w-4 text-[#111111]/45" />
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help?"
                      className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#111111]/35 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#111111] py-3 text-sm font-medium text-white transition hover:bg-[#27272A]"
                >
                  Open email draft
                </button>
              </form>
            </>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
