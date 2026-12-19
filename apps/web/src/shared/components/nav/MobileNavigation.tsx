"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import GetStartedButton from "@/shared/components/buttons/GetStartedButton";
import ThemeToggle from "@/shared/components/theme/ThemeToggle";
import { NAV_LINKS } from "@/shared/constants/nav.constants";
import { MotionCollapse } from "@/shared/motion";

interface MobileNavigationProps {
  pathname: string;
  isOpen: boolean;
  expandedMenu: string | null;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onToggleSubmenu: (menu: string) => void;
}

export default function MobileNavigation({
  pathname,
  isOpen,
  expandedMenu,
  onToggleMenu,
  onCloseMenu,
  onToggleSubmenu,
}: MobileNavigationProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMenu();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onCloseMenu]);

  return (
    <>
      <div className="flex items-center gap-2 md:hidden">
        <ThemeToggle />
        <button
          type="button"
          onClick={onToggleMenu}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-neutral-border/80 bg-transparent text-foreground/85 transition-colors duration-150 hover:bg-surface-sunken/80 hover:text-foreground"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      <div
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={`absolute left-0 top-16 grid w-full border-b border-neutral-border bg-card shadow-elevated transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
          isOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <div className="flex flex-col gap-1 p-4">
            {NAV_LINKS.map((navLink) => {
              const isActive = navLink.href === pathname;
              const hasSubItems = Boolean(navLink.subItems?.length);
              const isExpanded = expandedMenu === navLink.name;

              return (
                <div key={navLink.name} className="flex flex-col">
                  <div className="flex items-center justify-between gap-1">
                    <Link
                      href={navLink.href}
                      onClick={onCloseMenu}
                      className={`flex-1 rounded-sm px-3 py-2.5 text-sm tracking-[-0.01em] transition-colors ${
                        isActive
                          ? "bg-brand-accent-soft/75 font-semibold text-brand-accent"
                          : "font-medium text-foreground/80 hover:bg-surface-sunken/75 hover:text-foreground"
                      }`}
                    >
                      {navLink.name}
                    </Link>

                    {hasSubItems && (
                      <button
                        type="button"
                        onClick={() => onToggleSubmenu(navLink.name)}
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm text-neutral-subtext transition-colors hover:bg-surface-sunken/75 hover:text-foreground"
                        aria-label={`Toggle ${navLink.name} submenu`}
                        aria-expanded={isExpanded}
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-150 ${
                            isExpanded ? "rotate-180 text-brand-accent" : ""
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasSubItems && (
                    <MotionCollapse isOpen={isExpanded}>
                      <div className="ml-3 mt-1 flex flex-col gap-0.5 border-l border-neutral-border pl-3 pb-2">
                        {navLink.subItems?.map((subItem) => {
                          const SubItemIcon = subItem.icon;
                          return (
                            <Link
                              key={subItem.id}
                              href={subItem.href}
                              onClick={onCloseMenu}
                              className="flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs font-medium text-neutral-subtext transition-colors hover:bg-surface-sunken/75 hover:text-foreground"
                            >
                              <SubItemIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                              <span>{subItem.name}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </MotionCollapse>
                  )}
                </div>
              );
            })}

            <div className="mt-2 border-t border-neutral-border pt-3 [&>div]:w-full [&>div>a]:w-full">
              <GetStartedButton
                size="md"
                text="Get Started"
                icon={null}
                className="w-full"
                onClick={onCloseMenu}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
