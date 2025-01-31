import { ChatInput } from "@/components/chat-input";
import { ChatMessages } from "@/components/chat-messages";
import AgentsLayout from "@/components/layouts/agents-layout";
import AgentChatLayout from "@/components/layouts/chat-layout";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Large, Small } from "@/components/ui/typography";
import { useGetAgent } from "@/hooks/data-fetching/useAgent";
import { useCreateSession, useGetSessions } from "@/hooks/data-fetching/useSession";
import { generateUniqueSessionName } from "@/lib/session-utils";
import { cn } from "@/lib/utils";
import { useRouter } from "next/router";
import { ReactElement, useState } from "react";
import AgentChatSvg from "../../../../../../public/images/agentChatSvg";

export default function AgentChatHomePage() {
  const router = useRouter();
  const [defaultMessage, setDefaultMessage] = useState("");

  const { data: agentResponse, isLoading } = useGetAgent(router.query.agent as string);

  const agent = agentResponse?.data;

  const { mutate: createSession, isPending: isCreatingSession } = useCreateSession(agent?.id || "");

  const { data: sessionsData } = useGetSessions(agent?.id || "");

  const [messages, setMessages] = useState<Array<{ id: string; content: string; role: "user" | "assistant"; status?: "thinking" }>>([]);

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
      const existingSessions = sessionsData?.data.agent_sessions || [];
      const newSessionName = generateUniqueSessionName(existingSessions);

      createSession(
        { session_name: newSessionName },
        {
          onSuccess: (response) => {
            router.push(`/dashboard/agents/${agent.id}/chat/${response.data.id}?message=${encodeURIComponent(message)}`);
          }
        }
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 p-4 sm:p-6 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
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
                    <span className="text-gray-400 text-xs">
                      Builder
                      <br />
                      @xiyuan_hu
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

      <ChatInput defaultMessage={defaultMessage} onSubmit={handleSubmit} isSending={isCreatingSession} />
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
