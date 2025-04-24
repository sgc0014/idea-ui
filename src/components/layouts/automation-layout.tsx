import { Breadcrumbs } from "@/components/breadcrumbs";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/router";
import { Play, Loader2, Check } from "lucide-react";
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
  useUpdateWorkflowStatus,
  useWorkflowById,
} from "@/hooks/data-fetching/useAutomation";
import { useToast } from "@/hooks/use-toast";
import { HoverTooltip } from "@/components/ui/hover-tooltip";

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
    nodeValidationStates,
    setIsExecutionRunning,
  } = useAutomation();
  const {
    handleTriggerExecution: originalHandleTriggerExecution,
    showTestProgress,
    executionId,
    closeExecutionProgress,
    isPending,
  } = useWorkflowExecution();

  const { toast } = useToast();
  const { data: workflowData } = useWorkflowById(
    automationId !== "new" ? automationId : "",
    {
      enabled: automationId !== "new",
      staleTime: 0,
    }
  );

  const [isEditingName, setIsEditingName] = useState(false);
  const [automationName, setAutomationName] = useState("New Automation");
  const [isActive, setIsActive] = useState(false);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const updateStatus = useUpdateWorkflowStatus(
    automationId !== "new" ? automationId : ""
  );
  const [isSaving, setIsSaving] = useState(false);

  const [userEditedName, setUserEditedName] = useState(false);

  // Check if there are any validation errors
  const hasValidationErrors = () => {
    if (!nodeValidationStates) return false;

    return Object.values(nodeValidationStates).some(
      (isValid) => isValid === false
    );
  };

  // Check if automation has required nodes using workflowConfig
  const hasRequiredNodes = () => {
    if (!workflowConfig) return false;

    // Check for trigger nodes
    const hasTrigger = Object.values(workflowConfig.triggers || {}).some(
      (node) =>
        typeof node.component_type === "string" &&
        node.component_type.toLowerCase() === "trigger"
    );

    // Check for action nodes
    const hasAction = Object.values(workflowConfig.config || {}).some(
      (node) =>
        typeof node.component_type === "string" &&
        node.component_type.toLowerCase() !== "trigger" &&
        node.component_type.toLowerCase() !== "path"
    );

    return hasTrigger && hasAction;
  };

  // Get tooltip message based on automation state
  const getTooltipMessage = () => {
    if (!hasRequiredNodes()) {
      return (
        <div className="text-center whitespace-pre-line">
          Add a trigger node and{"\n"}
          an action node to start
          {"\n"}
          the automation
        </div>
      );
    }

    if (hasValidationErrors()) {
      return (
        <div className="text-center whitespace-pre-line">
          Complete all required{"\n"}
          fields to continue
        </div>
      );
    }

    if (automationId === "new") {
      return <div>Save the automation first</div>;
    }

    if (!isActive) {
      return <div>Enable the automation to run it</div>;
    }

    return null;
  };

  // Initialize name and status from workflowData and fall back to workflowConfig
  useEffect(() => {
    // Only update the name if user hasn't edited it yet or it's the first load
    if (!userEditedName) {
      // First try to use the data from the API query
      if (workflowData?.workflow) {
        if (workflowData.workflow.title) {
          setAutomationName(workflowData.workflow.title);
        }

        if (workflowData.workflow.is_active !== undefined) {
          setIsActive(workflowData.workflow.is_active);
        }
      }
      // Fall back to workflowConfig if workflowData is not available
      else if (workflowConfig) {
        if (workflowConfig.title) {
          setAutomationName(workflowConfig.title);
        }

        if (workflowConfig.status !== undefined) {
          setIsActive(workflowConfig.status === "active");
        }
      }
    } else {
      // Only update the status when user has edited the name
      if (
        workflowData?.workflow &&
        workflowData.workflow.is_active !== undefined
      ) {
        setIsActive(workflowData.workflow.is_active);
      } else if (workflowConfig?.status !== undefined) {
        setIsActive(workflowConfig.status === "active");
      }
    }
  }, [workflowData, workflowConfig, userEditedName]);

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
            ...workflowConfig,
            title: automationName,
          });
        }
        setIsEditingName(false);
        // Mark that user has edited the name to prevent API responses from overriding it
        setUserEditedName(true);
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

    // Immediately update UI state
    setIsActive(checked);
    setIsStatusUpdating(true);

    const newStatus = checked
      ? "active"
      : ("inactive" as "active" | "inactive");

    // Update local workflow config immediately for UI consistency
    if (workflowConfig) {
      updateWorkflowMetadata({
        ...workflowConfig,
        status: newStatus,
      });
    }

    try {
      // The hook now handles optimistic updates to both detail and list views
      await updateStatus.mutateAsync({ status: newStatus });

      toast({
        title: "Success",
        description: `Automation ${
          checked ? "enabled" : "disabled"
        } successfully`,
      });
    } catch (error) {
      console.error("Error updating automation status:", error);

      // The hook will handle reverting UI state in the cache on error,
      // but we need to revert local component state manually
      setIsActive(!checked);

      // Also revert workflow config metadata
      if (workflowConfig) {
        updateWorkflowMetadata({
          ...workflowConfig,
          status: checked ? "inactive" : "active",
        });
      }

      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${checked ? "enable" : "disable"} automation`,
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
        description: "No automation data to save",
      });
      return;
    }

    // Ensure the workflowConfig has the latest name
    if (workflowConfig.title !== automationName) {
      updateWorkflowMetadata({
        ...workflowConfig,
        title: automationName,
      });
    }

    setIsSaving(true);

    // Dispatch a save event for automation-canvas to handle
    document.dispatchEvent(
      new CustomEvent("saveWorkflow", {
        detail: {
          workflowConfig: {
            ...workflowConfig,
            title: automationName, // Ensure the latest name is included
          },
          automationName,
          automationId,
          isNew: automationId === "new",
          callback: (success: boolean, message: string, id?: string) => {
            setIsSaving(false);

            if (success) {
              if (automationId === "new" && id) {
                // Redirect to the new workflow page if it's a new workflow
                router.push(`/dashboard/automation/${id}`);
                setIsActive(true);
                // Reset the flag for the new page
                setUserEditedName(false);
              } else {
                toast({
                  title: "Success",
                  description: "Automation updated successfully",
                });
              }
            } else {
              toast({
                variant: "destructive",
                title: "Error",
                description: message || "Failed to save automation",
              });
            }
          },
        },
      })
    );
  };

  // Create a wrapper for handleTriggerExecution that first saves the workflow
  const handleTriggerExecution = async (workflowId: string) => {
    if (workflowId === "new" || !workflowConfig) {
      return;
    }

    // First save the workflow silently
    if (workflowConfig.title !== automationName) {
      updateWorkflowMetadata({
        ...workflowConfig,
        title: automationName,
      });
    }

    // Silent save - dispatch event with silentSave flag
    const savePromise = new Promise<boolean>((resolve) => {
      setIsExecutionRunning(true);
      document.dispatchEvent(
        new CustomEvent("saveWorkflow", {
          detail: {
            workflowConfig: {
              ...workflowConfig,
              title: automationName,
            },
            automationName,
            automationId,
            isNew: automationId === "new",
            silentSave: true,
            callback: (success: boolean, message: string, id?: string) => {
              if (success) {
                resolve(true);
              } else {
                console.error(
                  "Failed to save workflow before running:",
                  message
                );
                resolve(false);
              }
            },
          },
        })
      );
    });

    const saveResult = await savePromise;

    // Only trigger execution if save was successful
    if (saveResult) {
      originalHandleTriggerExecution(workflowId);
    } else {
      setIsExecutionRunning(false);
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
                    onChange={(e) => {
                      setAutomationName(e.target.value);
                      // Mark that user is editing the name
                      setUserEditedName(true);
                    }}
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
                    className="hover:bg-background-hover rounded-md"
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
        <HoverTooltip
          message={
            !hasRequiredNodes() ? (
              <div className="text-center whitespace-pre-line">
                Add a trigger node and{"\n"}
                an action node to start
                {"\n"}
                the automation
              </div>
            ) : automationId === "new" ? (
              <div className="text-center whitespace-pre-line">
                Save the automation first
              </div>
            ) : null
          }
          show={!hasRequiredNodes() || automationId === "new"}
        >
          <Switch
            checked={isActive}
            onCheckedChange={handleStatusToggle}
            disabled={
              automationId === "new" || isStatusUpdating || !hasRequiredNodes()
            }
            className="data-[state=unchecked]:disabled:bg-gray-500/50 dark:data-[state=unchecked]:disabled:bg-gray-600 disabled:opacity-20"
          />
        </HoverTooltip>
      </div>
    </div>
  );

  const actions = (
    <div className="flex items-center gap-4">
      <HoverTooltip
        message={
          hasValidationErrors() ? (
            <div className="text-center whitespace-pre-line">
              Complete all required{"\n"}
              fields to run the automation
            </div>
          ) : automationId === "new" ? (
            <div className="text-center whitespace-pre-line">
              Save the automation first
            </div>
          ) : null
        }
        show={hasValidationErrors() || automationId === "new"}
      >
        <Button
          variant="default"
          className="h-10 px-4 gap-2.5 bg-primary/90 hover:bg-primary/80 text-white rounded-md"
          onClick={() => handleTriggerExecution(automationId)}
          disabled={
            isPending ||
            isExecutionRunning ||
            automationId === "new" ||
            hasValidationErrors()
          }
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          Run
        </Button>
      </HoverTooltip>

      <HoverTooltip
        message={
          hasValidationErrors() ? (
            <div className="text-center whitespace-pre-line">
              Complete all required{"\n"}
              fields to save the automation
            </div>
          ) : !hasRequiredNodes() ? (
            <div className="text-center whitespace-pre-line">
              Add a trigger node and{"\n"}
              an action node to save the automation
            </div>
          ) : null
        }
        show={hasValidationErrors() || !hasRequiredNodes()}
      >
        <Button
          variant="default"
          className="h-10 px-4 gap-2.5 bg-primary hover:bg-primary/90 text-white rounded-md hover:text-white disabled:opacity-50 disabled:bg-primary disabled:hover:bg-primary"
          onClick={handleSaveWorkflow}
          disabled={isSaving || !hasRequiredNodes() || hasValidationErrors()}
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin mx-2" />
          ) : (
            <span className="text-md text-white">Save</span>
          )}
        </Button>
      </HoverTooltip>
    </div>
  );

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden">
      <div className="z-20 relative">
        <Header start={breadcrumbs} center={headerCenter} end={actions} />
      </div>

      <div className="flex w-full flex-1 overflow-hidden pt-2">
        <SidebarProvider defaultOpen={false}>
          <div className="flex h-full w-full">
            <div className="h-full overflow-y-auto">
              <AutomationSidebar />
            </div>

            <div className="flex-1 h-full w-full overflow-hidden bg-background-second">
              <main className="w-full h-full overflow-hidden">
                <div className="w-full h-full overflow-hidden">{children}</div>
              </main>

              <ExecutionProgressPanel
                isOpen={showTestProgress}
                executionId={executionId}
                onClose={closeExecutionProgress}
              />
            </div>
          </div>
        </SidebarProvider>
      </div>
    </div>
  );
}
