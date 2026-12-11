import type { Metadata } from "next";
import ThemeProvider from "@/shared/providers/ThemeProvider";
import {
  MotionProvider,
  RouteProgressBar,
  RouteTransition,
} from "@/shared/motion";
import "./globals.css";
import { Toaster } from "sonner";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import TanstackQueryProvider from "@/shared/providers/TanstackQueryProvider";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Siklo",
  description: "A management tool for your paluwagan",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${bricolageGrotesque.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className={`${plusJakartaSans.className} min-h-full flex flex-col`}>
        <TanstackQueryProvider>
          <ThemeProvider>
            <MotionProvider>
              <RouteProgressBar />
              <RouteTransition scope="root" className="flex min-h-full flex-1 flex-col">
                {children}
              </RouteTransition>
            </MotionProvider>
          </ThemeProvider>
        </TanstackQueryProvider>
        <Toaster
          richColors
          closeButton
          toastOptions={{
            classNames: {
              toast:
                "rounded-sm bg-surface-elevated text-foreground font-medium shadow-elevated border border-neutral-border",
              success:
                "text-success bg-success-bg border border-success/30 font-semibold",
              error:
                "text-danger bg-danger-bg border border-danger-border font-semibold",
              closeButton:
                "rounded-sm border border-neutral-border bg-card text-neutral-subtext hover:text-foreground",
            },
          }}
          position="bottom-right"
        />
      </body>
    </html>
  );
}
