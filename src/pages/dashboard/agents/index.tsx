import { AgentsTable } from "@/components/agents-table/agents-table";
import AgentsLayout from "@/components/layouts/agents-layout";
import { Button } from "@/components/ui/button";
import { H3 } from "@/components/ui/typography";
import { useGetAgents } from "@/hooks/data-fetching/useAgent";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactElement } from "react";
import SmallAgentSvg from "../../../../public/images/smallAgentSvg";

export default function AgentsPage() {
  const { data: agentsResponse, isFetching } = useGetAgents();

  const router = useRouter();
  const agents = agentsResponse?.data.agents || [];

  return (
    <div className="flex-1 h-screen p-6 py-10">
      <div className="flex justify-between mb-6 items-center">
        <div className="flex items-center gap-2">
          <SmallAgentSvg width={30} height={30} />
          <H3>Agents</H3>
        </div>

        <Button onClick={() => router.push("/dashboard/agents/new")}>
          <Plus />
          Create Agent
        </Button>
      </div>
      <AgentsTable agents={agents} isFetching={isFetching} />
    </div>
  );
}

AgentsPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};
