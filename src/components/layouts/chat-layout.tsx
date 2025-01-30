import { Breadcrumbs } from "@/components/breadcrumbs";
import { ChatSidebar } from "@/components/chat-sidebar";
import { Button } from "@/components/ui/button";
import { useGetAgent } from "@/hooks/data-fetching/useAgent";
import { Settings2 } from "lucide-react";
import { useRouter } from "next/router";

export default function AgentChatLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const { data: agentResponse } = useGetAgent(router.query.agent as string);

  const agent = agentResponse?.data;
  return (
    <>
      <ChatSidebar />

      <div className="flex-1 h-screen">
        <header className="px-6 py-2 border-b border-b-sidebar-border bg-sidebar flex justify-between">
          <Breadcrumbs
            routes={[
              {
                name: "Agents",
                href: "/dashboard/agents",
              },
              {
                name: agent?.name || "",
                href: `/dashboard/agents/${agent?.id}`
              }
            ]}
          />
          <Button variant="outline" className="bg-card">
            <Settings2 size={20}/>
            Edit
          </Button>
        </header>

        <main className="flex flex-col h-[calc(100%-44px)] overflow-hidden bg-white dark:bg-background">
          <div className="px-6 pt-3 pb-16 rounded-xl flex-1 flex flex-col overflow-hidden">
            {children}
          </div>
        </main>
      </div>
    </>
  );
}
