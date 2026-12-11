"use client";

import { schemesData } from "../constants/schemes.constants";
import { bestPractices } from "../constants/howitworks.constants";
import PayoutSchemesGrid from "./PayoutSchemesGrid";
import BestPracticesList from "./BestPracticesList";

export default function PaluwaganGuide() {
  return (
    <div className="flex w-full flex-col gap-10">
      <h2 className="siklo-display text-3xl text-foreground sm:text-4xl lg:text-5xl">
        Group Circle Guidelines
      </h2>

      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <PayoutSchemesGrid schemes={schemesData} />
        <BestPracticesList practices={bestPractices} />
      </div>
    </div>
  );
}
