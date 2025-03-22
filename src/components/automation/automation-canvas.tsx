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
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { PlusEdge } from "./edges/plus-edge";
import { useState, useCallback, useEffect } from "react";
import { TriggerNode } from "./nodes/trigger-node";
import { ActionNode } from "./nodes/action-node";
import { useAutomation } from "@/contexts/automation-context";
import { NODE_TYPES, NODE_FAMILIES, NODE_IDS } from "@/utilities/constants";

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
};

const edgeTypes = {
  plus: PlusEdge,
};

const initialNodes: Node[] = [
  {
    id: "trigger-node",
    type: "trigger",
    position: { x: 100, y: 100 },
    data: {
      states: "active",
      status: "Default",
      type: "trigger",
      multipleInputs: false,
      isHandler: true,
    },
  },
  {
    id: "action-node",
    type: "action",
    position: { x: 400, y: 125 },
    data: {
      isHandler: true,
    },
  },
];

const initialEdges: Edge[] = [
  {
    id: "trigger-to-action",
    source: "trigger-node",
    target: "action-node",
    type: "plus",
    animated: true,
    style: { strokeWidth: 2 },
  },
];

function AutomationCanvas() {
  const reactFlowInstance = useReactFlow();
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const { setActiveNodeId, setActiveNodeType } = useAutomation();
  const { activeNodeId } = useAutomation();

  useEffect(() => {
    setEdges(initialEdges);
  }, []);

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
      console.log("Node data:", nodeData);

      if (
        nodeData.component_family === NODE_FAMILIES.ACTION &&
        activeNodeId === NODE_IDS.TRIGGER
      ) {
        console.log("Cannot add action node to trigger node");
        return;
      }

      if (
        nodeData.component_family === NODE_FAMILIES.TRIGGER &&
        activeNodeId !== NODE_IDS.TRIGGER
      ) {
        console.log("Cannot add trigger node to action node");
        return;
      }

      if (nodeData.component_family === NODE_FAMILIES.TRIGGER) {
        setNodes((nds) =>
          nds.map((node) => {
            if (node.id === "trigger-node") {
              return {
                ...node,
                data: {
                  ...nodeData,
                  icon: nodeData.icon,
                  label: nodeData.component_name.default_value,
                  isReplaced: true,
                },
              };
            }
            return node;
          })
        );
      } else {
        // Find the latest handler node
        const handlerNode = nodes.find(
          (n) => n.data.isHandler && n.type === "action"
        );
        if (!handlerNode) return;

        // Create new handler node
        const newHandlerId = `handler-${Math.random()}`;
        const lastNodeX = handlerNode.position.x;
        const lastNodeY = handlerNode.position.y;

        // Replace handler with action node and add new handler
        setNodes((nds) => [
          ...nds.filter((n) => n.id !== handlerNode.id),
          {
            id: handlerNode.id,
            type: "action",
            position: { x: lastNodeX, y: lastNodeY },
            data: {
              ...nodeData,
              icon: nodeData.icon,
              label: nodeData.component_name.default_value,
              isReplaced: true,
            },
          },
          {
            id: newHandlerId,
            type: "action",
            position: { x: lastNodeX + 300, y: lastNodeY },
            data: { isHandler: true },
          },
        ]);

        // Add edge from replaced node to new handler
        setEdges((eds) => [
          ...eds,
          {
            id: `e-${Math.random()}`,
            source: handlerNode.id,
            target: newHandlerId,
            type: "plus",
            animated: true,
          },
        ]);
      }
    },
    [nodes, activeNodeId]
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

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const nodeData = JSON.parse(
        event.dataTransfer.getData("application/reactflow")
      );

      const dropTarget = document
        .elementsFromPoint(event.clientX, event.clientY)
        .find((el) => el.classList.contains("trigger-node"));

      // Check compatibility for drag and drop
      if (dropTarget && nodeData.component_family === NODE_FAMILIES.ACTION) {
        console.log("Cannot drop action node onto trigger node");
        return;
      }

      if (!dropTarget && nodeData.component_family === NODE_FAMILIES.TRIGGER) {
        console.log("Trigger nodes can only be dropped onto the trigger node");
        return;
      }

      if (dropTarget) {
        setNodes((nds) =>
          nds.map((node) => {
            if (node.id === "trigger-node") {
              return {
                ...node,
                data: {
                  ...nodeData,
                  icon: nodeData.icon,
                  label: nodeData.component_name.default_value,
                  isReplaced: true,
                },
              };
            }
            return node;
          })
        );
      } else {
        const position = reactFlowInstance.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        const newNode: Node = {
          id: `${nodeData.component_type}-${Math.random()}`,
          type: nodeData.node_type,
          position,
          data: {
            ...nodeData,
            icon: nodeData.icon,
            label: nodeData.component_name.default_value,
          },
        };

        setNodes((nds) => [...nds, newNode]);
      }
    },
    [reactFlowInstance]
  );

  const onPaneClick = useCallback(() => {
    setActiveNodeId(null);
    setActiveNodeType(null);
  }, [setActiveNodeId, setActiveNodeType]);

  return (
    <div className="w-full h-full" onDragOver={onDragOver} onDrop={onDrop}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onPaneClick={onPaneClick}
        defaultViewport={{ x: 280, y: 130, zoom: 0.9 }}
        defaultEdgeOptions={{
          type: "plus",
          animated: true,
        }}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}

// Wrap with provider
export default function WrappedAutomationCanvas() {
  return (
    <ReactFlowProvider>
      <AutomationCanvas />
    </ReactFlowProvider>
  );
}
