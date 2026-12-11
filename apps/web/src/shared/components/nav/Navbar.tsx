"use client";

import Image from "next/image";
import Link from "next/link";
import useNavbarState from "@/shared/hooks/useNavbarState";
import { ScrollProgressBar } from "@/shared/motion";
import DesktopNavigation from "./DesktopNavigation";
import MobileNavigation from "./MobileNavigation";

export default function Navbar() {
  const {
    pathname,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isScrolled,
    activeDesktopMenu,
    setActiveDesktopMenu,
    expandedMobileMenu,
    handleToggleMobileSubmenu,
    handleCloseMobileMenu,
  } = useNavbarState();

  const hasSolidBackground =
    isScrolled || isMobileMenuOpen || Boolean(activeDesktopMenu);

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-colors duration-200 ease-out ${
        hasSolidBackground
          ? "border-neutral-border bg-card/95 backdrop-blur-sm shadow-surface dark:bg-card/90"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-sm py-1 text-base font-bold tracking-tight text-foreground transition-opacity hover:opacity-90"
        >
          <Image
            src="/images/siklo-logo.svg"
            width={108}
            height={48}
            alt="Siklo Logo"
            className="h-8.5 w-auto object-contain"
            priority
          />
        </Link>

        <DesktopNavigation
          pathname={pathname}
          activeMenu={activeDesktopMenu}
          onActiveMenuChange={setActiveDesktopMenu}
        />
        <MobileNavigation
          pathname={pathname}
          isOpen={isMobileMenuOpen}
          expandedMenu={expandedMobileMenu}
          onToggleMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          onCloseMenu={handleCloseMobileMenu}
          onToggleSubmenu={handleToggleMobileSubmenu}
        />
      </div>
      <ScrollProgressBar visible={isScrolled} />
    </header>
  );
}
