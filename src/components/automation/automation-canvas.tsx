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
import { NODE_FAMILIES, NODE_IDS, NODE_STATES } from "@/utilities/constants";

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
};

const edgeTypes = {
  plus: PlusEdge,
};

const initialNodes: Node[] = [
  {
    id: "trigger-handler-node-1",
    type: "trigger",
    position: { x: 100, y: 100 },
    data: {
      component_id: "initial_trigger",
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
    },
  },
  {
    id: "action-handler-node-1",
    type: "action",
    position: { x: 400, y: 125 },
    data: {
      component_id: "initial_action",
      component_type: "Action",
      component_family: NODE_FAMILIES.ACTION,
      component_name: {
        default_value: "Add Action",
      },
      isHandler: true,
      inputs: [],
      outputs: [],
    },
  },
];

const initialEdges: Edge[] = [
  {
    id: "trigger-to-action",
    source: "trigger-handler-node-1",
    target: "action-handler-node-1",
    type: "plus",
    animated: false,
    style: { strokeWidth: 2 },
  },
];

function AutomationCanvas() {
  const reactFlowInstance = useReactFlow();
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const { setActiveNodeId, setActiveNodeType, activeNodeId } = useAutomation();
  const [activeNode, setActiveNode] = useState<any | null>(null);

  useEffect(() => {
    setEdges(initialEdges);
  }, []);

  useEffect(() => {
    const node = nodes.find((n) => n.id === activeNodeId);
    setActiveNode(node);
    console.log("Active node:", node);
  }, [activeNodeId]);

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

      // If no node is selected or selected node is not a handler, return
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
          {
            id: newHandlerId,
            type: "action",
            position: { x: lastNodeX + 300, y: lastNodeY },
            data: {
              component_id: "action-handler-node-1",
              component_type: "Action",
              component_family: NODE_FAMILIES.ACTION,
              component_name: {
                default_value: "Add Action",
              },
              isHandler: true,
              inputs: [],
              outputs: [],
            },
          },
        ]);

        // Add edge from replaced node to new handler
        setEdges((eds) => [
          ...eds,
          {
            id: `e-${Math.random()}`,
            source: activeNode.id,
            target: newHandlerId,
            type: "plus",
            animated: false,
          },
        ]);
        setActiveNodeId(null);
      }
    },
    [activeNode]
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
