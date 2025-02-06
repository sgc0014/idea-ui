import { AgentsTable } from "@/components/ui/agents-table/agents-table";
import AgentsLayout from "@/components/layouts/agents-layout";
import { H3 } from "@/components/ui/typography";
import { useGetAgents } from "@/hooks/data-fetching/useAgent";
import { ReactElement } from "react";
import AgentSvg from "../../../../public/images/agentSvg";

export default function AgentsPage() {
  const { data: agentsResponse, isFetching } = useGetAgents();

  const agents = agentsResponse?.data.agents || [];

  return (
    <div className="flex-1 h-screen p-6 py-10">
      <div className="flex items-center mb-6 gap-2">
        <AgentSvg width={22} height={24} />
        <H3>Agents</H3>
      </div>
      <AgentsTable agents={agents} isFetching={isFetching} />
    </div>
  );
}

AgentsPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};
