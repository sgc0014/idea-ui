import { KnowledgeBaseTable } from "@/components/knowledge-base/knowledge-base-table/knowledge-base-table";
import AgentsLayout from "@/components/layouts/agents-layout";
import { Button } from "@/components/ui/button";
import { H3 } from "@/components/ui/typography";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactElement } from "react";
import KnowledgebaseSvg from "../../../../public/images/knowledgebaseSvg";

export default function KnowledgeBasePage() {
  const router = useRouter();

  return (
    <div className="flex-1 h-screen p-6 py-10">
      <div className="flex justify-between mb-6 items-center">
        <div className="flex items-center gap-2 text-text">
          <KnowledgebaseSvg width={24} height={24} />
          <H3>Knowledge Base</H3>
        </div>

        <Button onClick={() => router.push("/dashboard/knowledge-base/new")}>
          <Plus />
          Create New
        </Button>
      </div>
      <KnowledgeBaseTable />
    </div>
  );
}

KnowledgeBasePage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};
