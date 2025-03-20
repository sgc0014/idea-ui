import { EdgeProps, getStraightPath } from 'reactflow';
import { Plus } from 'lucide-react';

export function PlusEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  style = {}
}: EdgeProps) {
  const [edgePath, centerX, centerY] = getStraightPath({
    sourceX,
    sourceY,
    targetX,
    targetY
  });

  return (
    <>
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        strokeWidth={1}
      />
      <foreignObject
        width={24}
        height={24}
        x={centerX - 12}
        y={centerY - 12}
        className="edge-plus-icon"
      >
      </foreignObject>
    </>
  );
} 