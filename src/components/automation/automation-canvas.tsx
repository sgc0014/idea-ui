import {
  Background,
  Controls,
  Node,
  Edge,
  ReactFlowProvider,
  useReactFlow,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
  ReactFlow,
  NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { PlusEdge } from "./edges/plus-edge";
import { useState, useCallback, useEffect, useMemo } from "react";
import { TriggerNode } from "./nodes/trigger-node";
import { ActionNode } from "./nodes/action-node";
import { useAutomation } from "@/contexts/automation-context";
import { NODE_FAMILIES } from "@/utilities/constants";
import {
  INITIAL_TRIGGER_NODE_DATA,
  INITIAL_ACTION_NODE_DATA,
  createEdgeData,
  useTriggerWorkflow,
} from "@/hooks/data-fetching/useAutomation";
import { ConfigurationPanel } from "./configuration-panel/configuration-panel";
import { PathNode } from "./nodes/path-node";
import { Button } from "@/components/ui/button";
import { WandSparkles, Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { ExecutionProgressPanel } from "./execution-progress/execution-progress-panel";
import { cn } from "@/lib/utils";
import { useExecutionLogs } from "@/hooks/data-fetching/useAutomationLogs";

const EDGE_COLOR = "hsl(215 20.2% 65.1%)"; // Tailwind gray-400

const edgeTypes = {
  plus: PlusEdge,
};

const initialNodes: Node[] = [
  {
    id: "trigger-handler-node-1",
    type: "trigger",
    position: { x: 100, y: 100 },
    data: INITIAL_TRIGGER_NODE_DATA,
  },
  {
    id: "action-handler-node-1",
    type: "action",
    position: { x: 400, y: 125 },
    data: INITIAL_ACTION_NODE_DATA,
  },
];

const initialEdges: Edge[] = [
  {
    ...createEdgeData("trigger-handler-node-1", "action-handler-node-1"),
    style: { strokeWidth: 2, stroke: EDGE_COLOR },
  },
];

function AutomationCanvas() {
  const reactFlowInstance = useReactFlow();
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const {
    setActiveNodeFamily,
    activeNodeId,
    intermediateEdgeInfo,
    setIntermediateEdgeInfo,
    isConfigPanelOpen,
    setIsConfigPanelOpen,
    selectedNode,
    setCurrentNode,
  } = useAutomation();
  const [activeNode, setActiveNode] = useState<any | null>(null);
  const params = useParams();
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [showTestProgress, setShowTestProgress] = useState(false);
  const triggerWorkflow = useTriggerWorkflow();
  const { data: executionData } = useExecutionLogs(
    executionId,
    !!executionId && showTestProgress,
    2000
  );

  const isExecutionRunning = executionData?.executionStatus === "running";

  const nodeTypes = useMemo(
    () => ({
      trigger: TriggerNode,
      action: ActionNode,
      path: PathNode,
    }),
    []
  );

  useEffect(() => {
    setEdges(initialEdges);
  }, []);

  useEffect(() => {
    const node = nodes.find((n) => n.id === activeNodeId);
    setActiveNode(node);
  }, [activeNodeId, selectedNode]);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const addNode = useCallback(
    (nodeData: any) => {
      // Check if this is an intermediate node addition
      if (intermediateEdgeInfo) {
        const { edgeId, sourceId, targetId } = intermediateEdgeInfo;

        const sourceNode = nodes.find((n) => n.id === sourceId);
        const targetNode = nodes.find((n) => n.id === targetId);

        if (sourceNode && targetNode) {
          const midX = (sourceNode.position.x + targetNode.position.x) / 2;
          const midY = (sourceNode.position.y + targetNode.position.y) / 2;

          const newNodeId = `${nodeData.component_type}-${Math.random()}`;
          nodeData.component_id = {
            ...nodeData.component_id,
            value: newNodeId,
          };

          setNodes((nodes) => [
            ...nodes,
            {
              id: newNodeId,
              type: "action",
              position: { x: midX, y: midY },
              data: {
                ...nodeData,
                isHandler: false,
                isReplaced: true,
              },
            },
          ]);

          setEdges((edges) => [
            ...edges.filter((e) => e.id !== edgeId),
            createEdgeData(sourceId, newNodeId),
            createEdgeData(newNodeId, targetId),
          ]);

          // Clear stored edge info
          setIntermediateEdgeInfo(null);
          // After node is added, open config panel
          setCurrentNode(nodeData);
          setIsConfigPanelOpen(true);
          return;
        }
      }

      // Existing addNode logic for other cases...
      if (!activeNode?.data?.isHandler) {
        console.log("Cannot add to non-handler node");
        return;
      }

      // Only allow adding nodes of the same family as the selected handler
      if (nodeData.component_family !== activeNode.data.component_family) {
        console.log("Can only add nodes of the same family");
        return;
      }

      if (nodeData.component_family === NODE_FAMILIES.TRIGGER) {
        // Replace trigger handler node content

        nodeData.component_id = {
          ...nodeData.component_id,
          value: activeNode.id,
        };
        setNodes((nds) =>
          nds.map((node) => {
            if (node.id === activeNode.id) {
              return {
                ...node,
                data: {
                  ...nodeData,
                  isHandler: false,
                  isReplaced: true,
                },
              };
            }
            return node;
          })
        );
      } else {
        // Action node scenario
        const lastNodeX = activeNode.position.x;
        const lastNodeY = activeNode.position.y;
        const newHandlerId = `action-handler-${Math.random()}`;

        // Replace current handler with new action node and create new handler
        nodeData.component_id = {
          ...nodeData.component_id,
          value: activeNode.id,
        };

        let newHandlerData = {
          ...INITIAL_ACTION_NODE_DATA,
          component_id: {
            ...INITIAL_ACTION_NODE_DATA.component_id,
            value: newHandlerId,
          },
        };

        const isRouterType = nodeData.component_type
          ?.toLowerCase()
          .includes("router");

        setNodes((nds) => [
          ...nds.filter((n) => n.id !== activeNode.id),
          {
            id: activeNode.id,
            type: "action",
            position: { x: lastNodeX, y: lastNodeY },
            data: {
              ...nodeData,
              isHandler: false,
              isReplaced: true,
            },
          },
          // Only add handler node if not a router type
          ...(isRouterType
            ? []
            : [
                {
                  id: newHandlerId,
                  type: "action",
                  position: { x: lastNodeX + 300, y: lastNodeY },
                  data: newHandlerData,
                },
              ]),
        ]);

        setEdges((eds) => [
          ...eds,
          // Only add edge if not a router type
          ...(isRouterType
            ? []
            : [
                {
                  id: `e-${Math.random()}`,
                  source: activeNode.id,
                  target: newHandlerId,
                  type: "plus",
                  animated: false,
                  style: { strokeWidth: 6 },
                },
              ]),
        ]);
      }

      // After node is added, open config panel
      setCurrentNode({ ...nodeData, isHandler: false, isReplaced: true });
      setIsConfigPanelOpen(true);
    },
    [
      activeNode,
      nodes,
      intermediateEdgeInfo,
      setIntermediateEdgeInfo,
      setNodes,
      setEdges,
      setCurrentNode,
      setIsConfigPanelOpen,
    ]
  );

  useEffect(() => {
    const handleAddNode = (event: CustomEvent<any>) => {
      addNode(event.detail);
    };

    window.addEventListener("addNode", handleAddNode as EventListener);
    return () => {
      window.removeEventListener("addNode", handleAddNode as EventListener);
    };
  }, [addNode]);

  useEffect(() => {
    const handleDuplicateNode = (event: CustomEvent) => {
      const { nodeData, position } = event.detail;

      const newNodeId = `${nodeData.component_type}-${Date.now()}`;
      const newHandlerId = `action-handler-${Date.now()}`;

      const newNode = {
        id: newNodeId,
        type:
          nodeData.component_family === NODE_FAMILIES.TRIGGER
            ? "trigger"
            : "action",
        position: position,
        data: {
          ...nodeData,
          component_id: {
            ...nodeData.component_id,
            value: newNodeId,
          },
          isHandler: false,
        },
      };

      // Create handler node
      const handlerNode = {
        id: newHandlerId,
        type: "action",
        position: {
          x: position.x + 300,
          y: position.y,
        },
        data: {
          ...INITIAL_ACTION_NODE_DATA,
          component_id: {
            ...INITIAL_ACTION_NODE_DATA.component_id,
            value: newHandlerId,
          },
        },
      };

      // Add nodes and connect them
      setNodes((nodes) => [...nodes, newNode, handlerNode]);
      setEdges((edges) => [...edges, createEdgeData(newNodeId, newHandlerId)]);
    };

    document.addEventListener(
      "duplicateNode",
      handleDuplicateNode as EventListener
    );
    return () => {
      document.removeEventListener(
        "duplicateNode",
        handleDuplicateNode as EventListener
      );
    };
  }, [setNodes, setEdges]);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const nodeData = JSON.parse(
        event.dataTransfer.getData("application/reactflow")
      );
      const isRouterType = nodeData.component_type
        ?.toLowerCase()
        .includes("router");
      // Get the drop position
      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Check if dropping on a handler node
      const dropTargetElement = document.elementsFromPoint(
        event.clientX,
        event.clientY
      );
      const handlerNode = nodes.find((node) => {
        const nodeElement = dropTargetElement.find(
          (el) => el.getAttribute("data-id") === node.id
        );
        return nodeElement && node.data.isHandler;
      });

      if (handlerNode) {
        // Dropping on a handler node
        if (nodeData.component_family !== handlerNode.data.component_family) {
          console.log("Can only add nodes of the same family");
          return;
        }

        if (nodeData.component_family === NODE_FAMILIES.TRIGGER) {
          nodeData.component_id = {
            ...nodeData.component_id,
            value: handlerNode.id,
          };
          setNodes((nds) =>
            nds.map((node) => {
              if (node.id === handlerNode.id) {
                return {
                  ...node,
                  data: {
                    ...nodeData,
                    isHandler: false,
                    isReplaced: true,
                  },
                };
              }
              return node;
            })
          );
        } else {
          const newHandlerId = `action-handler-${Math.random()}`;
          const incomingEdge = edges.find((e) => e.target === handlerNode.id);

          nodeData.component_id = {
            ...nodeData.component_id,
            value: handlerNode.id,
          };
          let newHandlerData = {
            ...INITIAL_ACTION_NODE_DATA,
            component_id: {
              ...INITIAL_ACTION_NODE_DATA.component_id,
              value: newHandlerId,
            },
          };

          setNodes((nds) => [
            ...nds.filter((n) => n.id !== handlerNode.id),
            {
              id: handlerNode.id,
              type: "action",
              position: handlerNode.position,
              data: {
                ...nodeData,
                isHandler: false,
                isReplaced: true,
              },
            },
            ...(isRouterType
              ? []
              : [
                  {
                    id: newHandlerId,
                    type: "action",
                    position: {
                      x: handlerNode.position.x + 300,
                      y: handlerNode.position.y,
                    },
                    data: newHandlerData,
                  },
                ]),
          ]);

          if (incomingEdge?.source) {
            setEdges((eds) => [
              ...eds,
              ...(isRouterType
                ? []
                : [
                    createEdgeData(incomingEdge.source, handlerNode.id),
                    createEdgeData(handlerNode.id, newHandlerId),
                  ]),
            ]);
          }
        }
        // Open config panel for node dropped on handler
        setCurrentNode({ ...nodeData, isHandler: false, isReplaced: true });
        setIsConfigPanelOpen(true);
      } else {
        // Dropping on canvas (not on a handler)
        // Prevent trigger nodes from being dropped on canvas
        if (nodeData.component_family === NODE_FAMILIES.TRIGGER) {
          console.log("Trigger nodes can only be dropped on trigger handler");
          return;
        }

        const newNodeId = `${nodeData.component_type}-${Math.random()}`;
        const newHandlerId = `action-handler-${Math.random()}`;

        nodeData.component_id = {
          ...nodeData.component_id,
          value: newNodeId,
        };
        let newHandlerData = {
          ...INITIAL_ACTION_NODE_DATA,
          component_id: {
            ...INITIAL_ACTION_NODE_DATA.component_id,
            value: newHandlerId,
          },
        };

        setNodes((nds) => [
          ...nds,
          {
            id: newNodeId,
            type: "action",
            position,
            data: {
              ...nodeData,
              isHandler: false,
              isReplaced: true,
            },
          },
          ...(isRouterType
            ? []
            : [
                {
                  id: newHandlerId,
                  type: "action",
                  position: { x: position.x + 300, y: position.y },
                  data: newHandlerData,
                },
              ]),
        ]);

        setEdges((eds) => [
          ...eds,
          ...(isRouterType ? [] : [createEdgeData(newNodeId, newHandlerId)]),
        ]);

        // Open config panel for node dropped on canvas
        setCurrentNode(nodeData);
        setIsConfigPanelOpen(true);
      }
    },
    [nodes, edges, reactFlowInstance, setCurrentNode, setIsConfigPanelOpen]
  );

  const onPaneClick = useCallback(() => {
    setCurrentNode(null);
    setActiveNodeFamily(null);
  }, [setCurrentNode, setActiveNodeFamily]);

  const onConnect = useCallback(
    (params: any) => {
      const sourceNode = nodes.find((n) => n.id === params.source);
      const targetNode = nodes.find((n) => n.id === params.target);

      if (sourceNode?.data.isHandler || targetNode?.data.isHandler) {
        return;
      }

      // const isTriggerWithNoActions =
      //   sourceNode?.data.component_family === NODE_FAMILIES.TRIGGER &&
      //   !edges.some(
      //     (e) =>
      //       e.source === sourceNode.id &&
      //       !nodes.find((n) => n.id === e.target)?.data.isHandler
      //   );

      const isValidConnection =
        (sourceNode?.data.component_family === NODE_FAMILIES.ACTION &&
          targetNode?.data.component_family === NODE_FAMILIES.ACTION) ||
        targetNode?.data.component_family === NODE_FAMILIES.ACTION;

      if (!isValidConnection) {
        return;
      }

      const sourceHandlerEdge = edges.find(
        (e) =>
          e.source === params.source &&
          nodes.find((n) => n.id === e.target)?.data.isHandler
      );
      const sourceHandlerId = sourceHandlerEdge?.target;

      setNodes((nds) => nds.filter((n) => n.id !== sourceHandlerId));
      setEdges((eds) => [
        ...eds.filter((e) => e.target !== sourceHandlerId),
        createEdgeData(params.source, params.target),
      ]);
    },
    [nodes, edges]
  );

  const handleTestNow = async () => {
    try {
      const response = await triggerWorkflow.mutateAsync(
        params.automation as string
      );
      setExecutionId(response.data.id);
      setShowTestProgress(true);
    } catch (error) {
      console.error("Failed to trigger workflow:", error);
    }
  };

  return (
    <>
      <div
        className="w-full h-full relative"
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onPaneClick={onPaneClick}
          onConnect={onConnect}
          connectOnClick={false}
          defaultViewport={{ x: 280, y: 130, zoom: 0.9 }}
          defaultEdgeOptions={{
            type: "plus",
            animated: false,
            style: { strokeWidth: 6, stroke: EDGE_COLOR },
          }}
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>

      <div className="absolute bottom-[40px] left-1/2 -translate-x-1/2">
        <Button
          className={cn(
            "w-[121px] h-[40px] rounded-[6px] px-4 py-2 text-white gap-[10px] shadow-lg",
            "bg-primary/90 hover:bg-primary/80",
            "disabled:bg-primary/50 disabled:cursor-not-allowed"
          )}
          onClick={handleTestNow}
          disabled={triggerWorkflow.isPending || isExecutionRunning}
        >
          {triggerWorkflow.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <WandSparkles className="h-4 w-4" />
          )}
          Test Now
        </Button>
      </div>

      <ExecutionProgressPanel
        isOpen={showTestProgress}
        executionId={executionId}
        onClose={() => {
          setShowTestProgress(false);
          setExecutionId(null);
        }}
      />

      <ConfigurationPanel
        isOpen={isConfigPanelOpen}
        onClose={() => setIsConfigPanelOpen(false)}
      />
    </>
  );
}

export default function WrappedAutomationCanvas() {
  return (
    <ReactFlowProvider>
      <AutomationCanvas />
    </ReactFlowProvider>
  );
}
