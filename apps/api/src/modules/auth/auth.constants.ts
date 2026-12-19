import type { CookieOptions } from 'express';

export const ACCESS_TOKEN_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function getAccessTokenCookieOptions(): CookieOptions {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  };
}
