import { AgentsTable } from "@/components/agents-table";
import AgentsLayout from "@/components/layouts/agents-layout";
import { H3 } from "@/components/ui/typography";
import { useGetAgents } from "@/hooks/data-fetching/useAgent";
import { Loader2 } from "lucide-react";
import { ReactElement } from "react";

export default function AgentsPage() {
  const { data: agentsResponse, isFetching } = useGetAgents();

  const agents = agentsResponse?.data.agents;
  console.log("agentsResponse", agentsResponse, agents);

  if (isFetching || !agents) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <Loader2 className="animate-spin size-12" />
      </div>
    );
  }

  return (
    <div className="flex-1 h-screen p-6 py-10">
      <H3 className="mb-6">Agents page</H3>

      <AgentsTable agents={agents} />
    </div>
  );
}

AgentsPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};
