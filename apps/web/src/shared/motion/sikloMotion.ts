import type { Transition, Variants } from "framer-motion";

export const SIKLO_EASE = [0.16, 1, 0.3, 1] as const;
export const SIKLO_EASE_EXIT = [0.4, 0, 1, 1] as const;

export const SIKLO_DURATION = {
  instant: 0.12,
  fast: 0.16,
  base: 0.24,
  overlay: 0.3,
  reveal: 0.42,
} as const;

export const SIKLO_SPRING = {
  tabs: {
    type: "spring",
    stiffness: 460,
    damping: 38,
    mass: 0.85,
  },
  sheet: {
    type: "spring",
    stiffness: 380,
    damping: 36,
    mass: 0.9,
  },
  snappy: {
    type: "spring",
    stiffness: 520,
    damping: 40,
    mass: 0.8,
  },
} as const satisfies Record<string, Transition>;

export const SIKLO_TRANSITION = {
  instant: {
    duration: SIKLO_DURATION.instant,
    ease: SIKLO_EASE,
  },
  fast: {
    duration: SIKLO_DURATION.fast,
    ease: SIKLO_EASE,
  },
  base: {
    duration: SIKLO_DURATION.base,
    ease: SIKLO_EASE,
  },
  exit: {
    duration: SIKLO_DURATION.fast,
    ease: SIKLO_EASE_EXIT,
  },
  overlay: {
    duration: SIKLO_DURATION.overlay,
    ease: SIKLO_EASE,
  },
  reveal: {
    duration: SIKLO_DURATION.reveal,
    ease: SIKLO_EASE,
  },
} as const satisfies Record<string, Transition>;

export const SIKLO_VIEWPORT = {
  once: true,
  amount: 0.12,
  margin: "0px 0px -32px 0px",
} as const;

export const sikloSettleVariants: Variants = {
  hidden: { opacity: 1, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SIKLO_TRANSITION.reveal,
  },
};

export const sikloFadeRiseVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SIKLO_TRANSITION.reveal,
  },
};

export const sikloStaggerContainerVariants: Variants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const sikloStaggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.34,
      ease: SIKLO_EASE,
    },
  },
};

export const sikloPanelSwitchVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: SIKLO_TRANSITION.base,
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: 0.14,
      ease: SIKLO_EASE_EXIT,
    },
  },
};

export const sikloBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: SIKLO_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.14, ease: SIKLO_EASE_EXIT },
  },
};

export const sikloSheetRightVariants: Variants = {
  hidden: { x: "100%" },
  visible: {
    x: 0,
    transition: SIKLO_SPRING.sheet,
  },
  exit: {
    x: "100%",
    transition: { duration: 0.2, ease: SIKLO_EASE_EXIT },
  },
};

export const sikloDrawerLeftVariants: Variants = {
  hidden: { x: "-100%" },
  visible: {
    x: 0,
    transition: SIKLO_SPRING.sheet,
  },
  exit: {
    x: "-100%",
    transition: { duration: 0.2, ease: SIKLO_EASE_EXIT },
  },
};

export const sikloModalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.97, y: 6 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SIKLO_TRANSITION.base,
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: 4,
    transition: { duration: 0.14, ease: SIKLO_EASE_EXIT },
  },
};

export const sikloCollapseVariants: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.2, ease: SIKLO_EASE_EXIT },
      opacity: { duration: 0.12, ease: SIKLO_EASE_EXIT },
    },
  },
  expanded: {
    height: "auto",
    opacity: 1,
    transition: {
      height: { duration: 0.26, ease: SIKLO_EASE },
      opacity: { duration: 0.2, delay: 0.04, ease: SIKLO_EASE },
    },
  },
};

export const SIKLO_TAP_SUBTLE = {
  scale: 0.985,
  transition: SIKLO_TRANSITION.instant,
} as const;
