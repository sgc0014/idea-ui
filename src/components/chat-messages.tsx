import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Bot, Check, Loader2 } from "lucide-react";
import Image from "next/image";
import { Button } from "./ui/button";

type Message = {
  id: string;
  content: string;
  role: "user" | "assistant";
  status?: "thinking" | "running" | "error";
  steps?: {
    name: string;
    completed: boolean;
  }[];
  image?: string;
};

interface ChatMessagesProps {
  messages: Message[];
}

export function ChatMessages({ messages }: ChatMessagesProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
      {messages.map((message) => (
        <div key={message.id} className={cn("flex gap-3 max-w-3xl mx-auto justify-start ")}>
          {message.role === "assistant" ? <Bot className="h-8 w-8" /> : <Avatar className={cn("h-8 w-8 bg-gray-500")} />}
          <div className="rounded-xl p-4 pt-0 max-w-[85%]">
            {message.image && (
              <div className="mb-2">
                <Image src={message.image} alt="Preview" className="h-20 w-20 object-cover rounded-lg" width={20} height={20} />
              </div>
            )}
            {message.content && <p className="text-sm sm:text-base leading-6">{message.content}</p>}

            {message.status === "thinking" && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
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
                <Button variant="outline" size="sm">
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
