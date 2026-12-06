import React from "react";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { OdometerPricingSection } from "@/components/marketing/OdometerPricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { ObsidianFooter } from "@/components/layout/ObsidianFooter";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <FloatingNavbar />
      <main className="pt-4">
        <OdometerPricingSection />
        <FaqSection />
      </main>
      <ObsidianFooter />
    </div>
  );
}
