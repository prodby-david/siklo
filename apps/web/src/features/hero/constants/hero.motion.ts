import type { Variants } from "framer-motion";
import { SIKLO_EASE } from "@/shared/motion";

export const heroContainerVariants: Variants = {
  hidden: {
    opacity: 1,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export const heroVisualizerVariants: Variants = {
  hidden: {
    opacity: 1,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      ease: SIKLO_EASE,
    },
  },
};

export const heroTitleVariants: Variants = {
  hidden: {
    opacity: 1,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      ease: SIKLO_EASE,
    },
  },
};

export const heroSubtitleVariants: Variants = {
  hidden: {
    opacity: 1,
    y: 6,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.34,
      ease: SIKLO_EASE,
    },
  },
};

export const heroCtaVariants: Variants = {
  hidden: {
    opacity: 1,
    y: 6,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.34,
      ease: SIKLO_EASE,
    },
  },
};
