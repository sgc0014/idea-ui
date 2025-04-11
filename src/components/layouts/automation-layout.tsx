import { Breadcrumbs } from "@/components/breadcrumbs";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/router";
import { Play, Save, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { AutomationSidebar } from "../automation/automation-sidebar/automation-sidebar";
import { Header } from "../ui/header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import HistorySvg from "../icons/history-svg";
import { useAutomation } from "@/contexts/automation-context";
import { SidebarProvider } from "../ui/sidebar";
import { useWorkflowExecution } from "@/hooks/use-workflow-execution";
import { ExecutionProgressPanel } from "../automation/execution-progress/execution-progress-panel";

interface AutomationLayoutProps {
  children: React.ReactNode;
}

export default function AutomationLayout({ children }: AutomationLayoutProps) {
  const router = useRouter();
  const automationId = router.query.automation as string;
  const { selectedTab, setSelectedTab } = useAutomation();
  const {
    handleTriggerExecution,
    showTestProgress,
    executionId,
    closeExecutionProgress,
    isPending,
    isExecutionRunning,
  } = useWorkflowExecution();

  const breadcrumbs = (
    <Breadcrumbs
      routes={[
        {
          name: "Automation",
          href: "/dashboard/automation",
        },
        {
          name: "New Automation",
          href: `/dashboard/automation/${automationId}`,
        },
      ]}
    />
  );

  const headerCenter = (
    <div className="flex items-center gap-6 h-9">
      <Tabs
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="w-[305px]"
      >
        <TabsList className="h-[36px] w-full bg-gray-300 p-1 gap-1 rounded-[4px]">
          <TabsTrigger
            value="canvas"
            className="h-7 w-[148.5px] rounded-[4px] data-[state=active]:bg-primary data-[state=active]:text-white data-[state=inactive]:text-gray-500 data-[state=inactive]:hover:bg-gray-200 data-[state=inactive]:text-text/40 after:content-none"
          >
            Canvas
          </TabsTrigger>
          <TabsTrigger
            value="runLogs"
            className="h-7 w-[148.5px] rounded-[4px] data-[state=active]:bg-primary data-[state=active]:text-white data-[state=inactive]:text-gray-500 data-[state=inactive]:hover:bg-gray-200 data-[state=inactive]:text-text/40 after:content-none"
          >
            Run Logs
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Switch />
    </div>
  );

  const actions = (
    <div className="flex items-center gap-4">
      <Button
        variant="default"
        className="h-10 px-4 gap-2.5 bg-primary/90 hover:bg-primary/80 text-white rounded-md"
        onClick={() => handleTriggerExecution(automationId)}
        disabled={isPending || isExecutionRunning}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Play className="h-4 w-4" />
        )}
        Run
      </Button>

      <Button
        variant="outline"
        className="h-10 px-4 gap-2.5 bg-primary hover:bg-primary/90 text-white rounded-md hover:text-white"
      >
        Save
      </Button>
    </div>
  );

  return (
    <>
      <SidebarProvider defaultOpen={false}>
        <AutomationSidebar />
        <div className="flex-1 h-screen overflow-hidden">
          <Header start={breadcrumbs} center={headerCenter} end={actions} />

          <main className="flex flex-col h-[calc(100%-44px)] overflow-hidden bg-background-second">
            <div className="pb-8 rounded-xl flex-1 flex flex-col overflow-hidden">
              {children}
            </div>
          </main>

          <ExecutionProgressPanel
            isOpen={showTestProgress}
            executionId={executionId}
            onClose={closeExecutionProgress}
          />
        </div>
      </SidebarProvider>
    </>
  );
}
