import { EdgeProps, getSmoothStepPath } from 'reactflow';
import { Plus } from 'lucide-react';

export function PlusEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  style = {}
}: EdgeProps) {
  const [edgePath, centerX, centerY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    borderRadius: 0
  });

  return (
    <>
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        strokeWidth={1}
        stroke="#e5e7eb" // gray-200
      />
      <foreignObject
        width={20}
        height={20}
        x={centerX - 10}
        y={centerY - 10}
        className="edge-plus-icon"
      >
        <div className="flex items-center justify-center w-5 h-5 bg-white border border-gray-200 rounded-full">
          <Plus className="w-3 h-3 text-gray-400" />
        </div>
      </foreignObject>
    </>
  );
} 