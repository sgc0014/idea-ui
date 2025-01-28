import { ChatInput } from "@/components/chat-input";
import AgentsLayout from "@/components/layouts/agents-layout";
import AgentChatLayout from "@/components/layouts/chat-layout";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Large, Small } from "@/components/ui/typography";
import { useGetAgent } from "@/hooks/data-fetching/useAgent";
import { useRouter } from "next/router";
import { ReactElement, useState } from "react";

export default function AgentChatHomePage() {
  const suggestedActions = [
    "What are the unpaid invoices from last month?",
    "Send a reminder for invoices due this week.",
    "Generate a report of all payments received in the past 6 months.",
    "Which clients have the highest outstanding balances this quarter?"
  ];

  const router = useRouter();
  const [defaultMessage, setDefaultMessage] = useState("");

  const { data: agent, isLoading } = useGetAgent(router.query.agent as string);

  if (isLoading) {
    return (
      <div className="flex-1 p-4 sm:p-6 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 p-4 sm:p-6 flex items-center">
        <div className="max-w-3xl mx-auto">
          <div className="p-5 md:px-0 flex flex-col gap-7">
            <div className="border border-gray-300 p-3 rounded-xl gap-3 flex flex-col">
              <Avatar className="h-12 w-12 bg-primary"></Avatar>
              <Large>{agent?.name}</Large>
              <Small className="text-gray-700">
                {agent?.description ||
                  "Effortlessly track invoices, monitor payments, send reminders, and generate reports—all in one tool to simplify workflows and enhance cash flow management."}
              </Small>
            </div>
            <div className="space-y-3">
              <Small className="font-medium">You might ask...</Small>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                {suggestedActions.map((action) => (
                  <Button
                    key={action}
                    variant="outline"
                    className="text-xs sm:text-sm min-w-[166px] h-auto whitespace-normal px-2 py-4 bg-gray-50 rounded-lg border border-gray-300 text-left items-start"
                    onClick={() => setDefaultMessage(action)}
                  >
                    <Small className="leading-6">{action}</Small>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ChatInput
        defaultMessage={defaultMessage}
        onSubmit={(message) => router.push(`/dashboard/agents/${agent?.id}/chat/new?message=${encodeURIComponent(message)}`)}
      />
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
