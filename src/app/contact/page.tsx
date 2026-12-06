"use client";

import React, { useState } from "react";
import { Check, Mail, MessageSquare } from "lucide-react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";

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
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-4xl px-4 pt-12 sm:px-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="rounded-[28px] bg-[#0D0D0F] p-8 text-white md:col-span-5">
            <span className="font-mono text-xs uppercase text-white/50">
              Support & Partnerships
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              Get in touch with us.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              A connected AI video & motion studio built to turn raw footage
              into scroll-stopping edits.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/15 pt-6 text-sm">
              <div>
                <p className="font-mono text-[11px] text-white/45">Email us</p>
                <p className="mt-0.5 font-medium">contact@heavenclip.com</p>
              </div>
              <div>
                <p className="font-mono text-[11px] text-white/45">Instagram</p>
                <p className="mt-0.5 font-medium">@heavenclip_</p>
              </div>
              <div>
                <p className="font-mono text-[11px] text-white/45">
                  Response SLA
                </p>
                <p className="mt-0.5 font-medium text-emerald-400">
                  Under 24 hours, every day
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-black/[0.06] bg-white p-8 shadow-sm md:col-span-7">
            {ticket ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-xl font-semibold text-[#0D0D0F]">
                  Message received ({ticket})
                </h2>
                <p className="mt-1 text-sm text-[#52525B]">
                  We’ll reply to {email} within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-xl font-semibold text-[#0D0D0F]">
                  Send a message
                </h2>

                <div>
                  <label className="block font-mono text-xs text-[#6E6E73]">
                    Full Name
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
                  <label className="block font-mono text-xs text-[#6E6E73]">
                    Email Address
                  </label>
                  <div className="mt-1 flex items-center gap-2 rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-2.5 focus-within:bg-white">
                    <Mail className="h-4 w-4 text-[#6E6E73]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full bg-transparent text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#6E6E73]">
                    How can we help?
                  </label>
                  <div className="mt-1 flex items-start gap-2 rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-2.5 focus-within:bg-white">
                    <MessageSquare className="mt-1 h-4 w-4 text-[#6E6E73]" />
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your creator workflow or enterprise volume…"
                      className="w-full bg-transparent text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full rounded-full bg-[#0D0D0F] py-3 text-sm font-semibold text-white transition hover:bg-black"
                >
                  {sending ? "Sending…" : "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <ObsidianFooter />
    </div>
  );
}
