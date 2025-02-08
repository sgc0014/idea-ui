import { ChatInput } from "@/components/chat-input";
import { ChatMessages, Message } from "@/components/chat-messages";
import AgentsLayout from "@/components/layouts/agents-layout";
import AgentChatLayout from "@/components/layouts/chat-layout";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Large, Small } from "@/components/ui/typography";
import { useGetAgent } from "@/hooks/data-fetching/useAgent";
import { useCreateSession } from "@/hooks/data-fetching/useSession";
import { generateSessionNameFromMessage } from "@/lib/session-utils";
import { cn } from "@/lib/utils";
import { useRouter } from "next/router";
import { ReactElement, useState } from "react";
import AgentChatSvg from "../../../../../../public/images/agentChatSvg";

export default function AgentChatHomePage() {
  const router = useRouter();
  const [defaultMessage, setDefaultMessage] = useState("");

  const { data: agentResponse, isLoading } = useGetAgent(router.query.agent as string);

  const agent = agentResponse?.data;

  const { mutateAsync: createSession, isPending: isCreatingSession, cancelRequest: cancelSessionCreation } = useCreateSession(agent?.id || "");

  const [messages, setMessages] = useState<Array<Message>>([]);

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

    if (agent?.id) {
      const newSessionName = generateSessionNameFromMessage(message);

      try {
        await createSession(
          { session_name: newSessionName },
          {
            onSuccess: (response) => {
              router.push(`/dashboard/agents/${agent.id}/chat/${response.data.id}?message=${encodeURIComponent(message)}`);
            }
          }
        );
      } catch (error) {
        if ((error as any).name === "AbortError") {
          console.log("The session creation has been cancelled by user inside submit", error);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.status === "thinking" ? { ...msg, status: "cancelled", content: "Message has cancelled", originalMessage: message } : msg
            )
          );
        } else {
          console.log("error", error);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.status === "thinking" ? { ...msg, status: "error", content: "Failed to get response", originalMessage: message } : msg
            )
          );
        }
      }
    }
  };

  if (isLoading) {
    return (
      <>
        <div className="flex-1 p-4 flex items-center">
          <div className="max-w-3xl mx-auto w-full">
            <div className="p-5 px-0 flex flex-col gap-7">
              <div className="border border-gray-300 p-3 rounded-xl gap-3 flex flex-col">
                <div className="flex justify-between items-center">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <Skeleton className="h-8 w-16" />
                </div>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-16 w-full" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-6 w-32" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                  {[1, 2, 3, 4].map((index) => (
                    <Skeleton key={index} className="h-20 w-full rounded-lg" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <ChatInput defaultMessage={defaultMessage} onSubmit={handleSubmit} isSending={isCreatingSession} cancelRequest={cancelSessionCreation} />
      </>
    );
  }

  return (
    <>
      <div className={cn("flex-1 p-4 flex", messages.length === 0 ? "items-center" : "pt-0")}>
        <div className="max-w-3xl mx-auto w-full">
          <div className="p-5 px-0 flex flex-col gap-7">
            {messages.length === 0 ? (
              <>
                <div className="border border-gray-300 p-3 rounded-xl gap-3 flex flex-col">
                  <div className="flex justify-between items-center">
                    <Avatar className="h-12 w-12 bg-background border flex justify-center items-center">
                      <AgentChatSvg />
                    </Avatar>
                    <span className="text-gray-400 text-xs text-right">
                      Builder
                      <br />
                      {agent?.created_by_display_name}
                    </span>
                  </div>
                  <Large>{agent?.name}</Large>
                  <Small className="text-gray-700">{agent?.description}</Small>
                </div>
                <div className="space-y-3">
                  <Small className="font-medium">You might ask...</Small>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                    {agent?.sample_prompts?.map((promptObj, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="text-xs sm:text-sm min-w-[166px] h-auto whitespace-normal px-2 py-4 bg-gray-50 rounded-lg border border-gray-300 text-left items-start"
                        onClick={() => setDefaultMessage(promptObj.prompt)}
                      >
                        <Small className="leading-6">{promptObj.prompt}</Small>
                      </Button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-7">
                <ChatMessages messages={messages} />
              </div>
            )}
          </div>
        </div>
      </div>

      <ChatInput defaultMessage={defaultMessage} onSubmit={handleSubmit} isSending={isCreatingSession} cancelRequest={cancelSessionCreation} />
    </>
  );
}

AgentChatHomePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <AgentsLayout>
      <AgentChatLayout>{page}</AgentChatLayout>
    </AgentsLayout>
  );
};
