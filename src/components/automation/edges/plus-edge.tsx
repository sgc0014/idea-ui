import {
  BaseEdge,
  EdgeProps,
  getBezierPath,
  useReactFlow,
} from "@xyflow/react";
import { useState } from "react";
import { EdgeToolbar } from "./edge-toolbar";
import { NODE_FAMILIES } from "@/utilities/constants";
import {
  createEdgeData,
  INITIAL_ACTION_NODE_DATA,
} from "@/hooks/data-fetching/use-automation";
import { useAutomation } from "@/contexts/automation-context";
import { useSidebar } from "@/components/ui/sidebar";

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
  const { setActiveNodeFamily, setIntermediateEdgeInfo } = useAutomation();
  const { setOpen } = useSidebar();
  const edges = getEdges();
  const nodes = getNodes();

  //checking whether the edge's target node is an action node
  const currentEdge = edges.find((node) => node.id === id);
  const targetNode = nodes.find((node) => node.id === currentEdge?.target);

  const isDeletableEdge =
    targetNode?.data?.component_family == NODE_FAMILIES.ACTION &&
    !targetNode?.data?.isHandler &&
    targetNode?.data?.component_type !== "path";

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

  const handleAddIntermediateNode = () => {
    const currentEdge = edges.find((edge) => edge.id === id);
    if (!currentEdge) return;

    setIntermediateEdgeInfo({
      edgeId: id,
      sourceId: currentEdge.source,
      targetId: currentEdge.target,
    });

    setActiveNodeFamily("action");
    setOpen(true);
  };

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
          stroke: `${
            isHovered ? "hsl(var(--primary))" : "hsl(var(--gray-400))"
          }`,
          pointerEvents: "all",
        }}
      />
      <EdgeToolbar
        isVisible={isHovered && isDeletableEdge}
        isDeletable={isDeletableEdge}
        labelX={labelX}
        labelY={labelY}
        onDelete={handleDelete}
        onAdd={handleAddIntermediateNode}
      />
    </g>
  );
}
