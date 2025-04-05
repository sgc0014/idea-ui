import { Handle, Position } from "@xyflow/react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useSidebar } from "@/components/ui/sidebar";
import { useAutomation } from "@/contexts/automation-context";
import { NodeWrapper } from "./node-wrapper";
import { NodeToolbar } from "./node-toolbar/node-toolbar";

interface PathNodeProps {
  id: string;
  data: {
    name: string;
    isHandler?: boolean;
    component_family?: string;
    component_name?: {
      default_value: string;
    };
    icon?: {
      dark: string;
      light: string;
    };
  };
}

export function PathNode({ id, data }: PathNodeProps) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar();
  const { setActiveNodeFamily, activeNodeId, setCurrentNode } = useAutomation();

  const handleDelete = () => {};

  return (
    <NodeWrapper nodeId={id} isHandler={data.isHandler}>
      <div className="group relative">
        <NodeToolbar
          nodeType={data.component_family || ""}
          onDelete={handleDelete}
          nodeId={id}
        />
        <Handle
          type="target"
          position={Position.Left}
          className={`${
            data.isHandler
              ? "!w-3 !h-3 !rounded-sm !bg-transparent !border-transparent"
              : "!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center z-50"
          }`}
        >
          <ChevronRight
            className={`${
              data.isHandler ? "text-transparent" : "text-gray-500 z-50"
            } w-3 h-3`}
          />
        </Handle>
        <div
          className={cn(
            "w-[240px] h-[70px] rounded-lg cursor-pointer",
            "bg-automation-action-bg",
            "border-2 relative",
            activeNodeId === id
              ? "border-transparent border-[2px] bg-gradient-to-r from-automation-node-border-from to-automation-node-border-to p-[1px]"
              : "border-border hover:border-transparent hover:border-[1px] hover:bg-gradient-to-r hover:from-automation-node-border-from hover:to-automation-node-border-to hover:p-[1px]"
          )}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
            setActiveNodeFamily("action");
            setCurrentNode(data);
          }}
        >
          <div
            className={cn(
              "flex items-center gap-2 w-full h-full rounded-[6px] bg-automation-action-bg px-3",
              "flex items-center justify-start"
            )}
          >
            {data.icon && (
              <img
                src={theme === "dark" ? data.icon.dark : data.icon.light}
                className="w-4 h-4"
                alt=""
              />
            )}
            <span className="text-sm font-medium text-text">
              {data?.component_name?.default_value}
            </span>
          </div>
        </div>
        {!data.isHandler && (
          <Handle
            type="source"
            position={Position.Right}
            className={`${
              data.isHandler
                ? "!w-3 !h-3 !rounded-sm !bg-transparent !border-transparent"
                : "!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
            }`}
          />
        )}
      </div>
    </NodeWrapper>
  );
}
