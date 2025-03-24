import { BaseEdge, EdgeProps, getStraightPath } from "@xyflow/react";

const EDGE_COLOR = "hsl(215 20.2% 65.1%)"; // Tailwind gray-400

export function PlusEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  style = {},
  ...props
}: EdgeProps) {
  const [edgePath] = getStraightPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
  });

  return (
    <BaseEdge
      path={edgePath}
      {...props}
      style={{
        ...style,
        strokeWidth: 2, // Default width
        stroke: EDGE_COLOR, // Default color
        ...props.style, // Allow overrides from props
      }}
    />
  );
}
