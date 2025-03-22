import { Button } from "@/components/ui/button";
import { Trash2, MoreHorizontal } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { NodeContextMenu } from "./node-context-menu";
import { cn } from "@/lib/utils";
import { useReactFlow } from "@xyflow/react";

interface NodeToolbarProps {
  onDelete: () => void;
  nodeType: string;
  nodeId: string;
}

export function NodeToolbar({ nodeType, onDelete, nodeId }: NodeToolbarProps) {
  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const { getNodes, setNodes } = useReactFlow();

  const handleDelete = () => {
    const nodes = getNodes();
    const currentNode = nodes.find((n) => n.id === nodeId);

    if (!currentNode) return;

    if (currentNode.type === "action") {
      const actionNodes = nodes.filter(
        (n) => n.type === "action" && !n.data.isHandler
      );

      if (actionNodes.length === 1) {
        setNodes(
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
      } else {
        onDelete();
      }
    } else {
      setNodes(
        nodes.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                states: "active",
                status: "Default",
                type: "trigger",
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
        className="h-8 w-8 hover:bg-gray-100 border border-gray-300 bg-white"
        onClick={handleDelete}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-8 w-8 hover:bg-gray-100 border border-gray-300 bg-white",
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
