import Link from "next/link";
import Image from "next/image";
import { Globe } from "lucide-react";
import { FOOTER_SECTIONS } from "./footer.constants";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative w-full overflow-hidden border-t border-neutral-border bg-surface-sunken/85 py-12 dark:bg-surface-inverse sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-neutral-border/80 pb-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
            <Link
              href="/"
              className="flex items-center gap-2 self-start text-base font-bold text-foreground"
            >
              <Image
                src="/images/siklo-logo.svg"
                alt="Siklo Logo"
                width={112}
                height={48}
                className="h-8.5 w-auto object-contain"
              />
            </Link>

            <p className="max-w-[34ch] text-pretty text-sm leading-relaxed text-neutral-subtext">
              Transparent digital ledger for Philippine Paluwagan savings
              circles.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title} className="flex min-w-0 flex-col gap-3">
                <h4 className="siklo-label text-foreground/85">
                  {section.title}
                </h4>
                <ul className="flex flex-col gap-2 text-sm">
                  {section.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="inline-block py-0.5 font-medium leading-6 text-neutral-subtext transition-colors duration-150 hover:text-brand-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 pt-6 text-xs font-medium text-neutral-subtext sm:flex-row">
          <p className="text-center sm:text-left">
            &copy; {currentYear}{" "}
            <span className="font-semibold text-foreground">Siklo</span>. All
            rights reserved.
          </p>

          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-subtext">
            <Globe className="h-3.5 w-3.5 text-brand-accent" />
            <span>Philippines (PH)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
