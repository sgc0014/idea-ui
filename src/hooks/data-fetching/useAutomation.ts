import { NODE_FAMILIES } from "@/utilities/constants";
import { ComponentType } from "react";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { get, post, put, del } from "@/lib/http-client";
import { useMutation } from "@tanstack/react-query";
import { Edge } from "@xyflow/react";
import queryClient from "@/lib/query-client";
import {
  WorkflowCompiledConfig,
  CompiledNodeConfig,
} from "@/contexts/automation-context";

export interface Automation {
  id: string;
  name: string;
  last_executed: string | null;
  last_modified: string;
  last_execution_status:
    | "running"
    | "not_started"
    | "paused"
    | "errored"
    | "completed"
    | "cancelled";
  created_by: {
    name: string;
    avatar?: string;
  };
  status: "active" | "inactive";
  next_execution: string | null;
  workflow_execution_id?: string;
}

export interface NodeType {
  id: string;
  name: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
  options?: NodeOption[];
}

export interface NodeCategory {
  id: string;
  name: string;
  types: NodeType[];
}

export interface ComponentProperty {
  id: string;
  label: string;
  type: string;
  regex_validation?: string;
  is_required: boolean;
  tooltip?: string;
  default_value?: any;
  options?: any;
  api_endpoint?: string;
  api_json_path_for_label?: string;
  api_json_path_for_value?: string;
  auto_generated?: boolean;
  extendable_component_properties?: any[];
}

export interface IODefinition {
  id: string;
  label: string;
  support_data_types?: string[];
  data_type?: string;
  is_required: boolean;
  tooltip: string;
}

export interface NodeGroup {
  group_name: string;
  component_family: string;
  group_icon_light?: string;
  group_icon_dark?: string;
  components: Component[];
}

export interface Component {
  component_id: any;
  component_type: string;
  component_icon_light?: string;
  component_icon_dark?: string;
  component_tool_tip: string;
  component_description?: string;
  component_name: ComponentProperty;
  predefined_properties: ComponentProperty[];
  inputs?: any[];
  outputs?: any[];
  edge_data_type?: string;
}

interface NodeOption {
  component_type: string;
  component_label: string;
  component_tool_tip: string;
  predefined_properties: ComponentProperty[];
  inputs: IODefinition[];
  outputs: IODefinition[];
  icon?: ComponentType<{ className?: string }>;
}

export const INITIAL_TRIGGER_NODE_DATA = {
  component_id: {
    id: "trigger-handler-node-1",
    label: "",
    type: "uuid",
    regex_validation: ".*",
    is_required: true,
    tooltip: "",
    default_value: "",
    value: "trigger-handler-node-1",
  },
  component_type: "Trigger",
  component_family: NODE_FAMILIES.TRIGGER,
  component_name: {
    default_value: "Add Trigger",
  },
  isHandler: true,
  inputs: [],
  outputs: [
    {
      id: "trigger",
      label: "Trigger",
      data_type: "Trigger",
      tooltip: "Trigger output",
      is_required: true,
    },
  ],
};

export const INITIAL_ACTION_NODE_DATA = {
  component_id: {
    id: "action-handler-node-1",
    label: "",
    type: "uuid",
    regex_validation: ".*",
    is_required: true,
    tooltip: "",
    default_value: "",
    value: "action-handler-node-1",
  },
  component_type: "Action",
  component_family: NODE_FAMILIES.ACTION,
  component_name: {
    default_value: "Add Action",
  },
  isHandler: true,
  inputs: [],
  outputs: [],
};

const EDGE_COLOR = "hsl(var(--gray-400))";

export interface CustomEdge extends Edge {
  isIterateOutput?: boolean;
}

export const createEdgeData = (
  sourceId: string,
  targetId: string,
  otherOptions: Partial<CustomEdge> = {}
) => ({
  id: `e-${Math.random()}`,
  source: sourceId,
  target: targetId,
  type: "plus",
  animated: false,
  style: {
    strokeWidth: 6,
    stroke: EDGE_COLOR,
  },
  ...otherOptions,
});

interface WorkflowManifest {
  id: string;
  manifest: NodeGroup[];
}

interface MainResponse<T> {
  data: {
    result: T;
  };
  message: string;
  status: number;
}

export const useWorkflowManifest = () => {
  return useQuery<MainResponse<WorkflowManifest>, Error>({
    queryKey: ["workflow", "manifests"],
    queryFn: () => get("/workflow/manifests"),
    refetchOnWindowFocus: false,
  });
};

interface WorkflowListResponse {
  message: string;
  status_code: number;
  code: number;
  data: {
    results: Array<{
      id: string;
      mage_pipeline_id: string;
      title: string;
      is_active: boolean;
      created_at: string;
      updated_at: string;
      created_by: string;
      updated_by: string;
      next_execution: string | null;
      workflow_execution_id: string;
      last_execution_status:
        | "running"
        | "not_started"
        | "paused"
        | "errored"
        | "completed"
        | "cancelled";
    }>;
    total_count: number;
    page: number;
    page_size: number;
  };
}

interface PaginationParams {
  page: number;
  pageSize: number;
}

export const useWorkflowList = ({
  page = 1,
  pageSize = 10,
}: PaginationParams): UseQueryResult<{
  data: Automation[];
  pagination: {
    totalCount: number;
    currentPage: number;
    pageSize: number;
  };
}> => {
  return useQuery({
    queryKey: ["workflows", page, pageSize],
    queryFn: async () => {
      const response = await get<WorkflowListResponse>(
        `/workflow/fetch?page=${page}&page_size=${pageSize}`
      );

      const workflows = response.data.results.map((workflow) => ({
        id: workflow.id,
        name: workflow.title,
        last_executed: workflow.updated_at,
        last_modified: workflow.updated_at,
        last_execution_status: workflow.last_execution_status,
        created_by: {
          name: workflow.created_by,
          avatar: undefined,
        },
        status: workflow.is_active ? "active" : "inactive",
        next_execution: workflow.next_execution,
        workflow_execution_id: workflow.workflow_execution_id,
      }));

      return {
        data: workflows,
        pagination: {
          totalCount: response.data.total_count,
          currentPage: page,
          pageSize: pageSize,
        },
      };
    },
  });
};

interface TriggerResponse {
  id: string;
  status: string;
}

export const useTriggerWorkflow = () => {
  return useMutation<{ data: TriggerResponse }, Error, string>({
    mutationFn: (workflowId: string) =>
      post<{ data: TriggerResponse }>(`/workflow/invoke/${workflowId}`),
  });
};

export interface WorkflowCreateResponse {
  data: {
    id: string;
    ui_config: any;
  };
}

export interface CanvasConfig {
  nodes: any[];
  edges: any[];
  [key: string]: any;
}

export const useCreateWorkflow = () => {
  return useMutation<
    WorkflowCreateResponse,
    Error,
    WorkflowCompiledConfig & { canvas_config: CanvasConfig; ui_config?: any }
  >({
    mutationFn: (data) => {
      // Extract canvas_config and ui_config from data, ensure proper typing
      const { canvas_config, ui_config, ...workflowData } = data as any;

      // Prepare the data with additional properties
      const apiData = {
        ...workflowData,
        canvas_config,
        ui_config,
        status: "active",
      };

      return post("/workflow/create", apiData);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      return response;
    },
  });
};

export const useUpdateWorkflow = (workflowId: string) => {
  return useMutation<
    WorkflowCreateResponse,
    Error,
    WorkflowCompiledConfig & { canvas_config?: CanvasConfig; ui_config?: any }
  >({
    mutationFn: (data) => {
      // Extract canvas_config and ui_config from data, ensure proper typing
      const { canvas_config, ui_config, ...workflowData } = data as any;

      // Prepare the data with additional properties
      const apiData: any = {
        ...workflowData,
      };

      // Only include ui_config if it's provided
      if (ui_config !== undefined) {
        apiData.ui_config = ui_config;
      }

      // Only include canvas_config if it's provided
      if (canvas_config !== undefined) {
        apiData.canvas_config = canvas_config;
      }

      return put(`/workflow/update/${workflowId}`, apiData);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflow", workflowId] });
      return response;
    },
  });
};

export const useUpdateWorkflowStatus = (workflowId: string) => {
  return useMutation<
    WorkflowCreateResponse,
    Error,
    { status: "active" | "inactive" }
  >({
    mutationFn: (data) => {
      // Prepare the data with additional properties
      const apiData = {
        status: data.status,
      };

      return put(`/workflow/update/${workflowId}`, apiData);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflow", workflowId] });
      return response;
    },
  });
};

// Mutation for deleting a single workflow by ID
export const useDeleteWorkflowById = () => {
  return useMutation<void, Error, string>({
    mutationFn: (workflowId: string) => del(`/workflow/delete/${workflowId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
    },
  });
};

// Mutation for bulk deleting multiple workflows
export const useDeleteWorkflows = () => {
  return useMutation<void, Error, { workflow_ids: string[] }>({
    mutationFn: (data) => del("/workflow/bulk_delete", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
    },
  });
};

// Hook to cancel workflow execution
export const useCancelWorkflowExecution = () => {
  return useMutation<void, Error, string>({
    mutationFn: (executionId: string) => get(`/workflow/cancel/${executionId}`),
    onSuccess: () => {
      // Invalidate both workflow list and execution logs to reflect the cancelled status
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["execution-logs"] });
    },
  });
};

interface WorkflowDetailResponse {
  message: string;
  status_code: number;
  code: number;
  data: {
    result: {
      id: string;
      title: string;
      config: Record<string, CompiledNodeConfig>;
      triggers: Record<string, CompiledNodeConfig>;
      canvas_config: CanvasConfig;
      is_active: boolean;
      created_at: string;
      updated_at: string;
      created_by: string;
      updated_by: string;
      next_execution: string | null;
      workflow_execution_id: string | null;
      last_execution_status: string | null;
    };
  };
}

export const useWorkflowById = (workflowId: string | null, options?: any) => {
  return useQuery<{
    workflow: {
      id: string;
      title: string;
      config: Record<string, CompiledNodeConfig>;
      triggers: Record<string, CompiledNodeConfig>;
      canvas_config: CanvasConfig;
      is_active: boolean;
    };
  }>({
    queryKey: ["workflow", workflowId],
    queryFn: async () => {
      if (!workflowId) {
        throw new Error("Automation ID is required");
      }

      const response = await get<WorkflowDetailResponse>(
        `/workflow/fetch/${workflowId}`
      );

      return {
        workflow: {
          id: response.data.result.id,
          title: response.data.result.title,
          config: response.data.result.config,
          triggers: response.data.result.triggers,
          canvas_config: response.data.result.canvas_config,
          is_active: response.data.result.is_active,
        },
      };
    },
    enabled: !!workflowId,
    ...options,
  });
};
