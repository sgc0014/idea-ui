import { createContext, useContext, ReactNode, useState } from "react";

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

  const setCurrentNode = (node: any) => {
    setSelectedNode(node);
    setActiveNodeId(node?.component_id?.value);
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
