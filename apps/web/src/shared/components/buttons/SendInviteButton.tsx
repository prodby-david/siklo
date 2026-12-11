import { Send } from "lucide-react";

export default function SendInviteButton() {
  return (
    <button
      type="button"
      className="inline-flex h-10 items-center justify-center gap-2 rounded-sm bg-brand-accent px-4 text-sm font-semibold text-brand-accent-foreground shadow-xs transition-colors duration-150 hover:bg-brand-accent-hover active:scale-[0.99] cursor-pointer"
    >
      <Send className="w-4 h-4" />
      <span>Send Group Invite</span>
    </button>
  );
}
