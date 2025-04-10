import { useSidebar } from "@/components/ui/sidebar";
import { useAutomation } from "@/contexts/automation-context";
import {
  createEdgeData,
  INITIAL_ACTION_NODE_DATA
} from "@/hooks/data-fetching/use-automation";
import { cn } from "@/lib/utils";
import { Handle, Position, useReactFlow } from "@xyflow/react";
import { ChevronRight } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect } from "react";
import LoopEdgeSvg from "../../../../public/images/automation/loop-edge";
import { NodeToolbar } from "./node-toolbar/node-toolbar";
import { NodeWrapper } from "./node-wrapper";

export function IterateNode({ id, data }: { id: string; data: any }) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar();
  const { setActiveNodeFamily, activeNodeId, setCurrentNode } = useAutomation();
  const { getNode, setEdges, setNodes, getNodes, getEdges } = useReactFlow();

  

  useEffect(() => {
    
    const currentNode = getNode(id);
    console.log("id", id, currentNode)
    if (!currentNode) return;
    
    const newHandlerId = `action-handler-${Math.random()}`;
    let newHandlerStartData = {
      ...INITIAL_ACTION_NODE_DATA,
      component_id: {
        ...INITIAL_ACTION_NODE_DATA.component_id,
        value: newHandlerId,
      },
    };
    
    const handlerNode = {
      id: newHandlerId,
      type: "action",
      position: {
        x: currentNode.position.x + 300,
        y: currentNode.position.y,
      },
      data: newHandlerStartData,
    };

    const newHandlerEndId = `action-handler-${Math.random()}`;
    let newHandlerEndData = {
      ...INITIAL_ACTION_NODE_DATA,
      component_id: {
        ...INITIAL_ACTION_NODE_DATA.component_id,
        value: newHandlerEndId,
      },
    };

    

    const handlerNodeEnd = {
      id: newHandlerEndId,
      type: "action",
      position: {
        x: currentNode.position.x + 600,
        y: currentNode.position.y + 20,
      },
      data: newHandlerEndData,
    };
    
    setNodes((nodes) => [...nodes, handlerNode, handlerNodeEnd]);
    setEdges((eds) => [...eds, createEdgeData(id, handlerNode.id, {sourceHandle:id + '-loop-start-handle'}), 
      createEdgeData(id, handlerNodeEnd.id, {sourceHandle: id + '-loop-end-handle', data: {
      startLabel: 'End',
      
    },})]);
  }, [id]);
  
  console.log("nodes, edges", getNodes(), getEdges()   )

  const handleDelete = () => {};

  return (
    <NodeWrapper nodeId={id} isHandler={false}>
      <div className="group relative">
        <NodeToolbar
          nodeType={data.component_family}
          onDelete={handleDelete}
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

        <Handle
          type="source"
          position={Position.Right}
          className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
          id={id + "-loop-start-handle"}
        />

        <div className="absolute left-1/2 top-[-170%]">
          
          <LoopEdgeSvg />
          <Handle
            type="source"
            position={Position.Right}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center absolute right-0 z-50"
            id={id + "-loop-end-handle"}
          />
        </div>

       
      </div>
    </NodeWrapper>
  );
}