import { EdgeProps, getBezierPath } from 'reactflow';
import { Plus } from 'lucide-react';

export function PlusEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) {
  const [edgePath, centerX, centerY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <path
        id={id}
        style={style}
        className="react-flow__edge-path stroke-gray-300"
        d={edgePath}
        markerEnd={markerEnd}
      />
      <foreignObject
        width={24}
        height={24}
        x={centerX - 12}
        y={centerY - 12}
        className="overflow-visible"
      >
        <div className="flex items-center justify-center w-6 h-6 bg-white rounded border border-gray-300 cursor-pointer hover:border-gray-400">
          <Plus className="w-4 h-4 text-gray-500" />
        </div>
      </foreignObject>
    </>
  );
} 