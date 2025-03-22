import { Button } from "@/components/ui/button";
import { Trash2, MoreHorizontal } from "lucide-react";
import { useState, useRef } from "react";
import { NodeContextMenu } from "./node-context-menu";
import { cn } from "@/lib/utils";
import { useReactFlow } from "@xyflow/react";
import { NODE_TYPES, NODE_STATES } from "@/utilities/constants";

interface NodeToolbarProps {
  onDelete: () => void;
  nodeType: string;
  nodeId: string;
}

export function NodeToolbar({ nodeType, onDelete, nodeId }: NodeToolbarProps) {
  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const { getNodes, setNodes, getEdges, setEdges } = useReactFlow();

  const handleDelete = () => {
    const nodes = getNodes();
    const edges = getEdges();
    const currentNode = nodes.find((n) => n.id === nodeId);

    if (!currentNode) return;

    if (currentNode.type === NODE_TYPES.ACTION) {
      const actionNodes = nodes.filter(
        (n) => n.type === NODE_TYPES.ACTION && !n.data.isHandler
      );

      if (actionNodes.length === 1) {
        // Find the current handler node that comes after this node
        const currentEdge = edges.find((e) => e.source === nodeId);
        const handlerNode = nodes.find((n) => n.id === currentEdge?.target);

        if (handlerNode) {
          // Remove the current handler node
          setNodes(nodes.filter((n) => n.id !== handlerNode.id));
          setEdges(edges.filter((e) => e.source !== nodeId));

          // Convert the current node to handler
          setNodes((nodes) =>
            nodes.map((node) => {
              if (node.id === nodeId) {
                return {
                  ...node,
                  data: {
                    isHandler: true,
                  },
                };
              }
              return node;
            })
          );
        }
      } else {
        // Remove the node and its edge
        setNodes(nodes.filter((n) => n.id !== nodeId));
        setEdges(edges.filter((e) => e.source !== nodeId));
      }
    } else {
      // For trigger node, just clear the data
      setNodes(
        nodes.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                states: NODE_STATES.ACTIVE,
                status: NODE_STATES.DEFAULT,
                type: NODE_TYPES.TRIGGER,
                multipleInputs: false,
                isHandler: true,
              },
            };
          }
          return node;
        })
      );
    }
  };

  const handleOpen = () => {
    setSelectedOption("open");
  };

  const handleRename = () => {
    setSelectedOption("rename");
  };

  const handleDuplicate = () => {
    setSelectedOption("duplicate");
  };

  return (
    <div
      ref={toolbarRef}
      className="absolute -top-10 right-1 bg-transparent flex items-center gap-2 p-1 opacity-0 transition-opacity group-hover:opacity-100 z-50"
      onMouseLeave={() => {
        setIsContextMenuOpen(false);
        setSelectedOption(undefined);
      }}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 hover:bg-background-hover border border-border bg-automation-action-bg"
        onClick={handleDelete}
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
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>
      {isContextMenuOpen && (
        <div className="absolute top-full right-0 mt-0">
          <NodeContextMenu
            isOpen={isContextMenuOpen}
            onClose={() => setIsContextMenuOpen(false)}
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
