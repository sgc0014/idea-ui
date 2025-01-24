import { AgentsSidebar } from "@/components/agents-sidebar";
import { useEffect } from "react";

export default function AgentsLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    console.log("hello");
  }, []);
  return (
    <div>
      <div className="min-h-screen flex w-full ">
        <AgentsSidebar />

        {children}
      </div>
    </div>
  );
}
