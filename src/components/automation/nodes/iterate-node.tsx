import { useSidebar } from "@/components/ui/sidebar";
import { useAutomation } from "@/contexts/automation-context";
import { useIterateNode } from "@/hooks/use-iterate-node";
import { cn } from "@/lib/utils";
import { HANDLE_SUFFIXES } from "@/utilities/constants";
import { Handle, Position } from "@xyflow/react";
import { ChevronRight } from "lucide-react";
import { useTheme } from "next-themes";
import { NodeToolbar } from "./node-toolbar/node-toolbar";
import { NodeWrapper } from "./node-wrapper";
import Image from "next/image";

export function IterateNode({ id, data }: { id: string; data: any }) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar();
  const { setActiveNodeFamily, activeNodeId, setCurrentNode } = useAutomation();

  useIterateNode({ id });

  return (
    <NodeWrapper nodeId={id} isHandler={false}>
      <div className="group relative">
        <NodeToolbar
          nodeType={data.component_family}
          onDelete={() => {}}
          nodeId={id}
        />
        <Handle
          type="target"
          position={Position.Left}
          className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center z-50"
        >
          <ChevronRight className="text-gray-500 z-50 w-3 h-3" />
        </Handle>

        <div
          className={cn(
            "w-[240px] h-[70px] rounded-lg cursor-pointer",
            "bg-automation-action-bg",
            "border-2 relative",
            activeNodeId === id
              ? "border-transparent border-[0px] bg-gradient-to-r from-automation-node-border-from to-automation-node-border-to p-[2px]"
              : "border-border hover:border-[0px] hover:border-transparent hover:bg-gradient-to-r hover:from-automation-node-border-from hover:to-automation-node-border-to hover:p-[1px]"
          )}
          onClick={(e) => {
            e.stopPropagation();
            if (data.isHandler) {
              setOpen(true);
            }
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
              <Image
                src={theme === "dark" ? data.icon.dark : data.icon.light}
                className="w-4 h-4"
                alt=""
                width={16}
                height={16}
              />
            )}
            <span className="text-sm font-medium text-text">
              {data?.component_name?.default_value}
            </span>
          </div>
        </div>

        <Handle
          type="source"
          position={Position.Right}
          className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
          id={id + "-loop-start-handle"}
        />

        <Handle
          type="source"
          position={Position.Top}
          className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
          id={id + "-loop-top"}
        />

        <Handle
          type="target"
          position={Position.Bottom}
          className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
          id={id + "-loop-bottom"}
        />

        <Handle
          id={id + HANDLE_SUFFIXES.LOOP_END}
          type="source"
          position={Position.Right}
          className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
          style={{
            transform: `translate(${386}px, 0px)`,
          }}
        />
      </div>
    </NodeWrapper>
  );
}
