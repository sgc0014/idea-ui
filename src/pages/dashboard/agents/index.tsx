import AgentsLayout from "@/components/layouts/agents-layout";
import { H1 } from "@/components/ui/typography";
import { useGetAgents } from "@/hooks/data-fetching/useAgent";
import { ReactElement } from "react";

export default function AgentsPage() {
  const { data } = useGetAgents();
  console.log("data", data);
  return (
    <div className="p-12">
      <H1>Agents page</H1>
    </div>
  );
}

AgentsPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};
