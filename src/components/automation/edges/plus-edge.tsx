import {
  BaseEdge,
  EdgeProps,
  getBezierPath,
  useReactFlow,
} from "@xyflow/react";
import { useState } from "react";
import { EdgeToolbar } from "./edge-toolbar";
import { NODE_FAMILIES } from "@/utilities/constants";
const EDGE_COLOR = "hsl(215 20.2% 65.1%)"; // Tailwind gray-400

export function PlusEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  ...props
}: EdgeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { setEdges, getEdges, getNodes } = useReactFlow();
  const edges = getEdges();
  const nodes = getNodes();

  //checking whether the edge's target node is an action node
  const currentEdge = edges.find((node) => node.id === id);
  const targetNode = nodes.find((node) => node.id === currentEdge?.target);
  console.log("Current Edge", currentEdge);

  const isDeletableEdge =
    targetNode?.data?.component_family == NODE_FAMILIES.ACTION &&
    !targetNode?.data?.isHandler;

  console.log("Is Deletable Edge", isDeletableEdge);

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const handleDelete = () => {
    setEdges((edges) => edges.filter((e) => e.id !== id));
  };

  const handleAddNode = () => {};

  return (
    <g
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <BaseEdge
        path={edgePath}
        {...props}
        className="group"
        style={{
          ...style,
          strokeWidth: 2,
          stroke: EDGE_COLOR,
          pointerEvents: "all",
        }}
      />
      <EdgeToolbar
        isVisible={isHovered && isDeletableEdge}
        labelX={labelX}
        labelY={labelY}
        onDelete={handleDelete}
        onAdd={handleAddNode}
      />
    </g>
  );
}
