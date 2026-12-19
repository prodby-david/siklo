import AboutSection from "./AboutSection";
import TrustCards from "../components/TrustCards";
import PaluwaganSafetyStandards from "../components/PaluwaganSafetyStandards";
import AboutCoreValues from "../components/AboutCoreValues";
import PaluwaganTermsGuide from "../components/PaluwaganTermsGuide";
import FinancialLifecycleSection from "@/shared/components/workflow/FinancialLifecycleSection";
import { defaultAboutItems } from "../constants/about.constants";

export default function AboutUI() {
  return (
    <>
      <div id="overview" className="w-full scroll-mt-24">
        <AboutSection
          title="A simple, clear way to save together."
          description="Siklo is a clean online notebook for your Paluwagan. It helps everyone see who has paid, who gets the money next, and keeps your records safe and clear."
          items={defaultAboutItems}
        />
      </div>

      <section
        id="core-pillars"
        className="relative z-10 w-full scroll-mt-24 border-y border-neutral-border bg-surface-sunken/70 py-20 transition-colors duration-300 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AboutCoreValues />
        </div>
      </section>

      <section
        id="terms-guide"
        className="relative z-10 w-full scroll-mt-24 border-b border-neutral-border bg-transparent py-20 transition-colors duration-300 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PaluwaganTermsGuide />
        </div>
      </section>

      <section
        id="transparency"
        className="relative z-10 w-full scroll-mt-24 border-b border-neutral-border bg-surface-sunken/70 py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TrustCards />
        </div>
      </section>

      <section
        id="financial-workflow"
        className="relative z-10 w-full scroll-mt-24 border-b border-neutral-border bg-transparent py-20 transition-colors duration-300 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FinancialLifecycleSection />
        </div>
      </section>

      <section
        id="safety-standards"
        className="relative z-10 w-full scroll-mt-24 bg-surface-sunken/70 py-20 transition-colors duration-300 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PaluwaganSafetyStandards />
        </div>
      </section>
    </>
  );
}
