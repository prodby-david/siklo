import { flushSync } from "react-dom";

let activeTransition: ViewTransition | null = null;

export function switchThemeSmoothly(
  nextTheme: string,
  currentTheme: string | undefined,
  setTheme: (theme: string) => void,
) {
  if (nextTheme === currentTheme) {
    return;
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    setTheme(nextTheme);
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (
    prefersReducedMotion ||
    typeof document.startViewTransition !== "function"
  ) {
    setTheme(nextTheme);
    return;
  }

  if (activeTransition) {
    try {
      activeTransition.skipTransition();
    } catch {
      activeTransition = null;
    }
  }

  const root = document.documentElement;
  root.setAttribute("data-theme-transition", "true");

  try {
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    activeTransition = transition;

    transition.finished
      .catch(() => undefined)
      .finally(() => {
        if (activeTransition === transition) {
          activeTransition = null;
          root.removeAttribute("data-theme-transition");
        }
      });
  } catch {
    activeTransition = null;
    root.removeAttribute("data-theme-transition");
    setTheme(nextTheme);
  }
}
