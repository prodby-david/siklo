const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const url = {
  api: API_BASE_URL,
  websocket: process.env.NEXT_PUBLIC_WEBSOCKET_URL || API_BASE_URL,
} as const;
