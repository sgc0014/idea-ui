import AgentsLayout from "@/components/layouts/agents-layout";
import { Button } from "@/components/ui/button";
import { H3 } from "@/components/ui/typography";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactElement, useEffect, useState } from "react";
import { AutomationTable } from "@/components/automation/automation-table";
import WorkflowAutomationSvg from "../../../../public/images/workflowAutomationSvg";

export default function AutomationPage() {
  const router = useRouter();

  // Mock data - remove this when APIs are binded
  const [mockLoading, setMockLoading] = useState<boolean>(true); // Mock loading state

  useEffect(() => {
    setTimeout(() => {
      setMockLoading(false);
    }, 2000);
  }, []);

  return (
    <div className="flex-1 h-screen p-6 py-10">
      <div className="flex justify-between mb-6 items-center">
        <div className="flex items-center gap-2">
          <WorkflowAutomationSvg width={24} height={24} />
          <H3>Automation</H3>
        </div>

        <Button onClick={() => router.push("/dashboard/automation/new")}>
          <Plus />
          Create Automation
        </Button>
      </div>
      <AutomationTable />
    </div>
  );
}

AutomationPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
};
