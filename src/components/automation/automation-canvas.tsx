import ReactFlow, { Background, Controls, Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { TriggerNode } from './nodes/trigger-node';
import { ActionNode } from './nodes/action-node';
import { PlusEdge } from './edges/plus-edge';
import { useEffect, useState } from 'react';

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
};

const edgeTypes = {
  plus: PlusEdge,
};

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'trigger',
    position: { x: 250, y: 25 },
    data: {}
  },
  {
    id: '2',
    type: 'action',
    position: { x: 250, y: 200 },
    data: {}
  }
];

const initialEdges: Edge[] = [
  {
    id: 'e1-2',
    source: '1',
    target: '2',
    type: 'plus',
    animated: true,
    style: { strokeWidth: 2 }
  }
];

export function AutomationCanvas() {

  const [viewport, setViewport] = useState({ x: 200, y: 150, zoom: 1 });

  useEffect(() => {
    const width = window.innerWidth / 2;
    const height = window.innerHeight / 2;
    setViewport({ x: width, y: height, zoom: 1 });
  }, []);


  return (
    <div className="w-full h-full bg-gray-50">
      <ReactFlow
        nodes={initialNodes}
        edges={initialEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultViewport={viewport}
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