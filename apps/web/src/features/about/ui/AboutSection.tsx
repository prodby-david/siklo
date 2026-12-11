"use client";

import AboutCard from "../components/AboutCard";
import AboutStatusCard from "../components/AboutStatusCard";
import { AboutProps } from "../types/about.types";

export default function AboutSection({
  title,
  description,
  items,
}: AboutProps) {
  return (
    <section className="relative z-10 flex w-full items-center justify-center bg-transparent py-16 sm:py-24 lg:py-28">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col gap-7 lg:col-span-6">
            <div className="flex flex-col items-start gap-4 text-left">
              <h1 className="siklo-display text-4xl leading-[1.04] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.5rem]">
                {title}
              </h1>

              <p className="max-w-[52ch] text-pretty text-base font-medium leading-[1.65] text-neutral-subtext sm:text-lg">
                {description}
              </p>
            </div>

            <AboutStatusCard />
          </div>

          <div className="divide-y divide-neutral-border overflow-hidden rounded-sm border border-neutral-border bg-card lg:col-span-6">
            {items.map((item) => (
              <AboutCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
