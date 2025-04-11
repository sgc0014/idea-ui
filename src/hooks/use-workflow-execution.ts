import { useState } from "react";
import { useExecutionLogs } from "./data-fetching/useAutomationLogs";
import { useTriggerWorkflow } from "./data-fetching/useAutomation";

export const useWorkflowExecution = () => {
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [showTestProgress, setShowTestProgress] = useState(false);
  const triggerWorkflow = useTriggerWorkflow();
  const { data: executionData } = useExecutionLogs(
    executionId,
    !!executionId && showTestProgress,
    2000
  );

  const isExecutionRunning = executionData?.executionStatus === "running";

  const handleTriggerExecution = async (workflowId: string) => {
    try {
      const response = await triggerWorkflow.mutateAsync(workflowId);
      setExecutionId(response.data.id);
      setShowTestProgress(true);
    } catch (error) {
      console.error("Failed to trigger workflow:", error);
    }
  };

  const closeExecutionProgress = () => {
    setShowTestProgress(false);
    setExecutionId(null);
  };

  return {
    executionId,
    showTestProgress,
    isExecutionRunning,
    isPending: triggerWorkflow.isPending,
    handleTriggerExecution,
    closeExecutionProgress,
    executionData,
  };
};
