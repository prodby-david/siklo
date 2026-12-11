import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

interface SidebarBrandHeaderProps {
  onNavigate?: () => void;
  className?: string;
  action?: ReactNode;
}

export default function SidebarBrandHeader({
  onNavigate,
  className = "",
  action,
}: SidebarBrandHeaderProps) {
  return (
    <div
      className={`flex items-center justify-between mb-5 pb-4 px-2 border-b border-sidebar-border ${className}`}
    >
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex items-center gap-2.5 cursor-pointer"
      >
        <Image
          src="/images/siklo-logo.svg"
          width={108}
          height={44}
          alt="Siklo Logo"
          priority
          className="h-9 w-auto object-contain"
        />
      </Link>
      {action}
    </div>
  );
}
