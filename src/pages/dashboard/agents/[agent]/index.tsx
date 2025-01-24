import AgentsLayout from "@/components/layouts/agents-layout";
import { Button } from "@/components/ui/button";
import { H1 } from "@/components/ui/typography";
import Link from "next/link";
import { useRouter } from "next/router";
import { ReactElement } from "react";

export default function AgentPage({ agent: agentProp }: any) {
  const router = useRouter();

  const { agent } = router.query;

  console.log("agentProp", agentProp, agent);

  return (
    <div className="p-12">
      <H1>{agent} page</H1>

      <div className="mt-8">
        <Link href={`/dashboard/agents/${agent}/chat`}>
          <Button>Open Chat</Button>
        </Link>
      </div>
    </div>
  );
}

AgentPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};
