import { createEdgeData, INITIAL_ACTION_NODE_DATA } from "@/hooks/data-fetching/use-automation";
import { EDGE_PROPERTIES, HANDLE_SUFFIXES, MARKER_PROPERTIES } from "@/utilities/constants";
import { MarkerType, useReactFlow } from "@xyflow/react";
import { useEffect } from "react";

interface UseIterateNodeProps {
  id: string;
  initialOffsets?: { vertical: number; horizontal: number };
}

export function useIterateNode({
  id,
  initialOffsets = { vertical: EDGE_PROPERTIES.DEFAULT_VERTICAL_OFFSET, horizontal: EDGE_PROPERTIES.DEFAULT_HORIZONTAL_OFFSET }
}: UseIterateNodeProps) {
  const { getNode, setEdges, setNodes } = useReactFlow();

  useEffect(() => {
    const currentNode = getNode(id);
    if (!currentNode) return;

    const newHandlerId = `action-handler-${Math.random()}`;
    const newHandlerStartData = {
      ...INITIAL_ACTION_NODE_DATA,
      component_id: {
        ...INITIAL_ACTION_NODE_DATA.component_id,
        value: newHandlerId
      }
    };

    const handlerNode = {
      id: newHandlerId,
      type: "action",
      position: {
        x: currentNode.position.x + EDGE_PROPERTIES.HANDLER_HORIZONTAL_OFFSET,
        y: currentNode.position.y + EDGE_PROPERTIES.HANDLER_VERTICAL_OFFSET
      },
      data: newHandlerStartData
    };

    setNodes((nodes) => [...nodes, handlerNode]);
    setEdges((eds) => [
      ...eds,
      createEdgeData(id, handlerNode.id, { sourceHandle: id + HANDLE_SUFFIXES.LOOP_START }),
      createEdgeData(id, id, {
        sourceHandle: id + HANDLE_SUFFIXES.LOOP_TOP,
        type: "loop",
        targetHandle: id + HANDLE_SUFFIXES.LOOP_BOTTOM,
        markerEnd: {
          type: MarkerType.Arrow,
          color: "hsl(var(--gray-400))",
          width: MARKER_PROPERTIES.WIDTH,
          height: MARKER_PROPERTIES.HEIGHT,
          markerUnits: "strokeWidth"
        }
      })
    ]);
  }, [id]);

  return {
    getNode,
    setEdges,
    setNodes
  };
}
