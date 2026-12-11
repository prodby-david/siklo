export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/group",
  "/invites",
  "/assistance",
  "/chat",
  "/settings",
] as const;

export const ROUTE_PROGRESS_INITIAL = 0.24;
export const ROUTE_PROGRESS_MID = 0.58;
export const ROUTE_PROGRESS_CAP = 0.84;
export const ROUTE_PROGRESS_MID_MS = 160;
export const ROUTE_PROGRESS_CAP_MS = 460;
export const ROUTE_PROGRESS_RESET_MS = 220;
export const ROUTE_PROGRESS_FAILSAFE_MS = 6000;
