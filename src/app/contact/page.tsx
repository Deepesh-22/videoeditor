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
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar />

      <main className="heaven-hero-glow mx-auto max-w-4xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="rounded-3xl border border-white/10 bg-[#121216] p-7 md:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              Contact us
            </p>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Need more information? Get in touch with us.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              A connected AI video editing platform designed to help creators
              turn raw footage into polished, scroll-stopping content.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm">
              <div>
                <p className="text-xs text-zinc-500">Email us</p>
                <a
                  href="mailto:contact@heavenclip.com"
                  className="mt-0.5 block font-medium text-white hover:text-violet-300"
                >
                  contact@heavenclip.com
                </a>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Instagram</p>
                <a
                  href="https://www.instagram.com/heavenclip_/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-0.5 block font-medium text-white hover:text-violet-300"
                >
                  @heavenclip_
                </a>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Response time</p>
                <p className="mt-0.5 font-medium text-emerald-400">
                  Under 24 hours, every day
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#121216] p-7 md:col-span-7">
            {ticket ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                  <Check className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-white">
                  Message sent ({ticket})
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  We will reply to {email} under 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Send a message
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Fill out the form below with your details and message.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Full Name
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
                  <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-white/12 bg-[#09090B] px-4 py-2.5 focus-within:border-violet-500">
                    <Mail className="h-4 w-4 text-zinc-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Message
                  </label>
                  <div className="mt-1.5 flex items-start gap-2 rounded-2xl border border-white/12 bg-[#09090B] px-4 py-2.5 focus-within:border-violet-500">
                    <MessageSquare className="mt-1 h-4 w-4 text-zinc-500" />
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help?"
                      className="w-full bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition hover:bg-zinc-200"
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
