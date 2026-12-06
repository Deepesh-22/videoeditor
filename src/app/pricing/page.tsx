import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { Footer } from "@/components/layout/Footer";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <Navbar />
      <main className="pt-4">
        <PricingSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
