import { AgentsSidebar } from "@/components/agents-sidebar";

export default function AgentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <div className="min-h-screen flex w-full ">
        <AgentsSidebar />

        {children}
      </div>
    </div>
  );
}
