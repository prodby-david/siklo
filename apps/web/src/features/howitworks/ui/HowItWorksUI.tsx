import HowItWorksSection from "./HowItWorksSection";
import FinancialLifecycleSection from "@/shared/components/workflow/FinancialLifecycleSection";
import PaluwaganSimulator from "../components/simulator/PaluwaganSimulator";
import PaluwaganGuide from "../components/PaluwaganGuide";

export default function HowItWorksUI() {
  return (
    <>
      <div id="how-it-works-steps" className="w-full scroll-mt-24">
        <HowItWorksSection />
      </div>

      <section
        id="financial-workflow"
        className="relative z-10 w-full scroll-mt-24 border-t border-neutral-border bg-transparent py-20 transition-colors duration-300 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FinancialLifecycleSection />
        </div>
      </section>

      <section
        id="cycle-calculator"
        className="relative z-10 w-full scroll-mt-24 border-y border-neutral-border bg-surface-sunken/70 py-20 transition-colors duration-300 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PaluwaganSimulator />
        </div>
      </section>

      <section
        id="best-practices"
        className="relative z-10 w-full scroll-mt-24 border-b border-neutral-border bg-transparent py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PaluwaganGuide />
        </div>
      </section>
    </>
  );
}
