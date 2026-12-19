export interface ChatMessagePart {
  type: "text";
  text: string;
}

export interface ChatGroupDraft {
  name?: string;
  description?: string;
  contributionAmount?: number;
  maxMembers?: number;
  billingCycle?: string;
  cycleDuration?: number;
  payoutSequence?: string;
  isOrganizerParticipating?: boolean;
  organizerFeeAmount?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  parts: ChatMessagePart[];
  groupDraft?: ChatGroupDraft;
}

export function getMessageText(message: ChatMessage): string {
  if (message.parts && Array.isArray(message.parts)) {
    return message.parts
      .map((part) => (part.type === "text" ? part.text : ""))
      .join("");
  }
  return "";
}
