import { Button } from "@/components/ui/button";
import { Trash2, MoreHorizontal } from "lucide-react";
import { useState, useRef } from "react";
import { NodeContextMenu } from "./node-context-menu";
import { cn } from "@/lib/utils";
import { useReactFlow } from "@xyflow/react";
import { NODE_FAMILIES } from "@/utilities/constants";
import {
  INITIAL_TRIGGER_NODE_DATA,
  INITIAL_ACTION_NODE_DATA,
  createEdgeData,
  useWorkflowManifest,
} from "@/hooks/data-fetching/useAutomation";
import { useAutomation } from "@/contexts/automation-context";
import ExpandSvg from "../../../../../public/images/expandSvg";
import CollapseSvg from "../../../../../public/images/collapseSvg";
import { useAutomationConfiguration } from "@/hooks/use-automation-configuration";
import { PROMPT_NODES } from "@/utilities/automation_constants";

interface NodeToolbarProps {
  onDelete: () => void;
  nodeType: string;
  nodeId: string;
  componentType?: string;
  onExpand?: () => void;
  onRename?: () => void;
  isExpanded?: boolean;
  activeNodeId?: string;
}

export function NodeToolbar({
  nodeType,
  nodeId,
  componentType,
  onExpand,
  onRename,
  isExpanded,
  activeNodeId,
}: NodeToolbarProps) {
  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const { getNodes, setNodes, getEdges, setEdges } = useReactFlow();
  const { setIsConfigPanelOpen, setCurrentNode, updateNodeValidation } =
    useAutomation();
  const { data: manifestResponse } = useWorkflowManifest();
  const nodes = manifestResponse?.data.result.manifest || [];
  const {
    getNodeValidationState,
    validateNodeConnections,
    deleteNodeConfiguration,
  } = useAutomationConfiguration();

  const node = getNodes().find((n) => n.id === nodeId);
  const isConfigValid = getNodeValidationState(nodeId);
  const connectionValidation = validateNodeConnections(nodeId, node?.data);
  const isValid = isConfigValid && connectionValidation.isValid;

  const showExpandButton =
    PROMPT_NODES.includes(componentType || "") && isValid;

  const handleDelete = () => {
    const nodes = getNodes();
    const edges = getEdges();
    const currentNode = nodes.find((n) => n.id === nodeId);

    if (!currentNode) return;

    // Call deleteNodeConfiguration to remove node from workflow config
    if (!currentNode.data.isHandler) {
      deleteNodeConfiguration(nodeId);
    }

    // Remove the node from validation states
    updateNodeValidation(nodeId, null);

    if (currentNode.data.component_family === NODE_FAMILIES.ACTION) {
      const isRouterType = currentNode.data.component_type
        ?.toString()
        .toLowerCase()
        .includes("router");

      //checking for non-handler action nodes
      const actionNodes = nodes.filter(
        (n) =>
          n.data.component_family === NODE_FAMILIES.ACTION && !n.data.isHandler
      );

      if (actionNodes.length === 1) {
        const triggerNode = nodes.find(
          (n) => n.data.component_family === NODE_FAMILIES.TRIGGER
        );

        //remove the last action node
        let updatedNodes = nodes.filter(
          (n) => n.data.component_family !== NODE_FAMILIES.ACTION
        );

        //remove any action handler node and its edges if there are any connected to the trigger node
        const triggerHandlerEdges = edges.filter(
          (e) => e.source === triggerNode!.id
        );
        updatedNodes = updatedNodes.filter(
          (n) =>
            n.data.component_family !== NODE_FAMILIES.ACTION ||
            !triggerHandlerEdges.some((edge) => edge.target === n.id)
        );

        //add a new action handler node
        updatedNodes.push({
          id: "action-handler-node-1",
          type: "action",
          position: {
            x: triggerNode!.position.x + 300,
            y: triggerNode!.position.y,
          },
          data: INITIAL_ACTION_NODE_DATA,
        });

        const newEdges = [
          createEdgeData(triggerNode!.id, "action-handler-node-1"),
        ];

        setNodes(updatedNodes);
        setEdges(newEdges);
      } else {
        // Get all incoming edges to the node being deleted
        const incomingEdges = edges.filter((e) => e.target === nodeId);
        const currentNodePosition = nodes.find(
          (n) => n.id === nodeId
        )?.position;

        if (isRouterType) {
          // Find all path nodes and their handlers connected to this router
          const connectedEdges = edges.filter((e) => e.source === nodeId);
          const pathNodeIds = connectedEdges.map((e) => e.target);

          // Find handler nodes connected to path nodes
          const pathHandlerEdges = edges.filter((e) =>
            pathNodeIds.includes(e.source)
          );
          const handlerNodeIds = pathHandlerEdges
            .map((e) => e.target)
            .filter(
              (targetId) => nodes.find((n) => n.id === targetId)?.data.isHandler
            );

          // Remove router, path nodes, handlers, and all associated edges
          setNodes((nodes) =>
            nodes.filter(
              (n) =>
                n.id !== nodeId &&
                !pathNodeIds.includes(n.id) &&
                !handlerNodeIds.includes(n.id)
            )
          );

          setEdges((edges) =>
            edges.filter(
              (e) =>
                e.source !== nodeId &&
                e.target !== nodeId &&
                !pathNodeIds.includes(e.source) &&
                !pathNodeIds.includes(e.target) &&
                !handlerNodeIds.includes(e.target)
            )
          );

          setCurrentNode(null);
        } else {
          // Find and delete any handler nodes connected to this node
          const handlerEdges = edges.filter(
            (e) =>
              e.source === nodeId &&
              nodes.find((n) => n.id === e.target)?.data.isHandler
          );

          const handlerNodeIds = handlerEdges.map((e) => e.target);

          // Remove the node being deleted, its handlers, and all associated edges
          setNodes(
            nodes.filter(
              (n) => n.id !== nodeId && !handlerNodeIds.includes(n.id)
            )
          );

          setEdges(
            edges.filter(
              (e) =>
                e.source !== nodeId &&
                e.target !== nodeId &&
                !handlerNodeIds.includes(e.target)
            )
          );
        }

        // For each incoming edge, check if source node has other outgoing edges
        // If not, add a handler node for that source
        if (incomingEdges.length > 0 && currentNodePosition) {
          // Keep track of new nodes and edges to add in a single batch
          const newHandlerNodes: Array<{
            id: string;
            type: string;
            position: { x: number; y: number };
            data: any;
          }> = [];
          const newHandlerEdges: Array<any> = [];

          incomingEdges.forEach((incomingEdge) => {
            if (incomingEdge.source) {
              const sourceNode = nodes.find(
                (n) => n.id === incomingEdge.source
              );
              if (!sourceNode) return;

              // Get handler node IDs to avoid connecting to them
              const handlerIds = edges
                .filter(
                  (e) =>
                    e.source === nodeId &&
                    nodes.find((n) => n.id === e.target)?.data.isHandler
                )
                .map((e) => e.target);

              const sourceHasOtherEdges = edges.some(
                (e) =>
                  e.source === incomingEdge.source &&
                  e.target !== nodeId &&
                  // Make sure the target node still exists (not being deleted)
                  nodes.find((n) => n.id === e.target) &&
                  !handlerIds.includes(e.target)
              );

              if (!sourceHasOtherEdges) {
                // Calculate position for the new handler - offset each handler
                // vertically to prevent overlap
                const offsetY = newHandlerNodes.length * 100; // Space handlers 100px apart vertically

                const newHandlerId = `action-handler-${Math.random()}`;
                const newHandlerData = {
                  ...INITIAL_ACTION_NODE_DATA,
                  component_id: {
                    ...INITIAL_ACTION_NODE_DATA.component_id,
                    value: newHandlerId,
                  },
                };

                newHandlerNodes.push({
                  id: newHandlerId,
                  type: "action",
                  position: {
                    x: currentNodePosition.x,
                    y: currentNodePosition.y + offsetY,
                  },
                  data: newHandlerData,
                });

                newHandlerEdges.push(
                  createEdgeData(incomingEdge.source, newHandlerId)
                );
              }
            }
          });

          // Add all new handler nodes and edges at once
          if (newHandlerNodes.length > 0) {
            setNodes((nodes) => [...nodes, ...newHandlerNodes]);
            setEdges((edges) => [...edges, ...newHandlerEdges]);
          }
        }
      }
    } else {
      setNodes(
        nodes.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: INITIAL_TRIGGER_NODE_DATA,
            };
          }
          return node;
        })
      );
    }
    setCurrentNode(null);
  };

  const handleOpen = () => {
    const node = getNodes().find((n) => n.id === nodeId);
    setSelectedOption("open");
    setCurrentNode(node?.data);
    setIsConfigPanelOpen(true);
  };

  const handleRename = () => {
    setIsContextMenuOpen(false);
    setSelectedOption("rename");
    if (onRename) {
      onRename();
    } else {
      // For backwards compatibility, if onRename isn't provided
      const node = getNodes().find((n) => n.id === nodeId);
      setSelectedOption("rename");
      setCurrentNode(node?.data);
      setIsConfigPanelOpen(true);
    }
  };

  const handleDuplicate = () => {
    const currentNode = getNodes().find((n) => n.id === nodeId);
    if (!currentNode) return;

    const nodeData = nodes
      .flatMap((group) => group.components)
      .find(
        (component) =>
          component.component_type === currentNode.data.component_type
      );

    if (!nodeData) return;

    // Dispatch custom event with node data
    const event = new CustomEvent("duplicateNode", {
      detail: {
        nodeData: {
          ...nodeData,
          icon: {
            light: nodeData.component_icon_light,
            dark: nodeData.component_icon_dark,
          },
        },
        position: {
          x: currentNode.position.x + 50,
          y: currentNode.position.y + 50,
        },
      },
    });
    document.dispatchEvent(event);
    setIsContextMenuOpen(false);
  };

  return (
    <div
      ref={toolbarRef}
      className={cn(
        "absolute -top-10 right-0 bg-transparent flex items-center gap-2 py-1 transition-opacity z-50",
        nodeId === activeNodeId
          ? "opacity-100"
          : "opacity-0 group-hover:opacity-100"
      )}
      onMouseLeave={() => {
        setIsContextMenuOpen(false);
        setSelectedOption(undefined);
      }}
    >
      {showExpandButton && (
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-8 hover:bg-background-hover border border-border bg-automation-action-bg w-8"
          )}
          onClick={() => {
            onExpand?.();
            const node = getNodes().find((n) => n.id === nodeId);
            setCurrentNode(node?.data);
          }}
          title={isExpanded ? "Collapse Node" : "Expand Node"}
        >
          {isExpanded ? (
            <CollapseSvg className="h-4 w-4" />
          ) : (
            <ExpandSvg className="h-4 w-4" />
          )}
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 hover:bg-background-hover border border-border bg-automation-action-bg"
        onClick={handleDelete}
        title="Delete Node"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-8 w-8 hover:bg-background-hover border border-border bg-automation-action-bg",
          isContextMenuOpen && "bg-primary/10"
        )}
        onClick={() => setIsContextMenuOpen(!isContextMenuOpen)}
        title="More Options"
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>
      {isContextMenuOpen && (
        <div className="absolute top-full right-0 mt-0">
          <NodeContextMenu
            componentFamily={nodeType}
            isOpen={isContextMenuOpen}
            onOpen={handleOpen}
            onRename={handleRename}
            onDuplicate={handleDuplicate}
            selectedOption={selectedOption}
          />
        </div>
      )}
    </div>
  );
}
