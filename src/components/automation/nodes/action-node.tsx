import CubeSvg from "../../../../public/images/cubeSvg";
import { useTheme } from "next-themes";
import { Plus, ChevronRight } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { useAutomation } from "@/contexts/automation-context";
import { cn } from "@/lib/utils";
import { Handle, Position } from "@xyflow/react";
import { NodeToolbar } from "./node-toolbar/node-toolbar";
import { NodeWrapper } from "./node-wrapper";

export function ActionNode({ id, data }: { id: string; data: any }) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar();
  const { setActiveNodeFamily, activeNodeId, setCurrentNode } = useAutomation();

  const isHandler = data.isHandler;

  const handleDelete = () => {};

  if (isHandler) {
    return (
      <NodeWrapper nodeId={id} isHandler={data.isHandler}>
        <div className="group relative">
          {!data.isHandler && (
            <NodeToolbar
              nodeType={data.component_family}
              onDelete={handleDelete}
              nodeId={id}
            />
          )}
          <Handle
            type="target"
            position={Position.Left}
            className={`${
              data.isHandler
                ? "!w-3 !h-3 !rounded-sm !bg-transparent !border-transparent"
                : "!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
            }`}
          >
            <ChevronRight
              className={`${
                data.isHandler ? "text-transparent" : "text-gray-500"
              } w-3 h-3`}
            />
          </Handle>

          <div
            className={cn(
              "w-6 h-6 rounded-[4px] cursor-pointer",
              "bg-white border border-gray-400",
              "flex items-center justify-center",
              "hover:border-[1px] hover:border-transparent hover:bg-gradient-to-r hover:from-automation-node-border-from hover:to-automation-node-border-to hover:p-[1px]",
              activeNodeId === id && "bg-gray-200"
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
                "w-full h-full rounded-[3px] bg-white flex items-center justify-center",
                activeNodeId === id && "bg-gray-200"
              )}
            >
              <Plus className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </div>
      </NodeWrapper>
    );
  }

  return (
    <NodeWrapper nodeId={id} isHandler={data.isHandler}>
      <div className="group relative">
        <NodeToolbar
          nodeType={data.component_family}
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
