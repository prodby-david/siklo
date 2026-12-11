import { Mail, Clock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { CopyMicroButton } from "@/shared/components/delight";
import { SUPPORT_CONTACT_INFO } from "../constants/support.constants";

export default function SupportChannelsCard() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="siklo-surface-anchor rounded-sm border border-surface-inverse-border p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-sm bg-surface-inverse-foreground/10 border border-surface-inverse-border text-teal-400 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base siklo-display text-surface-inverse-foreground">
                Official Helpdesk Email
              </h3>
              <p className="text-[13px] text-surface-inverse-muted mt-1 leading-relaxed tracking-[0.005em] text-pretty">
                Send us inquiries, screenshots, or dispute notices directly.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 p-3 rounded-sm bg-surface-inverse-foreground/10 border border-surface-inverse-border">
            <span className="text-xs font-mono font-medium tracking-wider text-surface-inverse-foreground truncate">
              {SUPPORT_CONTACT_INFO.email}
            </span>
            <CopyMicroButton
              value={SUPPORT_CONTACT_INFO.email}
              onCopied={() => toast.success("Support email copied to clipboard!")}
              variant="accent"
              size="xs"
              title="Copy email"
              liveAnnouncement="Support email copied to clipboard"
            />
          </div>
        </div>

        <div className="siklo-surface p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-accent shrink-0" />
              <h3 className="text-base font-bold tracking-tight text-foreground">
                Customer Care Hours
              </h3>
            </div>
            <p className="text-xs text-neutral-subtext leading-relaxed">
              {SUPPORT_CONTACT_INFO.serviceHours}
            </p>
          </div>

          <div className="p-3 rounded-sm bg-surface-sunken text-xs font-medium text-foreground">
            {SUPPORT_CONTACT_INFO.averageResponseTime}
          </div>
        </div>
      </div>

      <div className="siklo-surface-sunken p-5 space-y-1.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-accent shrink-0" />
          <h4 className="text-sm font-bold text-foreground">
            Account Protection Reminder
          </h4>
        </div>
        <p className="text-xs text-neutral-subtext leading-relaxed">
          Siklo will never ask for your banking passwords, GCash MPIN, or SMS OTP codes.
        </p>
      </div>
    </div>
  );
}
