import ReactFlow, { Background, Controls, MiniMap, Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';

interface TriggerNodeData {
  label: string;
  schedule: string;
  time: string;
}

interface ActionNodeData {
  label: string;
  service: string;
  action: string;
}

const initialNodes: Node<TriggerNodeData | ActionNodeData>[] = [
  {
    id: '1',
    type: 'input',
    data: {
      label: 'Trigger',
      schedule: 'Every Week',
      time: 'Tuesday, 16:00,CET',
    },
    position: { x: 250, y: 25 },
    className: 'bg-green-50 rounded-md border border-green-200 p-4'
  },
  {
    id: '2',
    type: 'default',
    data: {
      label: 'Action',
      service: 'Google Drive',
      action: 'Bulk download from folder',
    },
    position: { x: 250, y: 150 },
    className: 'bg-blue-50 rounded-md border border-blue-200 p-4'
  }
];

const initialEdges: Edge[] = [
  {
    id: 'e1-2',
    source: '1',
    target: '2',
    animated: true,
  }
];

export function AutomationCanvas() {
  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={initialNodes}
        edges={initialEdges}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
} 