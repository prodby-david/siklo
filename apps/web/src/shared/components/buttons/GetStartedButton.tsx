"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Coins } from "lucide-react";
import { motion } from "framer-motion";
import { SIKLO_TAP_SUBTLE } from "@/shared/motion";

interface GetStartedButtonProps {
  text?: string;
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  onClick?: () => void;
}

export default function GetStartedButton({
  text = "Get Started",
  href = "/signin",
  className = "",
  size = "md",
  icon,
  onClick,
}: GetStartedButtonProps) {
  const sizeStyles = {
    sm: "h-9 px-4 text-xs font-semibold gap-1.5 shadow-xs",
    md: "h-11 px-6 text-sm font-bold gap-2 shadow-accent",
    lg: "h-12 px-7 text-sm sm:text-base font-bold gap-2.5 shadow-accent",
  };

  const iconSizes = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const resolvedIcon =
    icon === undefined ? <Coins className={iconSizes[size]} /> : icon;

  const content = (
    <>
      {resolvedIcon}
      <span>{text}</span>
    </>
  );

  const baseStyles = `flex items-center justify-center rounded-sm bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover cursor-pointer tracking-[-0.01em] transition-colors duration-150 ${sizeStyles[size]} ${className}`;

  if (href) {
    return (
      <motion.div
        whileTap={SIKLO_TAP_SUBTLE}
        className="inline-block"
      >
        <Link href={href} onClick={onClick} className={baseStyles}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={SIKLO_TAP_SUBTLE}
      onClick={onClick}
      className={baseStyles}
    >
      {content}
    </motion.button>
  );
}
