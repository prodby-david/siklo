import type { NextConfig } from "next";

function buildConnectSources(): string {
  const sources = new Set<string>(["'self'"]);
  const candidates = [
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
    process.env.NEXT_PUBLIC_WEBSOCKET_URL,
  ].filter((value): value is string => Boolean(value));

  for (const candidate of candidates) {
    try {
      const origin = new URL(candidate).origin;
      sources.add(origin);
      if (origin.startsWith("https://")) {
        sources.add(origin.replace(/^https:/, "wss:"));
      } else if (origin.startsWith("http://")) {
        sources.add(origin.replace(/^http:/, "ws:"));
      }
    } catch {
      continue;
    }
  }

  return Array.from(sources).join(" ");
}

const isProduction = process.env.NODE_ENV === "production";
const scriptPolicy = isProduction
  ? "script-src 'self' 'unsafe-inline'"
  : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

const contentSecurityPolicy = [
  "default-src 'self'",
  scriptPolicy,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src ${buildConnectSources()}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  reactCompiler: true,
  devIndicators: false,
  poweredByHeader: false,
  ...(process.env.BUILD_STANDALONE === "true" && { output: "standalone" }),
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(process.env.NODE_ENV === "production"
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]
            : []),
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
