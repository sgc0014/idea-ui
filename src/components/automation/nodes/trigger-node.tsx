import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";
import {
  CompiledNodeConfig,
  useAutomation,
} from "@/contexts/automation-context";
import TriggerSvg from "../../../../public/images/triggerSvg";
import { Handle, Position } from "@xyflow/react";
import { NodeToolbar } from "./node-toolbar/node-toolbar";
import { NodeWrapper } from "./node-wrapper";
import { useState, useEffect, useCallback } from "react";
import { NodeDescription } from "./node-description";
import Image from "next/image";
import { Tooltip } from "@/components/ui/tooltip";

export function TriggerNode({ id, data }: { id: string; data: any }) {
  const { setOpen } = useSidebar();
  const { setActiveNodeFamily, activeNodeId, setCurrentNode, workflowConfig } =
    useAutomation();
  const [compiledConfig, setCompiledConfig] = useState<CompiledNodeConfig>();

  const isHandler = data.isHandler;
  const handleDelete = () => {};

  const getNodeConfig = useCallback(() => {
    return workflowConfig?.workflow.triggers[id];
  }, [workflowConfig, id]);

  useEffect(() => {
    const config = getNodeConfig();
    setCompiledConfig(config);
  }, [getNodeConfig]);

  // Find the output data type - assuming it's 'trigger' for all trigger nodes
  const outputTypes = data?.outputs?.[0]?.data_type
    ? Array.isArray(data.outputs[0].data_type)
      ? data.outputs[0].data_type
      : [data.outputs[0].data_type]
    : ["trigger"];

  const outputTooltip = (
    <div className="p-2">
      <p className="text-sm flex items-center flex-wrap gap-1">
        Output type:
        {outputTypes.map((type: string, index: number) => (
          <span
            key={index}
            className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 py-0.5 px-2 rounded text-xs"
          >
            {type}
          </span>
        ))}
      </p>
      <p className="text-xs mt-2">Drag to connect compatible inputs</p>
    </div>
  );

  return (
    <NodeWrapper nodeId={id} isHandler={data.isHandler}>
      <div className="group relative">
        {!data.isHandler && (
          <NodeToolbar
            nodeType={data.component_family}
            onDelete={handleDelete}
            nodeId={id}
            activeNodeId={activeNodeId || undefined}
          />
        )}
        <div
          className={cn(
            "w-[240px] h-[80px] rounded-lg cursor-pointer",
            "bg-background",
            "border-2 relative",
            activeNodeId === id
              ? "border-transparent border-[2px] bg-gradient-to-r from-automation-node-border-from to-automation-node-border-to p-[1px]"
              : "border-border hover:border-[1px] hover:border-transparent hover:bg-gradient-to-r hover:from-automation-node-border-from hover:to-automation-node-border-to hover:p-[1px]",
            "trigger-node"
          )}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
            setActiveNodeFamily("trigger");
            setCurrentNode(data);
          }}
        >
          <div
            className={cn(
              `flex items-center w-full h-full rounded-[6px] bg-automation-trigger-bg px-3`,
              `flex-col items-start justify-center py-2`
            )}
          >
            {isHandler ? (
              <>
                <div className="flex w-full justify-center items-center gap-2">
                  <TriggerSvg className="w-4 h-4" />
                  <span className="text-sm font-medium text-gray-500">
                    Add Trigger
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  {data.icon && (
                    <Image
                      src={data.icon.light || "/placeholder.svg"}
                      className="w-4 h-4"
                      alt="Trigger icon"
                      width={16}
                      height={16}
                    />
                  )}
                  <span className="text-sm font-medium text-text">
                    {compiledConfig?.component_name ||
                      data?.component_name?.default_value}
                  </span>
                </div>
                <NodeDescription
                  descriptionId={data?.description_id}
                  compiledConfig={compiledConfig}
                />
              </>
            )}
          </div>
        </div>
        <Tooltip message={outputTooltip} side="right" className="z-[99999]">
          <Handle
            type="source"
            position={Position.Right}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !z-[5]"
          />
        </Tooltip>
      </div>
    </NodeWrapper>
  );
}
