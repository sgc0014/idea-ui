import AgentsLayout from "@/components/layouts/agents-layout";
import { Button } from "@/components/ui/button";
import { H3 } from "@/components/ui/typography";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactElement, useEffect, useState } from "react";
import AutomationSvg from "../../../../public/images/AutomationSvg";
import { AutomationTable } from "@/components/automation-table/automation-table";
import { Automation } from "@/hooks/data-fetching/use-automation";

export default function AutomationPage() {
  const router = useRouter();


  // Mock data - remove this when APIs are binded
  const [mockLoading, setMockLoading] = useState<boolean>(true); // Mock loading state
  const mockAutomations: Automation[] = [
    {
      id: "1",
      name: "Invoice Management",
      last_executed: "2024-01-24T11:23:00",
      last_modified: "2024-01-24T11:23:00",
      run_status: 'scheduled',
      created_by: {
        name: "Xiyuan HU",
        avatar: "/avatars/xiyuan.png"
      },
      is_active: true
    },
    {
      id: "2",
      name: "Invoice Management",
      last_executed: "2024-01-24T11:23:00",
      last_modified: "2024-01-24T11:23:00",
      run_status: 'inactive',
      created_by: {
        name: "Xiyuan HU",
        avatar: "/avatars/xiyuan.png"
      },
      is_active: false
    },
    {
      id: "3",
      name: "Inventory Management",
      last_executed: null,
      last_modified: "2024-01-24T11:23:00",
      run_status: 'error',
      created_by: {
        name: "Xiyuan HU",
        avatar: "/avatars/xiyuan.png"
      },
      is_active: false
    },
  ];  

  useEffect(() => {
    setTimeout(() => {
      setMockLoading(false);
    }, 2000);
  }, []);


  return (
    <div className="flex-1 h-screen p-6 py-10">
      <div className="flex justify-between mb-6 items-center">
        <div className="flex items-center gap-2">
          <AutomationSvg width={24} height={24} />
          <H3>Automation</H3>
        </div>

        <Button onClick={() => router.push("/dashboard/automation/new")}>
          <Plus />
          Create New
        </Button>
      </div>
      <AutomationTable automations={mockAutomations} isFetching={mockLoading} />
    </div>
  );
}

AutomationPage.getLayout = function getLayout(page: ReactElement) {
  return <AgentsLayout>{page}</AgentsLayout>;
}; 