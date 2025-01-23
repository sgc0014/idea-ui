import { AgentsSidebar } from "@/components/agents-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useEffect } from "react";

export default function AgentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    console.log("hello");
  }, []);
  return (
    <div>
      <div className="min-h-screen flex w-full ">
        <SidebarProvider className="w-fit">
          <AgentsSidebar />
        </SidebarProvider>

        {children}
      </div>
    </div>
  );
}
