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
import {
  INITIAL_TRIGGER_NODE_DATA,
  INITIAL_ACTION_NODE_DATA,
  createEdgeData,
} from "@/hooks/data-fetching/use-automation";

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
            data: INITIAL_ACTION_NODE_DATA,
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

      // Get position where node is dropped
      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Find if node was dropped on a handler node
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
          // Replace trigger handler content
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
          // Action node scenario - replace handler and create new handler
          const newHandlerId = `action-handler-${Math.random()}`;
          const incomingEdge = edges.find((e) => e.target === handlerNode.id);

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
            {
              id: newHandlerId,
              type: "action",
              position: {
                x: handlerNode.position.x + 300,
                y: handlerNode.position.y,
              },
              data: INITIAL_ACTION_NODE_DATA,
            },
          ]);

          // Update edges - connect from previous node to new node, and from new node to handler
          if (incomingEdge?.source) {
            setEdges((eds) => [
              ...eds.filter((e) => e.target !== handlerNode.id),
              createEdgeData(incomingEdge.source, handlerNode.id), // Connect previous node to new node
              createEdgeData(handlerNode.id, newHandlerId), // Connect new node to handler
            ]);
          }
        }
      } else if (nodeData.component_family === NODE_FAMILIES.ACTION) {
        // Dropping action node in canvas
        const newNodeId = `${nodeData.component_type}-${Math.random()}`;
        const newHandlerId = `action-handler-${Math.random()}`;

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
          {
            id: newHandlerId,
            type: "action",
            position: {
              x: position.x + 300,
              y: position.y,
            },
            data: INITIAL_ACTION_NODE_DATA,
          },
        ]);

        setEdges((eds) => [...eds, createEdgeData(newNodeId, newHandlerId)]);
      }
    },
    [nodes, edges, reactFlowInstance]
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
