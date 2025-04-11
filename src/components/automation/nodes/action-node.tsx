import { useTheme } from "next-themes";
import { Plus, ChevronRight } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import {
  CompiledNodeConfig,
  useAutomation,
} from "@/contexts/automation-context";
import { cn } from "@/lib/utils";
import { Handle, Position } from "@xyflow/react";
import { NodeToolbar } from "./node-toolbar/node-toolbar";
import { NodeWrapper } from "./node-wrapper";
import { useReactFlow } from "@xyflow/react";
import { useEffect, useState, useCallback } from "react";
import {
  createEdgeData,
  INITIAL_ACTION_NODE_DATA,
} from "@/hooks/data-fetching/useAutomation";
import { NodeDescription } from "./node-description";
import Image from "next/image";

export function ActionNode({ id, data }: { id: string; data: any }) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar();
  const { setActiveNodeFamily, activeNodeId, setCurrentNode, workflowConfig } =
    useAutomation();
  const { getNode, setEdges, setNodes, getEdges } = useReactFlow();
  const [compiledConfig, setCompiledConfig] = useState<CompiledNodeConfig>();
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);

  const isHandler = data.isHandler;
  const isRouterType = data.component_type?.toLowerCase().includes("router");
  const isPromptType = data.component_type?.toLowerCase()?.includes("prompt");

  const getNodeConfig = useCallback(() => {
    return workflowConfig?.workflow.config[id];
  }, [id, workflowConfig]);

  useEffect(() => {
    const config = getNodeConfig();
    setCompiledConfig(config);
    if (isRouterType) {
      const currentNode = getNode(id);
      if (!currentNode) return;

      if (!config) return;

      // Extract paths from config for router nodes
      const pathsConfig = config.predefined_properties?.find(
        (prop: any) => prop.id === "output_edges"
      );
      const paths = pathsConfig?.extendable_component_properties || [];
      const existingEdges = getEdges();

      // Create path nodes and their handlers only for new paths
      const newNodes = paths.flatMap((path: any, index: number) => {
        // Check if path node already exists with connections
        const pathNodeExists = existingEdges.some(
          (e) => e.source === path.id || e.target === path.id
        );

        if (pathNodeExists) return [];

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

        // Only create handler if path doesn't have outgoing edges
        const hasOutgoingEdges = existingEdges.some(
          (e) => e.source === path.id
        );
        if (!hasOutgoingEdges) {
          const newHandlerId = `action-handler-${Math.random()}`;
          const handlerNode = {
            id: newHandlerId,
            type: "action",
            position: {
              x: currentNode.position.x + 600,
              y:
                currentNode.position.y +
                (index * 100 - (paths.length - 1) * 50),
            },
            data: {
              ...INITIAL_ACTION_NODE_DATA,
              component_id: {
                ...INITIAL_ACTION_NODE_DATA.component_id,
                value: newHandlerId,
              },
            },
          };
          return [pathNode, handlerNode];
        }

        return [pathNode];
      });

      if (newNodes.length > 0) {
        setNodes((nodes) => [...nodes, ...newNodes]);

        // Create edges only for new nodes
        const newEdges = paths
          .flatMap((path: any, index: number) => {
            const pathNode = newNodes[index * 2]; // First node of each pair is path node
            const handlerNode = newNodes[index * 2 + 1]; // Second node is handler node

            if (!pathNode) return []; // Skip if pathNode doesn't exist

            const edges = [createEdgeData(id, pathNode.id)];
            if (handlerNode) {
              edges.push(createEdgeData(pathNode.id, handlerNode.id));
            }
            return edges;
          })
          .filter(Boolean); // Remove any empty arrays

        setEdges((eds) => [...eds, ...newEdges]);
      }
    }
  }, [
    id,
    isRouterType,
    getNodeConfig,
    getNode,
    setEdges,
    setNodes,
    getEdges,
    data,
  ]);

  const handleDelete = () => {};

  const renderPromptConnectors = () => {
    if (!isPromptType || !compiledConfig) return null;

    const parameterizedBrackets = compiledConfig.predefined_properties?.find(
      (prop: any) => prop.id === "parameterized_brackets"
    );

    const connectors =
      parameterizedBrackets?.extendable_component_properties || [];

    const FIRST_CONNECTOR_Y = 50;
    const CONNECTOR_GAP = 35;

    return connectors.map((connector: any, index: number) => (
      <div
        key={connector.id}
        className="absolute flex items-center"
        style={{
          top: `${FIRST_CONNECTOR_Y + index * CONNECTOR_GAP}px`,
        }}
      >
        <div
          className={cn(
            "absolute flex text-xs text-text whitespace-nowrap",
            "bg-gray-100 dark:bg-gray-800",
            "h-[16px]",
            "rounded-[2px]",
            "py-[2px] px-[4px]",
            "flex items-center justify-end"
          )}
          style={{
            transform: "translateX(-140%)",
            marginRight: "10px",
          }}
        >
          {connector.name}
        </div>
        <Handle
          type="target"
          id={connector.id}
          position={Position.Left}
          className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center z-50"
          isConnectable={true}
          isValidConnection={(connection) => {
            return connection.targetHandle === connector.id;
          }}
        >
          <ChevronRight className="text-gray-500 z-50 w-3 h-3" />
        </Handle>
      </div>
    ));
  };

  const getConnectorCount = () => {
    if (!isPromptType || !compiledConfig) return 0;
    const parameterizedBrackets = compiledConfig.predefined_properties?.find(
      (prop: any) => prop.id === "parameterized_brackets"
    );
    return parameterizedBrackets?.extendable_component_properties?.length || 0;
  };

  const calculateNodeHeight = (
    connectorCount: number,
    hasDescription: boolean
  ) => {
    if (!hasDescription) return 80;
    if (connectorCount === 1) return 40;
    const baseHeight = 70;
    const additionalHeightPerConnector = 25;
    const minConnectorSpace = connectorCount * additionalHeightPerConnector;
    return Math.max(baseHeight, minConnectorSpace + 45);
  };

  const nodeHeight = calculateNodeHeight(getConnectorCount(), hasDescription);

  if (isHandler) {
    return (
      <NodeWrapper nodeId={id} isHandler={data.isHandler}>
        <div className="group relative">
          {!data.isHandler && (
            <NodeToolbar
              nodeType={data.component_family}
              onDelete={handleDelete}
              nodeId={id}
              componentType={data.component_type}
              activeNodeId={activeNodeId || undefined}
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
              "hover:border-[1px] hover:border-transparent hover:bg-gradient-to-r hover:from-automation-node-border-from hover:to-automation-node-border-to hover:p-[1px]"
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
          componentType={data.component_type}
          onExpand={() => setIsExpanded(!isExpanded)}
          isExpanded={isExpanded}
          activeNodeId={activeNodeId || undefined}
        />
        {!isPromptType ? (
          <Handle
            type="target"
            position={Position.Left}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center z-50"
          >
            <ChevronRight className="text-gray-500 z-50 w-3 h-3" />
          </Handle>
        ) : (
          renderPromptConnectors()
        )}
        <div
          className={cn(
            `w-[240px] rounded-lg cursor-pointer ${
              hasDescription ? "" : "h-[80px]"
            }`,
            "bg-automation-action-bg",
            "border-2 relative",
            activeNodeId === id
              ? "border-transparent border-[2px] bg-gradient-to-r from-automation-node-border-from to-automation-node-border-to p-[1px]"
              : "border-border hover:border-transparent hover:border-[1px] hover:bg-gradient-to-r hover:from-automation-node-border-from hover:to-automation-node-border-to hover:p-[1px]"
          )}
          style={{ minHeight: `${nodeHeight}px` }}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
            setActiveNodeFamily("action");
            setCurrentNode(data);
          }}
        >
          <div
            className={cn(
              "flex items-center w-full h-full rounded-[6px] bg-automation-action-bg px-3",
              "flex-col items-start justify-center py-2"
            )}
          >
            <div className="flex items-center gap-2">
              {data.icon && (
                <Image
                  src={
                    theme === "dark"
                      ? data.icon.dark || "/placeholder.svg"
                      : data.icon.light || "/placeholder.svg"
                  }
                  className="w-4 h-4"
                  alt="Node icon"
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
              isExpanded={isExpanded}
              setHasDescription={setHasDescription}
              nodeHeight={nodeHeight}
            />
          </div>
        </div>
        {!data.isHandler && (
          <Handle
            type="source"
            position={Position.Right}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300"
          />
        )}
      </div>
    </NodeWrapper>
  );
}
