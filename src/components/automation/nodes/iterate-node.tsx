import { useSidebar } from "@/components/ui/sidebar";
import { useAutomation } from "@/contexts/automation-context";
import { useIterateNode } from "@/hooks/use-iterate-node";
import { cn } from "@/lib/utils";
import { HANDLE_SUFFIXES } from "@/utilities/constants";
import { Handle, Position, useReactFlow } from "@xyflow/react";
import { ChevronRight } from "lucide-react";
import { useTheme } from "next-themes";
import { NodeToolbar } from "./node-toolbar/node-toolbar";
import { NodeWrapper } from "./node-wrapper";
import Image from "next/image";
import { Tooltip } from "@/components/ui/tooltip";
import { useState, useEffect, useMemo } from "react";
import { NODE_FAMILIES, NODE_TYPES } from "@/utilities/automation_constants";

interface NodeOutput {
  data_type: string | string[];
}

interface NodeData {
  outputs?: NodeOutput[];
}

interface SourceNode {
  data: NodeData;
}

interface LoopEdgeOffsets {
  horizontal: number;
  vertical: number;
}

interface LoopEdgeData {
  offsets?: LoopEdgeOffsets;
}

export function IterateNode({ id, data }: { id: string; data: any }) {
  const { theme } = useTheme();
  const { setOpen } = useSidebar();
  const { setActiveNodeFamily, activeNodeId, setCurrentNode } = useAutomation();
  const [inputPorts, setInputPorts] = useState<any[]>([]);
  const { getEdges, getNode } = useReactFlow();

  useIterateNode({ id });

  // Get the loop edge data and its offsets
  const loopEdgeData = useMemo(() => {
    const edges = getEdges();
    const loopEdge = edges.find(
      (edge) => edge.source === id && edge.target === id && edge.type === "loop"
    ) as { data?: LoopEdgeData } | undefined;
    return loopEdge?.data?.offsets || { horizontal: 0, vertical: 0 };
  }, [id, getEdges]);

  useEffect(() => {
    const nodeInputs = Array.isArray(data?.inputs) ? [...data.inputs] : [];
    setInputPorts(nodeInputs);
  }, [data?.inputs]);

  const outputs = data?.outputs || [];
  const outputTypes =
    outputs.length > 0 && outputs[0]?.data_type
      ? Array.isArray(outputs[0].data_type)
        ? outputs[0].data_type
        : [outputs[0].data_type]
      : ["none"];

  const getIterableDataType = useMemo(() => {
    // Get the iterable instance configuration
    const iterableInstance = data?.iterable_instance || [];
    const iterableConfig = iterableInstance.find(
      (item: any) => item.id === "iterable"
    );

    if (!iterableConfig || !iterableConfig.type_depends_on) return "none";

    // Extract input ID from the dot notation
    const [, inputId] = iterableConfig.type_depends_on.split(".");
    if (!inputId) return "none";

    // Find edge connected to this input
    const edges = getEdges();
    const relevantEdge = edges.find(
      (edge) =>
        edge.target === id && edge.targetHandle === `${id}-input-${inputId}`
    );

    if (!relevantEdge) return "none";

    // Get source node's output type
    const sourceNode = getNode(relevantEdge.source) as SourceNode | null;
    if (!sourceNode?.data?.outputs?.[0]?.data_type) return "none";

    const sourceType = sourceNode.data.outputs[0].data_type;
    const typeString = Array.isArray(sourceType) ? sourceType[0] : sourceType;
    const match = typeString.match(/list<([^>]+)>/);
    return match ? match[1] : typeString;
  }, [data?.iterable_instance, id, getEdges, getNode]);

  const loopStartTooltip = (
    <div className="p-2">
      <p className="text-sm flex items-center flex-wrap gap-1">
        Loop Item Output:
        <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 py-0.5 px-2 rounded text-xs">
          {getIterableDataType}
        </span>
      </p>
      <p className="text-xs mt-2">Current iteration item</p>
    </div>
  );

  const loopEndTooltip = (
    <div className="p-2">
      <p className="text-sm flex items-center flex-wrap gap-1">
        Loop Complete Output:
        {outputTypes.map((type: string, index: number) => (
          <span
            key={index}
            className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 py-0.5 px-2 rounded text-xs"
          >
            {type}
          </span>
        ))}
      </p>
      <p className="text-xs mt-2">Results after all iterations</p>
    </div>
  );

  const renderInputPorts = () => {
    if (!inputPorts || inputPorts.length === 0) {
      // If no input ports defined, render the default handle
      return (
        <Tooltip message="Input" side="left" className="z-[9999999]">
          <Handle
            type="target"
            position={Position.Left}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center !z-[5]"
          >
            <ChevronRight className="text-gray-500 !z-[5] w-3 h-3" />
          </Handle>
        </Tooltip>
      );
    }

    // Calculate position for each input port
    const FIRST_PORT_Y = 30;
    const PORT_GAP = 25;
    const totalPorts = inputPorts.length;

    // If there's only one port, position it in the center
    if (totalPorts === 1) {
      const port = inputPorts[0];
      const isTriggerType = port.support_data_types?.includes(
        NODE_FAMILIES.TRIGGER
      );

      // Format the data types for display
      const dataTypes = port.support_data_types || ["none"];

      const typeTooltip = (
        <div className="p-2">
          <p className="text-sm flex items-center flex-wrap gap-1">
            Input type:
            {dataTypes.map((type: string, index: number) => (
              <span
                key={index}
                className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 py-0.5 px-2 rounded text-xs"
              >
                {type}
              </span>
            ))}
          </p>
          <p className="text-xs mt-2">Drag and connect compatible outputs</p>
        </div>
      );

      return (
        <Tooltip
          key={`${id}-input-${port.id}`}
          message={typeTooltip}
          side="left"
          className="z-[9999999]"
        >
          <div
            className="absolute flex items-center z-[50]"
            style={{ top: "50%", transform: "translateY(-50%)" }}
          >
            {/* Hide labels for single trigger inputs */}
            {!isTriggerType && (
              <div
                className="absolute flex items-center text-xs text-text whitespace-nowrap bg-gray-100 dark:bg-gray-800 h-[16px] rounded-[2px] py-[2px] px-[4px]"
                style={{ right: "12px" }}
              >
                {port.label}
              </div>
            )}
            <Handle
              type="target"
              id={`${id}-input-${port.id}`}
              position={Position.Left}
              className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center !z-[5]"
              isConnectable={true}
            >
              <ChevronRight className="text-gray-500 !z-[5] w-3 h-3" />
            </Handle>
          </div>
        </Tooltip>
      );
    }

    return inputPorts.map((port, index) => {
      // Format the data types for display
      const dataTypes = port.support_data_types || ["none"];

      const typeTooltip = (
        <div className="p-2">
          <p className="text-sm flex items-center flex-wrap gap-1">
            Input type:
            {dataTypes.map((type: string, index: number) => (
              <span
                key={index}
                className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 py-0.5 px-2 rounded text-xs"
              >
                {type}
              </span>
            ))}
          </p>
          <p className="text-xs mt-2">Drag and connect compatible outputs</p>
        </div>
      );

      return (
        <Tooltip
          key={`${id}-input-${port.id}`}
          message={typeTooltip}
          side="left"
          className="z-[9999999]"
        >
          <div
            className="absolute flex items-center z-[50]"
            style={{
              top: `${FIRST_PORT_Y + index * PORT_GAP}px`,
            }}
          >
            <div
              className="absolute flex items-center text-xs text-text whitespace-nowrap bg-gray-100 dark:bg-gray-800 h-[16px] rounded-[2px] py-[2px] px-[4px]"
              style={{ right: "12px" }}
            >
              {port.label}
            </div>
            <Handle
              type="target"
              id={`${id}-input-${port.id}`}
              position={Position.Left}
              className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center !z-[5]"
              isConnectable={true}
            >
              <ChevronRight className="text-gray-500 !z-[5] w-3 h-3" />
            </Handle>
          </div>
        </Tooltip>
      );
    });
  };

  const getConnectorCount = () => {
    return inputPorts.length || 0;
  };

  const calculateNodeHeight = () => {
    const connectorCount = getConnectorCount();
    const isPromptType = data.component_type
      ?.toLowerCase()
      ?.includes(NODE_TYPES.PROMPT);

    // For single connector or no connectors
    if (connectorCount <= 1) return 80;

    // For multiple connectors
    const baseHeight = 70;
    const additionalHeightPerConnector = isPromptType ? 35 : 25;
    const minConnectorSpace = connectorCount * additionalHeightPerConnector;
    return Math.max(baseHeight, minConnectorSpace + 45);
  };

  const nodeHeight = calculateNodeHeight();

  return (
    <NodeWrapper nodeId={id} isHandler={false}>
      <div className="group relative">
        <NodeToolbar
          componentType={data.component_type}
          nodeType={data.component_family}
          onDelete={() => {}}
          nodeId={id}
        />
        {renderInputPorts()}

        <div
          className={cn(
            "w-[240px] rounded-lg cursor-pointer",
            "bg-automation-action-bg",
            "border-2 relative",
            activeNodeId === id
              ? "border-transparent border-[0px] bg-gradient-to-r from-automation-node-border-from to-automation-node-border-to p-[2px]"
              : "border-border hover:border-[0px] hover:border-transparent hover:bg-gradient-to-r hover:from-automation-node-border-from hover:to-automation-node-border-to hover:p-[1px]"
          )}
          style={{
            height: `${nodeHeight}px`,
            minHeight:
              getConnectorCount() > 1
                ? `${Math.max(
                    80,
                    30 +
                      getConnectorCount() *
                        (data.component_type
                          ?.toLowerCase()
                          ?.includes(NODE_TYPES.PROMPT)
                          ? 35
                          : 25)
                  )}px`
                : `${nodeHeight}px`,
          }}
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

        <Tooltip
          message={loopStartTooltip}
          side="right"
          className="z-[9999999]"
        >
          <Handle
            type="source"
            position={Position.Right}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
            id={id + "-loop-start-handle"}
          />
        </Tooltip>

        <Tooltip message="Loop body input" side="top" className="z-[9999999]">
          <Handle
            type="source"
            position={Position.Top}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center"
            id={id + "-loop-top"}
          />
        </Tooltip>

        <Tooltip
          message="Loop body return"
          side="bottom"
          className="z-[9999999]"
        >
          <Handle
            type="target"
            position={Position.Bottom}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center !z-[5]"
            id={id + "-loop-bottom"}
          />
        </Tooltip>

        <Tooltip message={loopEndTooltip} side="right" className="z-[9999999]">
          <Handle
            id={id + HANDLE_SUFFIXES.LOOP_END}
            type="source"
            position={Position.Right}
            className="!w-3 !h-3 !rounded-sm !bg-background !border-gray-300 !flex !items-center !justify-center !z-[5]"
            style={{
              transform: `translate(${
                loopEdgeData.horizontal === 0
                  ? 386
                  : loopEdgeData.horizontal - 115
              }px, 0px)`,
            }}
          />
        </Tooltip>
      </div>
    </NodeWrapper>
  );
}
