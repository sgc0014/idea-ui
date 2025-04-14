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
}

export interface WorkflowCompiledConfig {
  workflow: {
    workflow_id: string;
    workflow_name: string;
    description: string;
    status?: "active" | "inactive";
    config: {
      [key: string]: CompiledNodeConfig;
    };
    triggers: {
      [key: string]: CompiledNodeConfig;
    };
  };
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
  nodeValidationStates: Record<string, boolean>;
  updateNodeValidation: (nodeId: string, isValid: boolean) => void;
  workflowConfig: WorkflowCompiledConfig | null;
  updateWorkflowConfig: (nodeId: string, config: CompiledNodeConfig) => void;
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

  const setCurrentNode = (node: any) => {
    setSelectedNode(node);
    setActiveNodeId(node?.component_id?.value);
  };

  const updateNodeValidation = (nodeId: string, isValid: boolean) => {
    setNodeValidationStates((prev) => ({
      ...prev,
      [nodeId]: isValid,
    }));
  };

  const updateWorkflowConfig = (nodeId: string, config: CompiledNodeConfig) => {
    setWorkflowConfig((prev) => {
      const isTrigger = config.component_type.toLowerCase() === "trigger";
      const section = isTrigger ? "triggers" : "config";

      if (!prev) {
        return {
          workflow: {
            workflow_id: "",
            workflow_name: "",
            description: "",
            config: isTrigger ? {} : { [nodeId]: config },
            triggers: isTrigger ? { [nodeId]: config } : {},
          },
        };
      }

      return {
        ...prev,
        workflow: {
          ...prev.workflow,
          [section]: {
            ...prev.workflow[section],
            [nodeId]: config,
          },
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
