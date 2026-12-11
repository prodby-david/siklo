"use client";

import { Send } from "lucide-react";
import { FormInput as Input } from "@/shared/components/inputs";
import { MotionPanelSwap } from "@/shared/motion";
import { CycleMilestoneSeal } from "@/shared/components/delight";
import { useHelpContactForm } from "../hooks/useHelpContactForm";

export default function HelpContactForm() {
  const {
    name,
    setName,
    email,
    setEmail,
    subject,
    setSubject,
    message,
    setMessage,
    submitted,
    handleSubmit,
    handleReset,
  } = useHelpContactForm();

  return (
    <div className="relative z-10 rounded-sm border border-neutral-border bg-card p-6 sm:p-8">
      <h2 className="siklo-display mb-2 text-xl text-foreground sm:text-2xl">
        Still need help?
      </h2>
      <p className="mb-6 text-sm leading-relaxed text-neutral-subtext">
        Submit a support request and our team will reply within 24 hours.
      </p>

      <MotionPanelSwap panelKey={submitted ? "sent" : "form"}>
        {submitted ? (
          <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <CycleMilestoneSeal size={46} tone="accent" variant="complete" />
            <div className="space-y-1.5">
              <h3 className="siklo-display text-lg text-foreground">
                Request Received
              </h3>
              <p className="max-w-sm text-pretty text-sm leading-relaxed text-neutral-subtext">
                Thank you for reaching out. We have sent a confirmation email to{" "}
                <span className="font-mono text-[13px] font-medium text-foreground">
                  {email}
                </span>
                .
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="mt-2 cursor-pointer rounded-sm bg-brand-accent px-5 py-2.5 text-sm font-semibold text-brand-accent-foreground transition-[background-color,transform] duration-150 hover:bg-brand-accent-hover active:scale-[0.98]"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                labelText="Name"
                placeholder="Juan Dela Cruz"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                type="text"
              />
              <Input
                labelText="Email"
                placeholder="juan@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                type="email"
              />
            </div>

            <Input
              labelText="Subject"
              placeholder="e.g., Payout verification issue"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              type="text"
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">Message</label>
              <textarea
                rows={4}
                placeholder="Describe your issue in detail..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="resize-none rounded-sm border border-neutral-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors placeholder:text-neutral-subtext focus:border-brand-accent focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-brand-accent px-5 py-3 text-sm font-semibold text-brand-accent-foreground transition-[background-color,transform] duration-150 hover:bg-brand-accent-hover active:scale-[0.98]"
            >
              <Send className="h-4 w-4" />
              Submit Request
            </button>
          </form>
        )}
      </MotionPanelSwap>
    </div>
  );
}
