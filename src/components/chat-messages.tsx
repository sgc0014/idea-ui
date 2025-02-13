import { Avatar } from "@/components/ui/avatar";
import { useGetAgent } from "@/hooks/data-fetching/useAgent";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Check, ChevronDown, ChevronUp, CircleCheckBig } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/router";
import { useState } from "react";
import styles from "../styles/ui/chat-table.module.css";
import { Button } from "./ui/button";
import { ExtraSmall, Small } from "./ui/typography";

export type Message = {
  id: string;
  content: string;
  role: "user" | "assistant";
  status?: "thinking" | "running" | "error" | "cancelled";
  steps?: {
    name: string;
    completed: boolean;
    output?: string;
  }[];
  image?: string;
  originalMessage?: string;
};

interface ChatMessagesProps {
  messages: Message[];
  onRegenerate?: (message: string) => void;
  setAgentStepData?: ({ name, output }: { name: string; output: string }) => void;
}

export function ChatMessages({ messages, onRegenerate, setAgentStepData }: ChatMessagesProps) {
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});

  const router = useRouter();
  const { data: agentResponse } = useGetAgent(router.query.agent as string);

  const agent = agentResponse?.data;

  const toggleSteps = (messageId: string) => {
    setExpandedSteps((prev) => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 pb-0 space-y-6">
      {messages.map((message) => (
        <div key={message.id} className={cn("flex gap-3 mx-auto justify-start w-full")}>
          <div className="flex items-center"></div>
          {message.role === "assistant" ? (
            <div className="w-10 h-10 bg-gray-100 rounded-full border border-gray-200 flex items-center justify-center">
              <Image src={agent?.agent_icon_uri || ""} alt="Agent Icon" width={24} height={24} />
            </div>
          ) : (
            <Avatar className={cn("h-8 w-8 bg-gray-500")} />
          )}
          <div className={cn("rounded-xl p-4 pt-0 pl-2 flex-1", message.status === "cancelled" && "mt-2")}>
            {message.role === "assistant" && message.steps && message.steps.length > 0 && (
              <div onClick={() => toggleSteps(message.id)} className="mb-4 p-4 w-full rounded-xl border border-gray-20 hover:cursor-pointer">
                <Button variant="ghost" size="sm" className="w-full flex justify-between items-center p-0 h-auto hover:bg-transparent">
                  <div className="flex justify-start items-center gap-3">
                    <CircleCheckBig size={14} color="#10b981" />
                    <Small className="font-medium text-gray-900">
                      Steps ({message.steps.length}/{message.steps.length})
                    </Small>
                  </div>
                  {expandedSteps[message.id] ? <ChevronUp className="h-5 w-5 text-gray-500" /> : <ChevronDown className="h-5 w-5 text-gray-500" />}
                </Button>
                {expandedSteps[message.id] && (
                  <div className="mt-3 space-y-2">
                    {message.steps.map((step, index) => {
                      const agentStepData = { name: step.name, output: step.output || "" };

                      return (
                        <div
                          className="flex justify-between mr-4"
                          key={index}
                          onClick={(e) => {
                            e.stopPropagation();
                            setAgentStepData?.(agentStepData);
                          }}
                        >
                          <ExtraSmall className="flex items-center gap-2 text-gray-900 ml-6 font-normal">
                            {step.completed ? (
                              <CircleCheckBig size={14} color="#10b981" />
                            ) : (
                              <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                            )}
                            {step.name}
                          </ExtraSmall>
                          {step.output && <ArrowUpRight size={16} className="text-gray-400 hover:text-gray-500" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            {message.image && (
              <div className="mb-2">
                <Image src={message.image} alt="Preview" className="h-20 w-20 object-cover rounded-lg" width={20} height={20} />
              </div>
            )}
            {message.content && (
              <div className={`text-sm sm:text-base leading-6 ${styles.chatContent}`} dangerouslySetInnerHTML={{ __html: message.content }} />
            )}
            {message.status === "thinking" && (
              <div className="inline-flex animate-text-gradient bg-gradient-to-r from-[#ACACAC] via-[#363636] to-[#ACACAC] bg-[200%_auto] text-center text-transparent font-medium bg-clip-text mt-2">
                Thinking...
              </div>
            )}
            {message.status === "running" && message.steps && (
              <div className="space-y-2">
                <p className="text-sm text-gray-500">Running</p>
                <div className="space-y-1">
                  {message.steps.map((step) => (
                    <div key={step.name} className="flex items-center gap-2 text-sm">
                      {step.completed ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                      )}
                      {step.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {message.status === "error" && (
              <div className="space-y-4">
                <div className="text-red-500 text-sm">Hmm...something seems to have gone wrong.</div>
                <div className="text-sm text-gray-500">There was an error generating a response</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (onRegenerate && message.originalMessage) {
                      onRegenerate(message.originalMessage);
                    }
                  }}
                  disabled={!onRegenerate || !message.originalMessage}
                >
                  Regenerate
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
