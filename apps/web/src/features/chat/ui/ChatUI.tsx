"use client";

import { resolveSubscriptionPlanKey } from "@siklo/shared-schemas";
import ChatSkeleton from "../components/ChatSkeleton";
import ChatPaywallView from "../components/ChatPaywallView";
import ChatWorkspace from "../components/ChatWorkspace";
import useChatUI from "../hooks/useChatUI";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { getPlanDisplayLabel } from "@/shared/utils/subscriptionPlan.utils";

export default function ChatUI() {
  const {
    messages,
    input,
    setInput,
    sendMessage,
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

  const planKey = resolveSubscriptionPlanKey(user?.subscriptionPlan);
  const planLabel = getPlanDisplayLabel(planKey);

  if (planKey !== "PREMIUM") {
    return <ChatPaywallView planKey={planKey} planLabel={planLabel} />;
  }

  return (
    <ChatWorkspace
      messages={messages}
      input={input}
      onInputChange={setInput}
      onSendMessage={sendMessage}
      onSubmit={handleSubmit}
      isLoading={isLoading}
      error={error}
      getMessageText={getMessageText}
      messagesEndRef={messagesEndRef}
      userAvatarUrl={user?.avatarUrl}
      userName={user?.name}
    />
  );
}
