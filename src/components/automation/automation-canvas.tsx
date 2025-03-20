import ReactFlow, { Background, Controls, Node, Edge, ReactFlowProvider, useReactFlow, OnNodesChange, OnEdgesChange, OnConnect, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import 'reactflow/dist/style.css';
import { PlusEdge } from './edges/plus-edge';
import { useState, useCallback, useEffect } from 'react';
import { nodeIcons } from "@/hooks/data-fetching/use-automation";
import { TriggerNode } from './nodes/trigger-node';
import { ActionNode } from './nodes/action-node';
import { useAutomation } from '@/contexts/automation-context';

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
};

const edgeTypes = {
  plus: PlusEdge,
};

const initialNodes: Node[] = [
  {
    id: 'trigger-node',
    type: 'trigger',
    position: { x: 100, y: 100 },
    data: {
      states: 'active',
      status: 'Default',
      type: 'trigger',
      multipleInputs: false,
      isHandler: true
    }
  },
  {
    id: 'action-node',
    type: 'action',
    position: { x: 400, y: 110 },
    data: {
      isHandler: true
    }
  }
];

const initialEdges: Edge[] = [
  {
    id: 'trigger-to-action',
    source: 'trigger-node',
    target: 'action-node',
    type: 'plus',
    animated: true,
    style: { strokeWidth: 2 }
  }
];

function AutomationCanvas() {
  const reactFlowInstance = useReactFlow();
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const { setActiveNodeId, setActiveNodeType } = useAutomation();
  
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
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const addNode = useCallback((nodeData: any) => {
    console.log("Node data:", nodeData);
    if (nodeData.component_family === 'trigger') {
      setNodes(nds => nds.map(node => {
        if (node.id === 'trigger-node') {
          return {
            ...node,
            data: { 
              ...nodeData,
              icon: nodeIcons[nodeData.component_type],
              label: nodeData.component_label,
              isReplaced: true
            }
          };
        }
        return node;
      }));
    } else if (nodeData.component_family === 'action' && nodes.find(n => n.id === 'action-node')?.data?.isHandler) {
      // Replace handler node and add a new handler
      const handlerId = `handler-${Math.random()}`;
      setNodes(nds => [
        ...nds.map(node => {
          if (node.id === 'action-node') {
            return {
              ...node,
              data: { 
                ...nodeData,
                icon: nodeIcons[nodeData.component_type],
                label: nodeData.component_label,
                isReplaced: true
              }
            };
          }
          return node;
        }),
        {
          id: handlerId,
          type: 'action',
          position: { x: 700, y: 110 },
          data: { isHandler: true }
        }
      ]);
      // Add edge to new handler
      setEdges(eds => [
        ...eds,
        {
          id: `e-${Math.random()}`,
          source: 'action-node',
          target: handlerId,
          type: 'plus',
          animated: true
        }
      ]);
    } else {
      // Add new action node with handler
      const nodeId = `${nodeData.component_type}-${Math.random()}`;
      const handlerId = `handler-${Math.random()}`;
      
      setNodes((nds) => [
        ...nds,
        {
          id: nodeId,
          type: 'action',
          position: { x: 400, y: 110 },
          data: { 
            ...nodeData,
            icon: nodeIcons[nodeData.component_type],
            label: nodeData.component_label
          }
        },
        {
          id: handlerId,
          type: 'action',
          position: { x: 700, y: 110 },
          data: { isHandler: true }
        }
      ]);
      
      setEdges(eds => [
        ...eds,
        {
          id: `e-${Math.random()}`,
          source: nodeId,
          target: handlerId,
          type: 'plus',
          animated: true
        }
      ]);
    }
  }, [nodes]);

  useEffect(() => {
    const handleAddNode = (event: CustomEvent<any>) => {
      addNode(event.detail);
    };

    window.addEventListener('addNode', handleAddNode as EventListener);
    return () => {
      window.removeEventListener('addNode', handleAddNode as EventListener);
    };
  }, [addNode]);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const nodeData = JSON.parse(
        event.dataTransfer.getData('application/reactflow')
      );

      const dropTarget = document.elementsFromPoint(event.clientX, event.clientY)
        .find(el => el.classList.contains('trigger-node'));

      if (dropTarget) {
        setNodes(nds => nds.map(node => {
          if (node.id === 'trigger-node') {
            return {
              ...node,
              data: { 
                ...nodeData,
                icon: nodeIcons[nodeData.component_type],
                label: nodeData.component_label,
                isReplaced: true
              }
            };
          }
          return node;
        }));
      } else {
        const position = reactFlowInstance.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        const newNode: Node = {
          id: `${nodeData.component_type}-${Math.random()}`,
          type: nodeData.component_type === 'schedule' ? 'trigger' : 'action',
          position,
          data: { 
            ...nodeData,
            icon: nodeIcons[nodeData.component_type],
            label: nodeData.component_label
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
          type: 'plus',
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