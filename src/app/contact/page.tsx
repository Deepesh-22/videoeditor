"use client";

import React, { useState } from "react";
import { Check, Mail, MessageSquare } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [ticket, setTicket] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (res.ok) {
        const data = await res.json();
        setTicket(data.ticketId);
      }
    } finally {
      setSending(false);
    }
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
            {ticket ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white">
                  <Check className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-xl font-medium tracking-[-0.03em] text-[#111111]">
                  Message sent ({ticket})
                </h2>
                <p className="mt-1 text-sm text-[#111111]/60">
                  We will reply to {email} under 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-medium tracking-[-0.03em] text-[#111111]">
                    Send a message
                  </h2>
                  <p className="mt-1 text-xs text-[#111111]/55">
                    Fill out the form below with your details and message.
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
                  disabled={sending}
                  className="w-full rounded-full bg-[#111111] py-3 text-sm font-medium text-white transition hover:bg-[#27272A]"
                >
                  {sending ? "Sending…" : "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
