import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/http-client";

interface ExecutionResponse {
  message: string;
  status_code: number;
  code: number;
  data: {
    results: Array<{
      id: string;
      mage_trigger_id: string;
      workflow_id: string;
      last_execution_status:
        | "running"
        | "not_started"
        | "paused"
        | "errored"
        | "completed"
        | "stopped";
      next_execution: string | null;
      created_at: string;
      updated_at: string;
      created_by: string;
      updated_by: string;
    }>;
    total_count: number;
    page: number;
    page_size: number;
  };
}

export type AutomationLog = ExecutionResponse["data"]["results"][0];

export const useAutomationLogs = (workflowId: string) => {
  return useQuery<AutomationLog[]>({
    queryKey: ["workflow", workflowId, "executions"],
    queryFn: async () => {
      const response = await get<ExecutionResponse>(
        `/workflow/fetch/${workflowId}/executions?page=1&page_size=10`
      );
      return response.data.results;
    },
  });
};
