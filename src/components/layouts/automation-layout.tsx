import { Breadcrumbs } from "@/components/breadcrumbs";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/router";
import { Play, Loader2, Check, Save } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { AutomationSidebar } from "../automation/automation-sidebar/automation-sidebar";
import { Header } from "../ui/header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAutomation } from "@/contexts/automation-context";
import { SidebarProvider } from "../ui/sidebar";
import { useWorkflowExecution } from "@/hooks/use-workflow-execution";
import { ExecutionProgressPanel } from "../automation/execution-progress/execution-progress-panel";
import PencilSvg from "../../../public/images/pencilSvg";
import { useState, useRef, useEffect } from "react";
import {
  useCreateWorkflow,
  useUpdateWorkflowMetadata,
  useUpdateWorkflowStatus,
} from "@/hooks/data-fetching/useAutomation";
import { useToast } from "@/hooks/use-toast";

interface AutomationLayoutProps {
  children: React.ReactNode;
}

export default function AutomationLayout({ children }: AutomationLayoutProps) {
  const router = useRouter();
  const automationId = router.query.automation as string;
  const {
    selectedTab,
    setSelectedTab,
    isExecutionRunning,
    workflowConfig,
    updateWorkflowMetadata,
  } = useAutomation();
  const {
    handleTriggerExecution,
    showTestProgress,
    executionId,
    closeExecutionProgress,
    isPending,
  } = useWorkflowExecution();

  const { toast } = useToast();
  const [isEditingName, setIsEditingName] = useState(false);
  const [automationName, setAutomationName] = useState("New Automation");
  const [isActive, setIsActive] = useState(false);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const createWorkflow = useCreateWorkflow();
  const updateMetadata = useUpdateWorkflowMetadata(
    automationId !== "new" ? automationId : ""
  );
  const updateStatus = useUpdateWorkflowStatus(
    automationId !== "new" ? automationId : ""
  );
  const [isSaving, setIsSaving] = useState(false);

  // Initialize name and status from workflow config when available
  useEffect(() => {
    if (workflowConfig?.workflow) {
      if (workflowConfig.workflow.workflow_name) {
        setAutomationName(workflowConfig.workflow.workflow_name);
      }

      // Set active status based on workflow status
      if (workflowConfig.workflow.status !== undefined) {
        setIsActive(workflowConfig.workflow.status === "active");
      }
    }
  }, [workflowConfig?.workflow]);

  useEffect(() => {
    // Focus name input when editing mode is enabled
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [isEditingName]);

  const handleSaveName = async () => {
    if (automationName.trim()) {
      try {
        // Update the workflow name in the local context
        if (workflowConfig) {
          updateWorkflowMetadata({
            workflow: {
              ...workflowConfig.workflow,
              workflow_name: automationName,
            },
          });
        }

        // If we have an existing workflow ID, also update it in the backend
        if (automationId && automationId !== "new") {
          await updateMetadata.mutateAsync({
            workflow_name: automationName,
          });
        }

        setIsEditingName(false);
      } catch (error) {
        console.error("Error updating workflow name:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to update workflow name",
        });
      }
    }
  };

  const handleStatusToggle = async (checked: boolean) => {
    if (automationId === "new") return;

    setIsStatusUpdating(true);
    try {
      const newStatus = checked
        ? "active"
        : ("inactive" as "active" | "inactive");
      await updateStatus.mutateAsync({ status: newStatus });

      // Update local state
      setIsActive(checked);

      toast({
        title: "Success",
        description: `Workflow ${
          checked ? "enabled" : "disabled"
        } successfully`,
      });

      // Update local workflow config
      if (workflowConfig) {
        updateWorkflowMetadata({
          workflow: {
            ...workflowConfig.workflow,
            status: newStatus,
          },
        });
      }
    } catch (error) {
      console.error("Error updating workflow status:", error);
      // Revert the UI change
      setIsActive(!checked);
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${checked ? "enable" : "disable"} workflow`,
      });
    } finally {
      setIsStatusUpdating(false);
    }
  };

  const handleSaveWorkflow = async () => {
    if (!workflowConfig) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No workflow data to save",
      });
      return;
    }

    setIsSaving(true);
    try {
      // Ensure workflow has a name
      const config = {
        ...workflowConfig,
        workflow: {
          ...workflowConfig.workflow,
          workflow_name: automationName || "New Automation",
          status: isActive ? "active" : ("inactive" as "active" | "inactive"), // Include status when creating workflow
        },
      };

      let response;
      if (automationId === "new") {
        // Create new workflow
        response = await createWorkflow.mutateAsync(config);
        // Redirect to the new workflow page
        router.push(`/dashboard/automation/${response.id}`);
      } else {
        // Update existing workflow
        // TODO: Add logic to update existing workflow when the API is available
        toast({
          title: "Success",
          description: "Workflow updated successfully",
        });
      }
    } catch (error) {
      console.error("Error saving workflow:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save workflow",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const breadcrumbs = (
    <Breadcrumbs
      routes={[
        {
          name: "Automation",
          href: "/dashboard/automation",
        },
        {
          name: (
            <div className="flex items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={automationName}
                    onChange={(e) => setAutomationName(e.target.value)}
                    className="text-sm px-2 py-1 bg-transparent rounded-md border border-border focus:outline-none focus:ring-1 focus:ring-primary max-w-[200px]"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSaveName();
                      }
                    }}
                  />
                  <button
                    onClick={handleSaveName}
                    className="hover:bg-background-hover p-1.5 rounded-md"
                  >
                    <Check className="w-4 h-4 text-primary" />
                  </button>
                </div>
              ) : (
                <>
                  <span>{automationName}</span>
                  <button
                    className="hover:bg-background-hover p-1.5 rounded-md"
                    onClick={() => setIsEditingName(true)}
                  >
                    <PencilSvg className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          ),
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
      <div className="flex items-center gap-2">
        <Switch
          checked={isActive}
          onCheckedChange={handleStatusToggle}
          disabled={automationId === "new" || isStatusUpdating}
        />
        <span className="text-sm text-text">
          {isActive ? "Enabled" : "Disabled"}
        </span>
      </div>
    </div>
  );

  const actions = (
    <div className="flex items-center gap-4">
      <Button
        variant="default"
        className="h-10 px-4 gap-2.5 bg-primary/90 hover:bg-primary/80 text-white rounded-md"
        onClick={() => handleTriggerExecution(automationId)}
        disabled={
          isPending || isExecutionRunning || automationId === "new" || !isActive
        }
        title={!isActive ? "Enable workflow to test it" : undefined}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Play className="h-4 w-4" />
        )}
        Test Now
      </Button>

      <Button
        variant="outline"
        className="h-10 px-4 gap-2.5 bg-primary hover:bg-primary/90 text-white rounded-md hover:text-white"
        onClick={handleSaveWorkflow}
        disabled={isSaving}
      >
        {isSaving ? (
          <Loader2 className="h-4 w-4 animate-spin mx-2" />
        ) : (
          <span className="text-md text-white">Save</span>
        )}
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
