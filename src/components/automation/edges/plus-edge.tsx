import { useSidebar } from "@/components/ui/sidebar";
import { useAutomation } from "@/contexts/automation-context";
import { NODE_FAMILIES } from "@/utilities/constants";
import {
  BaseEdge,
  Edge,
  EdgeLabelRenderer,
  EdgeProps,
  getBezierPath,
  useReactFlow,
} from "@xyflow/react";
import { useState } from "react";
import { EdgeToolbar } from "./edge-toolbar";

export function PlusEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  style = {},
  ...props
}: EdgeProps<Edge<{ startLabel: string; endLabel: string }>>) {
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

    // Find the source and target nodes to get their data
    const sourceNode = nodes.find((node) => node.id === currentEdge.source);
    const targetNode = nodes.find((node) => node.id === currentEdge.target);

    if (!sourceNode || !targetNode) return;

    // Extract the output data type from source node
    const sourceOutputs = Array.isArray(sourceNode.data?.outputs)
      ? sourceNode.data.outputs
      : [];
    const sourceOutputTypes =
      sourceOutputs.length > 0
        ? Array.isArray(sourceOutputs[0].data_type)
          ? sourceOutputs[0].data_type
          : [sourceOutputs[0].data_type]
        : [];

    // Extract the input data types from target node
    const targetInputs = Array.isArray(targetNode.data?.inputs)
      ? targetNode.data.inputs
      : [];
    const targetInputTypes = targetInputs.flatMap((input: any) =>
      Array.isArray(input.support_data_types) ? input.support_data_types : []
    );

    // Dispatch a custom event for intermediate edge addition
    // This will be used by the sidebar to filter compatible nodes
    const event = new CustomEvent("intermediateEdgeEdit", {
      detail: {
        edgeId: id,
        sourceId: currentEdge.source,
        targetId: currentEdge.target,
        sourceOutputTypes,
        targetInputTypes,
      },
    });
    document.dispatchEvent(event);

    // Still use the context for other functionality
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
        labelX={labelX}
        labelY={labelY}
        onDelete={handleDelete}
        onAdd={handleAddIntermediateNode}
      />
      <EdgeLabelRenderer>
        {data?.startLabel && (
          <EdgeLabel
            transform={`translate(-50%, 0%) translate(${sourceX}px,${sourceY}px)`}
            label={data.startLabel}
          />
        )}
        {data?.endLabel && (
          <EdgeLabel
            transform={`translate(-50%, -100%) translate(${targetX}px,${targetY}px)`}
            label={data.endLabel}
          />
        )}
      </EdgeLabelRenderer>
    </g>
  );
}

function EdgeLabel({ transform, label }: { transform: string; label: string }) {
  return (
    <div
      className="absolute bg-gray-100/80 px-1 py-0.5 left-6 -top-2.5 text-xs font-medium rounded-sm nodrag nopan"
      style={{ transform }}
    >
      {label}
    </div>
  );
}
