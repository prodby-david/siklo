import type { Metadata } from "next";
import HeroSection from "@/features/hero/ui/HeroSection";
import RotationSystemSection from "@/features/hero/components/RotationSystemSection";
import PaluwaganComparisonSection from "@/features/hero/components/PaluwaganComparisonSection";
import PaluwaganFinalCtaSection from "@/features/hero/components/PaluwaganFinalCtaSection";
import Navbar from "@/shared/components/nav/Navbar";
import Footer from "@/shared/components/footer/Footer";

export const metadata: Metadata = {
  title: "Siklo | Transparent Digital Ledger for Philippine Paluwagan",
  description:
    "Organize your rotating savings group with total clarity. Track member contributions, rotation schedules, and payouts on one shared digital ledger.",
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background">
      <Navbar />
      <main className="flex w-full flex-1 flex-col items-center overflow-x-clip">
        <HeroSection />
        <RotationSystemSection />
        <PaluwaganComparisonSection />
        <PaluwaganFinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
