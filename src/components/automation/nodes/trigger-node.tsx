import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";
import { useAutomation } from "@/contexts/automation-context";
import TriggerSvg from "../../../../public/images/triggerSvg";
import { Handle, Position } from "@xyflow/react";
import { NodeToolbar } from "./node-toolbar/node-toolbar";

export function TriggerNode({ id, data }: { id: string; data: any }) {
  const { setOpen } = useSidebar();
  const { setActiveNodeType, activeNodeId, setActiveNodeId } = useAutomation();

  const isHandler = data.isHandler;

  console.log("Trigger node data:", data);

  const handleDelete = () => {};

  const handleOpenMenu = () => {};

  return (
    <div className="group relative">
      {!data.isHandler && (
        <NodeToolbar
          nodeType={data.component_family}
          onDelete={handleDelete}
          onOpenMenu={handleOpenMenu}
          nodeId={id}
        />
      )}
      <div
        className={cn(
          "w-[240px] h-[70px] rounded-lg cursor-pointer",
          "bg-background",
          "border-2 relative",
          activeNodeId === id
            ? "border-transparent bg-gradient-to-r from-[#4E22FF] to-[#1BCCFE] p-[2px]"
            : "border-border hover:border-transparent hover:bg-gradient-to-r hover:from-[#4E22FF] hover:to-[#1BCCFE] hover:p-[2px]",
          "trigger-node"
        )}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
          setActiveNodeType("trigger");
          setActiveNodeId(id);
        }}
      >
        <div
          className={cn(
            `flex items-center gap-2 w-full h-full rounded-[6px] bg-white px-3`,
            `flex items-center ${
              !data.isHandler ? "justify-start" : "justify-center"
            }`
          )}
        >
          {isHandler ? (
            <>
              <TriggerSvg className="w-4 h-4" />
              <span className="text-sm font-medium">Add Trigger</span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                {data.icon && (
                  <img src={data.icon.light} className="w-4 h-4" alt="" />
                )}
                <span className="text-sm font-medium">{data.label}</span>
              </div>
            </>
          )}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300"
      />
    </div>
  );
}
