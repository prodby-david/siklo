"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import GetStartedButton from "@/shared/components/buttons/GetStartedButton";
import ThemeToggle from "@/shared/components/theme/ThemeToggle";
import { NAV_LINKS } from "@/shared/constants/nav.constants";
import { MotionTabIndicator, SIKLO_EASE, SIKLO_EASE_EXIT } from "@/shared/motion";

interface DesktopNavigationProps {
  pathname: string;
  activeMenu: string | null;
  onActiveMenuChange: (menu: string | null) => void;
}

export default function DesktopNavigation({
  pathname,
  activeMenu,
  onActiveMenuChange,
}: DesktopNavigationProps) {
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!activeMenu) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        onActiveMenuChange(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onActiveMenuChange(null);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeMenu, onActiveMenuChange]);

  return (
    <nav ref={navRef} className="hidden items-center gap-1 md:flex">
      {NAV_LINKS.map((navLink) => {
        const isActive = navLink.href === pathname;
        const hasSubItems = Boolean(navLink.subItems?.length);
        const isOpen = activeMenu === navLink.name;

        return (
          <div
            key={navLink.name}
            className="relative py-2"
            onMouseEnter={() =>
              hasSubItems && onActiveMenuChange(navLink.name)
            }
            onMouseLeave={() => hasSubItems && onActiveMenuChange(null)}
            onFocus={() => hasSubItems && onActiveMenuChange(navLink.name)}
            onBlur={(event) => {
              if (
                hasSubItems &&
                !event.currentTarget.contains(event.relatedTarget as Node | null)
              ) {
                onActiveMenuChange(null);
              }
            }}
          >
            <div
              className={`relative inline-flex items-center rounded-sm transition-colors duration-150 ${
                isActive
                  ? "font-semibold text-brand-accent"
                  : "font-medium text-foreground/75 hover:bg-surface-sunken/70 hover:text-foreground"
              }`}
            >
              {isActive && (
                <MotionTabIndicator
                  layoutId="desktop-nav-active-pill"
                  className="pointer-events-none absolute inset-0 rounded-sm bg-brand-accent-soft/75"
                />
              )}
              <Link
                href={navLink.href}
                onClick={() => onActiveMenuChange(null)}
                className={`relative z-10 py-1.5 text-sm tracking-[-0.01em] ${
                  hasSubItems ? "pl-3 pr-1" : "px-3"
                }`}
              >
                {navLink.name}
              </Link>
              {hasSubItems && (
                <button
                  type="button"
                  onClick={() =>
                    onActiveMenuChange(isOpen ? null : navLink.name)
                  }
                  aria-label={`Toggle ${navLink.name} menu`}
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  className="relative z-10 flex cursor-pointer items-center py-2 pr-2.5 pl-0.5"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? "rotate-180 text-brand-accent" : "opacity-75"
                    }`}
                  />
                </button>
              )}
            </div>

            <AnimatePresence>
              {hasSubItems && isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.985 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 0.18, ease: SIKLO_EASE },
                  }}
                  exit={{
                    opacity: 0,
                    y: 4,
                    scale: 0.985,
                    transition: { duration: 0.12, ease: SIKLO_EASE_EXIT },
                  }}
                  className="siklo-surface-elevated absolute -left-3 top-full z-50 flex w-72 max-w-[calc(100vw-2rem)] origin-top-left flex-col gap-0.5 rounded-sm p-2"
                >
                  {navLink.subItems?.map((subItem) => {
                    const SubItemIcon = subItem.icon;
                    return (
                      <Link
                        key={subItem.id}
                        href={subItem.href}
                        onClick={() => onActiveMenuChange(null)}
                        className="group flex items-start gap-3 rounded-sm px-3 py-2.5 transition-colors hover:bg-surface-sunken/75"
                      >
                        <SubItemIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                        <span className="flex min-w-0 flex-col text-left">
                          <span className="text-sm font-semibold text-foreground transition-colors group-hover:text-brand-accent">
                            {subItem.name}
                          </span>
                          <span className="mt-0.5 text-xs leading-snug text-neutral-subtext">
                            {subItem.description}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      <div className="ml-3 flex items-center gap-2">
        <GetStartedButton size="sm" text="Get Started" icon={null} />
        <ThemeToggle />
      </div>
    </nav>
  );
}
