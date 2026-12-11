import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/shared/components/nav/Navbar";
import Footer from "@/shared/components/footer/Footer";
import PolicySection from "@/features/policy/ui/PolicySection";

export const metadata: Metadata = {
  title: "Privacy Policy & Terms | Siklo",
  description: "Read Siklo's Privacy Policy and Terms of Service for data protection, transparent Paluwagan ledger guidelines, and user rights.",
};

export default function PolicyPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      <Navbar />
      <Suspense fallback={null}>
        <PolicySection />
      </Suspense>
      <Footer />
    </div>
  );
}
