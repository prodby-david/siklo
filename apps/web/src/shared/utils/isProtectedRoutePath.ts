import { PROTECTED_ROUTE_PREFIXES } from "@/shared/constants/navigation-motion.constants";

export function isProtectedRoutePath(pathname: string | null): boolean {
  if (!pathname) return false;
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
