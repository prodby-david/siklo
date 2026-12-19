"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { api } from "@/shared/lib/axios";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import {
  getMessageText,
  type ChatGroupDraft,
  type ChatMessage,
} from "../utils/chat.utils";

const MAX_HISTORY_MESSAGES = 30;

function extractCreateGroupDraft(
  toolResults: unknown,
): ChatGroupDraft | undefined {
  if (!Array.isArray(toolResults)) return undefined;

  for (const entry of toolResults) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const output = (item.output ?? item.result) as
      | { action?: string; payload?: ChatGroupDraft }
      | undefined;
    if (output?.action === "CREATE_GROUP" && output.payload) {
      return output.payload;
    }
  }

  return undefined;
}

export default function useChatUI() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<
    "ready" | "submitted" | "streaming" | "error"
  >("ready");
  const [error, setError] = useState<Error | null>(null);
  const [input, setInput] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isLoading = status === "submitted" || status === "streaming";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const sendMessage = async (rawText: string) => {
    const inputVal = rawText.trim();
    if (!inputVal || isLoading) return;

    setError(null);
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: inputVal }],
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setStatus("submitted");

    const payloadMessages = updatedMessages
      .slice(-MAX_HISTORY_MESSAGES)
      .map(({ id, role, parts }) => ({ id, role, parts }));

    try {
      const response = await api.post("/chat", {
        messages: payloadMessages,
      });

      const replyText =
        typeof response.data?.reply === "string" && response.data.reply.trim()
          ? response.data.reply
          : "I understood your request. How else can I assist you?";
      const groupDraft = extractCreateGroupDraft(response.data?.toolResults);

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        parts: [{ type: "text", text: replyText }],
        groupDraft,
      };
      setMessages([...updatedMessages, assistantMessage]);
      setStatus("ready");
    } catch (err: unknown) {
      setError(new Error(getApiErrorMessage(err, "Something went wrong")));
      setStatus("error");
    }
  };

  const onFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await sendMessage(input);
  };

  return {
    messages,
    input,
    setInput,
    status,
    error,
    messagesEndRef,
    isLoading,
    sendMessage,
    handleSubmit: onFormSubmit,
    getMessageText,
  };
}
