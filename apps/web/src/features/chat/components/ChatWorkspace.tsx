import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Send } from "lucide-react";
import type { FormEvent, RefObject } from "react";
import SikloSpinner from "@/shared/components/loader/SikloSpinner";
import UserAvatar from "@/shared/components/avatar/UserAvatar";
import { saveCreateGroupDraft } from "@/features/groups/utils/groupDraftStorage";
import type { ChatMessage } from "../utils/chat.utils";

const STARTER_PROMPTS = [
  "Help me draft a new Paluwagan group",
  "How do Paluwagan turn modes work?",
  "Calculate contributions for 10 members",
  "How do organizers record and confirm payouts?",
] as const;

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSendMessage: (prompt: string) => Promise<void>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  error: Error | null;
  getMessageText: (message: ChatMessage) => string;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  userAvatarUrl?: string | null;
  userName?: string | null;
}

export default function ChatWorkspace({
  messages,
  input,
  onInputChange,
  onSendMessage,
  onSubmit,
  isLoading,
  error,
  getMessageText,
  messagesEndRef,
  userAvatarUrl,
  userName,
}: ChatWorkspaceProps) {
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
                  Draft a Paluwagan group, explore turn modes, or estimate cycle
                  math.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full pt-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void onSendMessage(prompt)}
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
                  {message.groupDraft && (
                    <div className="mt-3 space-y-2.5 rounded-sm border border-brand-accent/30 bg-brand-accent-soft/60 p-3 text-xs text-foreground">
                      <p className="font-bold text-foreground">
                        Prepared Group Draft:{" "}
                        {message.groupDraft.name || "New Circle"}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-neutral-subtext siklo-tabular">
                        {message.groupDraft.contributionAmount !==
                          undefined && (
                          <span>
                            ₱
                            {message.groupDraft.contributionAmount.toLocaleString()}{" "}
                            / turn
                          </span>
                        )}
                        {message.groupDraft.maxMembers !== undefined && (
                          <span>{message.groupDraft.maxMembers} members</span>
                        )}
                        {message.groupDraft.billingCycle && (
                          <span>{message.groupDraft.billingCycle}</span>
                        )}
                        {message.groupDraft.payoutSequence && (
                          <span>{message.groupDraft.payoutSequence}</span>
                        )}
                      </div>
                      <Link
                        href="/group/create"
                        onClick={() => {
                          if (message.groupDraft) {
                            saveCreateGroupDraft(message.groupDraft);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-sm bg-brand-accent px-3 py-1.5 text-[11px] font-bold text-brand-accent-foreground transition-colors hover:bg-brand-accent-hover"
                      >
                        <span>Review & Create Group</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                </div>

                {isUser && (
                  <UserAvatar
                    src={userAvatarUrl}
                    name={userName}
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
                  {error.message || "Something went wrong. Please try again."}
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
            onSubmit={onSubmit}
            className="flex w-full items-center gap-2 rounded-sm border border-neutral-border bg-background p-1.5 pl-4 transition-colors duration-150 focus-within:border-brand-accent focus-within:ring-2 focus-within:ring-brand-accent/20"
          >
            <input
              value={input}
              onChange={(event) => onInputChange(event.target.value)}
              aria-label="Message Siklo"
              placeholder="Ask to draft a group, explain turn modes, or estimate contributions..."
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
