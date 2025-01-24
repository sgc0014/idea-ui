import { useRouter } from "next/router";

import { ChatInput } from "@/components/chat-input";
import AgentsLayout from "@/components/layouts/agents-layout";
import AgentChatLayout from "@/components/layouts/chat-layout";

import { ChatMessages } from "@/components/chat-messages";
import { ReactElement, useEffect, useState } from "react";

export default function AgentChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<
    Array<{
      id: string;
      content: string;
      role: "user" | "assistant";
      status?: "thinking" | "running" | "error";
      steps?: { name: string; completed: boolean }[];
      image?: string;
    }>
  >([]);

  const handleSubmit = (message: string, image?: File) => {
    const newMessage = {
      id: Date.now().toString(),
      content: message,
      role: "user" as const,
      image: image ? URL.createObjectURL(image) : undefined,
    };
    setMessages((prev) => [...prev, newMessage]);

    // Simulate thinking state
    const assistantThinkingMessage = {
      id: (Date.now() + 1).toString(),
      content: "",
      role: "assistant" as const,
      status: "thinking",
    };
    setMessages((prev) => [...prev, assistantThinkingMessage as any]);

    // Simulate response after 2 seconds
    setTimeout(() => {
      const mockResponses = [
        "I've found 3 overdue invoices totaling $8,530.00. Would you like me to show you the details?",
        "Here's a summary of all overdue invoices for Q4 2024:\n\n- INV-10045 from Stellar Food Inc.: $5,400.00 (15 days overdue)\n- INV-10067 from Global Supplies LLC: $2,150.00 (25 days overdue)\n- INV-10089 from Apex Traders: $980.00 (20 days overdue)\n\nTotal Outstanding Balance: $8,530.00\n\nAll reminders are ready for your approval. Would you like me to send them?",
        "I've analyzed the payment patterns and identified these overdue invoices. Should I prepare payment reminder emails for these clients?",
      ];

      const assistantResponse = {
        id: (Date.now() + 2).toString(),
        content:
          mockResponses[Math.floor(Math.random() * mockResponses.length)],
        role: "assistant" as const,
        steps: [
          { name: "Analyzing payment records", completed: true },
          { name: "Generating summary", completed: true },
          { name: "Preparing response", completed: true },
        ],
      };

      setMessages((prev) =>
        prev.map((msg) => (msg.status === "thinking" ? assistantResponse : msg))
      );
    }, 2000);
  };

  const scrollToBottom = () => {
    const chatContainer = document.querySelector(".overflow-y-auto");
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  };

  useEffect(() => {
    const message = router.query.message;
    if (typeof message === "string" && message && messages.length === 0) {
      handleSubmit(decodeURIComponent(message));
      // Clear the message query parameter from the URL
      const { message: _, ...restQuery } = router.query;
      console.log("underscore", _);
      router.replace(
        {
          pathname: router.pathname,
          query: restQuery,
        },
        undefined,
        { shallow: true }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.query.message, messages.length]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-4 sm:p-6">
          <div className="flex flex-col gap-7">
            <ChatMessages messages={messages} />
          </div>
        </div>
      </div>
      <div className="">
        <div className="max-w-3xl mx-auto">
          <ChatInput onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  );
}

AgentChatPage.getLayout = function getLayout(page: ReactElement) {
  return (
    <AgentsLayout>
      <AgentChatLayout>{page}</AgentChatLayout>
    </AgentsLayout>
  );
};
