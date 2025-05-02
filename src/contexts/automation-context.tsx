import { createContext, useContext, ReactNode, useState } from "react";

export interface CompiledNodeConfig {
  component_type: string;
  component_name: string;
  component_id: string;
  position: {
    x: number;
    y: number;
  };
  predefined_properties: any;
  inputs: Array<{
    id: string;
    input_component_id: string;
    input_component_type: string;
    input_edge_id: string;
  }>;
  outputs: Array<{
    id: string;
    output_component_id: string;
    output_component_type: string;
    output_edge_id: string;
  }>;
  iterable_instance?: Array<{
    id: string;
    component_id: string;
    component_type: string;
    type_depends_on: string;
  }>;
  isIterative?: boolean;
  iterate_node_id?: string;
}

export interface WorkflowCompiledConfig {
  id?: string;
  title: string;
  description?: string;
  status?: "active" | "inactive";
  config: {
    [key: string]: CompiledNodeConfig;
  };
  triggers: {
    [key: string]: CompiledNodeConfig;
  };
  canvas_config?: any;
}

interface AutomationContextType {
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  activeNodeFamily: string | null;
  setActiveNodeFamily: (nodeType: string | null) => void;
  activeNodeId: string | null;
  setActiveNodeId: (id: string | null) => void;
  intermediateEdgeInfo: {
    edgeId: string;
    sourceId: string;
    targetId: string;
  } | null;
  setIntermediateEdgeInfo: (
    info: { edgeId: string; sourceId: string; targetId: string } | null
  ) => void;
  isConfigPanelOpen: boolean;
  setIsConfigPanelOpen: (open: boolean) => void;
  selectedNode: any | null;
  setSelectedNode: (node: any | null) => void;
  setCurrentNode: (node: any) => void;
  setSelectedEdgeId: (edgeId: string | null) => void;
  selectedEdgeId: string | null;
  nodeValidationStates: Record<string, boolean>;
  updateNodeValidation: (nodeId: string, isValid: boolean | null) => void;
  workflowConfig: WorkflowCompiledConfig | null;
  updateWorkflowConfig: (
    nodeId: string,
    config: CompiledNodeConfig | null | undefined
  ) => void;
  updateWorkflowMetadata: (metadata: Partial<WorkflowCompiledConfig>) => void;
  setIsExecutionRunning: (isRunning: boolean) => void;
  isExecutionRunning: boolean;
}

const AutomationContext = createContext<AutomationContextType | undefined>(
  undefined
);

export function AutomationProvider({ children }: { children: ReactNode }) {
  const [selectedTab, setSelectedTab] = useState<string>("canvas");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [activeNodeFamily, setActiveNodeFamily] = useState<string | null>(null);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [intermediateEdgeInfo, setIntermediateEdgeInfo] = useState<{
    edgeId: string;
    sourceId: string;
    targetId: string;
  } | null>(null);
  const [isConfigPanelOpen, setIsConfigPanelOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<any | null>(null);
  const [nodeValidationStates, setNodeValidationStates] = useState<
    Record<string, boolean>
  >({});
  const [workflowConfig, setWorkflowConfig] =
    useState<WorkflowCompiledConfig | null>(null);
  const [isExecutionRunning, setIsExecutionRunning] = useState<boolean>(false);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const setCurrentNode = (node: any) => {
    setSelectedNode(node);
    setActiveNodeId(node?.component_id?.value);
  };

  const updateNodeValidation = (nodeId: string, isValid: boolean | null) => {
    setNodeValidationStates((prev) => {
      // If isValid is null, remove the node from validation states
      if (isValid === null) {
        const newStates = { ...prev };
        delete newStates[nodeId];
        return newStates;
      }

      // Otherwise update as normal
      return {
        ...prev,
        [nodeId]: isValid,
      };
    });
  };

  const updateWorkflowConfig = (
    nodeId: string,
    config: CompiledNodeConfig | null | undefined
  ) => {
    setWorkflowConfig((prev) => {
      // If config is null or undefined, remove the node configuration
      if (config === null || config === undefined) {
        if (!prev) return null;

        // Create new config and triggers objects without the specified node
        const newConfig = { ...prev.config };
        const newTriggers = { ...prev.triggers };

        // Delete from both config and triggers (it will only exist in one of them)
        delete newConfig[nodeId];
        delete newTriggers[nodeId];

        return {
          ...prev,
          config: newConfig,
          triggers: newTriggers,
        };
      }

      // Normal update flow for existing config
      const isTrigger = config.component_type.toLowerCase() === "trigger";
      const section = isTrigger ? "triggers" : "config";

      if (!prev) {
        return {
          title: "",
          config: isTrigger ? {} : { [nodeId]: config },
          triggers: isTrigger ? { [nodeId]: config } : {},
        };
      }

      return {
        ...prev,
        [section]: {
          ...prev[section],
          [nodeId]: config,
        },
      };
    });
  };

  const updateWorkflowMetadata = (
    metadata: Partial<WorkflowCompiledConfig>
  ) => {
    setWorkflowConfig((prev) => {
      if (!prev) return metadata as WorkflowCompiledConfig;
      return { ...prev, ...metadata };
    });
  };

  return (
    <AutomationContext.Provider
      value={{
        selectedTab,
        setSelectedTab,
        isSidebarOpen,
        setIsSidebarOpen,
        activeNodeFamily,
        setActiveNodeFamily,
        activeNodeId,
        setActiveNodeId,
        intermediateEdgeInfo,
        setIntermediateEdgeInfo,
        isConfigPanelOpen,
        setIsConfigPanelOpen,
        selectedNode,
        setSelectedNode,
        setCurrentNode,
        nodeValidationStates,
        updateNodeValidation,
        workflowConfig,
        updateWorkflowConfig,
        updateWorkflowMetadata,
        setIsExecutionRunning,
        isExecutionRunning,
        selectedEdgeId,
        setSelectedEdgeId,
      }}
    >
      {children}
    </AutomationContext.Provider>
  );
}

export function useAutomation() {
  const context = useContext(AutomationContext);
  if (context === undefined) {
    throw new Error("useAutomation must be used within an AutomationProvider");
  }
  return context;
}
