import { useSidebar } from "@/components/ui/sidebar";
import { useAutomation } from "@/contexts/automation-context";
import {
  createEdgeData,
  INITIAL_ACTION_NODE_DATA,
} from "@/hooks/data-fetching/use-automation";
import { cn } from "@/lib/utils";
import { Handle, Position, useReactFlow } from "@xyflow/react";
import { ChevronRight, Plus } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect } from "react";
import { NodeToolbar } from "./node-toolbar/node-toolbar";
import { NodeWrapper } from "./node-wrapper";

export function ActionNode({ id, data }: { id: string; data: any }) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar();
  const { setActiveNodeFamily, activeNodeId, setCurrentNode } = useAutomation();
  const { getNode, setEdges, setNodes, getNodes } = useReactFlow();
console.log("getNodes", getNodes())
  const isHandler = data.isHandler;
  const isRouterType = data.component_type?.toLowerCase().includes("router");

  const isIterateType = data.component_type
       ?.toLowerCase()
       .includes("iterate");

  useEffect(() => {
    if (isRouterType) {
      const currentNode = getNode(id);
      if (!currentNode) return;

      // Get or create default paths
      const paths = data.paths || [
        { id: `${id}-path-a`, name: "Path A" },
        { id: `${id}-path-b`, name: "Path B" },
      ];

      // Create path nodes and their handlers
      const newNodes = paths.flatMap((path: any, index: number) => {
        const pathNode = {
          id: path.id,
          type: "path",
          position: {
            x: currentNode.position.x + 300,
            y: currentNode.position.y + (index * 100 - (paths.length - 1) * 50),
          },
          data: {
            ...data,
            component_id: { value: path.id },
            component_type: "path",
            component_name: { default_value: path.name },
          },
        };

        const newHandlerId = `action-handler-${Math.random()}`;

        let newHandlerData = {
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
            x: currentNode.position.x + 600,
            y: currentNode.position.y + (index * 100 - (paths.length - 1) * 50),
          },
          data: newHandlerData,
        };

        return [pathNode, handlerNode];
      });

      setNodes((nodes) => [...nodes, ...newNodes]);

      // Create edges for paths and handlers
      const newEdges = paths
        .map((path: any, index: number) => {
          const pathNode = newNodes[index * 2]; // First node of each pair is path node
          const handlerNode = newNodes[index * 2 + 1]; // Second node is handler node
          return [
            createEdgeData(id, pathNode.id),
            createEdgeData(pathNode.id, handlerNode.id),
          ];
        })
        .flat();

      setEdges((eds) => [...eds, ...newEdges]);
    }
    if(data.component_type === 'Iterate') {
      const currentNode = getNode(id);
      if (!currentNode) return;
      const newHandlerId = `action-handler-${Math.random()}`;
      let newHandlerData = {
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
        data: newHandlerData,
      }
      const loopNodeId = `loop-node-${Math.random()}`;
      // let loopNodeData = {
      //  ...INITIAL_ACTION_NODE_DATA,
      //   component_id: {
      //    ...INITIAL_ACTION_NODE_DATA.component_id,
      //     value: newHandlerId,
      //   },
      // };
      const loopNode = {
        // id: loopNodeId,
        ...currentNode,
        type: "iterate",
        // position: {
        //   x: currentNode.position.x + 300,
        //   y: currentNode.position.y,   
        // },
        data: {...currentNode.data, node_type: 'iterate'},
        
      }

      console.log("currentNode.data", currentNode.data)

      setNodes((nodes) => [...(nodes.map(node => node.id === id ? loopNode : node))]);

      // setNodes((nodes) => [...(nodes), loopNode, handlerNode]);
      
      // const newEdges = [
      //   createEdgeData(id, handlerNode.id),
      // ];
      // setEdges((eds) => [...eds,...newEdges]);
    }
  }, [id, isRouterType, isIterateType]);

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
