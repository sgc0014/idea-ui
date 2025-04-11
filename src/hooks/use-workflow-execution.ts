import { useState, useEffect } from "react";
import { useExecutionLogs } from "./data-fetching/useAutomationLogs";
import { useTriggerWorkflow } from "./data-fetching/useAutomation";
import { useAutomation } from "@/contexts/automation-context";

export const useWorkflowExecution = () => {
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [showTestProgress, setShowTestProgress] = useState(false);
  const triggerWorkflow = useTriggerWorkflow();
  const { data: executionData, isLoading: isPolling } = useExecutionLogs(
    executionId,
    !!executionId && showTestProgress,
    2000
  );
  const { setIsExecutionRunning } = useAutomation();

  const isExecutionRunning = executionData?.executionStatus === "running";
  const isDisabled =
    triggerWorkflow.isPending || isExecutionRunning || isPolling;
  useEffect(() => {
    setIsExecutionRunning(isDisabled);
  }, [isDisabled, setIsExecutionRunning]);

  const handleTriggerExecution = async (workflowId: string) => {
    try {
      setIsExecutionRunning(true);
      const response = await triggerWorkflow.mutateAsync(workflowId);
      setExecutionId(response.data.id);
      setShowTestProgress(true);
    } catch (error) {
      setIsExecutionRunning(false);
      console.error("Failed to trigger workflow:", error);
    }
  };

  const closeExecutionProgress = () => {
    setShowTestProgress(false);
    setExecutionId(null);

    if (!isExecutionRunning) {
      setIsExecutionRunning(false);
    }
  };

  return {
    executionId,
    showTestProgress,
    isExecutionRunning,
    isPending: triggerWorkflow.isPending,
    isDisabled,
    handleTriggerExecution,
    closeExecutionProgress,
    executionData,
  };
};
