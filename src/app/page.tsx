import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { HomeLanding } from "@/components/marketing/HomeLanding";
import { Footer } from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar />
      <main>
        <HomeLanding />
      </main>
      <Footer />
    </div>
  );
}
