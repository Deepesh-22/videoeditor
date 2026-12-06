"use client";

import React, { useState } from "react";
import { Calendar, Check, Clock } from "lucide-react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";
import { cn } from "@/lib/utils";

const SLOTS = [
  "10:00 AM IST",
  "11:30 AM IST",
  "02:00 PM IST",
  "04:30 PM IST",
  "07:00 PM IST",
];

export default function BookADemoPage() {
  const [selectedDay, setSelectedDay] = useState("Tomorrow");
  const [selectedSlot, setSelectedSlot] = useState(SLOTS[1]);
  const [email, setEmail] = useState("");
  const [booked, setBooked] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />

      <main className="mx-auto max-w-2xl px-4 pt-12 sm:px-6">
        <div className="rounded-[30px] border border-black/[0.06] bg-white p-8 shadow-sm sm:p-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1 font-mono text-xs text-[#52525B]">
            <Clock className="h-3.5 w-3.5" /> 15 minutes · Free founder walkthrough
          </span>

          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.045em] text-[#0D0D0F] sm:text-5xl">
            Book a (Demo)
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Pick a slot that works for you. Bring a raw clip or your startup URL
            and we’ll build a custom workflow live.
          </p>

          {booked ? (
            <div className="mt-8 rounded-2xl bg-emerald-50 p-6 text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <Check className="h-5 w-5 text-emerald-600" />
                <span>Demo confirmed for {selectedDay} at {selectedSlot}!</span>
              </div>
              <p className="mt-2 text-xs text-emerald-800">
                Calendar invite dispatched to {email}. Looking forward to showing you HeavenClip Studio.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email) setBooked(true);
              }}
              className="mt-8 space-y-5"
            >
              <div>
                <p className="mb-2 font-mono text-xs uppercase text-[#6E6E73]">
                  Select Day
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Tomorrow", "In 2 Days", "Friday", "Next Monday"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDay(d)}
                      className={cn(
                        "rounded-full px-4 py-2 text-xs font-semibold transition",
                        selectedDay === d
                          ? "bg-[#0D0D0F] text-white"
                          : "bg-[#F5F5F7] text-[#3F3F46]"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-xs uppercase text-[#6E6E73]">
                  Select Time
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={cn(
                        "inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 font-mono text-xs font-semibold transition",
                        selectedSlot === slot
                          ? "border-[#0D0D0F] bg-[#0D0D0F] text-white"
                          : "border-black/10 bg-[#F5F5F7] text-[#3F3F46]"
                      )}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-[#6E6E73]">
                  Your Work Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="mt-1.5 w-full rounded-2xl border border-black/15 bg-[#F5F5F7] px-4 py-3 text-sm text-[#0D0D0F] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-[#0D0D0F] py-3.5 text-sm font-semibold text-white transition hover:bg-black"
              >
                Confirm 15-min Demo →
              </button>
            </form>
          )}
        </div>
      </main>

      <ObsidianFooter />
    </div>
  );
}
