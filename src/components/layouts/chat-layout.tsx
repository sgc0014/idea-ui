import { Breadcrumbs } from "@/components/breadcrumbs";
import { ChatSidebar } from "@/components/chat-sidebar";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SidebarProvider } from "@/components/ui/sidebar";
import { agents } from "@/lib/utils";
import { Settings2 } from "lucide-react";
import { useRouter } from "next/router";

export default function AgentChatLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const agentId = router.query.agent;
  const agent = agents.find((agent) => agent.id === agentId);
  return (
    <>
      <SidebarProvider className="w-fit">
        <ChatSidebar />
      </SidebarProvider>
      <div className="flex-1 h-screen py-6 pr-6">
        <Breadcrumbs
          className="px-6 pb-6"
          routes={[
            {
              name: "Agents",
              href: "/dashboard/agents"
            },
            {
              name: agent?.name || "",
              href: `/dashboard/agents/${agent?.id}`
            }
          ]}
        />

        <main className="flex flex-col bg-white dark:bg-[#0d0d0d] h-[calc(100%-44px)] rounded-xl overflow-hidden">
          <div className="px-6 pt-3 pb-8 rounded-xl flex-1 flex flex-col overflow-hidden">
            <header className="px-3 py-2 bg-gray-50 rounded-lg flex justify-between items-center gap-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <Avatar className="h-7 w-7 sm:h-8 sm:w-8 bg-primary"></Avatar>
                <div>
                  <h1 className="font-semibold text-sm sm:text-base">{agent?.name}</h1>
                </div>
              </div>
              <Button variant="outline">
                <Settings2 size={20} />
                Edit
              </Button>
            </header>

            {children}
          </div>
        </main>
      </div>
    </>
  );
}
