import { Breadcrumbs } from "@/components/breadcrumbs";
import { ChatSidebar } from "@/components/chat-sidebar";
import { useGetAgent, useGetAgentConfig } from "@/hooks/data-fetching/useAgent";
import { Settings2 } from "lucide-react";
import { useRouter } from "next/router";
import { Button } from "../ui/button";

export default function AgentChatLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const { data: agentResponse, isLoading } = useGetAgent(router.query.agent as string);

  useGetAgentConfig(router.query.agent as string);

  const agent = agentResponse?.data;
  return (
    <>
      <ChatSidebar />

      <div className="flex-1 h-screen overflow-hidden">
        <header className="px-6 py-2 border-b border-b-sidebar-border bg-background-first flex justify-between w-full z-30">
          <Breadcrumbs
            routes={[
              {
                name: "Agents",
                href: "/dashboard/agents"
              },
              {
                name: agent?.name || "",
                href: `/dashboard/agents/${agent?.id}`,
                isLoading
              }
            ]}
          />

          {/* <EditAgentDialog /> */}
          <Button
            variant="outline"
            className="bg-background-first"
            disabled={!agent?.id}
            onClick={() => {
              if (agent?.id) {
                router.push(`/dashboard/agents/${agent?.id}`);
              }
            }}
          >
            <Settings2 size={20} />
            Edit
          </Button>
        </header>

        <main className="flex flex-col h-[calc(100%-44px)] overflow-hidden bg-background-second ">
          <div className="px-6 pt-3 pb-16 rounded-xl flex-1 flex flex-col overflow-hidden">{children}</div>
        </main>
      </div>
    </>
  );
}
