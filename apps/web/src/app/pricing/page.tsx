import type { Metadata } from "next";
import PricingView from "@/features/pricing/components/PricingView";

export const metadata: Metadata = {
  title: "Pricing & Plans | Siklo - Simple Paluwagan Tracking",
  description:
    "Compare Siklo Starter, Pro, and Premium plans for managing Paluwagan savings circles with zero hidden payout cuts.",
};

export default function PricingPage() {
  return <PricingView />;
}
