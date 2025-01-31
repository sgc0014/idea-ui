import { ChatInput } from "@/components/chat-input";
import { ChatMessages } from "@/components/chat-messages";
import AgentsLayout from "@/components/layouts/agents-layout";
import AgentChatLayout from "@/components/layouts/chat-layout";
import { useGetConversation, useSendMessage } from "@/hooks/data-fetching/useConversation";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/router";
import { ReactElement, useEffect, useRef, useState } from "react";

export default function AgentChatPage() {
  const router = useRouter();
  const { chat_id: sessionId, agent: agentId } = router.query;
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

  const urlMessageRef = useRef<string>("");
  const [skipInitialFetch, setSkipInitialFetch] = useState(true);
  const { data: conversationData, isLoading: chatsLoading } = useGetConversation(agentId as string, sessionId as string, skipInitialFetch);
  const { mutateAsync: sendMessage, isPending: isSending } = useSendMessage(agentId as string, sessionId as string);

  useEffect(() => {
    const message = router.query.message;
    if (typeof message === "string" && message && messages.length === 0) {
      urlMessageRef.current = decodeURIComponent(message);
      console.log("urlMessageRef.current before", urlMessageRef.current);
      handleSubmit(decodeURIComponent(message));
      // const { message: _, ...restQuery } = router.query;
      // router.replace(
      //   {
      //     pathname: router.pathname,
      //     query: restQuery
      //   },
      //   undefined,
      //   { shallow: true }
      // );
    }
    if (!message) {
      setSkipInitialFetch(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.query.message, messages.length]);

  useEffect(() => {
    if (conversationData?.data?.conversations.conversation) {
      const formattedMessages = conversationData.data.conversations.conversation
        .map((conv) => [
          {
            id: `${conv.conversation_datetime}-user`,
            content: conv.user_message,
            role: "user" as const,
            image: conv.attachments?.[0] // Assuming single attachment for now
          },
          {
            id: `${conv.conversation_datetime}-assistant`,
            content: conv.agent_response.message,
            role: "assistant" as const,
            steps: conv.agent_response.agent_steps.map((step) => ({
              name: step.step_name,
              completed: true
            }))
          }
        ])
        .flat();
      setMessages(formattedMessages);
    }
  }, [conversationData]);

  const handleSubmit = async (message: string, image?: File) => {
    const newMessage = {
      id: Date.now().toString(),
      content: message,
      role: "user" as const,
      image: image ? URL.createObjectURL(image) : undefined
    };
    setMessages((prev) => [...prev, newMessage]);

    const thinkingMessage = {
      id: (Date.now() + 1).toString(),
      content: "",
      role: "assistant" as const,
      status: "thinking" as const
    };
    setMessages((prev) => [...prev, thinkingMessage]);

    try {
      const response = await sendMessage({
        user_message: message,
        attachments_ids: image ? ["temp_id"] : undefined // You'll need to implement file upload
      });

      if (response?.data) {
        const assistantResponse = {
          id: (Date.now() + 2).toString(),
          content: response.data.message,
          role: "assistant" as const,
          steps: response.data.agent_steps.map((step) => ({
            name: step.step_name,
            completed: true
          }))
        };
        setMessages((prev) => prev.map((msg) => (msg.status === "thinking" ? assistantResponse : msg)));
      }
    } catch (error) {
      console.log("error", error);
      setMessages((prev) => prev.map((msg) => (msg.status === "thinking" ? { ...msg, status: "error", content: "Failed to get response" } : msg)));
    }
  };

  const scrollToBottom = () => {
    const chatContainer = document.querySelector(".overflow-y-auto");
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (chatsLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="animate-spin size-12" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto mb-4">
        <div className="max-w-3xl mx-auto p-5 px-0">
          <div className="flex flex-col gap-7">
            <ChatMessages messages={messages} />
          </div>
        </div>
      </div>
      <div className="">
        <div className="max-w-3xl mx-auto">
          <ChatInput onSubmit={handleSubmit} isSending={isSending} />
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
