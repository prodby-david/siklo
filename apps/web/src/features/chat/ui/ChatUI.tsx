"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Send,
  Crown,
  CheckCircle2,
  ArrowRight,
  LifeBuoy,
} from "lucide-react";
import ChatSkeleton from "../components/ChatSkeleton";
import SikloSpinner from "@/shared/components/loader/SikloSpinner";
import UserAvatar from "@/shared/components/avatar/UserAvatar";
import useChatUI from "../hooks/useChatUI";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";

export default function ChatUI() {
  const {
    messages,
    input,
    setInput,
    handleSubmit,
    isLoading,
    error,
    getMessageText,
    messagesEndRef,
  } = useChatUI();
  const { data: user, isLoading: isUserLoading } = useGetCurrentName();

  if (isUserLoading) {
    return <ChatSkeleton />;
  }

  if (user?.subscriptionPlan !== "PREMIUM") {
    const currentPlan = user?.subscriptionPlan || "FREE";
    return (
      <div className="flex min-h-[calc(100dvh-61px)] md:min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 lg:p-8">
        <section className="mx-auto flex w-full max-w-xl flex-col siklo-surface overflow-hidden">
          <div className="siklo-surface-anchor border-b border-surface-inverse-border p-6 sm:p-8 text-center flex flex-col items-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-sm bg-brand-gold/20 text-brand-gold border border-brand-gold/40">
              <Crown className="h-6 w-6" />
            </div>

            <h1 className="text-xl sm:text-2xl siklo-display text-surface-inverse-foreground mb-2">
              Siklo AI Assistant is for Premium
            </h1>

            <p className="text-[13px] sm:text-sm text-surface-inverse-muted max-w-[46ch] leading-relaxed tracking-[0.005em] text-pretty">
              Instant answers on payout dates, rotation schedules, and group rules anytime.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between text-xs pb-3.5 border-b border-neutral-border">
              <span className="siklo-label text-neutral-subtext">Current Plan</span>
              <span className="rounded-sm bg-surface-sunken px-2.5 py-0.5 text-[11px] font-bold text-foreground uppercase tracking-[0.06em]">
                {currentPlan === "FREE" ? "Starter (Free)" : currentPlan}
              </span>
            </div>

            <ul className="divide-y divide-neutral-border text-[13px] sm:text-sm text-foreground leading-relaxed">
              <li className="flex items-center gap-3 py-2.5 first:pt-0">
                <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" />
                <span>24/7 answers on your groups and rotation rules</span>
              </li>
              <li className="flex items-center gap-3 py-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" />
                <span>Payout date calculations and turn schedule estimates</span>
              </li>
              <li className="flex items-center gap-3 py-2.5 last:pb-0">
                <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" />
                <span>Priority support without waiting in queue</span>
              </li>
            </ul>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                href="/pricing"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-brand-accent text-brand-accent-foreground text-xs sm:text-sm font-semibold shadow-accent hover:bg-brand-accent-hover transition-colors cursor-pointer"
              >
                <span>Upgrade to Premium (₱199/mo)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/assistance"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-surface-sunken border border-neutral-border text-foreground text-xs sm:text-sm font-semibold hover:border-neutral-border-strong transition-colors cursor-pointer"
              >
                <LifeBuoy className="w-4 h-4 text-neutral-subtext" />
                <span>Visit Assistance</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-61px)] md:h-screen w-full bg-card overflow-hidden">
      <header className="flex shrink-0 items-center justify-between border-b border-neutral-border bg-card px-4 py-3.5 sm:px-6 md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-neutral-border bg-surface-sunken">
            <Image
              src="/images/siklo-mascot.png"
              alt="Siklo"
              width={36}
              height={36}
              className="h-full w-full object-contain p-1"
              priority
            />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold tracking-tight text-foreground sm:text-base">
              Siklo Copilot
            </h1>
            <p className="truncate text-xs text-neutral-subtext">
              Paluwagan savings assistant
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto bg-background p-4 sm:p-6 md:p-8">
        <div className="flex w-full max-w-4xl mx-auto flex-col gap-3.5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center py-8 sm:py-14 max-w-2xl mx-auto space-y-5">
              <div className="w-14 h-14 rounded-sm bg-surface-inverse border border-surface-inverse-border flex items-center justify-center p-2.5">
                <Image
                  src="/images/siklo-mascot.png"
                  alt="Siklo Copilot"
                  width={48}
                  height={48}
                  className="object-contain"
                />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl siklo-display text-foreground">
                  How can I help with your Paluwagan?
                </h2>
                <p className="text-xs sm:text-sm text-neutral-subtext max-w-md mx-auto">
                  Ask about payout dates, turn math, or circle rules.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full pt-2">
                {[
                  "When is my next payout round?",
                  "How do Paluwagan turn schemes work?",
                  "Calculate contributions for 10 members",
                  "How do organizers disburse payouts safely?",
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setInput(prompt)}
                    className="p-4 rounded-sm border border-neutral-border bg-card hover:border-brand-accent/60 hover:bg-surface-sunken/50 text-left text-xs sm:text-sm font-semibold text-foreground transition-colors duration-150 cursor-pointer group flex items-center justify-between gap-2"
                  >
                    <span className="line-clamp-2">{prompt}</span>
                    <ArrowRight className="w-4 h-4 text-neutral-subtext group-hover:text-brand-accent group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => {
            const isUser = message.role === "user";
            const text = getMessageText(message);

            return (
              <div
                key={message.id}
                className={`flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-neutral-border bg-card">
                    <Image
                      src="/images/siklo-mascot.png"
                      alt="Siklo"
                      width={36}
                      height={36}
                      className="h-full w-full object-contain p-1"
                    />
                  </div>
                )}

                <div
                  className={`min-w-0 max-w-[85%] sm:max-w-[78%] lg:max-w-2xl rounded-sm px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? "rounded-tr-sm bg-brand-accent text-brand-accent-foreground font-medium"
                      : "rounded-tl-sm border border-neutral-border bg-card text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{text}</p>
                </div>

                {isUser && (
                  <UserAvatar
                    src={user?.avatarUrl}
                    name={user?.name}
                    seed={user?.id || user?.name}
                    size="md"
                    className="mt-0.5 border border-neutral-border"
                  />
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start justify-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-neutral-border bg-card">
                <Image
                  src="/images/siklo-mascot.png"
                  alt="Siklo"
                  width={36}
                  height={36}
                  className="h-full w-full object-contain p-1"
                />
              </div>
              <div className="flex items-center gap-2 rounded-sm border border-neutral-border bg-card px-4 py-2.5 text-xs sm:text-sm text-neutral-subtext">
                <SikloSpinner size="xs" tone="accent" />
                <span>Siklo is thinking</span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex justify-center px-2 py-1">
              <div className="max-w-md rounded-sm border border-danger-border bg-danger-bg px-4 py-2.5 text-center text-xs font-semibold text-danger">
                <span className="leading-relaxed">
                  {error.message ||
                    "Something went wrong. Please try again."}
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <footer className="shrink-0 border-t border-neutral-border bg-card p-3.5 sm:p-4 md:px-8">
        <div className="w-full max-w-4xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="flex w-full items-center gap-2 rounded-sm border border-neutral-border bg-background p-1.5 pl-4 transition-colors duration-150 focus-within:border-brand-accent focus-within:ring-2 focus-within:ring-brand-accent/20"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-label="Message Siklo"
              placeholder="Ask about Paluwagan rules, cycle dates, or payouts..."
              disabled={isLoading}
              className="h-10 min-w-0 flex-1 bg-transparent px-1 text-xs sm:text-sm text-foreground outline-none placeholder:text-neutral-subtext disabled:opacity-50"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={isLoading || !input.trim()}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-brand-accent text-brand-accent-foreground transition-colors duration-150 hover:bg-brand-accent-hover disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand-accent"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
}
