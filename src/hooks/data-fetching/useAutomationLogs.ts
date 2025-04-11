import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { get } from "@/lib/http-client";
import { formatLogs, FormattedLog } from "@/utilities/formatLogs";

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

interface PaginationParams {
  page: number;
  pageSize: number;
}

export const useAutomationLogs = (
  workflowId: string,
  { page = 1, pageSize = 10 }: PaginationParams
): UseQueryResult<{
  data: AutomationLog[];
  pagination: {
    totalCount: number;
    currentPage: number;
    pageSize: number;
  };
}> => {
  return useQuery({
    queryKey: ["workflow", workflowId, "executions", page, pageSize],
    queryFn: async () => {
      const response = await get<ExecutionResponse>(
        `/workflow/fetch/${workflowId}/executions?page=${page}&page_size=${pageSize}`
      );

      return {
        data: response.data.results,
        pagination: {
          totalCount: response.data.total_count,
          currentPage: page,
          pageSize: pageSize,
        },
      };
    },
  });
};

interface LogsResponse {
  data: {
    result: {
      status: boolean;
      message: string;
      execution_status: string;
      logs: Array<{
        level: string;
        message: string;
        log_time: string;
        block_uuid?: string;
        pipeline_run_id?: number;
        cpu?: number;
        memory?: number;
        [key: string]: any;
      }>;
    };
  };
}

export const useExecutionLogs = (
  workflowId: string,
  executionId: string | null,
  enabled: boolean = false,
  pollingInterval: number = 2000
): UseQueryResult<{ logs: FormattedLog[]; executionStatus: string }> => {
  return useQuery({
    queryKey: ["workflow", "execution", executionId, "logs"],
    queryFn: async () => {
      const response = await get<LogsResponse>(
        `/workflow/logs/fetch/${executionId}`
      );
      return {
        logs: formatLogs(response.data.result.logs),
        executionStatus: response.data.result.execution_status,
      };
    },
    enabled: enabled && !!executionId,
    refetchInterval: pollingInterval,
  });
};
